# TMT Solutions: company site and interactive AI demos

**Live:** [tmtsolutions.tech](https://www.tmtsolutions.tech)

A Next.js app for TMT Tech Solutions: the company landing page, study guides, and four interactive demos.

## Client intake demo (`/intake`)

- Pick an industry (**law firm**, **medical practice**, **real estate**, **CPA**) and a browser window opens on a
  fictional client website.
- **Autoplay walkthrough:** the camera tours the site, zooms to the chat widget in the corner, clicks it and plays a
  full sample intake. It's scripted (`src/lib/intake-scripts.ts`), so it costs nothing and looks the same every time.
- **Behind the scenes panel:** the intake form fills in live, then shows what the firm receives: an AI lead summary,
  lead score, priority, flags and the recommended next step (copy or export as JSON).
- **Try it yourself:** the widget switches to a live conversation with **Claude Haiku 5.5**. The model records fields
  through a `record_fields` tool and submits the finished intake with `complete_intake`; `/api/chat` streams
  newline-delimited JSON events (text, fields, completion) to the page.

Industry config (fields, mock-site content, bot persona) lives in `src/lib/intake-schemas.ts`. The mock site, chat
widget, camera/director and firm panel are in `src/components/intake/`.

## Online booking demo (`/booking`)

- Pick a business (**youth soccer training**, **hair salon**, **cycle & strength studio**, **day spa**) and a browser
  window opens on a fictional business website with real photography (generated for this site, in `public/booking/`).
- **Autoplay walkthrough:** the camera tours the site, a cursor opens the booking widget and books end to end:
  service or session, staff, date, time slot or bike, details, checkout, confirmation.
- Each business shows a different booking style: appointments with staff and live slots (salon, spa, with add-ons),
  sessions with spots left, waitlists and a twice-a-week package (soccer), and a class schedule with a bike map (cycle).
- **Owner dashboard:** KPIs, the day's schedule (the new booking drops in) and an automation feed: slot hold, client
  profile, payment, confirmation email and calendar invite, reminder text, review request.
- **Try it yourself:** the widget becomes fully interactive. Everything runs in the browser; nothing is stored or
  charged.

Business config lives in `src/lib/booking-demos.ts`; components in `src/components/booking/`. Both demos share the
browser window, camera, cursor and autoplay director in `src/components/demo/` and `src/lib/demo-camera.ts`.

## AI receptionist demo (`/receptionist`)

- A phone call to a fictional business (**dental office**, **plumbing & HVAC**, **veterinary clinic**, **auto repair**)
  plays out on a phone mock-up with live captions and optional browser text-to-speech voices.
- The owner panel shows the live call, the actions taken (availability checks, bookings, texts, technician dispatch)
  and a call summary with urgency.
- **Call it yourself:** visitors type as the caller. `/api/receptionist` runs Claude Haiku 5.5 with tools to check
  availability (deterministic schedule in `src/lib/receptionist-demos.ts`), book, take messages, dispatch the on-call
  tech and log the call.

## Instant quote demo (`/quotes`)

- Home-service businesses (**landscaping**, **painting**, **roofing**, **house cleaning**): the homeowner picks
  services, answers three questions, adds a photo and gets an itemized estimate; the owner gets a scoped lead.
- **Try it with your photo:** `/api/quote` sends the photo (resized in the browser) and answers to Claude Haiku 5.5,
  which prices against the business's rate card (`src/lib/quote-demos.ts`) using structured output.

## Built for public traffic

- **Prompt-injection hygiene:** intake rules live in the system prompt; values sent back by the browser are labelled
  as visitor data, validated against the industry schema and length-capped.
- **Rate limiting** per IP (30 per minute, 300 per day) with LRU caches, plus message count and length limits.
- **Cheap by design:** scripted autoplay, Claude Haiku 5.5 at low effort for the live chat.
- **Security headers,** including a Content-Security-Policy and `nosniff`.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Anthropic SDK · Vercel

## Run it locally

```bash
npm install
# .env.local
#   ANTHROPIC_API_KEY=...
npm run dev        # http://localhost:3000
```

| Route | Purpose |
|---|---|
| `/` | Landing page |
| `/intake` | Client intake demo (`src/app/api/chat`; industries in `src/lib/intake-schemas.ts`) |
| `/booking` | Online booking demo (client-side; businesses in `src/lib/booking-demos.ts`) |
| `/receptionist` | AI receptionist demo (`src/app/api/receptionist`) |
| `/quotes` | Instant quote demo (`src/app/api/quote`) |
| `/guides` | Study guides |

---
Built by [TMT Solutions](https://tmtsolutions.tech).
