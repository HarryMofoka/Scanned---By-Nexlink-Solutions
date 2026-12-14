<p align="center">
  <img src="docs/assets/banner.svg" alt="Scanned---By-Nexlink-Solutions Banner" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-18181b?style=for-the-badge" alt="Next.js" /> <img src="https://img.shields.io/badge/React-18181b?style=for-the-badge" alt="React" /> <img src="https://img.shields.io/badge/Tailwind_CSS-18181b?style=for-the-badge" alt="Tailwind CSS" /> <img src="https://img.shields.io/badge/vCard_Export-18181b?style=for-the-badge" alt="vCard Export" /> <img src="https://img.shields.io/badge/Node_Test-18181b?style=for-the-badge" alt="Node Test" />
  <img src="https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge" alt="MIT License" />
</p>

---

## Overview

Scanned by Nexlink Solutions is a web platform for creating, customizing, and sharing NFC/QR digital business cards with instant vCard downloads and team profile management.

For deeper system design notes, see [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

---

## Architecture

```mermaid
flowchart LR
    User["User / Browser"] --> UI["Application UI & Views"]
    UI --> State["Client State / Offline Fallback Store"]
    UI --> API["API Routes / Domain Services"]
    API --> Data["Persistent DB or Local Storage"]
    CI["GitHub Actions CI"] --> Tests["Lint · Typecheck · Automated Tests · Build"]
```

---

## Key Features

- Responsive digital business card showcase with instant QR sharing and contact export.
- Verified Next.js production build with automated regression tests and GitHub Actions CI.
- Offline-safe mock profile store with environment template (`.env.example`) for backend integration.

---

## Getting Started

```bash
git clone https://github.com/HarryMofoka/Scanned---By-Nexlink-Solutions.git
cd Scanned---By-Nexlink-Solutions
npm install
npm run dev
```

## Available Scripts

| Script | Command |
| --- | --- |
| `npm run dev` | `next dev` |
| `npm run build` | `next build` |
| `npm run start` | `next start` |
| `npm run lint` | `next lint` |
| `npm run test` | `node --test tests/scanned.test.mjs` |

---

## Security & Privacy Review

- **Secret Hygiene**: Verified via repository-wide secret scanning — zero API keys, private keys, or live credentials committed.
- **Configuration Safety**: Sensitive runtime variables belong in local `.env` files (ignored by `.gitignore`; see `.env.example` where applicable).
- **CI Verification**: Automated tests and build checks run via `.github/workflows/ci.yml`.

---

## Possible Features to Add & Recommended Fixes

### Possible Features to Add
- **Real-Time Card Analytics**: Track QR scans, vCard downloads, and link clicks per team member.
- **Custom Branded NFC Provisioning**: Add NDEF write helper for programming physical NFC cards directly from supported browsers.
- **CRM Sync (HubSpot / Salesforce)**: Automatically push captured lead contacts into team CRMs.

### Recommended Fixes & Hardening
- Add custom domain mapping and dynamic OpenGraph preview images per user card URL.
- Add role-based team admin portal for bulk onboarding company employees.

---

## License

MIT License — see [LICENSE](LICENSE) for details.
