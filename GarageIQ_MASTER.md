# GarageIQ UAE — Master Specification Index

**Read this file at the start of every task.** It routes you to the eight canonical specs below. Treat them as source of truth; do not contradict them without explicit user approval.

**Product:** GarageIQ UAE — mobile-first PWA for AI-powered garage discovery (UAE market, customer-facing MVP only).

**MVP boundaries (all specs):** No garage-side portal, no public admin UI, no monetisation endpoints, no native app. Admin is internal-only. When specs conflict on product scope, **PRD wins**; on architecture, **SAD wins**; on contracts, **API + DBS win**; on behaviour, **Ranking + AI + UIUX** apply within PRD/SAD.

---

## Canonical specs (8 files)

| # | File | Version | Read when you are… |
|---|------|---------|-------------------|
| 1 | [GarageIQ_PRD_v1.1.md](./GarageIQ_PRD_v1.1.md) | v1.1 | Defining scope, features, users, MVP vs post-MVP, success metrics, risks |
| 2 | [GarageIQ_SAD_v1.2.md](./GarageIQ_SAD_v1.2.md) | v1.2 | Designing or changing system topology, services, data flows, infra, auth, jobs |
| 3 | [GarageIQ_API_v1.1.md](./GarageIQ_API_v1.1.md) | v1.1 | Implementing or calling HTTP endpoints, request/response shapes, errors, pagination |
| 4 | [GarageIQ_DBS_clean_v1.1.md](./GarageIQ_DBS_clean_v1.1.md) | v1.1 | Modelling tables, migrations, PostGIS/pgvector, relationships, AI versioning |
| 5 | [GarageIQ_UIUX_v1.1.md](./GarageIQ_UIUX_v1.1.md) | v1.1 | Building UI screens, components, trust chips, PWA UX, cold-start states |
| 6 | [GarageIQ_EngStandards_v1.1.md](./GarageIQ_EngStandards_v1.1.md) | v1.1 | Writing any code — stack, typing, monorepo layout, LLM logging, DB conventions |
| 7 | [GarageIQ_Ranking_v1.1.md](./GarageIQ_Ranking_v1.1.md) | v1.1 | Search, retrieval, ranking, location resolution, trust scoring in results |
| 8 | [GarageIQ_AI_v1.1.md](./GarageIQ_AI_v1.1.md) | v1.1 | Enrichment pipelines, LLM providers, schemas, confidence, live query resolution |

---

## Default reading order

1. **GarageIQ_PRD_v1.1.md** — *what* we build and for whom  
2. **GarageIQ_SAD_v1.2.md** — *how* the system is shaped  
3. Task-specific depth (open only what you need):
   - Backend/API work → **API** + **DBS** + **EngStandards**
   - Search/results → **Ranking** (+ **AI** if query understanding)
   - Frontend/PWA → **UIUX** + **API** (contracts) + **EngStandards**
   - Pipelines/enrichment → **AI** + **DBS** + **SAD** §5.6  
4. **GarageIQ_EngStandards_v1.1.md** — before committing implementation choices

---

## Quick reference by concern

| Concern | Primary doc | Also check |
|---------|-------------|------------|
| MVP feature in/out | PRD §9–10 | SAD, UIUX |
| PWA / Next.js client | SAD §5.1, EngStandards | UIUX |
| Supabase / PostgreSQL | DBS, SAD §5.3 | EngStandards |
| Customer API surface | API | DBS (entities), EngStandards |
| Semantic / vector search | DBS, Ranking, SAD §5.4 | AI |
| Trust & cold-start UI | UIUX, PRD §11.5 | Ranking, AI |
| Groq / Claude / Gemini routing | AI, EngStandards | SAD §5.6 |
| Celery workers (no FastAPI HTTP) | EngStandards, SAD | AI |
| Admin (internal) | SAD §5.7, API (admin guard) | PRD (out of customer MVP) |

---

## Agent workflow (every run)

1. Read **this file** (GarageIQ_MASTER.md).  
2. Skim **PRD** §1 and §9 if the task touches product scope.  
3. Open the **task-specific** rows from the table above; cite section numbers when proposing changes.  
4. Align implementation with **EngStandards** (types, monorepo, logging).  
5. If a spec is silent, ask the user — do not invent monetisation, garage portal, or native-app behaviour.

---

## Supplementary docs (not in the 8)

Use only when relevant; they do not override the canonical eight.

| File | Use for |
|------|---------|
| [docs/PROTOTYPE_MAPPING.md](./docs/PROTOTYPE_MAPPING.md) | Stitch prototype → screen mapping |
| [docs/design-system-light.md](./docs/design-system-light.md) | Light theme tokens/components |
| [docs/design-system-dark.md](./docs/design-system-dark.md) | Dark theme tokens/components |

---

## Version note

Keep filenames as listed. If a spec is superseded, update this index and the Cursor rule together.
