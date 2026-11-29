# Shree Ganeshdas Gopaldas Chadha Dharamshala — Website

Next.js 16 · TypeScript · no UI framework. Static pages, a small amount of JavaScript, and responsive AVIF/WebP images.

```bash
npm install
npm run dev        # http://localhost:3000 (uses webpack: Turbopack dev currently fails on next/font/google here)
npm run build && npm start
```

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL` before deploying. It is used for canonical URLs, the sitemap and Open Graph tags.

---

## Updating official information (no coding knowledge needed)

Anything written in `[SQUARE BRACKETS]` is a placeholder. It shows on the site with a dashed "to be updated" style and is automatically left out of search-engine structured data.

| What | File |
|---|---|
| Phone, WhatsApp, email, address, Google Map, check-in time, devotional line | `src/content/site.ts` → `siteSettings` |
| Announcement bar (gate notice, festivals, special darshan) | `src/content/site.ts` → `announcements` |
| Nearby landmarks, FAQs | `src/content/site.ts` |
| Room categories, capacity, tariff, amenities, room numbers | `src/content/rooms.ts` |
| Mandir introduction, **darshan / aarti timings**, special events, etiquette | `src/content/premises.ts` → `mandir` |
| Shah Stores timings / phone / categories | `src/content/premises.ts` → `shahStores` |
| Facilities (switch on Wi-Fi, parking, etc. only once confirmed) | `src/content/premises.ts` → `facilities` (`confirmed: true`) |
| Gallery photos & categories | `src/content/gallery.ts` |
| Sanskrit shlokas, religious events (Bhagwat Saptah etc.), event capacity/charges, nearby tirth & day yatras | `src/content/devotional.ts` |

**Mandatory timings:** check-out at 10:00 AM and gate closing at 10:00 PM are set in `siteSettings.timings`. They appear on the booking page, room pages, contact page, homepage, footer and announcement bar. Once `checkIn` is set, it appears everywhere automatically.

**Adding a room category:** copy the Guest Room object in `rooms.ts` and give it a new `slug`. The page `/rooms/<slug>` is generated automatically, and the category also appears on the Rooms page and in the booking form.

## Photographs

The owner's original photos are kept untouched in `assets/photos/`. `npm run images` produces web-ready versions in `src/assets/images/`, including detail crops of the same photos (mandir doors, Shah Stores front, jaali, skylight…). Next.js serves them as responsive AVIF/WebP with blur placeholders. To add photos, put them in `assets/photos`, add a line to `scripts/prepare-images.mjs`, then register them in `src/content/images.ts` and `gallery.ts`.

## Booking system

- `/book` sends a **booking request**. Guests get an instant reference (e.g. `CDS-260925-7K3Q`). **No payment is taken.**
- Validation is shared between the browser and the server: `src/lib/booking/validation.ts`.
- Requests are stored in Postgres (see **Admin & database** below) and arrive in the admin as **Requested**.
- Online payment can be added later in `src/lib/payments/index.ts` (the `PaymentProvider` interface). Credentials go in environment variables only.

## Booking notifications (98224 19165 · 70577 00566)

Every booking request and enquiry is sent to the numbers in `siteSettings.contact.notifyNumbers`:

1. **Always, with no setup:** after a guest submits, the confirmation screen shows a one-tap **Send on WhatsApp** button. It opens WhatsApp with the full booking details, addressed to 98224 19165 (with an option for 70577 00566).
2. **Automatic WhatsApp (free):** from *each* of the two phones, send `I allow callmebot to send me messages` on WhatsApp to **+34 644 66 32 62**. You'll receive an API key. Then set in `.env.local` (or your hosting settings):
   `CALLMEBOT_APIKEYS=919822419165:KEY1,917057700566:KEY2`
3. **Automatic SMS (optional, paid):** set `FAST2SMS_API_KEY` from fast2sms.com.

Once any key is set, guests see "Your request has been sent to the Dharamshala" on the confirmation screen.

## Stay reminders (10 days · 5 days · 2 days · 24 hours before check-in)

Sent automatically, once each, between 8:00 AM and 9:00 PM India time (`src/lib/reminders.ts`):

- **To the owners** (98224 19165 · 70577 00566) through CallMeBot / Fast2SMS above — for confirmed bookings and for requests still waiting for an answer (marked "Still a REQUEST"). If the guest couldn't be messaged automatically, the owner's message has a one-tap link that opens WhatsApp with the reminder ready to forward to the guest.
- **To the guest's own WhatsApp** — only once the booking is confirmed. CallMeBot can't message guests, so this uses Meta's official **WhatsApp Cloud API**:
  1. [developers.facebook.com](https://developers.facebook.com) → create an app → add **WhatsApp** → register the Dharamshala's sending number. Copy the **Phone number ID** and create a **permanent access token** (Business settings → System users).
  2. WhatsApp Manager → **Message templates** → new **Utility** template, e.g. name `stay_reminder`, language English, body:
     `🙏 Jai Shree Krishna {{1}}. Reminder: your stay at Chadha Dharamshala, Nashik is {{2}} — check-in {{3}}. Booking ref {{4}}. Check-out 10:00 AM, gate closes 10:00 PM. Please bring 2 ID proofs for every guest.`
  3. Once it is approved, set `WHATSAPP_CLOUD_TOKEN`, `WHATSAPP_CLOUD_PHONE_ID` and `WHATSAPP_CLOUD_TEMPLATE=stay_reminder` (Render → service → **Environment**).
  Meta charges a small fee per utility message in India. If WhatsApp isn't set up but `FAST2SMS_API_KEY` is, the guest gets an SMS instead.
- A reminder is skipped when the booking was made inside its window (booked 4 days ahead → only the 2-day and 24-hour reminders). Cancelled bookings get nothing.
- What was sent is recorded in the `booking_reminders` table. `/api/cron/reminders` runs a check immediately and shows what went out (protect it with `CRON_SECRET`). `NOTIFY_DRY_RUN=1` logs messages instead of sending them.

## Keep-alive (Render free plan)

Every 10 minutes the server calls its own public address (`/api/health`), so Render sees a visitor and never puts the site to sleep. That same ping runs the reminders. On Render the address is found automatically; elsewhere set `KEEPALIVE_URL`. `KEEPALIVE=off` turns it off.

Backup: `.github/workflows/keep-alive.yml` pings the site from GitHub every 10 minutes, which can also wake it after a Render restart. Set the repository variable `KEEPALIVE_URL` (Settings → Secrets and variables → Actions → Variables) to the site's address if it isn't `https://chadha-dharamshala.onrender.com`. A free uptime monitor (e.g. UptimeRobot, every 5 minutes on `/api/health`) works as well.

An always-on free service uses about 720–744 of Render's 750 free hours a month, so keep only this one free service in the Render workspace.

## Site address opens the booking page

`/` redirects to **`/book`** (see `redirects()` in `next.config.ts`), so the site link takes guests straight to booking. The full homepage is at **`/home`** and the "Home" menu link and logo point there. To make `/` the homepage again, remove the redirect and move `src/app/(site)/home/page.tsx` back to `src/app/(site)/page.tsx`.

## Admin

`/admin` is **open — no username, password or key**, at the owner's request. It is kept out of search engines (`X-Robots-Tag: noindex`, a noindex meta tag, `Disallow: /admin` in robots.txt), but anyone who types the address can see and change bookings, including guests' phone and ID numbers. To protect it again, restore the private-link access from git history (commit "Open the admin with a private link"). It has its own phone-friendly layout (no public header/footer).

- **Web requests** (`/admin/requests`, with a badge in the menu): requests from the public form, soonest check-in first, each with the rooms free for its dates right beside it — tick rooms → **Assign & confirm**, or **Reject** (kept as Cancelled)
- **Bookings** (`/admin/bookings`): search by name, phone, reference or room number; filter by status, room and dates; sort by check-in, date received, name or balance; **Export CSV** downloads the same selection (ID numbers show only the last 4 digits); create/edit form with live room availability (only rooms free for every night are offered), nights and balance calculated automatically, two ID proofs, payment, source and notes
- **Booking page:** status buttons (Requested → Confirmed → Checked-in → Checked-out, plus Cancelled / No-show; cancelling keeps the record and can be undone), full ID numbers (lists show only the last 4 digits), **Send confirmation** on WhatsApp (opens a prefilled message — nothing is sent automatically), print slip, and the change history
- **Calendar** (`/admin/calendar`): month grid with rooms occupied per night (x/12), status dots and blocked rooms; tap a day for arrivals, departures and what every room is doing that night. Arrow keys move between days, Page Up/Down change month
- **Timeline** (`/admin/timeline`): tape chart with rooms as rows and 7/14/30 days as columns. Bars run from the middle of the check-in day to the middle of the check-out day, so 10:00 AM turnovers sit end to end. Click an empty day to book that room; click a bar to open it; **drag a bar** to change dates or room, or drop a web request onto a room to assign it. The server re-checks clashes and the bar springs back if the move is refused. Keyboard: focus a bar, then Alt + ←/→ moves it a day, Alt + ↑/↓ moves it to the previous/next room
- **Arrivals** (`/admin/arrivals`): a day's arrivals and 10:00 AM departures, printable
- **Rooms** (`/admin/rooms`): edit floor, type, capacity, beds, active flag and notes; per-room occupancy and history; maintenance blocks; option to book bunk rooms per bed
- **Dashboard** (`/admin`): today's arrivals and 10:00 AM departures (with balance due), rooms in house now, occupied/free tonight, web requests waiting, tomorrow's arrivals, free rooms tonight as one-tap booking buttons, and a **Needs attention** list (guests past their check-out date, confirmed arrivals that never checked in, unanswered requests whose date has passed)
- **Reports** (`/admin/reports?year=2026`): occupancy % per month (blocked rooms excluded from what's available), bookings and booked revenue by month of check-in, busiest nights, and where bookings came from — inline SVG charts with a table view, printable
- **Messages** (`/admin/messages`) from the contact form, and a read-only **Site content** overview (`/admin/content`)

All pages read content through `src/lib/cms.ts`. When a full CMS or database backend is added, only that file changes.

## Admin & database

All bookings, rooms, maintenance blocks, contact messages and the audit log live in **Postgres**, accessed through Drizzle ORM (`src/lib/db`). The repositories that the website and admin use are in `src/lib/booking/repository.ts`.

| Env var | Purpose |
|---|---|
| `DATABASE_URL` | Postgres connection string (Neon on Vercel, pooled). Empty in local development = embedded database in `.data/pglite`. |
| `DATABASE_URL_UNPOOLED` | Optional direct connection used only by `npm run db:migrate` (the Neon integration sets it). |
| `DB_DRIVER` | Optional: `neon` or `pg`. By default Neon hosts (`*.neon.tech`) use Neon's serverless driver (best on Vercel) and every other Postgres uses node-postgres. `render.yaml` sets `pg`, which suits a long-running server. |
| `ALLOW_LOCAL_DB=1` | Local testing only: lets `next start` use the embedded database. Never set it on Vercel. |

**Local development**

```bash
npm run db:migrate     # create tables + the 12 rooms (also happens automatically on first use)
npm run db:import      # one-time: copy old bookings/messages from .data/*.json
npm run db:seed        # optional SAMPLE bookings for testing (npm run db:seed -- --clear removes them)
npm run dev
```

The embedded database can only be opened by one process, so stop `npm run dev` before running a `db:` script.

**Production (Vercel) — checklist**

1. Vercel → project → **Storage** → *Create* → **Neon (Postgres)** → connect it to this project for Production, Preview and Development. This sets `DATABASE_URL` and `DATABASE_URL_UNPOOLED`. Pick the region closest to India (e.g. Singapore / `ap-southeast-1`).
2. Vercel → **Settings → Build & Deployment → Build Command**: `npm run db:migrate && npm run build`, so every deploy applies new migrations before the site goes live. (If a build ever fails with `Can't resolve '@vercel/turbopack-next/internal/font/google/font'`, an intermittent Next.js Turbopack bug, redeploy — or switch the build command to `npm run db:migrate && npm run build:webpack`.)
3. Redeploy and open `https://<your-domain>/admin`. The 12 rooms are already there; set their floors under **Rooms**.
4. Bookings made on the live site before this change were never stored on Vercel (its disk is read-only), so there is nothing to import there. Bookings saved on a computer in `.data/*.json` can be copied once with `DATABASE_URL=<neon url> npm run db:import`.
5. Do **not** run `npm run db:seed` against the live database — it refuses unless forced, because it creates fictitious bookings.
6. Optional: keep `BOOKING_WEBHOOK_URL` / CallMeBot keys as before — notifications still go out for every web request.

**Deploying on Render (free)**

`render.yaml` in the repository root sets up a **free Render web service** (Singapore region). The bookings live in a **free Neon Postgres** database — not Render's free Postgres, which is deleted 30 days after creation together with all its data. Neither needs a card.

1. **Database (Neon):** sign up at [neon.tech](https://neon.tech) (free plan) → *Create project* → region **Asia Pacific (Singapore)** → open **Connect** and copy the connection string (`postgresql://…neon.tech/neondb?sslmode=require…`). Changing `sslmode=require` to `sslmode=verify-full` keeps the same security and silences a warning in the logs.
2. Push the repository to GitHub (the Blueprint deploys the `main` branch).
3. **Render:** dashboard → **New → Blueprint** → connect GitHub and pick the repository. Every item it lists should say *Free*; if Render asks for a card, the Blueprint isn't the free one — cancel and check `render.yaml`.
4. Render asks for the secret values: paste the Neon string as **`DATABASE_URL`** and leave the notification keys empty (they can be added later under the service → **Environment**).
5. Click **Apply**. Render builds the site and starts it with `npm run db:migrate && npm run start`, so the tables and the 12 rooms are created on the first start (migrations are skipped when already applied). Every push to `main` redeploys.
6. Open `https://<service>.onrender.com/admin`. `/api/health` returns `{"ok":true}` when the site reaches the database.
7. Custom domain (free): service → **Settings → Custom Domains** → add `www.ggctrust.in` and follow the DNS steps. If the domain changes, update `NEXT_PUBLIC_SITE_URL` and redeploy.

What "free" means here:

- **Sleeping:** Render sleeps free sites after 15 minutes without visitors; this app pings itself every 10 minutes so it stays awake (see **Keep-alive** above). Bookings are never lost — they are in Neon.
- **Neon free plan:** 0.5 GB of storage (years of bookings for 12 rooms) and the database pauses when idle, adding a fraction of a second to the first request. Neon keeps a short history for point-in-time restore; for your own copy, export CSV from `/admin/bookings` regularly.
- To upgrade later, change `plan: free` in `render.yaml` to a paid plan (e.g. `0.5c-512mb`) so the site never sleeps; the database can stay on Neon.
- If a build fails with `Can't resolve '@vercel/turbopack-next/internal/font/google/font'` (an intermittent Next.js Turbopack bug), redeploy, or change the build command to `npm ci && npm run build:webpack`.
- One-time import of old JSON bookings: run `DATABASE_URL=<neon string> npm run db:import` on your computer.

**Opening the admin:** go to `/admin`. Admin pages have their own web-app manifest (`/admin/manifest.webmanifest`, start page `/admin`, name "Chadha Admin"), so a home-screen shortcut made from any admin page opens the admin, not the public site:

- **Android (Chrome):** open `/admin` → ⋮ menu → **Add to Home screen** (or **Install app**). Long-press the icon for quick links: New booking, Web requests, Calendar, Today's arrivals.
- **iPhone (Safari):** open `/admin` → Share → **Add to Home Screen**.
- **Computer (Chrome / Edge):** open `/admin` → ⋮ menu → **Cast, save and share → Install page as app** (or **Create shortcut**).

If an old shortcut still opens the public site, delete it and create it again from an admin page.

**Rooms:** 1, 2, 4, 5, 6, 7, 8, 9, 12, 13, 14, 15 are created by migration `drizzle/0001_seed_rooms.sql` (room 15 as the 8-bed bunk room). Floor, type, capacity and notes are edited in the admin.

**Double booking:** a stay occupies the nights `[check-in, check-out)`, so a room checked out at 10:00 AM can be checked into the same day. Room assignments are checked inside a transaction that locks the room rows, against Requested/Confirmed/Checked-in bookings and maintenance blocks; the error names the clashing booking.

**Changing the schema:** edit `src/lib/db/schema.ts`, run `npm run db:generate`, commit the new file in `/drizzle`, then `npm run db:migrate`.

**Smoke test of the public booking API:** with the site running, `npm run db:smoke` (creates one "Smoke Test" request — cancel it afterwards).

## SEO & accessibility

- Per-page metadata and Open Graph tags; `sitemap.xml`, `robots.txt` and a web manifest
- JSON-LD structured data: Organization, LodgingBusiness/LocalBusiness, HinduTemple, GroceryStore, HotelRoom, FAQPage, BreadcrumbList
- Skip link, keyboard-navigable menu and lightbox (with focus trap), ARIA labels, `lang="hi"` on Hindi text
- 52–60px tap targets and a 17px base font
- `prefers-reduced-motion` is respected (reveals, parallax and particles switch off)
