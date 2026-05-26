import { NextResponse } from "next/server";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const startedAt = new Date().toISOString();
  const response = await fetch(`${API_BASE_URL}/scan`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    cache: "no-store"
  });

  if (!response.ok) {
    return NextResponse.json(
      {
        ok: false,
        startedAt,
        completedAt: new Date().toISOString(),
        status: response.status,
        message: "Backend scan request failed"
      },
      { status: 502 }
    );
  }

  const payload = await response.json();

  return NextResponse.json({
    ok: true,
    startedAt,
    completedAt: new Date().toISOString(),
    scanRunId: payload.summary?.scan_run_id,
    totalTickersScanned: payload.summary?.total_tickers_scanned,
    technicalSetupCount: payload.summary?.technical_setup_count,
    optionsSetupCount: payload.summary?.options_setup_count,
    marketRegime: payload.summary?.market_regime,
    dataFreshness: payload.summary?.data_freshness
  });
}
