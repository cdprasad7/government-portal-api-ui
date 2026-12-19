# AAMBU 108 – Government Portal (Next.js 14, App Router, TypeScript)

Government version of the AAMBU portal. It shares the Hospital Portal design system, recoloured to green (`#017E7E`), and shows live records from the AAMBU API.

## Run
```bash
npm install
npm run dev     # http://localhost:3000  (public main page; staff login at /login)
```
Set the API address in `.env`:
```
AAMBU_FASTAPI_URL=https://api.aambu.in
```
In production (`npm run build`, `npm start`) the address must use HTTPS. Keep `.env` out of version control.

Only `government_admin` and `government_officer` accounts can sign in. Officers see their own district and can only create incidents; administrators can also add records, decide applications and read the logs. The API enforces this, and the portal hides what an account cannot use.

## How data reaches a screen
1. `app/api/session/*` signs in and out and handles password resets. Tokens stay in HttpOnly cookies and are renewed automatically, for up to 12 hours.
2. `app/api/bridge/[...path]` forwards requests to the API. Only the routes listed in that file are allowed; changes need a CSRF token.
3. `lib/gov-data.ts` has the record types, the API calls and the shared calculations.
4. `components/screens/*` has the screens; `app/(portal)/[...slug]/page.tsx` maps each address to its screen.

## Files
| File | Purpose |
|---|---|
| `app/globals.css`, `app/gov.css` | Shared design system, and the parts only this portal needs |
| `components/gov-bits.tsx` | Loading and error states, lists with filters, detail cards, forms |
| `components/gov-session.tsx` | Signed-in account and the items that need attention |
| `components/gov-shell.tsx` | Header, search, sidebar, account menu |
| `components/gov-popups.tsx` | Confirmation and result dialogs: `useDialog()` |
| `components/gov-map*.tsx` | Map of open incidents and ambulances that have reported a position |
| `lib/gov.ts` | Navigation and page headings |
| `lib/brand.ts` | Logo, name and labels |

## Limits set by the API
- Each list returns at most 200 records, so totals cover those records only.
- There is no response-time, rating or scheduled-report data, so the portal does not show any.
- Drivers are listed from vehicles, trips and driver accounts, because the API has no driver list.
- The map needs internet access. Street tiles come from OpenStreetMap, which suits light use; use a paid tile provider for heavy traffic.
