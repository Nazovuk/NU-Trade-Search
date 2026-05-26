import { AlertTriangle, Copy, TrendingUp } from "lucide-react";
import type { Opportunity } from "@/lib/types";

export function OpportunityCard({ opportunity }: { opportunity: Opportunity }) {
  return (
    <article className="rounded-lg border border-line bg-panel p-5 shadow-soft">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-semibold text-ink">{opportunity.ticker}</h3>
            <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-mint">{opportunity.final_verdict}</span>
          </div>
          <p className="mt-1 text-sm text-slate-600">{opportunity.company_name}</p>
          <p className="mt-2 text-sm font-medium text-ink">{opportunity.trade_type}</p>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center sm:min-w-72">
          <Metric label="Score" value={`${opportunity.opportunity_score}`} />
          <Metric label="Tech" value={`${opportunity.technical_score}/10`} />
          <Metric label="R/R" value={`1:${opportunity.risk_reward_ratio}`} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {opportunity.categories.map((category) => (
          <span key={category} className="rounded-md border border-line bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700">
            {category}
          </span>
        ))}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <TrendingUp size={16} />
            Why This Appeared
          </div>
          <ul className="mt-2 space-y-1 text-sm text-slate-700">
            {opportunity.why_this_appeared.slice(0, 5).map((reason) => (
              <li key={reason}>- {reason}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg bg-slate-50 p-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Info label="Price" value={`$${opportunity.current_price}`} />
            <Info label="Entry" value={opportunity.entry_zone} />
            <Info label="Stop" value={`$${opportunity.stop_level}`} />
            <Info label="Target 1" value={`$${opportunity.target_1}`} />
            <Info label="Target 2" value={`$${opportunity.target_2}`} />
            <Info label="Confidence" value={opportunity.confidence} />
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-line p-4">
          <p className="text-sm font-semibold text-ink">Suggested Option Structure</p>
          <p className="mt-1 text-sm text-slate-700">{opportunity.suggested_option_structure ?? "Not applicable"}</p>
        </div>
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
            <AlertTriangle size={16} />
            What Can Go Wrong
          </div>
          <p className="mt-1 text-sm text-amber-900">{opportunity.what_can_go_wrong[0]}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <span>Freshness: {new Date(opportunity.data_freshness).toLocaleString()}</span>
        <button className="inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm font-medium text-ink">
          <Copy size={15} />
          Copy thesis
        </button>
      </div>
    </article>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <div className="text-lg font-semibold text-ink">{value}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-slate-500">{label}</div>
      <div className="font-semibold text-ink">{value}</div>
    </div>
  );
}
