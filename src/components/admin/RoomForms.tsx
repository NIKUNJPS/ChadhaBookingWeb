"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { Room } from "@/types";
import type { ActionResult } from "@/app/admin/bookings/actions";
import { addBlockAction, updateRoomAction } from "@/app/admin/rooms/actions";
import { ConfirmSubmit } from "./Buttons";

/** One editable room row on the Rooms screen. */
export function RoomRow({ room }: { room: Room }) {
  const [state, action] = useActionState<ActionResult, FormData>(updateRoomAction, { ok: true });
  const [type, setType] = useState(room.type);
  const id = (k: string) => `room-${room.id}-${k}`;

  return (
    <li className="adm-panel adm-room-card">
      <form action={action} aria-label={`Room ${room.number}`}>
        <input type="hidden" name="id" value={room.id} />
        <Link href={`/admin/rooms/${room.number}`} className="adm-room-num" aria-label={`Room ${room.number} history`}>
          {room.number}
        </Link>
        <div className="field">
          <label htmlFor={id("type")}>Type</label>
          <select id={id("type")} name="type" className="input" value={type} onChange={(e) => setType(e.target.value === "bunk" ? "bunk" : "family")}>
            <option value="family">Family room</option>
            <option value="bunk">Bunk-bed room</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor={id("floor")}>Floor</label>
          <input id={id("floor")} name="floor" className="input" defaultValue={room.floor} placeholder="e.g. Ground" />
        </div>
        <div className="field">
          <label htmlFor={id("capacity")}>Sleeps</label>
          <input id={id("capacity")} name="capacity" type="number" min={0} max={100} inputMode="numeric" className="input" defaultValue={room.capacity} />
        </div>
        <div className="field">
          <label htmlFor={id("beds")}>Beds</label>
          <input
            id={id("beds")}
            name="beds"
            type="number"
            min={type === "bunk" ? 1 : 0}
            max={60}
            inputMode="numeric"
            className="input"
            defaultValue={room.beds || (type === "bunk" ? 8 : 0)}
            disabled={type !== "bunk"}
          />
        </div>
        <div className="field">
          <label htmlFor={id("notes")}>Notes</label>
          <input id={id("notes")} name="notes" className="input" defaultValue={room.notes} />
        </div>
        <label className="adm-check">
          <input type="checkbox" name="active" defaultChecked={room.active} /> Active
        </label>
        <ConfirmSubmit className="abtn abtn-sm abtn-dark">Save</ConfirmSubmit>
      </form>
      {state.message ? (
        <p role={state.ok ? "status" : "alert"} className={state.ok ? "field-hint" : "field-error"} style={{ marginTop: 8 }}>
          {state.message}
        </p>
      ) : null}
    </li>
  );
}

/** "Block a room for maintenance" form. */
export function BlockForm({ rooms, today }: { rooms: Room[]; today: string }) {
  const [state, action] = useActionState<ActionResult, FormData>(addBlockAction, { ok: true });
  return (
    <form action={action} className="adm-form">
      <div className="form-grid">
        <div className="field">
          <label htmlFor="blk-room">Room</label>
          <select id="blk-room" name="roomId" className="input" required>
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                Room {r.number}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="blk-reason">Reason</label>
          <input id="blk-reason" name="reason" className="input" placeholder="e.g. Painting, plumbing" />
        </div>
        <div className="field">
          <label htmlFor="blk-start">Blocked from</label>
          <input id="blk-start" name="startDate" type="date" className="input" defaultValue={today} required />
        </div>
        <div className="field">
          <label htmlFor="blk-end">Back in service on</label>
          <input id="blk-end" name="endDate" type="date" className="input" required />
        </div>
      </div>
      <div className="adm-actions" style={{ marginTop: 12 }}>
        <ConfirmSubmit className="abtn abtn-dark">Block room</ConfirmSubmit>
        {state.message ? (
          <p role={state.ok ? "status" : "alert"} className={state.ok ? "field-hint" : "field-error"}>
            {state.message}
          </p>
        ) : null}
      </div>
    </form>
  );
}
