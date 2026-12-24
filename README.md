# Río Vivo HN

Citizen reporting of river pollution in Honduras. Pilot: Río Pelo, El Progreso.
GenHacks hackathon, Healthcare & Environmental track.

- **Live app:** https://rio-vivo-hn.vercel.app
- **Demo video:** https://youtu.be/rMPMKVeeNrw

The live app includes sample data, labelled as such. The demo video uses photos from Wikimedia Commons (credits in the video description and on the Devpost page).

- **Report:** photo + GPS (or tap on the map). Gemini classifies trash type and severity (1-5).
- **Heat map:** Leaflet + OpenStreetMap, filter by river.
- **Municipal dashboard:** priority zones, weekly chart, PDF export (browser "Save as PDF").

The app interface is in Spanish, the language of its users.

## Stack

Next.js (Vercel), Supabase (Postgres + Storage), Gemini API.

## Setup

1. Create a Supabase project. In the SQL editor, run `supabase/schema.sql`.
2. Optional: run `supabase/demo.sql` to load sample points, labelled as sample data in the app.
   Remove them with `delete from reports where demo;`.
3. `cp .env.example .env` and fill in the three values. Get the Gemini key in Google AI Studio.
4. `npm install && npm run dev`

Tests: `npm test` (Node 24 or later).

## Deploy

Import the repository in Vercel and add the same three environment variables.

## Security and privacy

- Keys are server-only. Row Level Security is on with no public policies.
- Uploads: JPEG only, 4 MB maximum, resized in the browser (which also strips EXIF).
- Limit of 10 submissions per hour per IP (stored as a hash).
- Photos, locations and the dashboard are public. Do not photograph people.

## Limits of the pilot

- The map and dashboard use the latest 1000 reports.
- AI classification is an estimate and is not reviewed by a person.
