from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


OpportunityCategory = Literal[
    "Swing Long",
    "Swing Short",
    "Call Option Candidate",
    "Put Option Candidate",
    "Cash-Secured Put Candidate",
    "Covered Call Candidate",
    "Breakout",
    "Pullback",
    "Reversal",
    "Momentum Continuation",
    "Earnings Run-Up",
    "High-IV Premium Selling",
    "Avoid / Too Risky",
]


class ScoreBreakdown(BaseModel):
    technical_setup: float
    volume_momentum: float
    options_quality: float
    news_sentiment: float
    insider_filings: float
    earnings_guidance_risk: float
    sector_market_context: float
    risk_management_quality: float


class Opportunity(BaseModel):
    ticker: str
    company_name: str
    current_price: float
    trade_type: str
    categories: list[OpportunityCategory]
    opportunity_score: float
    technical_score: float
    volume_momentum_score: float
    confidence: Literal["Low", "Medium", "High"]
    setup_type: str
    entry_zone: str
    stop_level: float
    target_1: float
    target_2: float
    risk_reward_ratio: float
    suggested_option_structure: str | None = None
    expiration_window: str | None = None
    key_reason: str
    what_can_go_wrong: list[str]
    earnings_warning: str | None = None
    data_freshness: datetime
    final_verdict: Literal["Strong Candidate", "Watch", "Avoid", "Wait for Entry"]
    why_this_appeared: list[str]
    reject_reason: str | None = None
    score_breakdown: ScoreBreakdown


class DashboardSummary(BaseModel):
    scan_run_id: str
    generated_at: datetime
    total_tickers_scanned: int
    liquidity_pass_count: int
    technical_setup_count: int
    options_setup_count: int
    market_regime: Literal["Bullish", "Neutral", "Bearish", "Risk-Off"]
    data_freshness: datetime
    warning: str | None = None
    top_opportunities: list[Opportunity]


class ScanResponse(BaseModel):
    summary: DashboardSummary
    opportunities: list[Opportunity]
    rejected: list[dict[str, str]] = Field(default_factory=list)


class UserSettings(BaseModel):
    minimum_opportunity_score: float = 70
    minimum_technical_score: float = 8
    minimum_volume: int = 750_000
    minimum_price: float = 5
    include_small_caps: bool = False
    include_biotech: bool = True
    exclude_earnings_within_days: int = 7
    preferred_trade_types: list[str] = Field(default_factory=lambda: ["Swing Long", "Call Option Candidate", "Pullback", "Breakout"])
    watchlist_tickers: list[str] = Field(default_factory=list)
    risk_tolerance: Literal["conservative", "moderate", "aggressive"] = "moderate"
    max_results_per_report: int = 25
