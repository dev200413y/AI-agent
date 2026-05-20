# BhashaAgent AI

AI operations agent MVP for India-first multilingual calls, chat, support, campaigns, and team handoffs.

## What it demonstrates

- AI call-agent conversation simulator
- Omnichannel automation flow builder
- Business knowledge setup
- CRM-style lead tracking
- India-first multilingual positioning

## Run locally

```bash
npm install
npm run api
npm run dev
```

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
