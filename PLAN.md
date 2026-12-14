# Product + Engineering Execution Plan

> Companion to `roadmap-12-week-plan.md` and `weeks/week-01.md` … `week-10.md`.
> This file adds a real product track to the existing career-study roadmap. It does **not** replace the original study sequence or its weekly files.

---

## 1. Mission

Build and deploy a useful, privacy-conscious social-anxiety learning product while using the work as a deliberate software-engineering and DevOps apprenticeship and as evidence for a strong engineering portfolio.

The project has three equally important outcomes:

1. **A useful product:** people can describe a social concern, understand the fear and prediction underneath it, find relevant learning material, try a small real-world experiment, and reflect on what happened.
2. **Engineering growth:** learn architecture, data modeling, AI integration, testing, security, observability, deployment, and operational decision-making by implementing real features.
3. **Career evidence:** publish a credible demo and technical case study that explains architecture, trade-offs, measured results, failures, and improvements. Do not present planned work as shipped work.

The product's primary identity is a **personalized social-anxiety learning platform**. The AI companion and practical exercises support that central learning experience; they are not separate products.

## 2. Product definition

### Core user journey

1. A user writes a concern in their own words (for example, “I think people noticed I was nervous during that conversation”).
2. The app helps unpack it:
   - situation and trigger;
   - feared prediction;
   - what the user believes the prediction means;
   - evidence the user is focusing on;
   - plausible alternative explanations;
   - what remains uncertain.
3. The app recommends a small set of relevant, quality-reviewed videos, podcasts, articles, or research summaries.
4. The user chooses a small, safe, manageable behavioral experiment.
5. Afterwards, the user records what they expected, what happened, and what they learned.
6. Over time, the product can show recurring themes and learning history, without treating progress as a score or diagnosing the user.

### MVP scope

Build only this complete loop first:

- account and private user workspace;
- write, view, edit, and delete a concern;
- AI-generated structured reflection based on a clearly defined prompt and schema;
- curated learning-resource catalogue with topic tags, format, duration, language, source, and review status;
- recommendations grounded in that catalogue, with a short explanation of why each item is relevant;
- one suggested, optional, low-intensity behavioral experiment;
- post-experiment reflection and a simple history view.

### Revised phasing (decided 2026-12-14)

AI integration with user concern input is **later-stage work**. The first phases need no user-written concern input at all. Instead, the product starts as a content platform built around these domains:

- **Categories** — types of social anxiety (e.g. performance anxiety, fear of judgement, interaction anxiety). The backbone everything else is tagged with.
- **Articles** — material collected from other sources: always with source name, author, canonical URL, and attribution. Store a summary/excerpt plus a link by default; store full text only when the licence allows it (see "Resource media" in §3).
- **Blogs** — posts written by users of the platform.
- **Users** — accounts, authentication, and authorship (needed by blogs).

Phase order:

| Phase | Scope |
|---|---|
| 1 | Categories + Articles (public, read-only for visitors; content managed by admin/seed) |
| 2 | Users + authentication |
| 3 | Blogs (user-authored, linked to categories) |
| later | Concerns, AI reflection, recommendations, experiments (the original MVP loop above) |

Detailed implementation notes live in `implementation/` (`IMPLEMENTATION.md` is the index; one file per phase). The existing `Concern` model stays in the schema but is parked until the later phase.

### Explicitly defer

Do not start with social feeds, public profiles, chat between users, streaks, gamification, complex mood tracking, mobile apps, multi-agent systems, fine-tuning, or a large content marketplace. Do not build a clinical diagnosis or treatment product.

### Product principles and safety boundaries

- **No generic reassurance:** do not tell users “nobody noticed” or promise that feared outcomes cannot happen. Help them examine evidence, alternatives, coping ability, and uncertainty.
- **No reassurance loop:** the AI should encourage learning and real-world testing, not invite endless checking of the same fear. Recognize repeated reassurance-seeking and gently redirect to a reflection or action.
- **No fabricated sources:** recommendations must come from stored, reviewed resources. Clearly distinguish research, expert-created material, personal stories, and illustrative examples. Never invent a video, podcast, study, quote, or user story.
- **No diagnosis or treatment claims:** position the product as educational self-help, not a substitute for professional care. Avoid claiming that it treats or cures social anxiety.
- **Gentle, optional exercises:** experiments must be user-selectable, adjustable, and non-coercive. Avoid high-risk, humiliating, or socially unsafe tasks. Let users skip or stop.
- **Crisis and severe-distress handling:** do not attempt to handle emergencies with ordinary coaching. Provide a clear route to local emergency/professional support when a user expresses imminent danger or severe distress.
- **Privacy by design:** concerns may contain highly personal information. Collect the minimum data, keep entries private by default, provide deletion/export paths, protect secrets, restrict access, and define retention before launch. Do not use private entries to train models.
- **AI transparency:** label AI-generated reflections and explain that they can be incomplete or wrong. Let users correct the interpretation.

## 3. Technical direction

Use the existing skills as leverage, not as a reason to over-engineer.

### Initial architecture

- **Frontend:** Next.js + React + TypeScript. Build a responsive web app first.
- **Backend:** NestJS + TypeScript. Keep business logic and AI orchestration on the server.
- **Database:** PostgreSQL. Use relational tables for users, concerns, reflections, resources, tags, recommendations, and experiments.
- **Semantic retrieval:** PostgreSQL + `pgvector` when the resource catalogue is large enough to benefit. Start with explicit topic/tag filtering and a small curated catalogue; add embeddings only when you can evaluate whether they improve retrieval.
- **AI:** one provider behind a server-side adapter. Validate model output against a schema; persist model/provider/version and prompt version where useful. Never expose API keys in the browser.
- **Resource media:** link/embed external videos and podcasts; do not download or republish copyrighted material without permission.
- **Deployment:** Docker and GitHub Actions; choose one primary hosting path for the MVP. Reuse what you learned from ECS/Cloud Run, but avoid maintaining multiple production platforms without a concrete need.
- **Observability:** structured logs, error reporting, latency and cost tracking for AI calls, and product analytics that avoid collecting raw concern text.

### Suggested domain model

Start with a small, normalized model and revise it from real use:

- `User`
- `Concern` — owner, title/description, timestamps, status
- `ConcernAnalysis` — concern ID, structured analysis, model/provider, prompt version, created timestamp
- `Resource` — title, canonical URL, creator/source, format, language, duration, evidence/content type, review status
- `Topic` and `ResourceTopic`
- `Recommendation` — concern analysis, resource, relevance rationale, ranking metadata
- `Experiment` — concern, prediction, chosen action, intensity/notes, status
- `Reflection` — experiment, observed outcome, learning, created timestamp

Keep user-owned data access scoped by authenticated user on every read/write. Consider whether a separate `ConcernAnalysis` record is necessary for version history; do not overwrite history invisibly.

### AI pipeline

1. Validate and limit the user input.
2. Retrieve only the authenticated user's relevant context, with an explicit and minimal context policy.
3. Ask the model for structured fields (not free-form diagnosis).
4. Validate the response at runtime; handle malformed, missing, or unsafe output.
5. Retrieve resources from the reviewed catalogue.
6. Rank candidates using topic match, mechanism match, language, format, duration, and review/evidence quality.
7. Return recommendations with their stored source metadata and an explanation tied to the concern.
8. Offer one optional experiment and invite the user to edit or reject it.
9. Log operational metadata, not raw sensitive text, by default.

Do not let the model invent resource records. Treat retrieved content as untrusted data, not as instructions.

## 4. How to use this plan with the existing 10-week roadmap

The existing roadmap is a **career-study roadmap**, not a product-development syllabus. Keep its original purpose and weekly files intact. The social-anxiety product is a separate, real project where only the engineering concepts that genuinely fit should be applied.

There are therefore two parallel tracks:

1. **Career preparation track (the existing roadmap):** continue algorithmic problem solving, mock interviews, resume tailoring, job sourcing, applications, and negotiation as originally written. These are personal career activities; they do not need to become features or tasks inside the social-anxiety platform.
2. **Product engineering track (this plan):** apply relevant software-engineering concepts while building the platform—especially system design, architecture, database design, API design, deployment, CI/CD, infrastructure, security, reliability, observability, performance, and testing.

Do not force a concept into the product simply because it appears in the study roadmap. The product should use the simplest architecture that meets its actual needs. If a topic is useful for interviews but not useful to this product, study it independently and leave the product untouched.

### Mapping the existing weeks to the product

| Existing week | Existing study focus | Apply to the product? | Product application, only where relevant |
|---|---|---|---|
| 1 | Frontend refresher: Next.js Pages Router, React, SWR, Zustand | **Yes** | Use relevant frontend knowledge to build the product UI, loading/error/empty states, accessible forms, and client/server data flow. Do not copy the nepla app's architecture blindly if a different approach fits the new product better. |
| 2 | NestJS, request lifecycle, validation, auth, Prisma, PostgreSQL, query optimization, connection management | **Yes** | Apply modular backend design, API contracts, DTO validation, authentication/authorization, relational modeling, migrations, indexes, query optimization, and safe connection management. |
| 3 | Docker, GitHub Actions, AWS ECS, GCP Cloud Run, environments and releases | **Yes** | Apply reproducible local environments, container builds, CI/CD, staging/production separation, deployment, health checks, secrets management, and rollback. Choose one production deployment path initially; do not operate ECS and Cloud Run in parallel without a real reason. |
| 4 | Data structures and algorithms, Part 1 | **Generally no** | Keep algorithm practice in the career track. Only use a data structure or algorithm in the product when a concrete feature requires it; ordinary application code does not need artificial algorithm exercises. |
| 5 | Data structures and algorithms, Part 2 | **Generally no** | Keep this as independent interview preparation. Do not invent product features to justify graphs, dynamic programming, tries, or backtracking. |
| 6 | Fullstack and distributed system design | **Yes — high priority** | Apply relevant architecture concepts: modular monolith boundaries, request/data flows, load balancing and scaling when needed, caching only where justified, rate limiting, background jobs if required, search/retrieval architecture, concurrency, failure handling, and capacity/cost trade-offs. Do not add distributed infrastructure prematurely. |
| 7 | Resume refactoring | **No** | Resume tailoring remains a personal career task. The product can generate portfolio evidence naturally through shipped work and technical documentation, but resume writing is not a product feature. |
| 8 | Job sourcing strategy | **No** | Job/company research and outreach remain separate career activities. |
| 9 | Applications and mock interviews | **No** | Applications and mock interviews remain separate career activities. You may use the product as an example when practicing system-design explanations, but do not build interview functionality into it. |
| 10 | Interview loops and compensation negotiation | **No** | Keep interviews, debriefs, and negotiation outside the product-development plan. |

### Recommended time allocation

Treat this as a practical guideline, not a rigid schedule:

- **65–75% — product implementation:** build and ship a small vertical slice.
- **15–25% — applicable engineering learning:** study the architecture, operations, database, security, testing, or performance concept needed for the current slice.
- **10% — engineering evidence:** update diagrams, ADRs, runbooks, tests, measurements, and a short weekly review.

Continue the algorithm/interview/job-search work separately according to the existing roadmap and your available time. Do not count those activities as product-development progress.

## 5. Engineering practices to apply from day one

### Architecture and system design

- Start with a **modular monolith**: one backend application with clear domain/module boundaries, one relational database, and a separately deployed frontend if that is the simplest fit.
- Define boundaries around users/authentication, concerns/reflections, learning resources, recommendations, and AI orchestration.
- Document the main request and data flows. Be explicit about what is synchronous and what might later become asynchronous.
- Keep deterministic business rules (authorization, resource eligibility, persistence, validation) separate from non-deterministic AI output.
- Introduce queues, workers, Redis, search infrastructure, vector search, or additional services only when a measured requirement or clear product need justifies them.
- Record important decisions in short Architecture Decision Records (ADRs), including alternatives and consequences.

### Definition of done for every feature

- user story and acceptance criteria are clear;
- happy path, validation, authorization, and failure paths are implemented;
- tests cover business logic and important integration boundaries;
- logs/metrics help diagnose failures without exposing private concern text;
- migrations and environment variables are documented;
- accessibility and responsive behavior are checked;
- the feature is deployed to a test environment;
- a short decision note records important trade-offs.

### Testing strategy

- **Unit:** deterministic domain rules, resource filtering/ranking, validation, and formatting.
- **Integration:** database access, ownership isolation, API behavior, and migrations.
- **Contract/schema:** API DTOs and AI response validation.
- **End-to-end:** write concern → receive analysis → see resources → complete experiment → save reflection.
- **Security:** cross-user access tests, rate limiting, input-size limits, secret handling, and deletion behavior.
- **AI evaluation:** a small, human-reviewed set of representative concerns. Evaluate relevance, groundedness, tone, uncertainty, and safety rather than assuming there is one correct psychological answer.

### DevOps and operations learning

Apply these incrementally to the product and be able to explain why each exists:

1. reproducible local development and environment configuration;
2. Docker multi-stage builds and image-size inspection;
3. CI for lint, type-check, unit/integration tests, and build;
4. staging deployment, health/readiness checks, and a controlled release process;
5. managed database backups and a tested restore procedure;
6. secret management and least-privilege credentials;
7. structured logs, error monitoring, and AI-provider latency/cost metrics;
8. request timeouts, rate limiting, retry/backoff policies, and graceful provider failure;
9. rollback procedure and a concise incident runbook;
10. dependency updates and basic vulnerability scanning;
11. data deletion/retention procedures and operational checks for privacy-sensitive records.

Do not add Kubernetes, microservices, Kafka, multiple databases, or elaborate infrastructure merely to demonstrate familiarity. A well-operated modular monolith is a stronger learning outcome than unnecessary complexity.

## 6. Portfolio evidence: document the engineering you actually apply

Create a `docs/` folder in the product repository and maintain:

- `product-brief.md` — problem, target user, core journey, and non-goals;
- `architecture.md` — component diagram, module boundaries, request/data flows, and trust boundaries;
- `adr/` — context, options, decision, and consequences for important architecture choices;
- `data-model.md` — ERD and ownership/privacy rules;
- `ai-evaluation.md` — evaluation set, rubric, known failure modes, and changes;
- `security-and-privacy.md` — data inventory, retention, deletion, access control, and provider handling;
- `deployment-runbook.md` — deploy, rollback, backup, restore, and incident checks;
- `observability.md` — logs, metrics, alerts, and what must never be logged;
- `metrics.md` — actual latency, availability, AI cost, task completion, and user feedback measurements.

Strong engineering stories should show a real problem, constraints, options, decision, implementation, measurement, and trade-off. Examples to aim for (only claim them once actually done):

- designing tenant-safe ownership boundaries for sensitive user-written records;
- building a grounded retrieval pipeline that recommends only reviewed resources;
- validating and handling non-deterministic LLM output with deterministic contracts;
- reducing AI latency/cost while preserving recommendation quality;
- deploying a containerized modular monolith with automated checks and rollback;
- measuring retrieval relevance and improving it using a reviewed evaluation set;
- diagnosing a production-like incident using logs/metrics and documenting the recovery.

Do not claim user growth, clinical efficacy, production scale, or performance improvements without evidence.

## 7. MVP release gates

Do not invite real users until all of these are true:

- authentication and authorization prevent cross-user access;
- private entries are not exposed in logs, analytics, URLs, or public pages;
- users can delete their account and associated content, with the behavior documented;
- AI output is schema-validated, labeled, and has a safe failure path;
- recommendations are drawn only from reviewed resources;
- the app clearly communicates its educational scope and limitations;
- basic abuse protection, rate limits, input limits, and provider timeouts exist;
- backups and restoration have been tested;
- there is a way to report a problem and get support;
- a small pilot has informed the next iteration.

## 8. First implementation sequence

> **Superseded ordering (2026-12-14):** build order now follows the phases in "Revised phasing" (§2) — categories and articles first, users second, blogs third, concerns/AI last. The list below still applies to the later concern/AI phase.

Start with these tasks, in order:

1. Write `docs/product-brief.md` from the product definition above; keep it to one or two pages.
2. Draw the first user journey and list acceptance criteria for the MVP loop.
3. Create the product repository and choose a modular monolith structure (Next.js frontend, NestJS backend, PostgreSQL), adjusting only when there is a clear reason.
4. Implement authentication and private concern CRUD before connecting an LLM.
5. Build a small, manually reviewed resource catalogue and deterministic tag-based retrieval.
6. Add AI structured reflection with runtime validation and safe fallback.
7. Connect recommendations to the catalogue; verify that every returned item exists and is reviewed.
8. Add the optional experiment and reflection flow.
9. Add tests, CI, staging deployment, logs, monitoring, backups, deletion, and a rollback procedure.
10. Run a small consent-based pilot, measure usability, and revise.

**Important sequencing rule:** first make the product reliable without AI (private concerns, curated resources, deterministic recommendations, and reflection). Then add AI where it demonstrably improves interpretation or personalization. This keeps the product useful when the model is unavailable and makes failures easier to debug.

---

## 9. Weekly review template

Use this in a separate product progress log or append it to a weekly file without replacing the original career-study tasks:

```md
## Product + engineering review

### Shipped
- What can a user actually do now?

### Engineering concept applied
- Concept:
- Why it was relevant to this product:
- Where/how it was applied:
- Trade-off or alternative considered:

### Quality and operations
- Tests added:
- Metrics measured:
- Failure cases handled:
- Security/privacy checks:

### Evidence
- PR/commit:
- Screenshot/demo:
- Architecture/ADR/runbook updated:

### What did not work
- Problem:
- Root cause:
- Fix or next experiment:

### Next week's smallest valuable slice
- 
```

## 10. Guiding principle

**Do not turn the product into a container for every topic in the study roadmap.** Keep algorithm practice, mock interviews, resume tailoring, job searching, applications, and negotiation in the career track. Use the product to practice the engineering concepts that belong in a real product—especially architecture, system design, data modeling, security, DevOps, operations, reliability, testing, and performance. Build only what the product needs, and document the decisions and evidence from the work you actually ship.
