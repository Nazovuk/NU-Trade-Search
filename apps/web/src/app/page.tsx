import { Activity, AlertCircle, BarChart3, Clock, Database, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { OpportunityCard } from "@/components/OpportunityCard";
import { ReportPanel } from "@/components/ReportPanel";
import { ScanControls } from "@/components/ScanControls";
import { ScoreChart } from "@/components/ScoreChart";
import { getDashboard, getReport } from "@/lib/api";

export const dynamic = "force-dynamic";

const sections = [
  "Dashboard",
  "Today's Best Opportunities",
  "Swing Trade Scanner",
  "Options Scanner",
  "Watchlist",
  "Ticker Deep Dive",
  "Earnings & Guidance",
  "Insider/Filings",
  "Settings",
  "Scan History"
];

export default async function Home() {
  const [scan, report] = await Promise.all([getDashboard(), getReport()]);
  const top = scan.opportunities;

  return (
    <main className="min-h-screen">
      <header className="border-b border-line bg-panel">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-mint">
              <ShieldCheck size={16} />
              Private research only. No broker execution.
            </div>
            <h1 className="mt-2 text-3xl font-semibold tracking-normal text-ink">NU Trade Search</h1>
            <p className="mt-1 max-w-3xl text-sm text-slate-600">
              Market-wide opportunity scanner for swing and options research with explainable scores, risks, invalidation levels, and data freshness.
            </p>
          </div>
          <div className="rounded-lg border border-line bg-slate-50 px-4 py-3 text-sm text-slate-700">
            <div className="font-semibold text-ink">Market Regime: {scan.summary.market_regime}</div>
            <div>Freshness: {new Date(scan.summary.data_freshness).toLocaleString()}</div>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[240px_1fr]">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <nav className="rounded-lg border border-line bg-panel p-3 shadow-soft">
            {sections.map((section) => (
              <a key={section} href={`#${section.toLowerCase().replaceAll(" ", "-").replaceAll("&", "and")}`} className="block rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                {section}
              </a>
            ))}
          </nav>
        </aside>

        <div className="space-y-6">
          {scan.summary.warning ? (
            <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <AlertCircle className="mt-0.5 shrink-0" size={18} />
              {scan.summary.warning}
            </div>
          ) : null}

          <section id="dashboard" className="space-y-4">
            <div className="grid metric-grid gap-3">
              <Metric icon={<Database size={18} />} label="Tickers Scanned" value={scan.summary.total_tickers_scanned} />
              <Metric icon={<Activity size={18} />} label="Liquidity Passed" value={scan.summary.liquidity_pass_count} />
              <Metric icon={<BarChart3 size={18} />} label="Technical Setups" value={scan.summary.technical_setup_count} />
              <Metric icon={<Clock size={18} />} label="Options Setups" value={scan.summary.options_setup_count} />
            </div>
            <section className="rounded-lg border border-line bg-panel p-5 shadow-soft">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-ink">Top 10 Score Map</h2>
                <span className="text-xs text-slate-500">Score vs technical quality</span>
              </div>
              <ScoreChart opportunities={top} />
            </section>
            <ScanControls />
          </section>

          <section id="today's-best-opportunities" className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-ink">Today's Best Opportunities</h2>
                <p className="text-sm text-slate-600">Display rule: total score &gt;= 70, technical score &gt;= 8/10, liquidity passed, measurable risk/reward.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {["Swing", "Call", "Put", "CSP", "Breakout", "Pullback", "Reversal"].map((filter) => (
                  <button key={filter} className="rounded-md border border-line bg-panel px-3 py-2 text-sm font-medium text-ink">
                    {filter}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              {top.length ? top.map((item) => <OpportunityCard key={item.ticker} opportunity={item} />) : <EmptyState />}
            </div>
          </section>

          <section id="swing-trade-scanner" className="rounded-lg border border-line bg-panel p-5 shadow-soft">
            <h2 className="text-lg font-semibold text-ink">Swing Trade Scanner</h2>
            <OpportunityTable opportunities={top} />
          </section>

          <section id="options-scanner" className="rounded-lg border border-line bg-panel p-5 shadow-soft">
            <h2 className="text-lg font-semibold text-ink">Options Scanner</h2>
            <p className="mt-2 text-sm text-slate-600">Phase 1 marks option candidates from technical context. Phase 2 will add chain liquidity, spread, open interest, IV, DTE, and delta checks.</p>
          </section>

          <section id="watchlist" className="rounded-lg border border-line bg-panel p-5 shadow-soft">
            <h2 className="text-lg font-semibold text-ink">Watchlist</h2>
            <p className="mt-2 text-sm text-slate-600">Watchlist persistence is ready in the schema and will connect to Supabase in the next persistence pass.</p>
          </section>

          <section id="ticker-deep-dive" className="rounded-lg border border-line bg-panel p-5 shadow-soft">
            <h2 className="text-lg font-semibold text-ink">Ticker Deep Dive</h2>
            <p className="mt-2 text-sm text-slate-600">Select an opportunity from the scanner to inspect indicators, support/resistance, and a TradingView embed in the next UI iteration.</p>
          </section>

          <section id="earnings-and-guidance" className="rounded-lg border border-line bg-panel p-5 shadow-soft">
            <h2 className="text-lg font-semibold text-ink">Earnings & Guidance Monitor</h2>
            <p className="mt-2 text-sm text-slate-600">Phase 3 will add earnings dates, beat/miss context, guidance labels, and holding-through-earnings risk.</p>
          </section>

          <section id="insider-filings" className="rounded-lg border border-line bg-panel p-5 shadow-soft">
            <h2 className="text-lg font-semibold text-ink">Insider/Filings Monitor</h2>
            <p className="mt-2 text-sm text-slate-600">SEC EDGAR and Finnhub insider modules are planned for Form 4, 8-K, 10-Q/10-K, and dilution risk detection.</p>
          </section>

          <section id="settings" className="rounded-lg border border-line bg-panel p-5 shadow-soft">
            <h2 className="text-lg font-semibold text-ink">Settings</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {["Minimum opportunity score: 70", "Minimum technical score: 8", "Minimum volume: 750,000", "Minimum price: $5", "Exclude earnings within: 7 days", "Risk tolerance: Moderate"].map((setting) => (
                <div key={setting} className="rounded-lg bg-slate-50 p-3 text-sm font-medium text-slate-700">{setting}</div>
              ))}
            </div>
          </section>

          <section id="scan-history" className="rounded-lg border border-line bg-panel p-5 shadow-soft">
            <h2 className="text-lg font-semibold text-ink">Scan History</h2>
            <p className="mt-2 text-sm text-slate-600">Current scan ID: {scan.summary.scan_run_id}</p>
          </section>

          <ReportPanel markdown={report} />
        </div>
      </div>
    </main>
  );
}

function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-lg border border-line bg-panel p-4 shadow-soft">
      <div className="flex items-center justify-between text-slate-500">
        {icon}
        <span className="text-xs font-semibold uppercase">{label}</span>
      </div>
      <div className="mt-3 text-3xl font-semibold text-ink">{value}</div>
    </div>
  );
}

function OpportunityTable({ opportunities }: { opportunities: Awaited<ReturnType<typeof getDashboard>>["opportunities"] }) {
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="border-b border-line text-xs uppercase text-slate-500">
          <tr>
            <th className="py-3">Ticker</th>
            <th>Score</th>
            <th>Trade Type</th>
            <th>Setup</th>
            <th>Volume</th>
            <th>R/R</th>
            <th>Verdict</th>
          </tr>
        </thead>
        <tbody>
          {opportunities.map((item) => (
            <tr key={item.ticker} className="border-b border-line">
              <td className="py-3 font-semibold text-ink">{item.ticker}</td>
              <td>{item.opportunity_score}</td>
              <td>{item.trade_type}</td>
              <td>{item.setup_type}</td>
              <td>{item.volume_momentum_score}/10</td>
              <td>1:{item.risk_reward_ratio}</td>
              <td>{item.final_verdict}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-lg border border-dashed border-line bg-panel p-8 text-center text-sm text-slate-600">
      No opportunities met the strict Phase 1 display rules. Lower thresholds in settings or run a broader scan.
    </div>
  );
}
