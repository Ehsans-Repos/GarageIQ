# GarageIQ UAE — Monorepo

AI-powered garage discovery PWA for UAE car owners.

## Stack

- **apps/web** — Next.js 14 PWA (Vercel)
- **apps/api** — NestJS API (Render)
- **apps/worker** — Python Celery workers (Render)
- **packages/** — shared types, UI, config, utils

## Quick start

### 1. Infrastructure

```bash
cd infra/docker
docker compose up -d
```

### 2. Install & configure

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

### 3. Database

```bash
pnpm db:push
pnpm db:seed
```

### 4. Run dev

```bash
pnpm dev
```

- PWA: http://localhost:3000
- API: http://localhost:3001/api/v1
- Health: http://localhost:3001/api/v1/health

### Dev auth

OTP is `123456` when `OTP_DEV_MODE=true` (default in `.env.example`).

## Worker

```bash
cd apps/worker
pip install -r requirements.txt
celery -A src.celery_app worker -Q garage-ingestion,garage-enrichment --loglevel=info
```

## Specs

See [GarageIQ_MASTER.md](GarageIQ_MASTER.md) for canonical documentation index.

## Deploy

- **web** → Vercel (`apps/web`)
- **api** → Render Web Service (`apps/api`)
- **worker** → Render Background Worker (`apps/worker`)
- **DB** → Supabase PostgreSQL (PostGIS + pgvector)
