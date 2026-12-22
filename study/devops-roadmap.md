# DevOps Roadmap

A learning path towards cloud, platform and DevOps engineering, using Conax as the system to operate. This file says what to learn and in which order. [infra.md](../implementation/infra.md) holds the detailed steps, target architecture and cost notes.

## Stages

| Stage | Build in Conax | Learn | Status |
|---|---|---|---|
| 0. Foundations | Dockerfiles, Compose, CI, `/health`, Neon | Images, 12-factor config | Done |
| 1. First deploy | Artifact Registry, Secret Manager, Cloud Run | IAM, service accounts, registries | In progress |
| 2. Auto-deploy | Deploy to dev on every merge to `main` | Workload Identity Federation, rollback | Not started |
| 3. Terraform | Dev environment as code | State, plan/apply, modules | Not started |
| 4. Observability | Logs, metrics, traces, alerts | OpenTelemetry, Prometheus, Grafana, SLOs | Not started |
| 5. AWS prod | VPC, EC2, RDS, ECR with Terraform | Networking, TLS, backups | Not started |
| 6. Kubernetes lab | Conax on a local `kind` cluster | Probes, Ingress, Helm, GitOps | Not started |

## Stage 1: First deploy (GCP, by hand)

- [ ] Create the GCP project and set the budget alert.
- [ ] Create a Docker repository in Artifact Registry, near the Neon region.
- [ ] Push the API and web images by hand, tagged with the commit SHA. On an Apple silicon Mac, build with `--platform linux/amd64`, because Cloud Run won't run an arm64-only image.
- [ ] Add a cleanup policy that keeps about 5 images.
- [ ] Store `DATABASE_URL` in Secret Manager.
- [ ] Deploy the API and web to Cloud Run with min instances = 0, each with its own least-privilege service account.

**Done when:** the dev URL shows data from the API.

## Stage 2: Auto-deploy

- [ ] Set up Workload Identity Federation for the GitHub repo.
- [ ] On merge to `main`: build, tag with the commit SHA, push, run migrations, deploy.
- [ ] Scan the images for vulnerabilities.
- [ ] Roll back to an earlier revision once, and write down the steps.

**Done when:** a merge updates dev, with no cloud keys stored in GitHub.

## Stage 3: Terraform

- [ ] Create remote state.
- [ ] Describe the stage 1 and 2 resources in `infra/gcp-dev/`.
- [ ] Run `terraform plan` on pull requests that change `infra/`.

**Done when:** you can destroy dev and recreate it from code.

## Stage 4: Observability

- [ ] Write JSON logs with a request ID. Never log private user text.
- [ ] Add an uptime check and an alert.
- [ ] Add OpenTelemetry traces and metrics to the API.
- [ ] Run Prometheus and Grafana locally with Compose, and build one dashboard.
- [ ] Choose one SLO, such as API availability or latency.

**Done when:** you break dev on purpose and find the cause from telemetry.

## Stage 5: AWS prod

Start this only when approaching the release gates in [PLAN.md](../PLAN.md) §7, because the AWS credits are time-limited.

- [ ] Set budget alerts.
- [ ] Describe the VPC, subnets, security groups, ECR, RDS and EC2 host in `infra/aws-prod/`.
- [ ] Add a GitHub OIDC role scoped to this repo.
- [ ] Release on a `v*` tag, with manual approval.
- [ ] Set up HTTPS and the domain.

**Done when:** you have tested a rollback and an RDS restore.

## Stage 6: Kubernetes lab (local only)

`PLAN.md` rules out Kubernetes for the product, so this is a learning lab and not a deployment target.

- [ ] Add a `/live` endpoint that doesn't check the database. `/health` returns 503 when the database is down, so using it as a liveness probe would restart healthy pods during an outage. Use it for readiness.
- [ ] Run Conax on `kind` with Deployments, Services, Ingress, ConfigMaps and Secrets.
- [ ] Package the manifests as a Helm chart.
- [ ] Sync the cluster from Git with Argo CD.

**Done when:** a Git commit changes the cluster without `kubectl apply`.

## Alongside every stage

- **Linux and networking:** IAM and DNS in stage 1, Bash in stage 2, SSH, systemd and subnets in stage 5.
- **Evidence:** write at least one ADR or runbook entry per stage.
- **Product:** keep [Phase 1](../implementation/phase-1.md) moving, so there is something real to operate.

## Optional

- Go, after stage 6.
- AWS Solutions Architect Associate after stage 5, or CKA after stage 6, if job posts ask for them.

## Differences from infra.md

- Terraform for dev comes before AWS here. In `infra.md` it is Phase E, the last phase.
- Observability and the Kubernetes lab are only in this file.
