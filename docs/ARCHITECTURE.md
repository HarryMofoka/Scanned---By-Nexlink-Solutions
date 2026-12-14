# Architecture — Scanned by NexLink Solutions (Web Platform)

## Stack
- **Framework:** Next.js 14 (App Router) + React 18 + Framer Motion
- **Storage:** Upstash Redis (`lib/redis.js`) with explicit configuration detection (`isRedisConfigured`) and safe in-memory fallback for local development

## Key Endpoints & Routes
- `GET /api/card?handle=<handle>` — Rate-limited RFC 2426 vCard 3.0 download with per-handle anonymous scan tracking
- `POST /api/card` — Bearer-authenticated, schema-validated profile publishing endpoint (`CARD_API_SECRET`)
- `GET /api/card/stats` — Live scan counter endpoint
- `/u/[handle]` — Public browser-viewable digital contact card with one-tap call, social links, and `.vcf` download
