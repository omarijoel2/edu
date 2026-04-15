# Education Integrity & Capacity Intelligence Layer (EICIL)

## Overview

A production-grade Education Intelligence platform for Kenya's Ministry of Education covering intelligence modules for enrollment integrity, anomaly detection, attrition tracking, infrastructure capacity, ghost school/learner detection, funding alignment, cross-system reconciliation, university placement, skills-workforce alignment, equity analysis, executive decision support, audit/compliance, integration/data, MDM registry, and user identity management.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React + Vite (artifacts/edu-intelligence), Wouter routing, TanStack Query, shadcn/ui, Tailwind CSS
- **API framework**: Express 5 (artifacts/api-server)
- **Database**: PostgreSQL + Drizzle ORM (provisioned)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec at lib/api-spec/openapi.yaml)
- **Build**: esbuild (CJS bundle)

## Architecture

### Frontend (artifacts/edu-intelligence)
- Serves at `/` (root)
- Full dark-mode institutional design — deep navy/slate authority theme
- Sidebar navigation with all 11 modules grouped by category
- All pages connect to real API endpoints via Orval-generated React Query hooks

### Backend (artifacts/api-server)
- Serves at `/api`
- All 11 module route handlers with realistic seed data
- Routes: dashboard, enrollment, attrition, capacity, ghost, funding, reconciliation, placement, skills, equity, executive, audit

## Intelligence Modules

| Module | Route | Status | Description |
|--------|-------|--------|-------------|
| 01 | `/enrollment` | ✅ Complete | Enrollment Integrity & Validation — 7-tab UI, full CRUD |
| 02 | `/attrition` | ✅ Complete | Attrition & Transition Intelligence — 7-tab UI, full CRUD |
| 03 | `/capacity` | 🔲 Stub | Capacity Utilization & Infrastructure |
| 04 | `/ghost` | 🔲 Stub | Ghost School & Learner Detection |
| 05 | `/funding` | 🔲 Stub | Capitation & Funding Alignment |
| 06 | `/reconciliation` | 🔲 Stub | Cross-System Reconciliation Engine |
| 07 | `/placement` | ✅ Complete | University Placement & Capacity Intelligence — 9 sections incl. multi-cycle trends, county equity, demand heatmap |
| 08 | `/skills` | ✅ Complete | Skills Demand & Workforce Alignment — 9 sections: overview, gap, alignment, labour signals, output mapping, regional, forecast, scenarios, advisory |
| 09 | `/equity` | ✅ Complete | Equity & Geographic Intelligence — 6 sections: overview, geographic coverage, gender parity, resource distribution, disparity detection, intervention targeting. 6 API endpoints with 18-county ASAL-inclusive dataset. |
| 10 | `/executive` | ✅ Complete | Executive Decision Support & Briefing — 7 sections: overview, KPI layer (M01–M09), RAG alert feed, intelligence briefs, scenario workspace, cross-module synthesis, decision log with audit trail. 5 API endpoints. |
| 11 | `/audit` | 🔲 Stub | Audit, Compliance & Investigation |
| —  | `/admin` | ✅ Complete | User Management & Identity — 5 sections: overview (stats, role distribution, security indicators), user registry (31 users, searchable, PATCH lifecycle), roles/permissions (7 RBAC roles, session policies, sensitive module access), bulk onboarding (county + role + batch preview → confirm), auth event log (20 events, filterable by type/county). 6 API endpoints. |

## M02 Attrition Tabs & Endpoints
- Overview: Funnel chart (SVG trapezoid), Retention Trend, Top Hotspots
- Cohort Tracker: 15 cohorts with filterable level (P→JSS→Sec→Tert)
- Transition Rates: 28 records with deviation bars vs national average
- Hotspots: 12 risk regions with cause analysis
- Early Warnings: 8 schools + PATCH /api/attrition/early-warnings/:id/acknowledge (mutate)
- Gender Analysis: 13 GPI records with retention breakdown by gender
- School Risk Scores: 12 schools with risk tier, trend, intervention status

## Hook Naming Convention
- Orval generates: `useGetAttritionStats`, `useGetAttritionFunnel`, `useAcknowledgeEarlyWarning`
- Import from: `@workspace/api-client-react`
- After adding new endpoints: run codegen, then `cd lib/api-client-react && npx tsc -p tsconfig.json` to rebuild declarations

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/edu-intelligence run dev` — run frontend locally
