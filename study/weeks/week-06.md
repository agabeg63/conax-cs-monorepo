# Week 6: Fullstack & Distributed System Design (as implemented in nepla)

> Phase 2: System Design & Algorithms (Weeks 4–6). See [the roadmap](../roadmap-12-week-plan.md).

## Goal
Be able to run a 45-minute system design interview using nepla's real architecture as your strongest example: load balancing, horizontal scaling, concurrency, caching, rate limiting, search and background jobs — plus what you'd change at 10× or 100× scale.

## What to learn
- **System design interview method:** requirements → estimates → API → data model → high-level design → deep dives → bottlenecks / trade-offs.
- **Load balancing:** L4 vs L7, global external Application LB, health checks, sticky sessions (and why to avoid them).
- **Horizontal scaling & concurrency:** stateless app servers, race conditions across replicas, `SELECT … FOR UPDATE`, optimistic vs pessimistic locking, semaphores, idempotency.
- **Caching:** cache-aside, TTLs, key design, invalidation by prefix, stampede / thundering herd, per-user vs shared cache, Redis vs in-memory.
- **Rate limiting:** token bucket / fixed window / sliding window, why the real client IP matters behind a proxy.
- **Search:** inverted index, analyzers (Korean tokenization), relevance scoring (BM25), keeping the index in sync with Postgres.
- **Background jobs:** cron in a multi-replica setup (duplicate-run problem), queues as the next step.
- **Scaling beyond nepla (theory only):** read replicas, sharding, CDNs, message queues — know them for interviews, since nepla doesn't use them.

## What to do
- [ ] Draw nepla's full architecture on one page: browser → LB → Next.js FE → NestJS BE → Postgres (main + case law) / Redis / OpenSearch / S3.
- [ ] Load balancing: re-read `infra/build-lb.sh` (from Week 3) and explain the request path through the LB.
- [ ] Concurrency: read the `FOR UPDATE` usages (`modules/organization/organization.service.ts`, `modules/subject/repositories/wiki.repository.ts`, `util/published-as-org.ts`) and `util/semaphore*` / `util/work-memory.ts`. For each, write the race condition it prevents.
- [ ] Caching: read `src/cache/` (`cache.service.ts`, `cache.interceptor.ts`, `cache-key-generation.ts`, `cache-ttl.decorator.ts`, `cache-user.decorator.ts`). Explain key design, TTLs, prefix invalidation, and the Redis vs in-memory switch.
- [ ] Rate limiting: read `common/guards/real-ip-throttler.guard.ts` and its setup in `app.module.ts`. Explain why the default IP is wrong behind a load balancer.
- [ ] Search: read `modules/search` (`search.service.ts`, controller). How are queries built, and how does data get into OpenSearch?
- [ ] Cron jobs: read `modules/cronjobs/cronjobs.service.ts`. What happens with 2 replicas, and how is a duplicate run prevented (or not)?
- [ ] Think through a "nepla at 100× traffic" design and explain it out loud: what breaks first and what you'd change.
- [ ] Practice 2 classic prompts out loud (e.g. URL shortener, news feed / rate limiter), reusing nepla patterns where they fit.

## Done when
- You can present nepla's architecture in 5 minutes and defend each choice.
- For each of the 6 topics you have a nepla example + the trade-off + the scale-up alternative.
- You've done 2 timed design practices.

## Interview notes
