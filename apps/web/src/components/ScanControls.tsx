"use client";

import { RefreshCw } from "lucide-react";
import { useState } from "react";

type ScanState = "idle" | "running" | "success" | "error";

export function ScanControls() {
  const [state, setState] = useState<ScanState>("idle");
  const [message, setMessage] = useState("Automatic scans run on US market weekdays.");

  const runScan = async () => {
    setState("running");
    setMessage("Running scan on Render backend...");
    try {
      const response = await fetch("/api/cron/scan", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        throw new Error(payload.message ?? "Scan failed");
      }
      setState("success");
      setMessage(`Scan complete: ${payload.technicalSetupCount ?? 0} setups found.`);
    } catch {
      setState("error");
      setMessage("Scan failed. Try again after the backend wakes up.");
    }
  };

  return (
    <div className="rounded-lg border border-line bg-panel p-5 shadow-soft">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink">Automation</h2>
          <p className="mt-1 text-sm text-slate-600">
            Scheduled scans: weekdays at 12:30 UTC and 20:30 UTC. That is roughly US pre-market and after close during UK summer time.
          </p>
          <p className={`mt-2 text-sm ${state === "error" ? "text-coral" : "text-slate-600"}`}>{message}</p>
        </div>
        <button
          onClick={runScan}
          disabled={state === "running"}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-60"
        >
          <RefreshCw size={16} className={state === "running" ? "animate-spin" : ""} />
          Run Scan Now
        </button>
      </div>
    </div>
  );
}
