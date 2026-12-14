# Scanned by NexLink Solutions — Digital Contact Card Web Platform

The companion Next.js web platform and serverless vCard API for **TapShare / Scanned by NexLink Solutions**.

## Features
- **Hardened vCard API (`/api/card`):** Bearer-token authenticated profile publishing (`POST`), strict schema & URL-scheme validation, RFC 2426 vCard delimiter/newline escaping, and per-IP rate limiting.
- **Public Web Contact Cards (`/u/[handle]`):** Browser-viewable contact profiles with one-tap call/social links and `.vcf` contact download (with 404 for unknown handles).
- **Accessible UI:** Keyboard-accessible Escape-dismissible `Modal`, semantic `Footer`, fixed JSX attributes, and non-interactive ESLint configuration.
- **Production DX:** `.env.example`, automated `node:test` suite, and GitHub Actions CI.

## Quick Start
```bash
npm install
cp .env.example .env.local
npm run dev
```

## Scripts
- `npm run dev` — Start local Next.js server
- `npm test` — Run automated regression tests (`node --test tests/scanned.test.mjs`)
- `npm run build` — Build production bundle

## Documentation
- [Architecture Guide](docs/ARCHITECTURE.md)
- [MIT License](LICENSE)
