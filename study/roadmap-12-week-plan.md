# Comprehensive Fullstack Career Roadmap, AI Strategy & 10-Week Execution Blueprint

---

## Executive Summary & Background Evaluation

### Profile Strengths & Strategic Positioning
* **Mathematical & Algorithmic Pedigree:** International Mathematical Olympiad (IMO) Honorable Mention, National Math Olympiad medals, and a Computer Science & Engineering degree from UNIST. Algorithmic problem decomposition, logic proofs, and complex problem-solving are native skills.
* **Core High-Demand Tech Stack:** Production experience with modern web development tools: **TypeScript, React, Next.js, NestJS, Prisma ORM, and PostgreSQL**.
* **Systems & ML Depth:** Practical experience developing custom runtime type-system semantics at OnSquare and conducting machine learning/computer vision research (PyTorch, CNNs, Random Forests) at MVL Lab.

### Key Takeaway for the AI Era
You do not need to fear being replaced by AI tools. AI accelerates syntax generation, but high-paying roles increasingly require **systems architecture, logic verification, type safety, and problem decomposition**—areas where your mathematical background provides a significant competitive advantage.

---

## Part 1: The AI Era & Your 40-Year Career Outlook

### 1. The 40-Year Horizon: Why Software Engineering Isn't Going Away
* **The Jevons Paradox in Software:** When technology makes generating code cheaper and faster, demand for software does not shrink—it expands exponentially. Organizations move from building 1 app to orchestrating 50 interconnected micro-services and automated AI workflows.
* **Shift from Syntax to Architecture:** Writing basic CRUD loops and boilerplate syntax is automated. The primary value shifts toward deciding **what** to build, **how** systems interact, and ensuring security, performance, data integrity, and fault tolerance.

### 2. What High Salaries Will Pay For
1. **System Architecture & Hard Problem Solving:** Managing state in distributed systems, designing low-latency vector retrieval pipelines, handling edge cases, and mitigating system failure modes.
2. **Accountability & Business Judgement:** AI cannot accept legal liability, ensure regulatory compliance, or take ownership of outages. Human engineers own system outcomes.
3. **AI Orchestration & Logic Verification:** Supervising AI code agents, conducting deep code reviews for subtle security vulnerabilities (race conditions, memory leaks, unsafe type casting), and orchestrating multi-agent workflows.

### 3. The 4 Pillars of Architecture-Focused Mastery
* **Master AI-Native System Design:** Hybrid architectures combining deterministic services (NestJS, PostgreSQL) with non-deterministic LLM pipelines (RAG, Vector DBs like `pgvector` or Pinecone, multi-agent orchestration).
* **Defend Against "AI Debt" and Vulnerabilities:** Auditing AI-generated output to prevent technical debt, security breaches, broken access controls, and performance bottlenecks.
* **Full-Lifecycle Ownership:** Transforming ambiguous business goals into clear technical specifications, maintaining robust CI/CD pipelines, and establishing observability (tracing, logging, monitoring).
* **Cost & Latency Optimization:** Architecting smart routing systems that switch between cheap local/edge models and frontier LLMs based on task complexity.

---

## Part 2: Staying Up to Date with Trends

### 1. AI Trends
* **AI Assistants & Code Agents:** Cursor IDE, Claude Code, GitHub Copilot Workspace, custom MCP (Model Context Protocol) servers.
* **LLM Integration Frameworks:** Vercel AI SDK, LangChain, LlamaIndex, Braintrust / LangSmith for LLM observability.
* **RAG & Vector DBs:** PostgreSQL with `pgvector`, Pinecone, Qdrant, ChromaDB, hybrid BM25 + dense vector search strategies.

### 2. Fullstack & Framework Trends
* **Frontend:** Next.js (App Router, Server Components, Server Actions), React 19, Tailwind CSS, TypeScript (strict mode), state management with Zustand/TanStack Query.
* **Backend:** TypeScript with NestJS or Fastify, Python with FastAPI, Go for lightweight microservices, edge compute (Cloudflare Workers, Vercel Edge Runtime).
* **Database & Infrastructure:** PostgreSQL, Prisma ORM, Drizzle ORM, serverless database scaling (Neon, Supabase), Redis caching.

### 3. Daily & Weekly Trend Tracking
* **Newsletters:** *TLDR Web Dev*, *ByteByteGo* (System Design), *The Pragmatic Engineer*.
* **Communities & Aggregators:** Hacker News, Tech/AI Twitter, GitHub Trending Repositories.
* **Podcasts & Tech Channels:** *Syntax.fm*, *Theo - t3.gg*, *Fireship*, *Primeagen*.

---

## Part 3: How Interviews Are Conducted in the AI Era

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       Modern Technical Interview Rounds                      │
├───────────────────────┬────────────────────────────┬────────────────────────┤
│   AI-Enabled Coding   │   System Architecture &    │  Code Review & Live    │
│    & Problem Solving  │      AI-Native Design      │   Debugging Execution  │
└───────────────────────┴────────────────────────────┴────────────────────────┘
```

1. **AI-Enabled Coding Rounds:**
   * Candidates are permitted or expected to use AI coding assistants.
   * **Evaluation Criteria:** How effectively you write prompts/constraints, catch hallucinated or buggy AI code, verify type correctness, and explain architectural decisions.

2. **System Architecture Rounds:**
   * Heavy focus on high-concurrency database design, real-time messaging (WebSockets), rate limiting, caching strategies, and integration of vector storage for AI systems.

3. **Code Review & Debugging Rounds:**
   * Given an existing, complex repository containing hidden bugs, race conditions, or bad performance patterns, you are evaluated on your ability to refactor and optimize live.

---

## Part 4: Detailed 10-Week Execution & Study Plan

> **Weekly to-do files:** `weeks/week-01.md` … `weeks/week-10.md`.
>
> **Interview notes (every week, from now on):** at the end of each week's file, write a note of interview-worthy material: general topics studied that week, and work done in the nepla repository (what was built or fixed, the decisions and trade-offs, and the results).
>
> **Scope:** study happens only on the existing nepla codebase (`~/nepla-ns-monorepo`), with no separate apps or pages. Topics the nepla stack doesn't use have been removed.
>
> **nepla stack:** `nepla-ns-fe` is Next.js 13.5 (Pages Router), React 18, strict TypeScript, SWR, Zustand, Recharts and Bootstrap/Emotion. `nepla-ns-be` is NestJS, Prisma + PostgreSQL, Redis, OpenSearch and AWS S3. Deploys use Docker + GitHub Actions to AWS ECS (prod/stg) and GCP Cloud Run behind a global external Application LB (lab).

---

### Phase 1: Core Stack Refresher (Weeks 1–3)
*Goal: Re-anchor fullstack fluency (Next.js, NestJS, Prisma, TypeScript) on the nepla codebase.*

#### Week 1: Frontend Refresher (Next.js Pages Router & React 18)
* **Topics:** Pages Router dynamic routes (`[...slug].tsx`), server-side data fetching with `getServerSideProps`, API routes (`src/pages/api`), client data fetching with SWR, client state with Zustand, code splitting with `next/dynamic`.
* **Practicals:**
  * Trace how dashboard/chart screens (Recharts) get and render their data.
  * Practice strict TypeScript typing across dynamic routes and state management.

#### Week 2: Backend & Database Architecture (NestJS & Prisma)
* **Topics:** NestJS modules, controllers, providers, guards, middleware, interceptors and `class-validator` DTO validation. Prisma schema modeling and migrations. Raw SQL (`$queryRaw`) and PostgreSQL query optimization. Connection pooling and statement timeouts (`src/util/read-query.ts`). JWT authentication and social-login token verification (`jwks-rsa`).
* **Practicals:**
  * Trace the REST request lifecycle in NestJS, from guard to pipe to controller to service to Prisma.
  * Study the Prisma migrations and the relational schema models with indexing.

#### Week 3: Deployment & Delivery Pipeline
* **Topics:** Multi-stage Dockerfiles (FE and BE), GitHub Actions workflows (`.github/workflows`), AWS ECR + ECS deploys for prod/stg, and GCP Cloud Run + the global external Application LB for lab (`infra/build-lb.sh`).

---

### Phase 2: System Design & Algorithms (Weeks 4–6)
*Goal: Leverage mathematical strengths to master LeetCode/NeetCode and pass senior system architecture rounds.*

#### Weeks 4–5: Advanced Data Structures & Algorithmic Problem Solving
* **Focus Areas:** Graphs (BFS, DFS, Topological Sort, Dijkstra's), Dynamic Programming, Priority Queues / Heaps, Two Pointers, Sliding Window, Trie structures.
* **Practice Routine:**
  * Solve 40–50 curated NeetCode/LeetCode Medium & Hard problems.
  * Perform speed-coding runs in an IDE using Cursor/Copilot, proving capability to verify and optimize AI-assisted solutions rapidly.

#### Week 6: Fullstack & Distributed System Design (as implemented in nepla)
* **Key Architecture Topics:**
  1. Load Balancing (GCP global external Application LB in `infra/build-lb.sh`).
  2. Horizontal scaling of app instances and concurrency safety across replicas (`SELECT ... FOR UPDATE`, semaphores).
  3. Caching with Redis (`src/cache`, TTL-based set/get/invalidate by prefix).
  4. Rate Limiting (`@nestjs/throttler` with `RealIpThrottlerGuard`).
  5. Full-text search with OpenSearch (`src/modules/search`).
  6. Scheduled jobs (`@nestjs/schedule` cron jobs).

---

### Phase 3: Resume Positioning & Target Company Sourcing (Weeks 7–8)
*Goal: Reframe past startup accomplishments into quantifiable system impact and target high-paying employers.*

#### Week 7: Strategic Resume Refactoring
* **Reframing Guidelines:**
  * *NEPLA Experience:* Emphasize Core Web Vitals improvements, SEO optimization, backend API latency reductions, and social authentication integrations.
  * *OnSquare Experience:* Highlight custom type system semantic implementation, inheritance logic, type comparators, and legacy code refactoring.
  * *UNIST Research:* Highlight computer vision and deep learning data pipelines (PyTorch, CNNs).
* **Action Item:** Produce an ATS-optimized, single-page resume tailored for Senior/AI Fullstack roles.

#### Week 8: High-Paying Job Sourcing Strategy
* **South Korea Market Targets:** Tech scale-ups and high-growth startups (Toss, Coupang, Sendbird, Moloco, Hyperscale AI startups) using **Wanted (원티드)**, **Rocketpunch**, and **LinkedIn**.
* **Global & Remote Market Targets:** High-equity / high-salary startups on **Wellfound (AngelList)**, **Y Combinator Work at a Startup**, and **Otta**.
* **Direct Outreach:** Identify Engineering Managers/Tech Leads at target companies and send personalized technical outreach messages.

---

### Phase 4: Mock Interviews, Active Applications & Negotiation (Weeks 9–10)
*Goal: Convert interviews into top-tier job offers.*

#### Week 9: Application Blitz & Mock Interviews
* **Submissions:** Apply to 5–10 carefully selected high-paying roles per week.
* **Mock Sessions:** Conduct 3–5 live mock technical interviews (System Design & AI-assisted Live Coding) on platforms like Pramp or Interviewing.io.

#### Week 10: Real Interview Loops & Compensation Negotiation
* **Interview Execution:** Complete technical screenings and system design loops; conduct post-interview debriefs after each round to address weak spots.
* **Negotiation Strategy:** Evaluate equity, base compensation, bonuses, and growth potential before accepting an offer.

---

## Part 5: Target Resume Bullet Point Templates

### 1. NEPLA (Fullstack Software Engineer)
* **Original:** Developed and launched a high-performance, responsive mobile web experience for nepla.ai.
* **Architectural Reframing:** *Engineered and deployed a high-throughput, mobile-responsive web platform using Next.js (App Router), TypeScript, and NestJS, optimizing Core Web Vitals (LCP, CLS, INP) and reducing page load times by X%.*
* **Architectural Reframing:** *Designed and structured secure authentication flows (JWT, OAuth 2.0, Social Logins) and optimized PostgreSQL database queries via Prisma ORM to improve backend performance and API response times.*

### 2. OnSquare (Software Engineer Intern)
* **Original:** Designed and implemented core semantics of a custom type system.
* **Architectural Reframing:** *Architected core type system semantics—including inheritance models, type dependencies, and instance comparison logic—improving system runtime reliability for a platform serving 40M+ downloads.*
* **Architectural Reframing:** *Refactored complex legacy TypeScript/JavaScript codebases, eliminating performance bottlenecks and resolving edge-case runtime type evaluation bugs.*

### 3. MVL Lab - UNIST (Research Intern)
* **Original:** Conducted research on machine learning-based classification of astronomical objects.
* **Architectural Reframing:** *Developed deep learning and computer vision pipelines (PyTorch, CNNs, XGBoost) to classify complex astronomical data, contributing to automated black hole mass estimation algorithms.*
