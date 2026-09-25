/**
 * Booking & message persistence.
 *
 * `BookingRepository` is the seam for the future admin backend. The default implementation
 * stores JSON files in `/.data` (fine for a single server / VPS). On serverless hosting
 * (Vercel etc.) the filesystem is read-only, so it falls back to memory — set
 * BOOKING_WEBHOOK_URL so every request is also forwarded, or replace this adapter with a
 * database (Postgres / Supabase / Firebase) implementing the same interface.
 */
import "server-only";
import { randomInt } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Booking, BookingRequestInput, BookingStatus, ContactMessage } from "@/types";
import { getPaymentProvider } from "@/lib/payments";

export interface BookingRepository {
  create(input: BookingRequestInput): Promise<Booking>;
  list(): Promise<Booking[]>;
  get(id: string): Promise<Booking | null>;
  updateStatus(id: string, status: BookingStatus, assignedRoom?: string): Promise<Booking | null>;
}

export interface MessageRepository {
  create(input: Omit<ContactMessage, "id" | "createdAt">): Promise<ContactMessage>;
  list(): Promise<ContactMessage[]>;
}

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // no 0/O/1/I confusion

/** Human-friendly reference, e.g. CDS-260925-7K3Q (CDS = Chadha Dharamshala). */
export function generateBookingReference(date = new Date()): string {
  const ist = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(date); // YYYY-MM-DD
  const ymd = ist.slice(2).replace(/-/g, "");
  let tail = "";
  for (let i = 0; i < 4; i++) tail += ALPHABET[randomInt(ALPHABET.length)];
  return `CDS-${ymd}-${tail}`;
}

const DATA_DIR = path.join(process.cwd(), ".data");

class JsonFile<T> {
  private memory: T[] | null = null;
  private writable = true;
  constructor(private file: string) {}

  async read(): Promise<T[]> {
    if (this.memory) return this.memory;
    try {
      this.memory = JSON.parse(await readFile(path.join(DATA_DIR, this.file), "utf8")) as T[];
    } catch {
      this.memory = [];
    }
    return this.memory;
  }

  async write(rows: T[]) {
    this.memory = rows;
    if (!this.writable) return;
    try {
      await mkdir(DATA_DIR, { recursive: true });
      await writeFile(path.join(DATA_DIR, this.file), JSON.stringify(rows, null, 2), "utf8");
    } catch (err) {
      this.writable = false;
      console.warn(`[store] ${this.file} is not writable — keeping data in memory only.`, err);
    }
  }
}

class FileBookingRepository implements BookingRepository {
  private db = new JsonFile<Booking>("bookings.json");

  async create(input: BookingRequestInput): Promise<Booking> {
    const rows = await this.db.read();
    let id = generateBookingReference();
    while (rows.some((b) => b.id === id)) id = generateBookingReference();
    const now = new Date().toISOString();
    const provider = getPaymentProvider();
    const booking: Booking = {
      ...input,
      id,
      status: "pending",
      createdAt: now,
      updatedAt: now,
      payment: { provider: provider.id, status: provider.enabled ? "pending" : "not-required" },
      source: "website",
    };
    await this.db.write([booking, ...rows]);
    return booking;
  }

  async list() {
    return this.db.read();
  }

  async get(id: string) {
    return (await this.db.read()).find((b) => b.id === id) ?? null;
  }

  async updateStatus(id: string, status: BookingStatus, assignedRoom?: string) {
    const rows = await this.db.read();
    const booking = rows.find((b) => b.id === id);
    if (!booking) return null;
    booking.status = status;
    if (assignedRoom !== undefined) booking.assignedRoom = assignedRoom || undefined;
    booking.updatedAt = new Date().toISOString();
    await this.db.write(rows);
    return booking;
  }
}

class FileMessageRepository implements MessageRepository {
  private db = new JsonFile<ContactMessage>("messages.json");

  async create(input: Omit<ContactMessage, "id" | "createdAt">) {
    const rows = await this.db.read();
    const msg: ContactMessage = {
      ...input,
      id: `MSG-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
    };
    await this.db.write([msg, ...rows]);
    return msg;
  }

  async list() {
    return this.db.read();
  }
}

const g = globalThis as unknown as { __bookings?: BookingRepository; __messages?: MessageRepository };
export const bookings: BookingRepository = (g.__bookings ??= new FileBookingRepository());
export const messages: MessageRepository = (g.__messages ??= new FileMessageRepository());

/** Best-effort forward of a record to an external webhook (never blocks the guest). */
export async function forwardToWebhook(url: string | undefined, payload: unknown) {
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });
  } catch (err) {
    console.warn("[webhook] forward failed", err);
  }
}
