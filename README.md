# NU Trade Search

Private research application for scanning US-listed stocks and surfacing explainable swing trade and options research candidates.

This app does **not** execute trades, place broker orders, or provide financial advice. It scans, scores, ranks, explains, and reports opportunities for manual review only.

## Phase 1 Included

- Next.js + TypeScript + Tailwind frontend shell
- FastAPI scanner service
- US ticker universe seed file
- yfinance-backed price scanner with deterministic fallback sample data
- Technical indicators and explainable scoring engine
- Dashboard, opportunity list, scanner, watchlist, history, settings, and report screens
- Supabase PostgreSQL schema
- Environment variable template

## Project Structure

```text
apps/
  api/        FastAPI scanner service
  web/        Next.js frontend
database/    Supabase/PostgreSQL schema
docs/        Product and architecture notes
packages/    Shared type contracts
scripts/     Utility scripts
```

## Quick Start

### Backend

```bash
cd apps/api
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp ../../.env.example .env
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd apps/web
npm install
npm run dev
```

Open `http://localhost:3000`.

## Data Notes

Phase 1 uses delayed/free data through `yfinance` when available. If network access, providers, or rate limits fail, the backend returns clearly marked sample data so the UI and scoring workflow can still be tested.

Every opportunity includes data freshness, risk notes, invalidation logic, and scoring components.
