# AIHub – AI Agents Discovery Platform

Production-ready architecture for an AI agent marketplace with Next.js (App Router), TypeScript, Tailwind, Clerk, Firebase Firestore, Google Gemini, D3.js, and Framer Motion.

## Quick start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Environment**
   - Copy `.env.example` to `.env.local` in the project root (same folder as `package.json`)
   - Fill in Clerk, Firebase, and `GEMINI_API_KEY`
   - Use **exactly** these names: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`
   - No quotes around values; no trailing spaces. Restart the dev server after changing env.

3. **Run**
   ```bash
   npm run dev
   ```

4. **Firebase**
   - Create a Firebase project and enable Firestore
   - Deploy rules: `firebase deploy --only firestore:rules`
   - Deploy indexes: `firebase deploy --only firestore:indexes`

## Architecture

See **[ARCHITECTURE.md](./ARCHITECTURE.md)** for:

- Folder structure
- Page and API routes
- Firestore schema and indexes
- Component hierarchy
- Data flow and state management
- Deployment plan

## Features

- **Discover** – Browse and filter AI agents
- **Search** – Gemini-powered semantic search
- **Chat** – AI assistant (Gemini)
- **Voice** – Web Speech API for “go to discover”, “search”, etc.
- **Dashboard** – Submit and manage agents, D3 analytics
- **Favorites** – Per-user favorites in Firestore
- **Reviews** – Ratings and reviews per agent

## Tech stack

- Next.js 14 (App Router), TypeScript, Tailwind CSS
- Clerk (auth), Firebase Firestore (data), Google Gemini (search + chat)
- D3.js (homepage network graph, analytics), Framer Motion (optional animations)
- TanStack Query, Zustand

## License

Private / MIT as needed.
