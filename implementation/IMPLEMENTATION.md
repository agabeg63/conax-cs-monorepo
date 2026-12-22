# Implementation

Index of implementation phases for Conax. Product direction and principles live in `../PLAN.md`; this folder turns them into buildable steps.

## Domains

| Domain | What it is | Owner of content | Introduced in |
|---|---|---|---|
| Category | A type of social anxiety (e.g. performance anxiety, fear of judgement) | Admin / seed data | Phase 1 |
| Article | Material from an external source, attributed and linked | Admin / seed data | Phase 1 |
| User | Account, auth, author identity | The user | Phase 2 |
| Blog | Post written by a platform user | The user | Phase 3 |
| Concern / AI | User concern input, AI reflection, recommendations, experiments | The user | Later |

## Phases

| Phase | File | Status |
|---|---|---|
| 1 — Categories + Articles | [phase-1.md](phase-1.md) | Not started |
| 2 — Users + Auth | _to be written_ | — |
| 3 — Blogs | _to be written_ | — |
| Later — Concerns + AI | _to be written_ | — |

Cross-cutting tracks (run alongside the phases):

| Track | File | Status |
|---|---|---|
| Infrastructure — dev (GCP) + prod (AWS) | [infra.md](infra.md) | Not started |
| DevOps learning roadmap | [devops-roadmap.md](../study/devops-roadmap.md) | In progress (stage 1) |

## Conventions for every phase

- Each phase file lists: goal, scope / out of scope, data model, API, frontend, tasks, acceptance criteria, and what to learn.
- A phase is done only when it meets the "Definition of done" in `PLAN.md` §5.
- Update the status column above when a phase starts and finishes.
- Record notable decisions as ADRs in `docs/adr/` (see `PLAN.md` §6).

## Stack (current)

- `conax-cs-be` — NestJS + Prisma + PostgreSQL (`docker-compose.yml` runs Postgres 18)
- `conax-cs-fe` — Next.js (App Router)
