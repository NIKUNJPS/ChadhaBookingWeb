import { admin } from "@/lib/booking/store";
import { requireAdmin } from "@/lib/admin-session";
import { parseFilters } from "@/lib/booking/filters";
import { balance, maskId, nights, PAYMENT_MODES, roomsLabel, SOURCE_LABELS, STATUS_LABELS } from "@/lib/booking/format";
import { todayIST } from "@/lib/booking/validation";

export const dynamic = "force-dynamic";

const MAX_ROWS = 10_000;

/** CSV cell: quoted, and neutralised if a spreadsheet could read it as a formula. */
function cell(v: string | number): string {
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

/** GET /admin/bookings/export?…same filters as the list… → bookings CSV (ID numbers masked). */
export async function GET(req: Request) {
  try {
    await requireAdmin();
  } catch {
    return new Response("Authentication required", { status: 401 });
  }
  const f = parseFilters(Object.fromEntries(new URL(req.url).searchParams));
  const { rows } = await admin.searchBookings({ ...f, page: 1 }, { limit: MAX_ROWS, offset: 0 });

  const header = [
    "Reference",
    "Status",
    "Source",
    "Guest",
    "Mobile",
    "Alternate phone",
    "Email",
    "Guests",
    "Check-in",
    "Check-out",
    "Nights",
    "Rooms",
    "ID 1 type",
    "ID 1 (last 4)",
    "ID 2 type",
    "ID 2 (last 4)",
    "Amount",
    "Advance",
    "Balance",
    "Payment mode",
    "Guest request",
    "Notes",
    "Received (IST)",
  ];
  const lines = rows.map((b) =>
    [
      b.id,
      STATUS_LABELS[b.status],
      SOURCE_LABELS[b.source],
      b.fullName,
      b.mobile,
      b.altMobile,
      b.email,
      b.guests,
      b.checkIn,
      b.checkOut,
      nights(b),
      roomsLabel(b.assignedRooms),
      b.idProofType,
      b.idProofNumber ? maskId(b.idProofNumber) : "",
      b.idProof2Type,
      b.idProof2Number ? maskId(b.idProof2Number) : "",
      b.amount,
      b.advance,
      balance(b),
      PAYMENT_MODES.find(([v]) => v === b.paymentMode)?.[1] ?? b.paymentMode,
      b.specialRequest,
      b.notes,
      new Date(b.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
    ]
      .map(cell)
      .join(","),
  );
  // BOM so Excel opens UTF-8 (₹, Hindi names) correctly.
  const body = `﻿${[header.map(cell).join(","), ...lines].join("\r\n")}\r\n`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="bookings-${todayIST()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
