# AIHub – AI Agents Discovery Platform  
## Production-Ready Architecture

**Tech Stack:** Next.js (App Router) · TypeScript · Tailwind CSS · Clerk · Firebase Firestore · Google Gemini API · D3.js · Framer Motion

---

## 1. Folder Structure

```
AIHub/
├── .env.local                    # Environment variables (gitignored)
├── .env.example                  # Example env template
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── firebase.json                 # Firebase config (optional: hosting)
├── firestore.rules               # Firestore security rules
├── firestore.indexes.json        # Composite indexes
├── ARCHITECTURE.md               # This document
│
├── public/
│   ├── favicon.ico
│   └── images/                   # Static assets
│
├── src/
│   ├── app/                      # App Router
│   │   ├── layout.tsx            # Root layout (ClerkProvider)
│   │   ├── page.tsx              # Home (D3 network)
│   │   ├── globals.css
│   │   ├── not-found.tsx
│   │   ├── error.tsx
│   │   ├── loading.tsx
│   │   │
│   │   ├── (auth)/               # Auth group
│   │   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   │   └── sign-up/[[...sign-up]]/page.tsx
│   │   │
│   │   ├── (marketing)/          # Public marketing
│   │   │   └── about/page.tsx
│   │   │
│   │   ├── discover/             # Marketplace
│   │   │   ├── page.tsx
│   │   │   └── [agentId]/page.tsx
│   │   │
│   │   ├── search/               # Gemini-powered search
│   │   │   └── page.tsx
│   │   │
│   │   ├── chat/                 # AI assistant
│   │   │   └── page.tsx
│   │   │
│   │   ├── dashboard/            # Developer dashboard (protected)
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── agents/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── new/page.tsx
│   │   │   │   └── [agentId]/edit/page.tsx
│   │   │   └── analytics/
│   │   │       └── page.tsx      # D3 analytics
│   │   │
│   │   ├── favorites/            # User favorites (protected)
│   │   │   └── page.tsx
│   │   │
│   │   └── api/                  # API routes
│   │       ├── agents/
│   │       │   ├── route.ts      # GET list, POST create
│   │       │   └── [agentId]/
│   │       │       ├── route.ts  # GET, PATCH, DELETE
│   │       │       ├── reviews/route.ts
│   │       │       └── favorite/route.ts
│   │       ├── search/route.ts   # Gemini semantic search
│   │       ├── chat/route.ts     # Gemini chat stream
│   │       ├── voice/route.ts    # Voice command → intent (optional server)
│   │       └── webhooks/
│   │           └── clerk/route.ts
│   │
│   ├── components/
│   │   ├── ui/                   # Primitives (Button, Card, Input, etc.)
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── VoiceNav.tsx      # Web Speech API wrapper
│   │   ├── agents/
│   │   │   ├── AgentCard.tsx
│   │   │   ├── AgentGrid.tsx
│   │   │   ├── AgentDetail.tsx
│   │   │   └── AgentForm.tsx     # Submit/edit form
│   │   ├── search/
│   │   │   ├── SearchBar.tsx
│   │   │   └── SearchResults.tsx
│   │   ├── chat/
│   │   │   ├── ChatWindow.tsx
│   │   │   ├── MessageList.tsx
│   │   │   └── ChatInput.tsx
│   │   ├── dashboard/
│   │   │   ├── StatsCards.tsx
│   │   │   └── AgentTable.tsx
│   │   ├── reviews/
│   │   │   ├── ReviewList.tsx
│   │   │   └── ReviewForm.tsx
│   │   ├── favorites/
│   │   │   └── FavoriteButton.tsx
│   │   └── viz/                  # D3 visualizations
│   │       ├── AgentNetworkGraph.tsx
│   │       └── AnalyticsCharts.tsx
│   │
│   ├── lib/
│   │   ├── firebase/
│   │   │   ├── client.ts         # Firebase app init
│   │   │   ├── firestore.ts      # Helpers & collections
│   │   │   └── admin.ts         # Server-side Firebase Admin (optional)
│   │   ├── gemini/
│   │   │   ├── client.ts         # Gemini SDK init
│   │   │   └── prompts.ts        # Search & chat prompts
│   │   ├── clerk.ts              # Clerk helpers
│   │   ├── utils.ts              # cn(), formatters
│   │   └── constants.ts
│   │
│   ├── hooks/
│   │   ├── useAgents.ts
│   │   ├── useAgent.ts
│   │   ├── useFavorites.ts
│   │   ├── useReviews.ts
│   │   ├── useVoiceNav.ts        # Web Speech API
│   │   └── useDebounce.ts
│   │
│   ├── store/                    # State (Zustand or Context)
│   │   ├── favorites-store.ts
│   │   ├── chat-store.ts
│   │   └── voice-store.ts
│   │
│   ├── types/
│   │   ├── agent.ts
│   │   ├── review.ts
│   │   ├── user.ts
│   │   └── api.ts
│   │
│   └── styles/
│       └── (optional overrides)
```

---

## 2. Page Structure

| Route | Purpose | Auth | Key Components |
|-------|--------|------|----------------|
| `/` | Home: D3 agent network + CTA | Public | `AgentNetworkGraph`, `Header`, `Footer` |
| `/sign-in`, `/sign-up` | Clerk auth | Public | Clerk components |
| `/about` | Marketing | Public | Marketing content |
| `/discover` | Marketplace list/filter | Public | `AgentGrid`, `SearchBar`, filters |
| `/discover/[agentId]` | Agent detail + reviews | Public | `AgentDetail`, `ReviewList`, `ReviewForm`, `FavoriteButton` |
| `/search` | Gemini semantic search | Public | `SearchBar`, `SearchResults` |
| `/chat` | AI assistant chat | Optional | `ChatWindow`, `MessageList`, `ChatInput` |
| `/dashboard` | Developer hub | Protected | `Sidebar`, `StatsCards` |
| `/dashboard/agents` | My agents list | Protected | `AgentTable` |
| `/dashboard/agents/new` | Submit agent | Protected | `AgentForm` |
| `/dashboard/agents/[agentId]/edit` | Edit agent | Protected | `AgentForm` |
| `/dashboard/analytics` | D3 analytics | Protected | `AnalyticsCharts` |
| `/favorites` | User favorites | Protected | `AgentGrid` (filtered) |

**Route groups:** `(auth)`, `(marketing)` for layout without URL segment.

---

## 3. API Routes

| Method | Path | Description |
|--------|------|-------------|
| **Agents** | | |
| GET | `/api/agents` | List agents (query: `?q=`, `?category=`, `?sort=`, `?limit=`, `?cursor=`) |
| POST | `/api/agents` | Create agent (auth; body: agent payload) |
| GET | `/api/agents/[agentId]` | Get single agent |
| PATCH | `/api/agents/[agentId]` | Update agent (owner only) |
| DELETE | `/api/agents/[agentId]` | Delete agent (owner only) |
| GET | `/api/agents/[agentId]/reviews` | List reviews (paginated) |
| POST | `/api/agents/[agentId]/reviews` | Add review (auth) |
| POST | `/api/agents/[agentId]/favorite` | Toggle favorite (auth) |
| **Search** | | |
| POST | `/api/search` | Semantic search via Gemini (body: `{ query }`) → returns agent IDs + snippets |
| **Chat** | | |
| POST | `/api/chat` | Gemini chat (stream); body: `{ messages }` |
| **Voice** | | |
| POST | `/api/voice` | Optional: process voice transcript → intent/command (e.g. “go to discover”) |
| **Webhooks** | | |
| POST | `/api/webhooks/clerk` | Clerk user sync (create/update/delete user in Firestore if needed) |

**Conventions:**  
- Use `NextResponse.json()` and consistent error shape `{ error: string, code?: string }`.  
- Validate auth with Clerk `auth()` in protected routes.  
- Rate-limit `/api/search` and `/api/chat` (e.g. Upstash or Vercel).

---

## 4. Firestore Schema

### Collections

**`agents`** (document ID = agent slug or generated ID)

```ts
{
  id: string;
  name: string;
  slug: string;              // unique, for URLs
  description: string;
  longDescription?: string;
  category: string;          // e.g. "productivity", "coding", "creative"
  tags: string[];
  creatorId: string;        // Clerk userId
  creatorName: string;
  creatorEmail?: string;
  logoUrl?: string;
  websiteUrl?: string;
  apiDocsUrl?: string;
  rating: number;            // 0–5, computed
  reviewCount: number;
  favoriteCount: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  status: "draft" | "published";
}
```

**Composite indexes:**  
`(status, category, updatedAt)`, `(status, rating DESC)`, `(creatorId, createdAt)`.

---

**`reviews`** (subcollection under `agents/{agentId}/reviews`, or top-level with `agentId`)

Top-level recommended for easier querying:

```ts
// Collection: reviews
{
  id: string;
  agentId: string;
  userId: string;
  userName: string;
  userImageUrl?: string;
  rating: number;            // 1–5
  title?: string;
  body: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

**Indexes:** `(agentId, createdAt DESC)`.

---

**`favorites`** (user-scoped)

```ts
// Collection: favorites
// Document ID: userId (one doc per user) or userId_agentId for per-item
// Option A: favorites/{userId} with map: { [agentId]: true }
{
  userId: string;
  agentIds: string[];        // or map structure
  updatedAt: Timestamp;
}
// Option B: favorites as collection with doc id = userId_agentId
{
  userId: string;
  agentId: string;
  createdAt: Timestamp;
}
```

Use **Option B** for scalable “check if favorited” and list favorites.  
**Index:** `(userId, createdAt DESC)`.

---

**`users`** (optional; for profile from Clerk webhook)

```ts
{
  id: string;                // Clerk userId
  email: string;
  name: string;
  imageUrl?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

---

**`chat_sessions`** (optional; persist chat per user)

```ts
{
  id: string;
  userId: string;
  title: string;
  messages: Array<{ role: "user"|"model"; content: string }>;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

---

## 5. Component Hierarchy

```
App (layout)
├── ClerkProvider
│   └── RootLayout
│       ├── Header
│       │   ├── Logo
│       │   ├── Nav (Discover, Search, Chat, Dashboard, Favorites)
│       │   └── VoiceNav (mic button + feedback)
│       ├── {children} (page content)
│       └── Footer
│
├── HomePage
│   ├── Hero
│   └── AgentNetworkGraph (D3 force / graph)
│
├── DiscoverPage
│   ├── SearchBar
│   ├── Filters (category, sort)
│   └── AgentGrid
│       └── AgentCard[] (FavoriteButton, rating)
│
├── DiscoverAgentPage
│   ├── AgentDetail
│   ├── ReviewList
│   ├── ReviewForm (if signed in)
│   └── FavoriteButton
│
├── SearchPage
│   ├── SearchBar (submits to /api/search)
│   └── SearchResults (Gemini-powered list)
│
├── ChatPage
│   └── ChatWindow
│       ├── MessageList
│       └── ChatInput
│
├── DashboardLayout
│   ├── Sidebar (Agents, Analytics)
│   └── {children}
│       ├── DashboardHome (StatsCards)
│       ├── AgentTable / AgentForm
│       └── AnalyticsCharts (D3)
│
└── FavoritesPage
    └── AgentGrid (filtered by favorites)
```

**Shared:** `VoiceNav` in layout for global voice commands (e.g. “go to discover”, “search for coding agents”).

---

## 6. Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT (React)                           │
│  Pages → Components → Hooks (useAgents, useFavorites, useVoice)  │
│       → Store (Zustand: favorites, chat, voice state)             │
└───────────────────────────┬─────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│  Next.js API  │   │    Clerk      │   │  Web Speech   │
│  /api/*       │   │  (auth)       │   │  API (voice)  │
└───────┬───────┘   └───────────────┘   └───────┬───────┘
        │                                         │
        ├──────────────┬──────────────────────────┤
        ▼              ▼                          ▼
┌───────────────┐  ┌───────────────┐      Intent → router
│  Firestore    │  │  Google       │      (e.g. navigate)
│  (CRUD)       │  │  Gemini API   │
└───────────────┘  └───────────────┘
```

- **Read agents:** Page/hook → `GET /api/agents` or direct Firestore (client SDK) with security rules.  
- **Write agents/reviews/favorites:** Always via API or Firestore from client with rules enforcing `request.auth.uid`.  
- **Search:** Client → `POST /api/search` → Gemini (embed/query) → map to agent IDs → fetch agent docs from Firestore or API.  
- **Chat:** Client → `POST /api/chat` → Gemini stream → SSE or streaming response to UI.  
- **Voice:** Browser Web Speech API → transcript → optional `POST /api/voice` for intent or client-side intent → Next.js `router.push()`.

---

## 7. State Management Strategy

| State | Where | Notes |
|-------|--------|------|
| **Server state (agents, reviews)** | React Query (TanStack Query) or SWR | Cache, refetch, pagination; keys: `agents`, `agent/[id]`, `reviews/[agentId]`. |
| **Auth** | Clerk (React context) | `useUser()`, `useAuth()`. |
| **Favorites** | Zustand + Firestore | Local store for instant UI; sync with Firestore in background; hydrate from API on load. |
| **Chat messages** | Zustand or React state | Current session messages; optional persist to Firestore. |
| **Voice** | Zustand or React state | Listening flag, last transcript, intent. |
| **UI (modals, sidebar)** | React state or Zustand | Minimal global UI state. |

**Principles:**  
- Server state in React Query; avoid duplicating in global store.  
- Optimistic updates for favorites (toggle in Zustand + API call).  
- Persist only what’s needed: favorites and optional chat in Firestore.

---

## 8. Deployment Plan

| Concern | Choice | Notes |
|--------|--------|--------|
| **Hosting** | Vercel | Native Next.js; serverless API routes. |
| **Auth** | Clerk | Hosted; configure production instance and env vars. |
| **Database** | Firebase (Firestore) | Same project for dev/staging; optional separate project for prod. |
| **API keys** | Env vars | `GEMINI_API_KEY`, `NEXT_PUBLIC_FIREBASE_*`, `NEXT_PUBLIC_CLERK_*`, `CLERK_SECRET_KEY` in Vercel. |
| **CI/CD** | Vercel Git integration | Deploy on push to `main`; preview for PRs. |
| **Security** | Firestore rules, API auth | Validate Clerk JWT in API routes; Firestore rules by `request.auth.uid`. |
| **Rate limiting** | Vercel / Upstash | Apply to `/api/search` and `/api/chat`. |
| **Monitoring** | Vercel Analytics, Sentry | Errors and performance. |
| **Feature flags** | Optional (e.g. Vercel Edge Config) | For voice nav, beta features. |

**Checklist:**  
1. Set production env in Vercel.  
2. Deploy Firestore rules and indexes.  
3. Configure Clerk production keys and redirect URLs.  
4. Enable CORS if needed for custom domains.  
5. Add rate limiting and error tracking.  
6. Document runbook for rollback and env rotation.

---

## Summary

- **Modular:** Features split by route, component folder, and API route.  
- **Scalable:** Firestore indexes and pagination; serverless API; optional Firebase Admin for heavy server logic.  
- **Secure:** Clerk for auth; Firestore rules; no API keys on client except public Clerk and Firebase config.  
- **DX:** TypeScript end-to-end; shared types in `types/`; hooks and lib for reuse.

Use this as the single source of truth for implementing AIHub.
