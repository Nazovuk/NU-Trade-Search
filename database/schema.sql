create extension if not exists "uuid-ossp";

create table if not exists tickers (
  id uuid primary key default uuid_generate_v4(),
  symbol text not null unique,
  company_name text not null,
  exchange text,
  sector text,
  industry text,
  market_cap numeric,
  is_active boolean not null default true,
  is_etf boolean not null default false,
  is_optionable boolean,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists daily_prices (
  id uuid primary key default uuid_generate_v4(),
  ticker_id uuid not null references tickers(id) on delete cascade,
  trade_date date not null,
  open numeric not null,
  high numeric not null,
  low numeric not null,
  close numeric not null,
  adj_close numeric,
  volume bigint not null,
  created_at timestamptz not null default now(),
  unique(ticker_id, trade_date)
);

create table if not exists technical_indicators (
  id uuid primary key default uuid_generate_v4(),
  ticker_id uuid not null references tickers(id) on delete cascade,
  trade_date date not null,
  sma_20 numeric,
  sma_50 numeric,
  sma_100 numeric,
  sma_200 numeric,
  ema_8 numeric,
  ema_21 numeric,
  rsi_14 numeric,
  macd numeric,
  macd_signal numeric,
  macd_histogram numeric,
  atr_14 numeric,
  volume_vs_20d numeric,
  relative_strength_spy numeric,
  distance_52w_high numeric,
  distance_52w_low numeric,
  support_level numeric,
  resistance_level numeric,
  trend_quality numeric,
  created_at timestamptz not null default now(),
  unique(ticker_id, trade_date)
);

create table if not exists options_snapshots (
  id uuid primary key default uuid_generate_v4(),
  ticker_id uuid not null references tickers(id) on delete cascade,
  snapshot_at timestamptz not null,
  expiration_date date not null,
  contract_symbol text not null,
  option_type text not null check (option_type in ('call', 'put')),
  strike numeric not null,
  bid numeric,
  ask numeric,
  last_price numeric,
  volume bigint,
  open_interest bigint,
  implied_volatility numeric,
  delta numeric,
  spread_pct numeric,
  created_at timestamptz not null default now()
);

create table if not exists news_items (
  id uuid primary key default uuid_generate_v4(),
  ticker_id uuid references tickers(id) on delete cascade,
  symbol text not null,
  source text,
  headline text not null,
  url text,
  published_at timestamptz,
  sentiment_label text,
  sentiment_score numeric,
  catalyst_type text,
  created_at timestamptz not null default now()
);

create table if not exists insider_events (
  id uuid primary key default uuid_generate_v4(),
  ticker_id uuid references tickers(id) on delete cascade,
  symbol text not null,
  insider_name text,
  transaction_type text,
  shares numeric,
  transaction_value numeric,
  filing_date date,
  source text,
  url text,
  created_at timestamptz not null default now()
);

create table if not exists earnings_events (
  id uuid primary key default uuid_generate_v4(),
  ticker_id uuid references tickers(id) on delete cascade,
  symbol text not null,
  earnings_date date,
  fiscal_period text,
  eps_estimate numeric,
  eps_actual numeric,
  revenue_estimate numeric,
  revenue_actual numeric,
  guidance_label text,
  source text,
  created_at timestamptz not null default now()
);

create table if not exists scan_runs (
  id uuid primary key default uuid_generate_v4(),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  status text not null default 'running',
  provider_status jsonb not null default '{}'::jsonb,
  total_tickers_scanned integer not null default 0,
  liquidity_pass_count integer not null default 0,
  technical_setup_count integer not null default 0,
  options_setup_count integer not null default 0,
  notes text
);

create table if not exists opportunity_scores (
  id uuid primary key default uuid_generate_v4(),
  scan_run_id uuid references scan_runs(id) on delete cascade,
  ticker_id uuid references tickers(id) on delete cascade,
  symbol text not null,
  company_name text not null,
  current_price numeric not null,
  categories text[] not null default '{}',
  total_score numeric not null,
  technical_score numeric not null,
  volume_momentum_score numeric not null,
  options_quality_score numeric,
  news_sentiment_score numeric,
  insider_filings_score numeric,
  earnings_guidance_score numeric,
  sector_market_score numeric,
  risk_management_score numeric,
  confidence text not null,
  setup_type text not null,
  entry_zone_low numeric,
  entry_zone_high numeric,
  stop_level numeric,
  target_1 numeric,
  target_2 numeric,
  risk_reward_ratio numeric,
  suggested_option_structure text,
  expiration_window text,
  key_reason text not null,
  risk_notes text not null,
  earnings_warning text,
  final_verdict text not null,
  why_this_appeared text[] not null default '{}',
  reject_reason text,
  data_freshness timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists reports (
  id uuid primary key default uuid_generate_v4(),
  scan_run_id uuid references scan_runs(id) on delete set null,
  report_date date not null,
  language text not null default 'tr',
  title text not null,
  markdown text not null,
  created_at timestamptz not null default now()
);

create table if not exists watchlist (
  id uuid primary key default uuid_generate_v4(),
  symbol text not null unique,
  company_name text,
  notes text,
  preferred_trade_types text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists user_settings (
  id uuid primary key default uuid_generate_v4(),
  profile_name text not null default 'default',
  minimum_opportunity_score numeric not null default 70,
  minimum_technical_score numeric not null default 8,
  minimum_volume bigint not null default 750000,
  minimum_price numeric not null default 5,
  include_small_caps boolean not null default false,
  include_biotech boolean not null default true,
  exclude_earnings_within_days integer not null default 7,
  preferred_trade_types text[] not null default array['Swing Long', 'Call Option Candidate', 'Pullback', 'Breakout'],
  watchlist_tickers text[] not null default '{}',
  risk_tolerance text not null default 'moderate',
  max_results_per_report integer not null default 25,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_daily_prices_ticker_date on daily_prices(ticker_id, trade_date desc);
create index if not exists idx_opportunity_scores_scan_score on opportunity_scores(scan_run_id, total_score desc);
create index if not exists idx_news_items_symbol_published on news_items(symbol, published_at desc);
