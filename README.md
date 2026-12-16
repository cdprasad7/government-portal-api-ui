# AAMBU 108 – Government Portal (Next.js 14, App Router, TypeScript)

Government version of the AAMBU 108 portal. Built from the original `aambu-108-portal-01` project and the
"aambu government" mock-ups (teal banner, red CTAs, rounded cards) with a **green sidebar** (your logo, no state emblem) in the style of the CoWIN government dashboard.

```bash
npm install
npm run dev     # http://localhost:3002 (redirects to /login)
```

To open the development site from another device on the same network, visit
`http://<this-computer's-LAN-IP>:3002`. Keep the development server on a trusted
network; use a production deployment for public access.

## What changed
| File | Purpose |
|---|---|
| `app/gov.css` | Government theme. **Re-skin the green sidebar via `--g-900 … --g-50`** at the top of the file |
| `components/gov-shell.tsx` | Teal banner, green sidebar (emblem, expandable menu, logout), top utility bar |
| `components/gov-popups.tsx` | The 15 government pop-ups (`useGovPopup().show("critical")`), gallery at `/popups` |
| `components/gov-map*.tsx` | Leaflet map of West Bengal (incidents / ambulances / hospitals) |
| `lib/gov.ts` | Navigation, all screen definitions and demo data – replace with your API |
| `app/(portal)/dashboard` | State Government Dashboard |
| `app/(portal)/[...slug]` | Renders every other screen from `lib/gov.ts` (list, form, detail, analytics, map, matrix, preview) |

## Screens (38 + 15 pop-ups)
Auth (4): `/login`, `/login-verification`, `/forgot-password`, `/reset-password`
Dashboard & operations: `/dashboard` `/live-operations` `/incidents` `/incident-details` `/create-incident` `/alerts`
Hospitals: `/hospital-capacity` `/hospitals` `/hospitals-add` `/hospital-details` `/hospital-registration` `/hospital-approvals`
Ambulance fleet: `/fleet-map` `/ambulance-tracking` `/ambulances` `/ambulances-add` `/ambulance-registration` `/ambulance-approvals` `/driver-overview` `/driver-attendance` `/driver-performance` `/driver-details`
Analytics: `/analytics` `/reports` `/report-config` `/report-preview`
Staff & settings: `/government-admin` `/staff` `/staff-add` `/roles-permissions` `/profile-settings` `/system-settings` `/audit-logs` `/access-logs`

## Notes
- Branding (sidebar logo, name, tagline, banner text, footer, user chip) is customised in `lib/brand.ts`; replace `public/logo.png` with your logo.
- All data is demo data; login just navigates (add real authentication).
- Map tiles need internet access (CARTO / OpenStreetMap).
