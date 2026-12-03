# ICSCS 2026 — GetMyEvent Conference Platform

**Digital Experience, Schedule, Speaker Bio-Sketch & Engagement App for ICSCS 2026**
*International Conference on Sustainability in Chemical Sciences (`ICSCS26`)*
**December 12–15, 2026 · Swosti Chilika Resort, Chilika, Odisha, India**
*Organized jointly by Department of Chemistry, IIT Indore & Department of Chemical Sciences, IISER Kolkata*
*Powered by **GetMyEvent***

---

## Overview
Built on **GetMyEvent**, this Next.js application delivers a mobile-first conference companion and organizer console for **ICSCS 2026**:
- **Delegate Experience:** Event access (`ICSCS26`), home highlights, 4-day scientific schedule (`Day 1–4`, `PL`/`IL` plenary & invited sessions), speaker profiles with lecture abstracts and full bio-sketches, organizing committee directory, poster gallery, live polls, QR digital pass, venue navigation, and help/support desks.
- **Exhibitor Experience:** Booth scan & lead capture, product catalog, interested visitor tracking, and CSV lead export.
- **Organizer Console:** Overview metrics, attendee check-in & management, session/Q&A/poll moderation, exhibitor performance, analytics, and printable executive reports.

---

## Tech Stack
- **Framework:** Next.js 14 (App Router) + React 18 + TypeScript
- **Styling:** Tailwind CSS
- **Icons & QR:** `lucide-react`, `react-qr-code`
- **PWA Support:** Web App Manifest (`public/manifest.json`) and Service Worker (`public/sw.js`)

---

## Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start
```

The development server runs at `http://localhost:3000`.

### Environment Variables
Create a local `.env.local` file (excluded from Git via `.gitignore`) if connecting to a backend API:
- `BACKEND_URL` — Backend API base URL for Next.js `/api/*` rewrites (defaults to `http://localhost:8080`)
- `NEXT_PUBLIC_API_BASE_URL` — Public API base URL (optional)
- `NEXT_PUBLIC_DEMO_MODE` — Set `'true'` to enable demo controls
