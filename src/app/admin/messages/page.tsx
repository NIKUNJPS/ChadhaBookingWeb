import type { Metadata } from "next";
import { messages } from "@/lib/booking/store";
import { fmtStamp } from "@/lib/booking/format";

export const metadata: Metadata = { title: "Messages" };

/** Messages sent through the public contact form, newest first. */
export default async function MessagesPage() {
  const list = await messages.list();

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Contact messages</h1>
          <p>{list.length} received through the website contact form.</p>
        </div>
      </div>
      <div className="adm-table-wrap">
        <table className="adm-table stack">
          <thead>
            <tr>
              <th scope="col">Received</th>
              <th scope="col">Name</th>
              <th scope="col">Mobile</th>
              <th scope="col">Topic</th>
              <th scope="col">Message</th>
            </tr>
          </thead>
          <tbody>
            {list.map((m) => (
              <tr key={m.id}>
                <td data-label="Received">{fmtStamp(m.createdAt)}</td>
                <td data-label="Name">
                  {m.name}
                  {m.email ? <small>{m.email}</small> : null}
                </td>
                <td data-label="Mobile">
                  <a href={`tel:+91${m.mobile}`}>+91 {m.mobile}</a>
                  <small>
                    <a href={`https://wa.me/91${m.mobile}`} target="_blank" rel="noopener noreferrer">
                      WhatsApp
                    </a>
                  </small>
                </td>
                <td data-label="Topic">{m.topic ?? "General"}</td>
                <td data-label="Message" style={{ whiteSpace: "pre-wrap" }}>
                  {m.message}
                </td>
              </tr>
            ))}
            {list.length === 0 ? (
              <tr>
                <td colSpan={5} className="adm-empty" data-label="">
                  No messages yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </>
  );
}
