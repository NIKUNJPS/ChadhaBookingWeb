import type { AuditEntry } from "@/types";
import { fmtStamp } from "@/lib/booking/format";

const LABELS: Record<string, string> = {
  status: "Status",
  source: "Source",
  fullName: "Name",
  mobile: "Mobile",
  altMobile: "Alternate phone",
  email: "Email",
  guests: "Guests",
  idProofType: "ID 1 type",
  idProofNumber: "ID 1 number",
  idProof2Type: "ID 2 type",
  idProof2Number: "ID 2 number",
  checkIn: "Check-in",
  checkOut: "Check-out",
  amount: "Amount",
  advance: "Advance",
  paymentMode: "Payment mode",
  notes: "Notes",
  specialRequest: "Guest request",
  rooms: "Rooms",
  floor: "Floor",
  type: "Type",
  capacity: "Capacity",
  beds: "Beds",
  active: "Active",
  value: "Value",
};

const ACTIONS: Record<string, string> = {
  create: "Created",
  update: "Edited",
  status: "Status changed",
  confirm: "Rooms assigned & confirmed",
  move: "Moved",
  import: "Imported from old system",
  remove: "Removed",
};

const show = (v: unknown) => (v === null || v === undefined || v === "" ? "—" : Array.isArray(v) ? v.join(", ") || "—" : String(v));

/** Audit trail: who changed what and when (newest first). */
export function History({ entries }: { entries: AuditEntry[] }) {
  if (!entries.length) return <p className="field-hint">No changes recorded yet.</p>;
  return (
    <ol className="adm-history">
      {entries.map((e) => {
        const keys = e.action === "create" || e.action === "import" ? [] : Object.keys(e.after ?? {}).filter((k) => k in LABELS);
        return (
          <li key={e.id}>
            <time dateTime={e.at}>
              {fmtStamp(e.at)} · {e.actor}
            </time>
            <strong>{ACTIONS[e.action] ?? e.action}</strong>
            {keys.length ? (
              <ul>
                {keys.map((k) => (
                  <li key={k}>
                    {LABELS[k]}: {show(e.before?.[k])} → <strong>{show(e.after?.[k])}</strong>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
