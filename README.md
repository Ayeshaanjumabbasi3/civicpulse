# CivicPulse

CivicPulse is a civic-complaint reporting MVP. Residents submit text and a location; FastAPI classifies, prioritizes, stores, and exposes complaint data through PostgreSQL and Redis-backed services.

## Status

[![CI](https://github.com/Ayeshaanjumabbasi3/civicpulse/actions/workflows/ci.yml/badge.svg)](https://github.com/Ayeshaanjumabbasi3/civicpulse/actions/workflows/ci.yml)
[![CD](https://github.com/Ayeshaanjumabbasi3/civicpulse/actions/workflows/cd.yml/badge.svg)](https://github.com/Ayeshaanjumabbasi3/civicpulse/actions/workflows/cd.yml)

The recorded CD run built SHA-tagged images, generated SBOMs, deployed an ephemeral k3d cluster, and passed ingress smoke tests. Personal evidence must be captured from real sessions.

## Architecture

```mermaid
flowchart LR
  Browser --> Ingress[Traefik]
  Ingress --> Frontend[React + Nginx]
  Frontend -->|/api proxy| Backend[FastAPI]
  Backend --> PostgreSQL[(PostgreSQL)]
  Backend --> Redis[(Redis)]
  Backend --> Triage[Triage providers]
```

## Quickstart

Copy `.env.example` to `.env`, then run `docker compose up -d --build`. Open `http://localhost:8080`; backend health is `http://localhost:8000/health`.

For local keyword classification set `TRIAGE_PROVIDER=rules`. The simulated provider is intended for deterministic tests. For local Ollama, start Compose with `--profile ollama` and install the configured model in that service. Hosted triage requires a private LLM_API_KEY.

**Demo scope.** Use fictional reports. This prototype has no sign-in or operator permissions. Anyone who can reach it can read reports and change valid statuses. The optional contact is stored in PostgreSQL and excluded from API responses. Keep personal data out of descriptions and locations. Add authorization and review retention before a public deployment.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Process health |
| GET | `/ready` | Database readiness |
| GET | `/metrics` | Minimal metrics |
| GET | `/api/meta/providers` | Provider and recent outcomes |
| POST | `/api/complaints` | Create and triage complaint |
| GET | `/api/complaints` | List/filter complaints |
| GET | `/api/complaints/{id}` | Read one complaint |
| PATCH | `/api/complaints/{id}/status` | Change status |
| GET | `/api/stats` | Aggregated statistics |

## Docker and Kubernetes

Compose runs PostgreSQL, Redis, FastAPI, and Nginx. Production Compose requires separate `BACKEND_IMAGE` and `FRONTEND_IMAGE` references (full registry path and tag for each) and does not publish database or Redis ports. Kubernetes uses Kustomize overlays, an HPA, and a recommendation-only VPA (`updateMode: Off`).

## CI/CD

`ci.yml` runs on `dev` pushes and pull requests. `cd.yml` tests `main`, pushes SHA-tagged GHCR images, creates SBOMs, and validates an ephemeral k3d deployment. `release.yml` publishes semver images for `v*` tags.

## Testing

See [the runbook](docs/RUNBOOK.md) for local checks. CI runs the backend tests with a migrated PostgreSQL database and Redis, and runs the frontend tests with Vitest.

## Evidence

See `docs/evidence/README.md`. Real screenshots, partner collaboration, branch protection, rollback demonstrations, and the demo video cannot be fabricated by automation.

## Rollback

Use `kubectl rollout undo deployment/backend -n civicpulse` and the equivalent frontend command, or pin a previous known-good SHA in `k8s/overlays/prod/kustomization.yaml` and apply the overlay.

