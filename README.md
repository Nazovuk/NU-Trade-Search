# NU Trade Search

Multi-service trading opportunity scanner with a Python API backend and Next.js web interface (`by BizneScope / Nazov Ventures`).

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg) ![Build: Passing](https://img.shields.io/badge/Build-Passing-brightgreen.svg)

## Overview

- Separates scheduled market scanning logic (`apps/api`, Python) from the protected web interface (`apps/web`, Next.js).
- Uses a shared opportunity schema (`packages/shared/opportunity-contract.json`) between backend and frontend.
- Protects the web interface with HTTP Basic Auth and isolates configuration through environment variables.

## Architecture

```mermaid
flowchart LR
  Cron["Scheduled Scan"] --> API["Python API (apps/api)"]
  API --> Contract["Shared Opportunity Contract"]
  Contract --> Web["Next.js Web UI (apps/web)"]
```

## Quick Start

```bash
cp .env.example .env
# Web UI
cd apps/web && npm install && npm run build
# API syntax check
python3 -m compileall apps/api/app
```
