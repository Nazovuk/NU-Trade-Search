import type { ScanResponse } from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export async function getDashboard(): Promise<ScanResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/dashboard`, { cache: "no-store" });
    if (!response.ok) throw new Error("API request failed");
    return response.json();
  } catch {
    return fallbackScan;
  }
}

export async function getReport(): Promise<string> {
  try {
    const response = await fetch(`${API_BASE_URL}/report`, { cache: "no-store" });
    if (!response.ok) throw new Error("Report request failed");
    const payload = (await response.json()) as { markdown: string };
    return payload.markdown;
  } catch {
    return "# NU Trade Search Gunluk Rapor\n\nAPI henuz calismiyor. Backend baslatildiginda rapor otomatik dolacak.";
  }
}

const now = new Date().toISOString();

const fallbackOpportunity = {
  ticker: "NVDA",
  company_name: "NVIDIA Corporation",
  current_price: 126.42,
  trade_type: "Swing Long + Call Candidate",
  categories: ["Swing Long", "Breakout", "Call Option Candidate"],
  opportunity_score: 86.4,
  technical_score: 8.9,
  volume_momentum_score: 8.2,
  confidence: "High" as const,
  setup_type: "Breakout",
  entry_zone: "$123.80-$127.40",
  stop_level: 118.1,
  target_1: 136.5,
  target_2: 144.2,
  risk_reward_ratio: 2.35,
  suggested_option_structure: "30-60 DTE call; prefer delta 0.30-0.45 if liquidity is acceptable",
  expiration_window: "30-60 DTE preferred",
  key_reason: "Trend alignment, positive MACD, strong relative strength, and volume confirmation",
  what_can_go_wrong: ["Failed breakout below stop invalidates the idea", "Broad market reversal can compress momentum"],
  earnings_warning: "Verify next earnings date manually before entry.",
  data_freshness: now,
  final_verdict: "Strong Candidate" as const,
  why_this_appeared: ["Price is above key moving averages", "Relative strength versus SPY is improving", "Volume confirms demand"],
  score_breakdown: {
    technical_setup: 89,
    volume_momentum: 82,
    options_quality: 55,
    news_sentiment: 50,
    insider_filings: 50,
    earnings_guidance_risk: 65,
    sector_market_context: 60,
    risk_management_quality: 82
  }
};

export const fallbackScan: ScanResponse = {
  summary: {
    scan_run_id: "fallback",
    generated_at: now,
    total_tickers_scanned: 30,
    liquidity_pass_count: 28,
    technical_setup_count: 3,
    options_setup_count: 3,
    market_regime: "Neutral",
    data_freshness: now,
    warning: "API unavailable. Showing frontend fallback sample data.",
    top_opportunities: [fallbackOpportunity]
  },
  opportunities: [fallbackOpportunity],
  rejected: [
    { ticker: "ABC", reason: "Technical score below 8/10" },
    { ticker: "XYZ", reason: "Average volume below liquidity threshold" }
  ]
};
