export type ScoreBreakdown = {
  technical_setup: number;
  volume_momentum: number;
  options_quality: number;
  news_sentiment: number;
  insider_filings: number;
  earnings_guidance_risk: number;
  sector_market_context: number;
  risk_management_quality: number;
};

export type Opportunity = {
  ticker: string;
  company_name: string;
  current_price: number;
  trade_type: string;
  categories: string[];
  opportunity_score: number;
  technical_score: number;
  volume_momentum_score: number;
  confidence: "Low" | "Medium" | "High";
  setup_type: string;
  entry_zone: string;
  stop_level: number;
  target_1: number;
  target_2: number;
  risk_reward_ratio: number;
  suggested_option_structure?: string;
  expiration_window?: string;
  key_reason: string;
  what_can_go_wrong: string[];
  earnings_warning?: string;
  data_freshness: string;
  final_verdict: "Strong Candidate" | "Watch" | "Avoid" | "Wait for Entry";
  why_this_appeared: string[];
  reject_reason?: string;
  score_breakdown: ScoreBreakdown;
};

export type ScanResponse = {
  summary: {
    scan_run_id: string;
    generated_at: string;
    total_tickers_scanned: number;
    liquidity_pass_count: number;
    technical_setup_count: number;
    options_setup_count: number;
    market_regime: "Bullish" | "Neutral" | "Bearish" | "Risk-Off";
    data_freshness: string;
    warning?: string;
    top_opportunities: Opportunity[];
  };
  opportunities: Opportunity[];
  rejected: { ticker: string; reason: string }[];
};
