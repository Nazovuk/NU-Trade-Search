# NU Trade Search

**Multi-service trading opportunity scanner and protected dashboard**

Separates a scheduled Python scanning API (`apps/api`) from a Next.js web interface (`apps/web`) over a shared opportunity contract JSON schema.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Build](https://img.shields.io/badge/build-passing-brightgreen.svg)

## Preview

![NU Trade Search preview](./docs/screenshots/preview.png)

## Features

- **Scheduled Market Scanner** - Python service (`apps/api`) handling automated opportunity discovery
- **Shared Contract** - Unified JSON schema (`packages/shared/opportunity-contract.json`) across backend and UI
- **Protected Web Interface** - Next.js dashboard (`apps/web`) secured behind HTTP Basic Auth
- **Deployment Ready** - Includes `render.yaml` and `apps/web/vercel.json` configuration templates

## Tech Stack

| Layer | Technology |
|-------|------------|
| Web Frontend | Next.js, TypeScript, Tailwind CSS |
| Scanner API | Python (`apps/api`) |
| Schema Contract | JSON (`packages/shared`) |
| Deployment | Render & Vercel |

## Project Structure

```text
NU-Trade-Search/
├── apps/
│   ├── api/        # Python scanning API
│   └── web/        # Next.js protected web dashboard
├── packages/
│   └── shared/     # Shared opportunity contract JSON
├── database/       # Database schema files
├── docs/           # Documentation
├── scripts/        # Helper scripts
└── render.yaml     # Render deployment blueprint
```

```mermaid
flowchart LR
  Cron["Scheduled Scan"] --> API["Python API (apps/api)"]
  API --> Contract["Shared Opportunity Contract"]
  Contract --> Web["Next.js Web UI (apps/web)"]
```

## Quick Start

```bash
cp .env.example .env
cd apps/web && npm install && npm run build
cd ../.. && python3 -m compileall apps/api/app
```

## License

MIT — see [LICENSE](./LICENSE).
