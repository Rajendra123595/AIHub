# AIHub Feature Roadmap

Status of the 10 core features and animation stack.

---

## 1. Gamified AI Playground (Core Feature)

**Status: Done**

- **Location:** `/playground`, `src/components/playground/`
- **Features:** Goal selection (e.g. "Create YouTube video", "Build startup"), Gemini-suggested tool sequence, animated pipeline (Framer Motion), click to explore agents, XP for discovery, progress bar, achievement badges.
- **Flow:** User picks goal → AI suggests tools (e.g. Script → Thumbnail → Video → Voice) → pipeline displayed → click tool → agent page; earn XP and badges.

---

## 2. 3D AI Universe (Homepage)

**Status: Done**

- **Location:** Homepage `src/app/page.tsx`, `src/components/viz/AIUniverse*.tsx`
- **Tech:** Three.js (no R3F), OrbitControls.
- **Features:** Agents = glowing planets, grouped by category (galaxies), slow galaxy rotation, zoom/rotate, click planet → agent page, starfield background animation.

---

## 3. AI Knowledge Graph

**Status: Partial**

- **Location:** `src/components/viz/AgentNetworkGraph.tsx` (D3 force graph on homepage or discover).
- **Current:** Nodes = agents, force layout, hover tooltips, click → agent page.
- **To enhance:** Links from shared tags/categories (not just force links), node “pulse” (neuron-like) animation, optional dedicated `/graph` page.

---

## 4. AI Workflow Simulator

**Status: Not started**

- **Planned:** D3 nodes + arrows, animate “data flow” between nodes, let users build custom workflows by selecting agents (e.g. Prompt → ChatGPT → Midjourney → Runway).
- **Suggested route:** `/workflow` or integrate into Playground.

---

## 5. Voice + AI Interaction

**Status: Done**

- **Location:** `src/components/layout/VoiceNav.tsx`, search/chat integration.
- **Features:** Web Speech API, voice search (“Find AI tools for marketing”), animated mic indicator, speech → AI search query.

---

## 6. AI Trend Analytics

**Status: Done**

- **Location:** `/dashboard/analytics`, `src/components/viz/AnalyticsCharts.tsx`
- **Charts:** Top agents bar chart, category distribution pie chart, agent popularity/trend line chart (D3), Firestore-backed.

---

## 7. AI Agent Battle Arena

**Status: In progress**

- **Planned route:** `/arena`
- **Features:** Select two agents, animated radar chart (rating, popularity, capabilities), side-by-side comparison.

---

## 8. AI Discovery Quest

**Status: In progress**

- **Planned route:** `/quests`
- **Features:** Quests (e.g. “Discover 3 AI writing tools”), track progress, animated badges and XP rewards, ties to playground/favorites discovery.

---

## 9. AI Ecosystem Heatmap

**Status: Not started**

- **Planned:** D3 heatmap of AI category density, Firestore data, animated color transitions.

---

## 10. AI Prompt Playground

**Status: Not started**

- **Planned:** User enters prompt (e.g. “Generate startup idea”) → send to Gemini → show AI-suggested tools visually; distinct from pipeline playground (focus on prompt testing across tools).

---

## Animation Stack

| Stack    | Use in AIHub                          |
|----------|----------------------------------------|
| Three.js | 3D universe (planets, starfield)      |
| D3.js    | Graphs, analytics, network, (radar)    |
| Framer Motion | Playground, UI, badges, pipelines |
| GSAP     | Optional: cinematic transitions       |

---

## Summary

- **Done:** Playground, 3D Universe, Voice, Analytics.
- **In progress:** Battle Arena, Discovery Quest; Knowledge Graph (enhancement).
- **Planned:** Workflow Simulator, Heatmap, Prompt Playground.

Result: AIHub as an AI discovery game with 3D universe, workflow ideas, voice, knowledge graph, and gamified quests.
