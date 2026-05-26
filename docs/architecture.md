# Architecture

NU Trade Search is split into a private web UI and a scanner API.

## Frontend

- Next.js App Router
- TypeScript
- Tailwind CSS
- Recharts for dashboard visuals
- Middleware-based basic authentication

## Backend

- FastAPI
- yfinance price and options data
- Explainable technical indicators
- Composite score model
- Provider fallback and sample-mode degradation

## Persistence

Supabase PostgreSQL stores:

- ticker universe
- daily prices
- technical indicators
- options snapshots
- news items
- insider events
- earnings events
- scan runs
- opportunity scores
- reports
- watchlist
- user settings

## Non-Execution Boundary

The system intentionally has no broker API, no order model, no account model, and no trade execution service. Generated opportunities are research candidates only.
