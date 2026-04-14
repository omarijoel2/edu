# Education Integrity & Capacity Intelligence Layer (EICIL)

## Overview

A production-grade Education Intelligence platform for Kenya's Ministry of Education covering 11 intelligence modules for enrollment integrity, anomaly detection, attrition tracking, infrastructure capacity, ghost school/learner detection, funding alignment, cross-system reconciliation, university placement, skills-workforce alignment, equity analysis, executive decision support, and audit/compliance.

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

| Module | Route | Description |
|--------|-------|-------------|
| 01 | `/enrollment` | Enrollment Integrity & Validation |
| 02 | `/attrition` | Attrition & Transition Intelligence |
| 03 | `/capacity` | Capacity Utilization & Infrastructure |
| 04 | `/ghost` | Ghost School & Learner Detection |
| 05 | `/funding` | Capitation & Funding Alignment |
| 06 | `/reconciliation` | Cross-System Reconciliation Engine |
| 07 | `/placement` | University Placement & Capacity Intelligence |
| 08 | `/skills` | Skills Demand & Workforce Alignment |
| 09 | `/equity` | Equity & Geographic Intelligence |
| 10 | `/executive` | Executive Decision Support & Briefing |
| 11 | `/audit` | Audit, Compliance & Investigation |

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/edu-intelligence run dev` — run frontend locally
