from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone

import pandas as pd

from app.models.schemas import Opportunity, ScoreBreakdown


@dataclass
class CandidateScore:
    technical: float
    volume: float
    risk: float
    categories: list[str]
    reasons: list[str]
    risks: list[str]
    setup_type: str
    verdict: str


def clamp(value: float, low: float = 0, high: float = 10) -> float:
    return max(low, min(high, value))


def score_technical(row: pd.Series, prev: pd.Series) -> CandidateScore:
    score = 0.0
    categories: list[str] = []
    reasons: list[str] = []
    risks: list[str] = []

    price = float(row["Close"])
    atr = float(row.get("ATR14") or 0)
    resistance = float(row.get("Resistance") or price)
    support = float(row.get("Support") or price)
    rsi = float(row.get("RSI14") or 50)
    rel_strength = float(row.get("RelativeStrengthSPY") or 0)
    volume_vs = float(row.get("VolumeVs20D") or 1)

    moving_average_checks = [
        ("EMA8", 1.3, "Price is above the 8-day EMA"),
        ("EMA21", 1.3, "Price is above the 21-day EMA"),
        ("SMA20", 1.2, "Price is above the 20-day SMA"),
        ("SMA50", 1.3, "Price is above the 50-day SMA"),
        ("SMA200", 1.0, "Price is above the 200-day SMA"),
    ]
    for key, weight, reason in moving_average_checks:
        value = row.get(key)
        if pd.notna(value) and price > float(value):
            score += weight
            reasons.append(reason)

    if pd.notna(row.get("MACDHistogram")) and float(row["MACDHistogram"]) > 0:
        score += 1
        reasons.append("MACD momentum is positive")
    if 50 <= rsi <= 68:
        score += 1.1
        reasons.append("RSI is constructive without being stretched")
    elif rsi > 75:
        risks.append("RSI is extended; chasing risk is elevated")
    if volume_vs >= 1.4:
        score += 1
        reasons.append(f"Volume is {volume_vs:.1f}x the 20-day average")
    if rel_strength > 0:
        score += 1.2
        reasons.append("Relative strength versus SPY is improving")

    previous_resistance = float(prev.get("Resistance") or resistance)
    if price > previous_resistance and volume_vs >= 1.2:
        score += 0.9
        categories.append("Breakout")
        reasons.append("Price is pressing through recent resistance with volume confirmation")
    elif pd.notna(row.get("EMA21")) and abs(price - float(row["EMA21"])) / price < 0.035 and price > float(row["SMA50"]):
        score += 0.7
        categories.append("Pullback")
        reasons.append("Price is pulling back near short-term trend support")
    else:
        categories.append("Momentum Continuation")

    if atr <= 0:
        risks.append("ATR is unavailable, so risk levels are less reliable")
    if price < support:
        risks.append("Price is below recent support")

    technical = clamp(score)
    volume_score = clamp(5 + ((volume_vs - 1) * 2) + (1.5 if rel_strength > 0 else 0) + (0.8 if rsi > 55 else 0))
    risk_score = 8.5 if atr > 0 and support < price < resistance * 1.08 else 6.5
    if risk_score >= 8:
        reasons.append("Stop and target structure is measurable from recent range and ATR")

    if technical >= 8.7:
        verdict = "Strong Candidate"
    elif technical >= 8:
        verdict = "Watch"
    else:
        verdict = "Wait for Entry"

    if "Breakout" in categories:
        setup_type = "Breakout"
    elif "Pullback" in categories:
        setup_type = "Pullback"
    else:
        setup_type = "Momentum Continuation"
    categories.insert(0, "Swing Long")
    categories.append("Call Option Candidate")

    return CandidateScore(
        technical=round(technical, 1),
        volume=round(volume_score, 1),
        risk=round(risk_score, 1),
        categories=categories,
        reasons=reasons[:7],
        risks=risks or ["Market weakness can invalidate the setup", "A failed move below the stop level invalidates the idea"],
        setup_type=setup_type,
        verdict=verdict,
    )


def build_opportunity(symbol: str, company_name: str, df: pd.DataFrame) -> Opportunity | None:
    clean = df.dropna(subset=["Close", "Volume", "SMA50", "EMA21", "RSI14", "ATR14"])
    if len(clean) < 2:
        return None

    row = clean.iloc[-1]
    prev = clean.iloc[-2]
    score = score_technical(row, prev)
    price = float(row["Close"])
    atr = float(row["ATR14"])
    support = float(row.get("Support") or price - atr)
    resistance = float(row.get("Resistance") or price + (2 * atr))

    if score.technical < 8:
        return None

    stop = max(price - (1.25 * atr), support * 0.985)
    target_1 = max(resistance, price + (2.25 * atr))
    target_2 = price + (3.5 * atr)
    risk = max(price - stop, 0.01)
    reward = max(target_1 - price, 0.01)
    risk_reward = reward / risk

    options_quality = 6.5
    news_score = 6.0
    insider_score = 6.0
    earnings_score = 7.0
    sector_score = 6.5
    total = (
        score.technical * 10 * 0.30
        + score.volume * 10 * 0.15
        + options_quality * 10 * 0.15
        + news_score * 10 * 0.10
        + insider_score * 10 * 0.10
        + earnings_score * 10 * 0.10
        + sector_score * 10 * 0.05
        + score.risk * 10 * 0.05
    )

    if total < 70 or risk_reward < 1.4:
        return None

    confidence = "High" if total >= 82 and score.technical >= 8.7 else "Medium"
    low_entry = price - (0.35 * atr)
    high_entry = price + (0.2 * atr)

    return Opportunity(
        ticker=symbol,
        company_name=company_name,
        current_price=round(price, 2),
        trade_type="Swing Long + Call Candidate",
        categories=score.categories,
        opportunity_score=round(total, 1),
        technical_score=score.technical,
        volume_momentum_score=score.volume,
        confidence=confidence,
        setup_type=score.setup_type,
        entry_zone=f"${low_entry:.2f}-${high_entry:.2f}",
        stop_level=round(stop, 2),
        target_1=round(target_1, 2),
        target_2=round(target_2, 2),
        risk_reward_ratio=round(risk_reward, 2),
        suggested_option_structure="30-60 DTE call; prefer delta 0.30-0.45 if spread and open interest are acceptable",
        expiration_window="30-60 DTE preferred",
        key_reason="; ".join(score.reasons[:4]),
        what_can_go_wrong=score.risks,
        earnings_warning="Check next earnings date before entry; Phase 1 marks this as unavailable if provider data is missing.",
        data_freshness=datetime.now(timezone.utc),
        final_verdict=score.verdict,
        why_this_appeared=score.reasons,
        score_breakdown=ScoreBreakdown(
            technical_setup=round(score.technical * 10, 1),
            volume_momentum=round(score.volume * 10, 1),
            options_quality=round(options_quality * 10, 1),
            news_sentiment=round(news_score * 10, 1),
            insider_filings=round(insider_score * 10, 1),
            earnings_guidance_risk=round(earnings_score * 10, 1),
            sector_market_context=round(sector_score * 10, 1),
            risk_management_quality=round(score.risk * 10, 1),
        ),
    )
