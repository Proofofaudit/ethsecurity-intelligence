"use client";

import { Accordion } from "radix-ui";
import { useCallback, useEffect, useState, type ReactNode } from "react";

/**
 * Expandable report sections (Radix Accordion, keyboard accessible). Content stays mounted so
 * in-page search finds it; a #section-id hash opens the matching section.
 */
export function Sections({ ids, defaultOpen, children }: { ids: string[]; defaultOpen: string[]; children: ReactNode }) {
  const [open, setOpen] = useState<string[]>(defaultOpen);

  const openFromHash = useCallback(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (ids.includes(id)) {
      setOpen((o) => (o.includes(id) ? o : [...o, id]));
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    }
  }, [ids]);

  useEffect(() => {
    const t = setTimeout(openFromHash, 0);
    window.addEventListener("hashchange", openFromHash);
    return () => {
      clearTimeout(t);
      window.removeEventListener("hashchange", openFromHash);
    };
  }, [openFromHash]);

  const all = open.length === ids.length;
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="text-xl font-semibold">Detailed research</h2>
        <button type="button" onClick={() => setOpen(all ? [] : ids)} className="link min-h-8 text-sm">
          {all ? "Collapse all sections" : "Expand all sections"}
        </button>
      </div>
      <Accordion.Root type="multiple" value={open} onValueChange={setOpen} className="space-y-2">
        {children}
      </Accordion.Root>
    </div>
  );
}

export function Section({ id, n, title, meta, children }: { id: string; n: number; title: string; meta?: ReactNode; children: ReactNode }) {
  return (
    <Accordion.Item value={id} id={id} className="scroll-mt-20 rounded-md border border-rule-2">
      <Accordion.Header asChild>
        <h2>
          <Accordion.Trigger className="group flex w-full items-start gap-3 rounded-t-md px-4 py-3 text-left hover:bg-paper-2 data-[state=open]:bg-paper-2 sm:px-5">
            <span className="num mt-0.5 w-6 shrink-0 text-sm text-ink-3">{String(n).padStart(2, "0")}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-base leading-snug font-semibold">{title}</span>
              {meta && <span className="mt-1 block text-sm leading-snug font-normal text-ink-2 wrap-anywhere">{meta}</span>}
            </span>
            <span aria-hidden="true" className="ml-auto shrink-0 text-ink-3 transition-transform duration-150 group-data-[state=open]:rotate-90">
              ›
            </span>
          </Accordion.Trigger>
        </h2>
      </Accordion.Header>
      <Accordion.Content forceMount className="min-w-0 border-t border-rule p-4 data-[state=closed]:hidden sm:px-5 sm:py-6">
        {children}
      </Accordion.Content>
    </Accordion.Item>
  );
}
