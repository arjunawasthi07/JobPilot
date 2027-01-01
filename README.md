# JobPilot: job queue and scheduler

![tests](https://github.com/arjunawasthi07/JobPilot/actions/workflows/test.yml/badge.svg)

Schedule background jobs and watch workers run them, with retries and crash recovery.

**Live:** https://job-pilot-eight-orpin.vercel.app
(the free server sleeps when idle, so the first load can take a minute)

## Features
- Run jobs now or after a delay
- Workers claim jobs safely with `FOR UPDATE SKIP LOCKED`
- Retries with exponential backoff, then `DEAD` after 5 attempts
- Crashed workers' jobs are taken over when their 30s lock expires
- Idempotency keys stop duplicate jobs
- Live dashboard

## Architecture
```mermaid
flowchart LR
  UI[React dashboard] -->|REST| API[Express API]
  API -->|Socket.IO updates| UI
  API --> DB[(PostgreSQL queue)]
  W[Workers] -->|claim and update| DB
  W -->|job changed| R[(Redis)]
  R --> API
```

## Design decisions
- **PostgreSQL as the queue:** jobs survive restarts, and row locks prevent double claims.
- **At-least-once delivery:** a job may run again after a crash, so real tasks should be safe to repeat.

## Benchmark (local, 500 jobs of 50 ms each)
| Workers | Jobs/sec | Ran exactly once |
|---|---|---|
| 1 | 13 | 500/500 |
| 5 | 61 | 500/500 |
| 10 | 120 | 500/500 |

## Run locally
1. `docker compose up --build` (API, database, Redis, two workers)
2. In `client`: `npm i` and `npm run dev`

## Known limits
- Demo job types only, and no login
- The online demo runs two workers inside one process, without Redis
