# Infrastructure — Dev (GCP) + Prod (AWS)

## Goal

Every merge to `main` deploys automatically to a **dev** environment on GCP. A tagged, manually approved release deploys to a **prod** environment on AWS. Both run the **same Docker images**; only configuration differs.

Stay within free tiers / credits for as long as possible.

## Decision and trade-off

Dev on GCP and prod on AWS is a deliberate learning choice (roadmap week 3). The cost of that choice:

- Dev is not a faithful rehearsal of prod — networking, IAM, secrets, and logging differ. Some bugs will only appear in prod.
- Two sets of infrastructure, two IaC stacks, two bills.

Mitigation: identical container images everywhere; all environment differences live in env vars and secrets. Record this as `docs/adr/0001-dev-gcp-prod-aws.md`.

## Target architecture

| Concern | Dev (GCP) | Prod (AWS) — later |
|---|---|---|
| Image registry | Artifact Registry (with cleanup policy) | ECR (with lifecycle policy) |
| API + web | Cloud Run — 2 services | Start: 1 small EC2 instance running Docker Compose + reverse proxy. Later: ECS Fargate + ALB |
| Postgres | Free hosted Postgres (Neon / Supabase) **or** Postgres on always-free `e2-micro` VM | RDS Postgres (smallest instance) |
| Secrets | Secret Manager | Secrets Manager / SSM Parameter Store |
| CI auth | Workload Identity Federation (no keys) | GitHub OIDC → IAM role (no keys) |
| HTTPS / domain | Cloud Run domain mapping | ACM + Route 53 (or proxy-managed certs on EC2) |
| Logs | Cloud Logging | CloudWatch |
| Migrations | Cloud Run Job running `prisma migrate deploy` | One-off container / ECS run-task running `prisma migrate deploy` |

## Phase A — Make the apps portable (local)

1. Multi-stage `Dockerfile` for `conax-cs-be` and `conax-cs-fe`; run both locally against the Compose Postgres.
2. All config from env vars: `DATABASE_URL`, `PORT`, `WEB_ORIGIN`, `API_URL`. Commit only the `.env.*.example` files.
3. `GET /health` on the API (later: a readiness check that pings the DB).
4. **Next.js gotcha:** `NEXT_PUBLIC_*` values are inlined at build time. Fetch the API from server components using a runtime env var so a single web image works in every environment.
5. Migrations run as a separate step before deploy, never on app start.

**Done when:** `docker compose up` runs db + api + web from images, and the web page shows data from the API.

## Phase B — CI (GitHub Actions)

On every pull request: install → lint → type-check → test → build both images.

**Done when:** a PR with a failing test cannot show green.

## Phase C — Dev on GCP

1. Create a GCP project; set a **budget alert** first ($1 / $5 / $10).
2. Create the database (Neon/Supabase, or `e2-micro` VM in an always-free US region).
3. Artifact Registry repo + cleanup policy (keep last ~5 images).
4. Secret Manager entries (`DATABASE_URL`, etc.).
5. Two Cloud Run services (api, web), min instances = 0.
6. Workload Identity Federation for the GitHub repo.
7. Workflow on **merge to `main`**: build → tag with commit SHA → push → run migration job → deploy.

**Done when:** merging a PR updates the dev URL within minutes, with no secrets stored in GitHub.

## Phase D — Prod on AWS (only when approaching release gates, `PLAN.md` §7)

Don't create prod infra early — AWS Free plan credits are time-limited.

1. Write the prod stack in **Terraform** from the start, so it can be created and destroyed on demand.
2. Budget alerts; check Free Tier usage page regularly.
3. ECR + lifecycle policy; RDS (smallest, single-AZ, automated backups); EC2 host running Compose + reverse proxy; security groups locked down.
4. GitHub OIDC role scoped to this repo.
5. Workflow on **release tag** (`v*`): push the already-tested image for that commit → migrate → deploy. Gate with a GitHub Environment `production` requiring manual approval.
6. Rollback = redeploy the previous image tag. Write it down in `docs/deployment-runbook.md`.
7. Test an RDS restore once.

Later upgrade path (write an ADR when you do it): EC2 + Compose → ECS Fargate + ALB.

## Phase E — Infrastructure as code

- After clicking each cloud's setup together once, codify it: `infra/gcp-dev/` and `infra/aws-prod/`, each with remote state.
- `terraform destroy` prod whenever it's not needed; `apply` to recreate.

## Cost notes (checked 2026-12-14 — re-verify before relying on them)

### GCP
- **Free Trial:** $300 credit for 90 days. When it ends or is spent, the trial billing account closes and resources stop unless you upgrade to a paid account.
- **Always Free (no expiry, subject to change):** Cloud Run (~2M requests/month — confirm on the Cloud Run pricing page), one `e2-micro` VM in selected US regions, small Artifact Registry and Secret Manager allowances.
- **Cloud SQL is not Always Free** — only a 30-day promotional trial. Smallest instance is roughly $10+/month after credits. This is why dev uses a free hosted Postgres or the `e2-micro` VM.

### AWS
- Since July 2025, new accounts choose a **Free plan** or **Paid plan**; both start with $100 credit, up to $200 by completing onboarding activities.
- **Free plan accounts close** after 6 months or when credits are exhausted, whichever is first. Long-running prod requires upgrading to the Paid plan.
- RDS / Aurora PostgreSQL serverless can be explored for up to 6 months on the Free plan.
- **Not free:** Fargate, ALB, NAT Gateway, public IPv4 addresses — these draw down credits.

### Rough monthly cost after credits (estimates — use the pricing calculators)

| Setup | Approx. |
|---|---|
| Dev: Cloud Run + free hosted Postgres | ~$0 |
| Dev: Cloud Run + Cloud SQL | ~$10+ |
| Prod: EC2 + Compose + RDS | lower, ~$20–30 |
| Prod: ECS Fargate + ALB + RDS | ~$45–60 |

### Cost guardrails (day one, both clouds)
- Budget alerts at $1 / $5 / $10.
- **Never create a NAT Gateway** while on credits (~$30+/month). Use public subnets with tight security groups for learning.
- A stopped RDS instance still bills storage, and snapshots bill too — delete unused ones.
- Registry cleanup/lifecycle policies so images don't accumulate.
- Cloud Run min instances = 0 in dev.

### Sources
- https://aws.amazon.com/free/faqs/
- https://aws.amazon.com/free/terms
- https://aws.amazon.com/rds/free
- https://aws.amazon.com/about-aws/whats-new/2026/03/amazon-aurora-postgresql-aws-free-tier
- https://cloud.google.com/free
- https://docs.cloud.google.com/free

## What to learn

- Container images, multi-stage builds, image size.
- 12-factor config; build-time vs runtime config.
- Keyless CI auth (OIDC / Workload Identity Federation) and least-privilege IAM.
- Migrations as a release step; rollback by image tag.
- Terraform state, plan/apply/destroy.
- Cost awareness as an engineering constraint.
