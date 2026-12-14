# Week 3: Deployment & Delivery Pipeline

> Phase 1: Core Stack Refresher (Weeks 1–3). See [the roadmap](../roadmap-12-week-plan.md).

## Goal
Explain how a commit becomes a running container in prod, stg and lab: the Docker build, the CI workflow, the registry, and the runtime (AWS ECS / GCP Cloud Run behind a load balancer).

## Steps (learn, then do, in order)

### 1. Docker
- [x] **Learn:** images vs containers, layers and cache, multi-stage builds, why `npm ci` and a small runtime image, `.dockerignore`, env vars at build vs run time (and why `NEXT_PUBLIC_*` is baked in at build).
- [x] **Do:** Read `nepla-ns-fe/Dockerfile` and `nepla-ns-be/Dockerfile` line by line: name each stage, what it copies, and what ends up in the final image.
- [x] **Do:** Build one image locally and inspect its size and layers (`docker history`). Note what dominates the size.

### 2. GitHub Actions
- [x] **Learn:** triggers (`on: push`, paths, branches), jobs/steps, secrets, OIDC vs static credentials, caching.
- [x] **Do:** Read the workflows in `.github/workflows/` (`aws-nepla-ns-*-prod.yml`, `aws-*-stg.yml`, `cloud-run-*-lab.yml`): list triggers, build steps, auth method and deploy step for each.

### 3. AWS (ECR + ECS)
- [x] **Learn:** ECR (registry), ECS (cluster, service, task definition, rolling deploy), how a new image is rolled out.

### 4. GCP (Cloud Run + load balancer)
- [x] **Learn:** Cloud Run (revisions, traffic split, min/max instances, cold starts), the global external Application Load Balancer (backend services, serverless NEGs, URL maps, certs).
- [x] **Do:** Compare the ECS and Cloud Run workflows: what's the same, what differs, and why.
- [x] **Do:** Read `infra/build-lb.sh` and `infra/teardown-lb.sh`: draw the LB topology (domain → cert → URL map → backends → Cloud Run services).

### 5. Environments & release
- [x] **Learn:** environments (`.env.local/.dev/.stg/.prod`), rollback, health checks, zero-downtime deploys.
- [x] **Do:** Look at `infra/envs` and the app env files: which values are build-time and which are runtime.
- [x] **Do:** Be able to explain how you'd roll back a bad prod deploy on ECS and on Cloud Run.

## Done when
- You can draw the full CI/CD path for FE and BE, for each environment.
- You can explain every stage of nepla's Dockerfiles and one way to make them smaller or faster.
- You can answer: "What happens during an ECS rolling deploy?", "Cold starts on Cloud Run — causes and fixes?", "Why multi-stage builds?"

## Interview notes

### nepla AWS deploy hierarchy (from `.github/workflows/aws-*.yml`; instance/task counts not in repo → N)

```
AWS account 992382616471
│
├── IAM  (global, not tied to a region or environment)
│   ├── user/keys for GitHub Actions ........ CI identity (pushes images, deploys)
│   ├── role ecs-full ....................... used as BOTH:
│   │     ├── execution role → ECS agent: pull image, read SSM, write logs
│   │     └── task role      → app code: S3, SES, …
│   └── role nepla_bedrock .................. assumed by BE code (STS) → OpenSearch
│
└── Region ap-northeast-2 (Seoul)
    │
    ├── ECR registry (1)
    │   ├── repository neplar-ns-be ......... BE images, shared by stg + prod
    │   │     └── images: :<run_number>, :<git sha>, …
    │   ├── repository neplar-ns-fe ......... FE stg images
    │   └── repository neplar-mfe-ns ........ FE prod images
    │
    ├── SSM Parameter Store
    │   └── /nepla/ns/prod/be/{DATABASE_URL, JWT_SECRET, REDIS_PASSWORD, …}
    │
    ├── CloudWatch Logs
    │   └── log groups ecs-nepla-{prod,stg}-{be,fe}
    │
    └── ECS (the orchestrator)
        │
        ├── ENVIRONMENT: prod ── cluster nepla-ns-prod-cluster   (branch master)
        │   │
        │   ├── task definition nepla-ns-prod-be-deploy-task (revisions 1…N)
        │   ├── task definition (FE prod)                    (revisions 1…N)
        │   │
        │   ├── service nepla-ns-prod-be-service  "keep N BE tasks running"
        │   ├── service nepla-ns-prod-fe-service  "keep N FE tasks running"
        │   │
        │   └── EC2 instances (N, from an Auto Scaling Group)
        │       └── EC2 instance #k
        │           ├── ECS agent (exactly 1) ── uses execution role
        │           ├── BE task (≤1, host mode → port 8000)
        │           │   └── container nepla-ns-prod-be   1024 CPU / 1024 MB
        │           │         └── runs image neplar-ns-be:<tag> ── code uses task role
        │           └── FE task (≤1, host mode → port 3000)
        │               └── container (FE prod)           512 CPU / 512 MB
        │                     └── runs image neplar-mfe-ns:<tag>
        │
        └── ENVIRONMENT: stg ── cluster cluster-nepla-ns-stg   (branch stg)
            │
            ├── task definitions (BE stg, FE stg)
            ├── service nepla-ns-stg-be-service
            ├── service nepla-ns-stg-fe-service
            │
            └── EC2 instances (N)
                └── EC2 instance #k
                    ├── ECS agent (1)
                    ├── BE task (≤1, :8000) → container  256 CPU / 256 MB → neplar-ns-be:<tag>
                    └── FE task (≤1, :3000) → container  256 CPU / 256 MB → neplar-ns-fe:<tag>


GCP (separate cloud, not ECS)
└── ENVIRONMENT: lab
    ├── Cloud Run services (FE, BE) ......... AWS equivalent: ECS service + tasks, no EC2
    └── global external Application LB ...... infra/build-lb.sh
```

- **Service** and **EC2 instance** are siblings: the service decides *how many* tasks; ECS places each task *on* an instance.
- **Task definition → task → container → image** = blueprint → running copy → process → frozen package.
- ECR, SSM, CloudWatch and IAM sit outside the clusters; every environment uses them.
- One environment = one cluster + its own branch (`master` → prod, `stg` → stg).
