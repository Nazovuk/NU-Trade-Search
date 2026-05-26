from __future__ import annotations

from datetime import datetime, timezone
from uuid import uuid4

from app.config import get_settings
from app.models.schemas import DashboardSummary, ScanResponse, UserSettings
from app.scanner.indicators import add_indicators
from app.scanner.provider import fetch_history, load_universe
from app.scanner.scoring import build_opportunity


LAST_SCAN: ScanResponse | None = None


def run_phase_one_scan(settings: UserSettings | None = None) -> ScanResponse:
    global LAST_SCAN
    config = get_settings()
    user_settings = settings or UserSettings(
        minimum_opportunity_score=config.min_opportunity_score,
        minimum_technical_score=config.min_technical_score,
        minimum_volume=config.min_avg_volume,
        minimum_price=config.min_price,
    )
    universe = load_universe(config.max_scan_tickers)
    opportunities = []
    rejected = []
    liquidity_pass = 0
    sample_mode_count = 0

    spy_history, _ = fetch_history("SPY")
    spy_close = spy_history["Close"] if not spy_history.empty else None

    for ticker in universe:
        symbol = ticker["symbol"]
        history, sample_mode = fetch_history(symbol)
        sample_mode_count += int(sample_mode)
        if history.empty:
            rejected.append({"ticker": symbol, "reason": "Missing price history"})
            continue

        latest = history.iloc[-1]
        avg_volume = float(history["Volume"].tail(20).mean())
        if float(latest["Close"]) < user_settings.minimum_price:
            rejected.append({"ticker": symbol, "reason": "Price below liquidity threshold"})
            continue
        if avg_volume < user_settings.minimum_volume:
            rejected.append({"ticker": symbol, "reason": "Average volume below liquidity threshold"})
            continue
        liquidity_pass += 1

        enriched = add_indicators(history, spy_close)
        opportunity = build_opportunity(symbol, ticker["company_name"], enriched)
        if opportunity is None:
            rejected.append({"ticker": symbol, "reason": "Technical score, total score, or risk/reward did not qualify"})
            continue
        if opportunity.opportunity_score < user_settings.minimum_opportunity_score:
            rejected.append({"ticker": symbol, "reason": "Opportunity score below settings threshold"})
            continue
        opportunities.append(opportunity)

    opportunities.sort(key=lambda item: item.opportunity_score, reverse=True)
    generated_at = datetime.now(timezone.utc)
    warning = None
    if sample_mode_count:
        warning = "Some or all provider calls used sample fallback data. Verify live data before decisions."

    summary = DashboardSummary(
        scan_run_id=str(uuid4()),
        generated_at=generated_at,
        total_tickers_scanned=len(universe),
        liquidity_pass_count=liquidity_pass,
        technical_setup_count=len(opportunities),
        options_setup_count=sum("Call Option Candidate" in item.categories for item in opportunities),
        market_regime="Bullish" if len(opportunities) >= 5 else "Neutral",
        data_freshness=generated_at,
        warning=warning,
        top_opportunities=opportunities[:10],
    )
    LAST_SCAN = ScanResponse(summary=summary, opportunities=opportunities, rejected=rejected[:50])
    return LAST_SCAN


def get_or_create_scan() -> ScanResponse:
    return LAST_SCAN or run_phase_one_scan()
