# Phase 1 — Categories + Articles

## Goal

A visitor can browse social-anxiety categories, open a category, see the articles tagged with it, and read an article's summary with a clear link and attribution to the original source. No accounts, no user input, no AI.

## Scope

**In**
- `Category` and `Article` data model, migration, and seed data.
- Read API for categories and articles (list, detail, filter by category).
- Admin write path for creating/updating content — seed script is enough for now; protected write endpoints are optional.
- Web pages: category list, category detail (with its articles), article detail.

**Out (later phases)**
- Users, login, blogs, comments, likes.
- Concerns, AI, recommendations, experiments.
- Full-text search, embeddings / pgvector.

## Content rules for articles

Articles are "copied from other sources", so:
- Always store `sourceName`, `sourceUrl` (canonical), and `author` when known; show them on the page.
- Default to a **summary/excerpt written for Conax** plus a link out. Store full body text only when the licence permits (e.g. CC-licensed, public domain, or written permission) and record that in `license`.
- Add a `reviewStatus` so only reviewed articles are shown publicly (matches the "no fabricated / unreviewed sources" principle in `PLAN.md`).

## Data model (starting point — refine it yourself)

```
Category
  id            uuid, pk
  slug          unique, url-safe (e.g. "performance-anxiety")
  name          e.g. "Performance anxiety"
  description   short explanation
  createdAt / updatedAt

Article
  id            uuid, pk
  slug          unique
  title
  summary       Conax-written summary / excerpt
  body          nullable — only when licence allows
  sourceName    e.g. publication or site
  sourceUrl     canonical URL, unique
  author        nullable
  license       e.g. "link-only", "CC BY 4.0"
  language      e.g. "en"
  publishedAt   nullable — original publication date
  reviewStatus  enum: DRAFT | REVIEWED | ARCHIVED
  createdAt / updatedAt

ArticleCategory (join table — many-to-many)
  articleId, categoryId  composite pk
```

Questions to decide (and note in an ADR if non-obvious):
- Implicit Prisma many-to-many vs explicit join model? (Explicit lets you add fields later, e.g. "primary category".)
- Which columns need indexes? (Think about the queries the API runs: by slug, by category, by reviewStatus.)
- What happens to `ArticleCategory` rows when a category is deleted?

## API

| Method | Path | Notes |
|---|---|---|
| GET | `/categories` | All categories, ordered by name |
| GET | `/categories/:slug` | One category + its reviewed articles |
| GET | `/articles` | Reviewed articles; `?category=<slug>`, pagination (`?page`, `?limit`) |
| GET | `/articles/:slug` | One reviewed article with its categories |

Guidelines:
- Separate Nest modules: `CategoriesModule`, `ArticlesModule`.
- Response DTOs — don't return raw Prisma objects blindly.
- Validate query params (pagination limits, slug format).
- 404 for unknown or non-reviewed slugs.

## Frontend (`conax-cs-fe`)

- `/categories` — list of categories.
- `/categories/[slug]` — description + article cards.
- `/articles/[slug]` — title, summary, source attribution, "Read the original" link (opens externally).
- Loading, empty, and error states for each page.
- Basic accessibility: semantic headings, link text that makes sense out of context, keyboard navigable.

## Tasks (suggested order)

1. Add `Category`, `Article`, `ArticleCategory`, and `ReviewStatus` to `conax-cs-be/prisma/schema.prisma`; run a migration.
2. Write a seed script: ~5 categories and ~10–15 real, attributed articles.
3. `CategoriesModule`: service + controller + DTOs.
4. `ArticlesModule`: service + controller + DTOs, category filter, pagination.
5. Unit tests for services; e2e tests for the four endpoints (including 404 and non-reviewed cases).
6. Web pages for categories and articles, wired to the API.
7. Write `docs/data-model.md` (ERD for this phase) and any ADRs.
8. Update the status in `IMPLEMENTATION.md`.

## Acceptance criteria

- [ ] Migration applies cleanly on a fresh database; seed runs idempotently.
- [ ] `GET /categories` returns all seeded categories.
- [ ] `GET /articles?category=<slug>` returns only reviewed articles in that category, paginated.
- [ ] Draft/archived articles never appear in any public endpoint.
- [ ] Unknown slugs return 404.
- [ ] Every article page shows source name, author (if known), and a working link to the original.
- [ ] No article stores full body text without a recorded licence that permits it.
- [ ] Web pages handle loading, empty, and error states.
- [ ] Unit + e2e tests pass.

## What to learn in this phase

- Relational modeling: one-to-many vs many-to-many, join tables, unique constraints, indexes.
- Prisma migrations and seeding.
- NestJS modules, controllers, services, DTO validation, exception filters.
- Pagination patterns (offset vs cursor) and their trade-offs.
- Next.js App Router data fetching and route segments.
