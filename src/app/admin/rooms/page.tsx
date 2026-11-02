import type { Metadata } from "next";
import { admin } from "@/lib/booking/store";
import { todayIST } from "@/lib/booking/validation";
import { fmtDate } from "@/lib/booking/format";
import { BlockForm, RoomRow } from "@/components/admin/RoomForms";
import { ConfirmSubmit } from "@/components/admin/Buttons";
import { removeBlockAction, setBunkPerBedAction } from "./actions";

export const metadata: Metadata = { title: "Rooms" };

export default async function RoomsPage() {
  const today = todayIST();
  const [rooms, blocks, settings] = await Promise.all([admin.listRooms(), admin.listBlocks({ from: today }), admin.getSettings()]);
  const active = rooms.filter((r) => r.active);

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Rooms</h1>
          <p>
            {active.length} active of {rooms.length} · sleeps {active.reduce((s, r) => s + r.capacity, 0)} in total. Tap a room number for
            its history.
          </p>
        </div>
      </div>

      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {rooms.map((r) => (
          <RoomRow key={r.id} room={r} />
        ))}
      </ul>

      <section className="adm-panel" aria-labelledby="bunk-h">
        <h2 id="bunk-h">Bunk beds</h2>
        <form action={setBunkPerBedAction} className="adm-actions">
          <label className="adm-check">
            <input type="checkbox" name="bunkPerBed" defaultChecked={settings.bunkPerBed} />
            Book bunk rooms per bed (instead of the whole room)
          </label>
          <ConfirmSubmit className="abtn abtn-sm">Save setting</ConfirmSubmit>
        </form>
        <p className="field-hint">When on, the booking form offers each bunk bed separately. A whole-room booking still blocks every bed.</p>
      </section>

      <section className="adm-panel" aria-labelledby="blk-h">
        <h2 id="blk-h">Maintenance blocks</h2>
        <p className="field-hint" style={{ marginBottom: 12 }}>
          A blocked room can’t be booked and shows as “Blocked” on the calendar. Rooms with bookings in that period can’t be blocked.
        </p>
        {blocks.length ? (
          <div className="adm-table-wrap" style={{ marginBottom: 16 }}>
            <table className="adm-table stack">
              <thead>
                <tr>
                  <th scope="col">Room</th>
                  <th scope="col">From</th>
                  <th scope="col">Back in service</th>
                  <th scope="col">Reason</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {blocks.map((b) => (
                  <tr key={b.id}>
                    <td data-label="Room">
                      <strong>{b.roomNumber}</strong>
                    </td>
                    <td data-label="From">{fmtDate(b.startDate)}</td>
                    <td data-label="Back">{fmtDate(b.endDate)}</td>
                    <td data-label="Reason">{b.reason || "—"}</td>
                    <td data-label="">
                      <form action={removeBlockAction}>
                        <input type="hidden" name="id" value={b.id} />
                        <ConfirmSubmit className="abtn abtn-sm" confirm={`End the block on room ${b.roomNumber}?`}>
                          End block
                        </ConfirmSubmit>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="field-hint" style={{ marginBottom: 12 }}>
            No current or upcoming blocks.
          </p>
        )}
        <BlockForm rooms={rooms} today={today} />
      </section>
    </>
  );
}
