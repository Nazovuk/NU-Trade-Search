"use client";

import { Clipboard, Download } from "lucide-react";

export function ReportPanel({ markdown }: { markdown: string }) {
  const copy = async () => {
    await navigator.clipboard.writeText(markdown);
  };

  const download = () => {
    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "nu-trade-search-report.md";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="rounded-lg border border-line bg-panel p-5 shadow-soft">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold text-ink">Daily Turkish Report</h2>
        <div className="flex gap-2">
          <button onClick={copy} className="inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm font-medium text-ink">
            <Clipboard size={15} />
            Copy
          </button>
          <button onClick={download} className="inline-flex items-center gap-2 rounded-md bg-ink px-3 py-2 text-sm font-medium text-white">
            <Download size={15} />
            Export
          </button>
        </div>
      </div>
      <pre className="max-h-96 overflow-auto whitespace-pre-wrap rounded-lg bg-slate-950 p-4 text-sm leading-6 text-slate-100">{markdown}</pre>
    </section>
  );
}
