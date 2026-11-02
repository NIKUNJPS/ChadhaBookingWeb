/**
 * Smoke test for the public booking API against a running server.
 *   npm run dev            (in another terminal)
 *   npm run db:smoke       (or BASE_URL=https://staging.example.com npm run db:smoke)
 * Creates ONE real booking request named "Smoke Test" — cancel it in /admin afterwards.
 */
const base = process.env.BASE_URL || "http://localhost:3000";

function isoDay(offset) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
}

async function post(body) {
  const res = await fetch(`${base}/api/booking`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: res.status, json: await res.json() };
}

const valid = {
  checkIn: isoDay(20),
  checkOut: isoDay(22),
  guests: 2,
  rooms: 1,
  roomType: "guest-room",
  fullName: "Smoke Test",
  mobile: "9876543210",
  email: "",
  specialRequest: "Automated smoke test — please cancel.",
  acknowledgedTimings: true,
};

const checks = [
  ["valid request → 201 with CDS reference", await post(valid), (r) => r.status === 201 && /^CDS-\d{6}-[2-9A-HJ-NP-Z]{4}$/.test(r.json.booking?.id) && r.json.booking?.status === "requested"],
  ["invalid request → 422 with field errors", await post({ ...valid, mobile: "123" }), (r) => r.status === 422 && Boolean(r.json.errors?.mobile)],
  ["honeypot → fake success, nothing stored", await post({ ...valid, website: "spam" }), (r) => r.status === 200 && r.json.booking?.id === "CDS-RECEIVED"],
];

let failed = 0;
for (const [label, result, ok] of checks) {
  const pass = ok(result);
  if (!pass) failed++;
  console.log(`${pass ? "PASS" : "FAIL"}  ${label}${pass ? "" : `  (got ${result.status} ${JSON.stringify(result.json)})`}`);
}
process.exit(failed ? 1 : 0);
