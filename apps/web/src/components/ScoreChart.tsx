"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Opportunity } from "@/lib/types";

export function ScoreChart({ opportunities }: { opportunities: Opportunity[] }) {
  const [mounted, setMounted] = useState(false);
  const data = opportunities.slice(0, 10).map((item) => ({
    ticker: item.ticker,
    score: item.opportunity_score,
    technical: item.technical_score * 10
  }));

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="h-72 w-full rounded-lg bg-slate-50" />;
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer minWidth={1} minHeight={288}>
        <BarChart data={data}>
          <CartesianGrid stroke="#D9E2EC" strokeDasharray="3 3" />
          <XAxis dataKey="ticker" />
          <YAxis domain={[0, 100]} />
          <Tooltip />
          <Bar dataKey="score" fill="#2F9E8F" radius={[4, 4, 0, 0]} />
          <Bar dataKey="technical" fill="#B7791F" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
