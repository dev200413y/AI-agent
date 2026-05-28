# EveryAgent AI

Affordable AI operations agents for multilingual calls, chat, support, campaigns, and team handoffs.

## What it demonstrates

- AI call-agent conversation simulator
- Omnichannel automation flow builder
- Business knowledge setup
- CRM-style lead tracking
- Global multilingual positioning with affordable plans for local businesses

## Run locally

```bash
npm install
npm run api
npm run dev
```

Frontend runs on `http://localhost:5173` and backend runs on `http://localhost:4000`.

## Backend API

The local backend now exposes workspace-ready endpoints for:

- `GET /api/health`
- `GET /api/auth/session`
- `POST /api/auth/demo-login`
- `POST /api/auth/logout`
- `GET /api/workspace`
- `PATCH /api/workspace`
- `GET /api/workspace/bootstrap`
- `GET/POST/PATCH/DELETE /api/leads`
- `GET/POST/PATCH/DELETE /api/agents`
- `GET/POST/PATCH/DELETE /api/campaigns`
- `GET/POST/PATCH /api/calls`
- `GET/POST/PATCH/DELETE /api/workflows`
- `GET/POST/PATCH /api/organization`
- `GET /api/analytics`

The backend is still using local JSON storage in [server/db.json](/C:/Users/varsh/OneDrive/Documents/ai automation agents/server/db.json), but the route structure is now ready to swap to Firebase, Postgres, or another persistent store.

## Firebase mode

The app runs in local JSON API mode by default. To use Firebase Auth/Firestore-ready storage:

1. Create a Firebase project.
2. Enable Authentication providers such as Google or email/password.
3. Create a Firestore database.
4. Copy `.env.example` to `.env.local`.
5. Fill the Firebase web app keys and set:

```bash
VITE_USE_FIREBASE=true
```

Restart `npm run dev`. The workflow board will seed and save cards in Firestore under `workspaces/demo-workspace`.

## Product direction

Start with a clinic, coaching center, shop, or service business demo. Connect one messaging channel first, then add calling, support, campaigns, and team handoff integrations.
