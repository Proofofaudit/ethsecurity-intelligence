"use client";

import type { ColumnDef, SortingState } from "@tanstack/react-table";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { DataTable, SortStatus } from "@/components/ui/data-table";
import { Check, selectClass, Segmented } from "@/components/ui/form";

export interface XrayRow {
  id: string;
  slug: string;
  initiative: string;
  type: "grant" | "rfp";
  index: number;
  name: string;
  amountCents: number;
  share: number | null;
  adoption: boolean;
  done: boolean;
  targetMonth: string | null;
  link: string | null;
  criteria: string[];
  questions: string[];
  thirdParty: string[];
}

type Tri = "any" | "yes" | "no";
const TRI: { value: Tri; label: string }[] = [
  { value: "any", label: "Any" },
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];
const tri = (t: Tri, v: boolean) => t === "any" || (t === "yes") === v;

function MilestoneDetails({ milestone: r }: { milestone: XrayRow }) {
  return (
    <details className="group">
      <summary className="cursor-pointer font-medium wrap-anywhere">
        <span className="num mr-1.5 text-ink-3">{r.index + 1}</span>
        {r.name}
        <span className="ml-1 text-xs text-ink-3 group-open:hidden">details</span>
      </summary>
      <div className="mt-3 space-y-3 border-l border-rule pl-3 text-sm leading-relaxed">
        <div>
          <p className="font-medium text-ink">Acceptance criteria</p>
          {r.criteria.length ? (
            <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-ink-2">
              {r.criteria.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          ) : (
            <p className="text-ink-3">None recorded</p>
          )}
        </div>
        {r.thirdParty.length > 0 && <p className="text-ink-2">Criteria wording that names outside parties: {r.thirdParty.map((t) => `“${t}”`).join(", ")}</p>}
        {r.link && (
          <p>
            Linked artifact:{" "}
            <a href={r.link} target="_blank" rel="noopener noreferrer" className="link break-all">
              {r.link.replace(/^https?:\/\//, "")}
            </a>
          </p>
        )}
        {r.questions.length > 0 && (
          <div>
            <p className="font-medium text-ink">Questions</p>
            <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-ink-2">
              {r.questions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </details>
  );
}

export function MilestoneTable({ rows, initiatives, initialInitiative }: { rows: XrayRow[]; initiatives: { slug: string; label: string }[]; initialInitiative: string }) {
  const [ini, setIni] = useState(initialInitiative);
  const [adoption, setAdoption] = useState<Tri>("any");
  const [done, setDone] = useState<Tri>("any");
  const [criteria, setCriteria] = useState<Tri>("any");
  const [thirdParty, setThirdParty] = useState<Tri>("any");
  const [withQuestions, setWithQuestions] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);

  const filtered = useMemo(() => {
    const f = rows.filter(
      (r) =>
        (!ini || r.slug === ini) &&
        tri(adoption, r.adoption) &&
        tri(done, r.done) &&
        tri(criteria, r.criteria.join("").trim().length > 0) &&
        tri(thirdParty, r.adoption || r.thirdParty.length > 0) &&
        (!withQuestions || r.questions.length > 0),
    );
    const s = sorting[0];
    if (!s) return f;
    const key: Record<string, (r: XrayRow) => number | string> = {
      initiative: (r) => r.initiative.toLowerCase(),
      amount: (r) => r.amountCents,
      share: (r) => r.share ?? -1,
      questions: (r) => r.questions.length,
      target: (r) => r.targetMonth ?? "",
    };
    const k = key[s.id];
    if (!k) return f;
    const dir = s.desc ? -1 : 1;
    return [...f].sort((a, b) => (k(a) < k(b) ? -dir : k(a) > k(b) ? dir : a.initiative.localeCompare(b.initiative) || a.index - b.index));
  }, [rows, ini, adoption, done, criteria, thirdParty, withQuestions, sorting]);

  const columns = useMemo<ColumnDef<XrayRow, unknown>[]>(
    () => [
      {
        id: "initiative",
        header: "Initiative",
        enableSorting: true,
        cell: ({ row: { original: r } }) => (
          <Link href={`/initiatives/${r.slug}#milestones`} className="font-medium hover:text-accent">
            {r.initiative}
          </Link>
        ),
        meta: { className: "w-[16%]" },
      },
      {
        id: "name",
        header: "Milestone",
        enableSorting: false,
        cell: ({ row: { original: r } }) => (
          <MilestoneDetails milestone={r} />
        ),
      },
      {
        id: "kind",
        header: "Type",
        enableSorting: false,
        cell: ({ row: { original: r } }) => <span className={r.adoption ? "text-st-partial" : "text-ink-2"}>{r.adoption ? "Adoption" : "Delivery"}</span>,
      },
      { id: "status", header: "Status", enableSorting: false, cell: ({ row: { original: r } }) => (r.done ? <span className="text-st-verified">Complete</span> : <span className="text-ink-3">Open</span>) },
      { id: "target", header: "Target", enableSorting: true, cell: ({ row: { original: r } }) => <span className="num text-xs">{r.targetMonth ?? <span className="font-sans text-ink-3">Not stated</span>}</span> },
      { id: "questions", header: "Questions", enableSorting: true, cell: ({ row: { original: r } }) => <span className="num">{r.questions.length}</span>, meta: { align: "right" } },
    ],
    [],
  );

  const reset = () => {
    setIni("");
    setAdoption("any");
    setDone("any");
    setCriteria("any");
    setThirdParty("any");
    setWithQuestions(false);
  };

  return (
    <div className="space-y-3">
      <div className="grid gap-x-6 gap-y-3 rounded-md border border-rule bg-paper-2 p-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <label className="block min-w-0">
          <span className="mb-1 block font-medium text-ink-2">Initiative</span>
          <select className={selectClass} value={ini} onChange={(e) => setIni(e.target.value)}>
            <option value="">All initiatives</option>
            {initiatives.map((i) => (
              <option key={i.slug} value={i.slug}>
                {i.label}
              </option>
            ))}
          </select>
        </label>
        <div>
          <span className="mb-1 block text-ink-3">Adoption-designated</span>
          <Segmented label="Adoption-designated" value={adoption} onChange={setAdoption} options={TRI} />
        </div>
        <div>
          <span className="mb-1 block text-ink-3">Marked complete</span>
          <Segmented label="Marked complete" value={done} onChange={setDone} options={TRI} />
        </div>
        <div>
          <span className="mb-1 block text-ink-3">Has acceptance criteria</span>
          <Segmented label="Has acceptance criteria" value={criteria} onChange={setCriteria} options={TRI} />
        </div>
        <div>
          <span className="mb-1 block text-ink-3">Depends on third parties</span>
          <Segmented label="Depends on third parties" value={thirdParty} onChange={setThirdParty} options={TRI} />
        </div>
        <div className="flex items-end">
          <Check checked={withQuestions} onChange={setWithQuestions} className="text-xs">
            Only milestones with questions
          </Check>
        </div>
        <div className="flex items-end justify-between gap-3">
          <span aria-live="polite">
            <span className="num">{filtered.length}</span> of <span className="num">{rows.length}</span> milestones
          </span>
          <Button size="sm" variant="ghost" onClick={reset}>
            Reset filters
          </Button>
        </div>
      </div>
      <p className="max-w-[75ch] text-sm text-ink-2">&ldquo;Depends on third parties&rdquo; means an adoption milestone, or acceptance criteria that mention outside parties by rule-based wording.</p>
      {filtered.length === 0 ? (
        <p className="py-6 text-sm text-ink-3">No milestone matches these filters.</p>
      ) : (
        <>
          <SortStatus sorting={sorting} onReset={() => setSorting([])} />
          <label className="flex items-center gap-2 text-sm xl:hidden">
            Sort
            <select className="min-h-9 max-w-full rounded-sm border border-rule-2 bg-paper px-2" value={sorting[0] ? `${sorting[0].id}:${sorting[0].desc ? "desc" : "asc"}` : ""} onChange={(e) => {
              const [id, direction] = e.target.value.split(":");
              setSorting(id ? [{ id, desc: direction === "desc" }] : []);
            }}>
              <option value="">Alphabetical (neutral)</option>
              <option value="initiative:asc">Initiative A to Z</option>
              <option value="initiative:desc">Initiative Z to A</option>
              <option value="target:asc">Target month ascending</option>
              <option value="target:desc">Target month descending</option>
              <option value="questions:asc">Fewest questions first</option>
              <option value="questions:desc">Most questions first</option>
            </select>
          </label>
          <div className="hidden xl:block">
            <DataTable data={filtered} columns={columns} sorting={sorting} onSortingChange={setSorting} getRowId={(r) => r.id} caption="Milestones across all cohort initiatives" />
          </div>
          <ul className="divide-y divide-rule rounded-md border border-rule xl:hidden" aria-label="Milestones across all cohort initiatives">
            {filtered.map((r) => (
              <li key={r.id} className="space-y-2 px-3 py-4 text-sm">
                <Link href={`/initiatives/${r.slug}#milestones`} className="link font-medium wrap-anywhere">{r.initiative}</Link>
                <MilestoneDetails milestone={r} />
                <dl className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-2">
                  <div><dt className="sr-only">Type</dt><dd>{r.adoption ? "Adoption" : "Delivery"}</dd></div>
                  <div><dt className="sr-only">Status</dt><dd>{r.done ? "Complete" : "Open"}</dd></div>
                  <div><dt className="inline font-medium">Target</dt>{" "}<dd className="inline">{r.targetMonth ?? "Not stated"}</dd></div>
                  <div><dt className="inline font-medium">Questions</dt>{" "}<dd className="num inline">{r.questions.length}</dd></div>
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
