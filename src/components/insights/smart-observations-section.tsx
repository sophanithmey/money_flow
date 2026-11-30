"use client";

import { AlertCircle, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import type { SmartObservation } from "@/types/insights";

type Props = {
  observations: SmartObservation[];
};

export function SmartObservationsSection({ observations }: Props) {
  return (
    <section aria-labelledby="insights-observations-heading" className="flex flex-col gap-3">
      <h2
        id="insights-observations-heading"
        className="text-xs font-semibold uppercase tracking-wide text-ink-soft"
      >
        Smart Observations
      </h2>

      {observations.length === 0 ? (
        <div className="rounded-card bg-surface p-4 text-center text-xs text-ink-soft">
          Keep logging expenses — notable changes and patterns will appear here.
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {observations.map((obs) => {
            const isAttention = obs.severity === "attention";
            return (
              <li
                key={obs.id}
                className={cn(
                  "flex items-start gap-3 rounded-card p-4",
                  isAttention ? "bg-pastel-butter" : "bg-pastel-lavender",
                )}
              >
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-white/80 text-ink">
                  {isAttention ? (
                    <AlertCircle className="size-4" />
                  ) : (
                    <Sparkles className="size-4" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-ink">
                      {obs.title}
                    </p>
                    {obs.metric && (
                      <span className="shrink-0 rounded-chip bg-white/80 px-2 py-0.5 text-[11px] font-bold text-ink">
                        {obs.metric}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                    {obs.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
