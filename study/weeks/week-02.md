# Week 2: Backend & Database Architecture (NestJS & Prisma)

> Phase 1: Core Stack Refresher (Weeks 1–3). See [the roadmap](../roadmap-12-week-plan.md).

## Goal
Explain the full lifecycle of a nepla API request (middleware → guard → interceptor → pipe → controller → service → Prisma → DB and back), and reason about the schema, indexes and queries like a backend owner.

## Steps (learn, then do, in order)

### 1. NestJS core
- [x] **Learn:** modules and DI (providers, scopes, `@Global`), controllers, services, dynamic modules (`ConfigModule`, `CacheModule`).

### 2. Request pipeline
- [x] **Learn:** request pipeline order: middleware, guards, interceptors (before/after), pipes, exception filters — and what each is for.
- [x] **Do:** Read `src/main.ts` and `src/app.module.ts`: list every global pipe, guard, interceptor, filter and middleware, in the order they run.
- [x] **Do:** Read `src/common/` (`guards`, `interceptors`, `filters`, `pipes`, `middleware`, `decorators`) and explain what each piece does.
- [x] **Do:** Pick one endpoint (e.g. in `modules/subject` or `modules/law`) and trace a request through every layer. Draw it.

### 3. Validation
- [x] **Learn:** `class-validator` / `class-transformer` DTOs, `ValidationPipe` options (`whitelist`, `transform`).

### 4. Auth
- [x] **Learn:** JWT with Passport (local + Google OAuth), how `auth.guard.ts` decides access, social-login token verification with `jwks-rsa` (JWKS, `kid`, key rotation).
- [x] **Do:** Read `modules/auth` (`auth.guard.ts`, `auth.service.ts`) and the OAuth flow: how a Google / social token becomes a nepla JWT, where `jwks-rsa` is used.

### 5. Prisma
- [x] **Learn:** schema modeling (relations, `@@index`, `@@unique`), migrations workflow, the dual-database setup (main + case law client), transactions (`$transaction`, interactive vs batch).
- [x] **Do:** Read `prisma/schema.prisma`: map the 8–10 core models and their relations, and list the indexes and why each probably exists.
- [x] **Do:** Skim the 69 SQL migrations in `prisma/migrations`: find 2 that add indexes and 1 that changes data, and explain them.
- [x] **Do:** Read `src/prisma/` (`base-prisma.service.ts`, `prisma.service.ts`, `caselawdb`) and `src/common/base.repository.ts`: how the two DB clients are wired.

### 6. Raw SQL & PostgreSQL
- [x] **Learn:** `$queryRaw` and SQL-injection safety with tagged templates, `EXPLAIN ANALYZE`, index types (B-tree, composite, partial), N+1 queries.
- [x] **Do:** Find `$queryRaw` usages, pick one, run `EXPLAIN ANALYZE` on it against a local/dev DB and interpret the plan.

### 7. Connection management
- [x] **Learn:** connection pooling, statement timeouts, why `src/util/read-query.ts` exists.
- [x] **Do:** Read `src/util/read-query.ts`: explain the pooling / timeout problem it solves.

### 8. Practice
- [x] **Do:** Write (yourself) one small change for practice, e.g. a new validated DTO field or an extra test for an existing guard, on a throwaway branch.

## Done when
- You can draw the NestJS request pipeline from memory, with nepla's actual classes in it.
- You can explain how nepla's auth works end to end, including JWKS verification.
- You can read a query plan and say whether an index is used and why.
- You can answer: "Guard vs interceptor vs middleware?", "How do you avoid N+1 in Prisma?", "How does `$queryRaw` prevent injection?"

#### Notes: request pipeline (Learn session)

```
HTTP request
  → Middleware            raw req/res: "prepare the request"
  → Guards                "is this request allowed?"        → no: 401 / 403
  → Interceptors (before) "wrap the handler"
  → Pipes                 "are the arguments valid? convert" → no: 400
  → Controller handler    → service → Prisma → DB
  → Interceptors (after)  "change or measure the result"
HTTP response
Exception thrown from guards onward → Exception filter → error response
```

- **Middleware:** `(req, res, next)`, Express underneath. Knows only the raw request, **not** which handler will run. Used for request ID, CORS, body parsing, cookies, compression, helmet. Ends with `next()` or by sending a response.
  - `app.use(...)` in `main.ts`: plain Express, runs first, no DI, Nest filters don't catch its errors.
  - `consumer.apply(X).forRoutes(...)` in a module's `configure()`: Nest-managed, can inject services, can target routes (e.g. `RequestIdMiddleware`).
- **Guards:** get an `ExecutionContext` (knows the controller class and handler), so they can read decorator metadata with `Reflector` (`@Public()`, `@Roles()`). One yes/no job: authentication, authorization, rate limits. `false` → `ForbiddenException` (403); can throw its own (401, 429). Guards decide, they don't transform.
- **Interceptors:** `ExecutionContext` + `next: CallHandler`. `next.handle()` runs pipes + handler and returns an RxJS Observable. The only stage that wraps the handler (code before and after). Used for timing/logging, response shape (`map`), caching (return without calling `next.handle()`), timeouts, `catchError`. With several: before runs outer → inner, after runs inner → outer.
- **Pipes:** one argument at a time (`@Body()`, `@Param()`, `@Query()`) + its metadata (e.g. DTO class). Only transform (`"42"` → `42`, JSON → DTO instance) and validate (throw `BadRequestException`). Run after guards: no point validating a request that's rejected anyway (and validation errors would expose the DTO shape to unauthenticated users).
- **Exception filters:** exception + `ArgumentsHost`. Turn errors into HTTP responses (consistent JSON, logging with request ID, hide internals in prod). Built-in global filter: `NotFoundException` → `{ statusCode: 404, message: 'Not Found' }`, unknown → 500. Most specific binding wins (route → controller → global), only one filter handles an exception. `@Catch(HttpException)` vs `@Catch()` (everything).
- **Interceptors shape successes; filters shape failures.** On an exception, `map`/`tap` are skipped (unless `catchError`), and the filter writes the response.
- **Cache short-circuit:** an interceptor that returns a cached value skips pipes and the handler; middleware, guards and outer "before" parts already ran; outer "after" parts still run.

**Binding levels** (broad → narrow): global (`app.useGlobalX(...)` or `{ provide: APP_X, useClass: X }`), controller (`@UseX(...)` on the class), route (`@UseX(...)` on the method), param (pipes only: `@Param('id', ParseIntPipe)`).
- `useGlobalGuards(new X())`: you build it, outside any module → no DI.
- `APP_GUARD` provider: Nest builds it → can inject `Reflector`, `ConfigService`, `PrismaService`. (`useGlobalGuards(app.get(X))` also reuses a DI instance, but `APP_GUARD` is standard.)

| | Middleware | Guard | Interceptor |
|---|---|---|---|
| Knows the target handler? | no | yes | yes |
| Reads decorator metadata? | no | yes | yes |
| Runs after the handler too? | no | no | yes |
| Output | calls `next()` | `true` / `false` | Observable (can change the result) |
| Use for | request ID, CORS, body parsing | auth, roles, rate limits | timing, response shape, caching, timeouts |

One-liner: *middleware prepares the raw request without knowing the route; a guard decides whether this handler may run; an interceptor wraps the handler and acts on both request and response.*

**Self-check:** (1) Can middleware skip JWT auth for `@Public()` routes? Why not? (2) Why does `ValidationPipe` run after the auth guard? (3) A caching interceptor never calls `next.handle()`: what runs, what doesn't? (4) Who turns a `NotFoundException` from a service into the 404? (5) `useGlobalGuards` or `APP_GUARD` for a guard that injects `PrismaService`?

**Sources (official NestJS docs):**
- Request lifecycle (full order): https://docs.nestjs.com/faq/request-lifecycle
- Middleware: https://docs.nestjs.com/middleware
- Guards: https://docs.nestjs.com/guards
- Interceptors: https://docs.nestjs.com/interceptors
- Pipes: https://docs.nestjs.com/pipes
- Exception filters: https://docs.nestjs.com/exception-filters
- Execution context (`ExecutionContext`, `ArgumentsHost`, `Reflector`): https://docs.nestjs.com/fundamentals/execution-context
- Global enhancers via `APP_*` providers: https://docs.nestjs.com/guards#binding-guards

#### Notes: validation (Learn session)

Requests arrive as untrusted JSON / strings. Three pieces:

| Piece | Job |
|---|---|
| **DTO class** | describes the expected shape with decorators |
| **`class-transformer`** (nepla: 0.5.1) | plain object → DTO class instance, type conversion |
| **`class-validator`** (nepla: 0.14.1) | checks the instance against the decorators |

`ValidationPipe` connects them.

- **DTOs are classes, not interfaces:** decorators and type metadata exist only on classes at runtime; interfaces disappear when TS compiles.
- **Decorators:**
  - types: `@IsString`, `@IsInt`, `@IsNumber`, `@IsBoolean`, `@IsDateString`, `@IsEnum(E)`, `@IsArray`
  - rules: `@Min` / `@Max`, `@Length` / `@MaxLength`, `@IsEmail`, `@Matches(/re/)`, `@IsIn([...])`
  - presence: `@IsOptional`, `@IsNotEmpty`, `@IsDefined`
  - nested: `@ValidateNested()` + `@Type(() => ChildDto)` (without `@Type` the child stays a plain object and isn't validated)
  - arrays: `{ each: true }` (e.g. `@IsInt({ each: true })`)

```ts
export class CreateWikiDto {
  @IsString() @MaxLength(200)
  title: string;

  @Type(() => Number) @IsInt() @Min(1)   // "3" → 3, then validate
  category_id: number;

  @IsOptional() @IsString()              // skip checks if undefined / null
  comment?: string;
}
```

**What `ValidationPipe` does:**
```
plain value (JSON body / query object)
  → plainToInstance(DtoClass, value)   (class-transformer)
  → validate(instance, options)         (class-validator)
  → errors? → BadRequestException (400) with messages
  → none?   → handler gets the instance (transform on) or the original plain object (transform off)
```
Only works when the param type is a **class**. `@Body() body: any` or primitives like `@Body('title') title: string` have no DTO metadata; at most `transform` converts a primitive.

**Options:**

| Option | Effect | Why |
|---|---|---|
| `whitelist: true` | strips properties without a decorator | blocks mass assignment (`isAdmin: true`) |
| `forbidNonWhitelisted: true` | 400 on extra properties instead of stripping | stricter, client learns it sent something wrong |
| `transform: true` | handler gets the DTO instance; primitives converted by TS type (`@Param('id') id: number` → number) | without it, `id` is still `"42"` at runtime |
| `transformOptions: { enableImplicitConversion: true }` | converts by TS type without `@Type()` | convenient, but `"false"` → `true` for booleans |
| `skipMissingProperties` | skips validation for missing properties | rarely right; use `@IsOptional` per field |
| `stopAtFirstError` | one error per property | shorter messages |
| `disableErrorMessages` | hides details from the client | prod: don't expose the DTO shape |
| `exceptionFactory` | custom error from `ValidationError[]` | consistent error format (with the global filter) |

**TS types are not runtime types:** without `transform`, a `number`-typed param can be a `string` at runtime.

**Binding:** global `app.useGlobalPipes(new ValidationPipe({...}))` in `main.ts`; param level `@Body(new ValidationPipe({...})) dto`. Built-in single-value pipes: `ParseIntPipe`, `ParseBoolPipe`, `ParseUUIDPipe`, `ParseEnumPipe`, `ParseArrayPipe`, `DefaultValuePipe`. `DefaultValuePipe` only fills **missing** values, it doesn't convert: chain it, e.g. `@Query('page', new DefaultValuePipe(1), ParseIntPipe)`.

**Gotchas:**
- `@IsOptional()` lets `null` through too, not only `undefined`.
- Nested DTO without `@Type(() => Child)` → not validated.
- Query values are always strings → need `@Type(() => Number)` or implicit conversion.
- `@IsNumber()` on `"5"` fails unless converted first (transform runs before validate).
- Separate `@Body('field')` primitive args skip the DTO system; validation must be hand-written in the handler.

**Self-check:** (1) DTO has only `title`, client sends `{ "title": "x", "role": "admin" }`: result with `whitelist`? with `forbidNonWhitelisted`? with neither? (2) `@Query('page') page: number` gets `?page=2`: `typeof page` with `transform: false` / `true`? (3) Why must a DTO be a class, not an interface? (4) `items: ItemDto[]` has `@ValidateNested({ each: true })` but no `@Type`: are items validated? (5) Which `ValidationPipe` options does nepla's `main.ts` set, and so is `depth` in `getSubject` a number or a string at the service? (Compare with `src/modules/subject/dto/create-subject.dto.ts`.)

**Sources:**
- NestJS validation (`ValidationPipe`, options, whitelist, transform): https://docs.nestjs.com/techniques/validation
- NestJS pipes (built-in `Parse*Pipe`, `DefaultValuePipe`, custom pipes): https://docs.nestjs.com/pipes
- class-validator (all decorators, validation options): https://github.com/typestack/class-validator
- class-transformer (`plainToInstance`, `@Type`, `@Expose` / `@Exclude`): https://github.com/typestack/class-transformer
- NestJS serialization (`ClassSerializerInterceptor`, the response side of class-transformer): https://docs.nestjs.com/techniques/serialization

#### Notes: auth (Learn session)

> nepla has **no `passport` packages**. Login is **Keycloak** (OIDC); the backend verifies Keycloak JWTs itself with `jsonwebtoken` + `jwks-rsa` (`auth.guard.ts`). No Google-specific code in `modules/auth` / `modules/oauth`.

**AuthN vs authZ:** authentication = *who are you?* (token check, 401); authorization = *may you do this?* (role / permission check, 403). In `POST /wiki`: `AuthGuard` = authN, `checkPermission` in the controller = authZ.

**JWT:** `header.payload.signature`, base64url.
```
header:  { "alg": "RS256", "typ": "JWT", "kid": "abc123" }
payload: { "sub", "iss", "aud", "exp", "iat", ...custom claims }
signature: sign(header + "." + payload, privateKey)
```
- Signed, **not encrypted**: anyone can decode the payload; never put secrets in it. The signature proves it wasn't changed and who issued it.
- Claims: `iss` issuer, `aud` audience, `sub` user, `exp` expiry, `iat` issued at, `nbf` not before.
- Must verify: signature, `exp`, `iss`, `aud`, and **pin the algorithm** (`algorithms: ['RS256']`). Attacks: `alg: none`; RS256 → HS256 with the public key used as the HMAC secret.
- Stateless (no DB lookup), so **hard to revoke** before `exp` → short-lived access tokens + refresh tokens.

| | HS256 (symmetric) | RS256 (asymmetric) |
|---|---|---|
| Keys | one shared secret signs and verifies | private key signs, public key verifies |
| Who can verify | only holders of the secret | anyone with the public key |
| Use | one app issuing and checking its own tokens | an external IdP (Keycloak, Google) issues, many services verify |

**Access + refresh tokens:**
- Access: short-lived (minutes), sent on every request; a leak is limited by its lifetime.
- Refresh: long-lived, only sent to the IdP's token endpoint; revocable on the server.
- Flow: access expires → refresh token to `/token` → new access (often new refresh too: rotation) → on failure, log in again.

| | `Authorization: Bearer` header | httpOnly cookie |
|---|---|---|
| JS can read it? | yes → XSS can steal it | no (`httpOnly`) |
| CSRF risk | none (not sent automatically) | yes → `SameSite`, CSRF token or origin check |
| Sent automatically | no | yes, to the cookie's domain |

**OAuth 2.0 vs OIDC:** OAuth 2.0 = authorization (access tokens to call APIs for the user). OIDC = authentication layer on top: `id_token` (JWT about the user), `/userinfo`, discovery (`/.well-known/openid-configuration`).

**Authorization Code + PKCE:**
```
1. FE: code_verifier (random), code_challenge = SHA256(verifier)
2. Browser → IdP /auth?client_id&redirect_uri&code_challenge   (user logs in at the IdP)
3. IdP → redirect back with ?code=xyz                            (one-time, short-lived)
4. Backend → IdP /token { code, code_verifier, client_id }       (server to server)
5. IdP checks SHA256(verifier) == challenge → access_token, refresh_token, id_token
```
PKCE: an attacker who intercepts the `code` can't exchange it without the `verifier`.

- **IdP (Keycloak):** a separate server owning login, users, sessions and token signing. Apps never handle passwords; they trust the IdP's tokens.
- **Social login via broker:** the IdP shows "Login with Google / Kakao"; Google authenticates, then **the IdP issues its own token**. Apps only see IdP tokens, so no Google-specific app code.

**JWKS:**
- A public URL where the IdP publishes its **public** keys as JSON; each key has a **`kid`**.
- Verify: decode the header **without verifying** to read `kid` → find that key in the JWKS → verify signature, `iss`, `aud`, `exp`, algorithm.
- **Key rotation:** the IdP adds a new key, signs with it, later removes the old one. Both are published for a while, so tokens signed with either verify. No code change or redeploy: the server finds the new `kid` in the JWKS.
- `jwks-rsa`: `cache: true` (don't fetch per request); `rateLimit` / `jwksRequestsPerMinute` (random `kid`s can't make you flood the IdP); unknown `kid` → refetch → still missing → reject.

**Passport (interviews; not in nepla):** middleware with **strategies** (`passport-local`, `passport-jwt`, `passport-google-oauth20`). In Nest: `@nestjs/passport` → class extends `PassportStrategy(Strategy)` with `validate()` → its return becomes `req.user` → `@UseGuards(AuthGuard('jwt'))`. Nest's docs also show a custom guard without Passport, which is what nepla's `AuthGuard` is.

**Self-check:** (1) The payload is readable by anyone; why can't a user change their `userid` in it? (2) Why does a service that only verifies tokens prefer RS256 to HS256? (3) Keycloak rotates its key: what must nepla's backend change, and why? (4) What does PKCE protect against; why isn't the `code` alone enough? (5) nepla keeps tokens in cookies: which attack does that reduce, and which must you then defend against? (6) Why do access tokens expire quickly, and what makes revoking a JWT hard?

**Sources:**
- NestJS authentication (custom guard + JWT): https://docs.nestjs.com/security/authentication
- NestJS Passport recipe: https://docs.nestjs.com/recipes/passport
- NestJS authorization (roles, `Reflector`): https://docs.nestjs.com/security/authorization
- JWT intro: https://jwt.io/introduction
- JWT spec (RFC 7519): https://datatracker.ietf.org/doc/html/rfc7519
- JWK / JWKS spec (RFC 7517): https://datatracker.ietf.org/doc/html/rfc7517
- JWT best practices (RFC 8725: algorithm pinning, `alg: none`): https://datatracker.ietf.org/doc/html/rfc8725
- OAuth 2.0 (RFC 6749): https://datatracker.ietf.org/doc/html/rfc6749
- PKCE (RFC 7636): https://datatracker.ietf.org/doc/html/rfc7636
- OpenID Connect Core: https://openid.net/specs/openid-connect-core-1_0.html
- Keycloak docs (identity brokering, OIDC endpoints): https://www.keycloak.org/documentation
- `jwks-rsa` (node-jwks-rsa): https://github.com/auth0/node-jwks-rsa
- `jsonwebtoken`: https://github.com/auth0/node-jsonwebtoken
- OWASP session / cookie security (httpOnly, SameSite, CSRF): https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html

#### Notes: Prisma (Learn session)

> **nepla facts** (Prisma 6.19):
> - Two schemas: `prisma/schema.prisma` (main, `DATABASE_URL`, 139 models, ~156 `@@index` / `@@unique`) and `prisma/caselawdb/schema.prisma` (`CASELAWDB_URL`, client generated to `node_modules/@prisma/caselawclient`, `relationJoins` preview on).
> - **No Prisma Migrate.** `prisma/migrations` holds 69 hand-written `.sql` files (`YYYYMMDD_name.sql`), no `migration.sql` folders, no `migration_lock.toml`, no `migrate` scripts in `package.json`. The schema follows the DB through `db pull` (introspection); the `/// This model ... requires an additional setup for migrations` comments are introspection markers. So nepla is **DB-first**.

**Schema basics:** `model` = table, field = column. `@id`, `@default(autoincrement() | now() | uuid())`, `@unique`, `@updatedAt`, `@db.VarChar(1024)` (native type), `@map("col")` / `@@map("table")` (Prisma name ≠ DB name).

**Relations:**
```prisma
model User {
  id    Int    @id @default(autoincrement())
  posts Post[]                     // virtual: no column
}
model Post {
  id       Int  @id @default(autoincrement())
  authorId Int                     // real FK column
  author   User @relation(fields: [authorId], references: [id], onDelete: Cascade)
  @@index([authorId])              // Postgres does NOT index FKs for you
}
```
- 1:1 (FK side has `@unique`), 1:n (above), m:n: **implicit** (`Post[]` ↔ `Tag[]`, Prisma makes a hidden `_PostToTag` table) or **explicit** join model (needed when the link has its own columns, e.g. `createdAt`, `role`).
- Only the side with `fields` / `references` owns a column; the list side is just for queries.
- `onDelete`: `Cascade`, `SetNull`, `Restrict`, `NoAction`. Two relations between the same models need names: `@relation("Author")`, `@relation("Editor")`.

**Indexes:**

| Attribute | Creates | Use |
|---|---|---|
| `@unique` / `@@unique([a, b])` | unique index | data rule + `findUnique` / `upsert` by it (`where: { a_b: { a, b } }`) |
| `@@index([a])` | B-tree index | filter / join / sort column, FK columns |
| `@@index([a, b])` | composite index | `WHERE a = ?` and `WHERE a = ? AND b = ?`; **not** `WHERE b = ?` alone (leftmost prefix) |
| `@@index([a(sort: Desc)])`, `type: Hash`, `map: "name"` | variants | sort order, index type, DB name |

- Partial (`WHERE deleted_at IS NULL`) and expression (`lower(email)`) indexes are written in raw SQL; introspection flags them (see the caselaw `Case` comment).
- Every index costs write speed and disk; add them for real query patterns, not "just in case".

**Migrations: the standard Prisma workflow (schema-first)**

| Command | Where | Does |
|---|---|---|
| `migrate dev` | local | diffs schema vs a shadow DB → writes `migrations/<ts>_<name>/migration.sql` → applies → `generate`. May ask to reset. |
| `migrate deploy` | CI / prod | applies pending migration files only, never generates or resets; history in `_prisma_migrations` |
| `migrate resolve` | any | marks a migration applied / rolled back (baselining an existing DB) |
| `migrate diff` | any | prints SQL between two states (schema, DB, migrations) |
| `db push` | prototyping | syncs schema → DB **without** migration files; can drop data |
| `db pull` | DB-first | introspects DB → rewrites `schema.prisma` |
| `generate` | always after schema change | builds the typed client into `node_modules` |

**DB-first (nepla):** write SQL → apply it to each env → `db pull` → `generate` → code. Trade-off: full SQL control (partial indexes, `CONCURRENTLY`, data fixes), but nothing records which files ran where; order and "applied on prod?" are on people.

**Data changes and zero downtime:**
- Prisma generates DDL only; data migrations (backfill, split column) are hand SQL or a script.
- **Expand / contract:** add nullable column → deploy code writing both → backfill → switch reads → add `NOT NULL` / drop the old column. Never rename / drop in one step while old code still runs.
- Plain `CREATE INDEX` blocks writes on the table while it builds; `CREATE INDEX CONCURRENTLY` doesn't, but can't run inside a transaction block.

**Generated clients and the dual DB:**
- `prisma generate` reads one schema and writes one client. Default output `@prisma/client`; a custom `output` gives a second, separate client (nepla: `@prisma/caselawclient`), hence two `generate` scripts.
- Each client is its own `PrismaClient` with its own URL and **its own connection pool**. In Nest: one service per client (`extends PrismaClient`, `$connect` in `onModuleInit`), one module each.
- **No relations, joins or transactions across the two DBs.** Combining data = two queries merged in code; a write to both is not atomic.
- `binaryTargets`: query-engine binaries for where the app runs (`native` = your Mac, `linux-musl...` = Alpine Docker / ARM).

**Reading relations:** `select` (pick fields) vs `include` (add relations). `relationLoadStrategy: 'query'` (default: one query per relation level, merged in Node) vs `'join'` (one SQL with lateral joins, needs `relationJoins`). Both avoid N+1 **if** you load relations in one call instead of looping `findUnique` (week 2, section 6).

**Transactions:**

| | Batch (sequential) | Interactive |
|---|---|---|
| Form | `$transaction([q1, q2])` | `$transaction(async (tx) => { ... }, opts)` |
| Pass | un-awaited Prisma queries | a function using `tx` |
| Later query can use an earlier result? | no | yes |
| Rollback | any query fails | any throw |
| Cost | one round trip set, short | holds a connection + locks for the whole function |

- Nested writes (`create` with `posts: { create: [...] }`) are already atomic, no `$transaction` needed.
- Inside an interactive transaction use **`tx`**, never `this.prisma`: a query on `this.prisma` runs **outside** the transaction (and may wait for locks the transaction holds).
- Options: `maxWait` (wait for a connection, default 2 s), `timeout` (max run, default 5 s), `isolationLevel` (Postgres default `ReadCommitted`; `Serializable` → retry on `P2034`).
- Keep them short: no HTTP calls, no OpenSearch, no big loops inside.
- Often no transaction needed: atomic updates (`{ count: { increment: 1 } }`), `upsert`, `updateMany` with a `version` check (optimistic locking).
- Interactive transactions can also run setup statements first (`SET LOCAL ...` only lasts for that transaction): keep that in mind for `read-query.ts` (section 7).

**Errors to know:** `P2002` unique violation (→ 409), `P2025` record not found on update / delete (→ 404), `P2003` FK violation, `P2034` transaction conflict / deadlock (retry).

**Self-check:** (1) A Postgres FK column has no `@@index`: which queries get slow? (2) `@@index([category_id, created_at])`: is it used for `WHERE created_at > ?` alone? For `WHERE category_id = ? ORDER BY created_at DESC`? (3) When do you need an interactive transaction instead of `$transaction([...])`? (4) Inside `$transaction(async (tx) => ...)` you call `this.prisma.wiki.update(...)`: what happens? (5) How does a new column reach prod and the TS types in nepla, step by step? What can go wrong that Prisma Migrate would catch? (6) Can a main-DB write and a caselaw-DB write share one transaction? What would you do instead? (7) `migrate dev` vs `migrate deploy` vs `db push`: which one in CI, and why never `db push` on prod?

**Sources:**
- Prisma schema relations (1:1, 1:n, m:n, `onDelete`): https://www.prisma.io/docs/orm/prisma-schema/data-model/relations
- Indexes and constraints (`@@index`, `@@unique`, sort, type): https://www.prisma.io/docs/orm/prisma-schema/data-model/indexes
- Prisma Migrate (dev vs deploy, shadow DB): https://www.prisma.io/docs/orm/prisma-migrate/workflows/development-and-production
- Baselining / `migrate resolve`: https://www.prisma.io/docs/orm/prisma-migrate/workflows/baselining
- `db push` (prototyping): https://www.prisma.io/docs/orm/prisma-migrate/workflows/prototyping-your-schema
- Introspection (`db pull`): https://www.prisma.io/docs/orm/prisma-schema/introspection
- Generators (custom `output`, `binaryTargets`): https://www.prisma.io/docs/orm/prisma-schema/overview/generators
- Transactions (nested writes, batch, interactive, isolation): https://www.prisma.io/docs/orm/prisma-client/queries/transactions
- Relation queries (`include`, `relationLoadStrategy`): https://www.prisma.io/docs/orm/prisma-client/queries/relation-queries
- Error codes: https://www.prisma.io/docs/orm/reference/error-reference
- NestJS + Prisma recipe: https://docs.nestjs.com/recipes/prisma
- PostgreSQL `CREATE INDEX CONCURRENTLY`: https://www.postgresql.org/docs/current/sql-createindex.html#SQL-CREATEINDEX-CONCURRENTLY

## Interview notes
