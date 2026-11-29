import type { CoveragePart } from "@/lib/team/types";
import { cn } from "@/lib/util/cn";

const TONE: Record<CoveragePart["tone"], string> = {
  in_scope: "bg-st-verified",
  unmatched: "bg-st-partial",
  unchecked: "bg-ink-3",
};

function pct(count: number, total: number) {
  if (total <= 0) return "0%";
  return `${((count / total) * 100).toFixed(1)}%`;
}

/** Labelled count split from a source page. The bar repeats the words; colour is not the only cue. */
export function CoverageBar({ totalLabel, parts }: { totalLabel?: string; parts: CoveragePart[] }) {
  const total = parts.reduce((s, p) => s + p.count, 0);
  const alt = parts.map((p) => `${p.count.toLocaleString("en-US")} ${p.label} (${pct(p.count, total)})`).join(", ");
  return (
    <figure className="mt-3 max-w-[520px] rounded-md border border-rule bg-paper-2 p-3" data-coverage-bar>
      {totalLabel && <figcaption className="text-base font-semibold text-ink">{totalLabel}</figcaption>}
      <div className="mt-1.5 flex h-3 overflow-hidden rounded-xs bg-paper-3" role="img" aria-label={alt}>
        {parts.map((p) => (
          <span key={p.label} className={cn("block h-full", TONE[p.tone])} style={{ width: total ? `${(p.count / total) * 100}%` : "0%" }} />
        ))}
      </div>
      <ul className="mt-3 divide-y divide-rule text-sm text-ink-2">
        {parts.map((p) => (
          <li key={p.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 py-1.5">
            <span className="flex min-w-0 items-center gap-2">
              <span aria-hidden="true" className={cn("inline-block size-2.5 shrink-0 rounded-[1px]", TONE[p.tone])} />
              {p.label}
            </span>
            <span className="num text-right whitespace-nowrap text-ink">
              {p.count.toLocaleString("en-US")} <span className="text-ink-3">{pct(p.count, total)}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-ink-2">Counts stated on the source page. This bar is not a score.</p>
    </figure>
  );
}
