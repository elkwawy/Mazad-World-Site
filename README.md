# Mazad World — Public Site

React 18 + Vite 5 public website for the Mazad World auction platform
(Laravel 12 backend, Sanctum auth, `{success, message, data, meta}` envelope).

## Run locally

```bash
npm install
cp .env.example .env        # set VITE_API_URL to the backend API base URL
npm run dev                 # http://127.0.0.1:4173 (matches the backend CORS origin)
```

The QA backend runs at `http://127.0.0.1:8000` with
`VITE_API_URL=http://127.0.0.1:8000/api`. The backend only allows the
origin in its `FRONTEND_URL`, so run the dev server on port 4173
(`npm run dev -- --port 4173 --host 127.0.0.1`).

## Build

```bash
VITE_API_URL=https://api.example.com/api npm run build
```

A production build **fails loudly without `VITE_API_URL`**
(see `vite.config.js`). `npm run lint` must be green.

## Notes

- Auth is owned by one implementation only: `UserProvider` context +
  `useAuthHook`. Seller auth is separate (`useSellerAuth`, its own token).
- Live prices use smart polling (20s) on the auction detail page —
  Reverb is off on the server by default.
- No business contact details are hard-coded: contact numbers come
  from `GET v1/hero-section/show` where available.
