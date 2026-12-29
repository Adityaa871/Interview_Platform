<h1 align="center">✨ CodeRound ✨</h1>

![Demo App](/frontend/public/screenshot-for-readme.png)

✨ Highlights:

- 🧑‍💻 VSCode-Powered Code Editor
- 🔐 Authentication via Clerk
- 🎥 1-on-1 Video Interview Rooms
- 🧭 Dashboard with Live Stats
- 🔊 Mic & Camera Toggle, Screen Sharing & Recording
- 💬 Real-time Chat Messaging
- ⚙️ Secure Code Execution in Isolated Environment
- 🎯 Auto Feedback — Success / Fail based on test cases
- 🎉 Confetti on Success + Notifications on Fail
- 🧩 Practice Problems Page (solo coding mode)
- 🔒 Room Locking — allows only 2 participants
- 🧠 Background Jobs with Inngest (async tasks)
- 🧰 REST API with Node.js & Express
- ⚡ Data Fetching & Caching via TanStack Query
- 🤖 CodeRabbit for PR Analysis & Code Optimization
- 🧑‍💻 Git & GitHub Workflow (branches, PRs, merges)
- 🚀 Deployment on Sevalla (free-tier friendly)

---

## 🧪 .env Setup

### Backend (`/backend`)

```bash
PORT=3000
NODE_ENV=development

DB_URL=your_mongodb_connection_url

INNGEST_EVENT_KEY=your_inngest_event_key
INNGEST_SIGNING_KEY=your_inngest_signing_key

STREAM_API_KEY=your_stream_api_key
STREAM_API_SECRET=your_stream_api_secret

CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key

CLIENT_URL=http://localhost:5173
```

### Frontend (`/frontend`)

```bash
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key

VITE_API_URL=http://localhost:3000/api

VITE_STREAM_API_KEY=your_stream_api_key
```

---

## 🔧 Run the Backend

```bash

cd backend
npm install
npm run dev
```

---

## 🔧 Run the Frontend

```
bash
cd frontend
npm install
npm run dev
```

## Run the local code runner

With Docker Desktop running its Linux engine, run `.\setup-piston.ps1` in PowerShell from the project root. It starts Piston on loopback, installs the pinned JavaScript, Python and Java runtimes, and executes a sample in each. Runtime packages persist in a named Docker volume. The backend defaults to `http://127.0.0.1:2000/api/v2`. To use an authorized remote runner, configure `PISTON_API_URL` and the provider's full `PISTON_AUTHORIZATION` header value on the backend.

## Sync users and interview rooms

For local Inngest jobs, start the backend with `INNGEST_DEV=1` and point the Inngest Dev Server to `http://localhost:3000/api/inngest`. In deployment, connect Clerk's user creation and deletion webhooks to the Inngest environment synced with the backend. The API can also provision a missing authenticated user from Clerk on first use. Enable Chat and Video in the same Stream application. Recording requires the Stream recording entitlement and the call user's recording permissions.

Both participants can edit the same room document. Each language has its own draft stored with the MongoDB session.
