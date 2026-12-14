# Resume: NEPLA section (Week 7 draft)

Source: the ~490 commits authored as aga@nepla.ai in this repo (Dec 2025 – Dec 2026), 223 distinct Jira tickets, and the task notes in `.claude/tasks/`. Work from Sep 2024 – Dec 2025 isn't in this repo, so the existing bullets for that period are kept (merged and tightened), not verified.

---

**Software Engineer (Fullstack)**
**NEPLA (네플라)** — Seoul, South Korea · Sep 2024 – Present
*Korean legal-knowledge platform (legal wiki, case law, expert profiles)*

- Built and launched the responsive **mobile web experience** for *nepla.ai*, then owned end-to-end delivery of **220+ feature and QA tickets (~490 commits)** across a **Next.js / React** frontend and **NestJS / Prisma / PostgreSQL** backend, working directly with designers, QA and the CTO.
- Built a **content-based expert search** (name resolution plus weighted scoring over wiki and article content) and cut the wiki content lookup from **3.5 s to 240 ms (~14×)** by rewriting an `OR` query into `UNION` branches that use **pg_bigm GIN indexes**; shipped behind a **feature flag** with PostgreSQL integration tests and a 38-case staging QA run.
- **Re-architected the account model** for a new membership policy: organization and membership tables with SQL migrations and a backfill of existing institutions, certification-derived permission flags in NestJS **role guards** (replacing a single account-type column), and a **token-based organization invitation** flow.
- Implemented **authentication**, including login, signup and **social login (Google, Kakao, Naver OAuth)**; audited all 7 login paths and hardened them with password-policy and reuse checks, re-authentication before account deletion, and **server-only AES key handling** that fails closed when keys are missing.
- Improved **SEO and Core Web Vitals (LCP, CLS, INP)** by server-rendering home and wiki content for crawlable first paint, fixing `og:url` and share metadata, and converting image assets to **WebP (10.1 MB → 2.9 MB, −72%)**.
- Optimized **backend APIs**: replaced per-card like lookups with a **batched 2-query endpoint (N+1 removed)**, added tiered **response caching** (60 s to daily) on blog and wiki endpoints, made likes idempotent with a **unique index**, and set per-environment SSR fetch timeouts.
- Delivered core product features on PC and mobile: **expert profile pages** with CRUD for 6 profile sections, a **role-based onboarding flow** for 4 expert types with live progress tracking, in-content **consultation bars** that turn readers into expert inquiries, and a **GEO service landing page** on a new subdomain (*link.nepla.ai*).
- Wrote the team's **frontend engineering rules** (CSS Modules placement, design tokens, React state over DOM APIs), led a **zero-visual-change CSS token refactor**, added **40 Jest unit and integration test files**, and set up **AI-assisted workflows (Claude Code skills)** that take tickets from bug analysis to PR review.

**Tech Stack:** TypeScript, React, Next.js, NestJS, Prisma ORM, PostgreSQL (pg_bigm), Jest, CSS Modules, Claude Code

---

## Decisions (what to keep vs. add)

- **Kept and merged:** mobile web launch (now bullet 1), SEO/CWV (now with concrete actions and a number), backend optimization (now with concrete actions), auth (now with the OAuth providers and the hardening work).
- **Dropped:** "Collaborated cross-functionally to deliver production-ready features". It has no outcome; the collaboration is folded into bullet 1.
- **New from commits (most important first):** expert search with the 14× number (strongest bullet: system design + DB performance + measured result), the membership/RBAC re-architecture (backend design and data migration), product features, engineering practice.
- **Not claimed:** expert search being live in prod (the flag is still off in stg/prod), LCP/INP numbers (none measured in this repo). If you have CWV before/after numbers from the earlier repos, add them to bullet 5.

## To fit one page (the CV is now 2 pages)

1. **Awards:** compress to 2 lines, e.g. "IMO Honorable Mention (2017, 2018); Bronze medals at APMO 2016, BMO 2017, IZhO 2018; National Olympiad 2nd/3rd place (2017, 2018)."
2. **OnSquare:** keep 3 bullets (type system, comparators, legacy refactor); drop "Worked across system logic…" and merge Looina into the first bullet.
3. **MVL Lab:** 2 bullets (classification with RF/CNN/XGBoost; AGNet black-hole mass estimation).
4. **Education:** drop the Math Courses line, or shorten the coursework line.
5. **Skills:** update to match the NEPLA stack, e.g. "Languages: TypeScript, JavaScript, Python, C++, SQL · Frontend: React, Next.js · Backend: NestJS, Prisma, PostgreSQL · Testing: Jest · ML: PyTorch".
