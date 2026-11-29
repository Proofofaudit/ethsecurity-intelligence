"use client";

import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { PRIVACY_LOCAL_KEYS } from "@/lib/privacy";

export const ONBOARDING_KEY = PRIVACY_LOCAL_KEYS.onboarding;

export const ONBOARDING_STEPS = [
  { icon: "search", text: "Type your name or X handle" },
  { icon: "cards", text: "See documented team connections and proposals related to public work" },
  { icon: "team", text: "Open a dossier to see public evidence and past delivery" },
  { icon: "vote", text: "Voting happens only on TheDAO's site, this tool never sees your vote" },
] as const;

const listeners = new Set<() => void>();
const read = () => {
  try {
    return window.localStorage.getItem(ONBOARDING_KEY) === "dismissed";
  } catch {
    return false;
  }
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
function dismiss() {
  try {
    window.localStorage.setItem(ONBOARDING_KEY, "dismissed");
  } catch {
    /* storage disabled: hide for this page view only */
    hiddenThisView = true;
  }
  listeners.forEach((l) => l());
}
let hiddenThisView = false;

/** Dismissible four-step intro. The dismissal is the only thing stored, in this browser. */
export function Onboarding() {
  const dismissed = useSyncExternalStore(subscribe, () => read() || hiddenThisView, () => true);
  if (dismissed) return null;
  return (
    <details data-onboarding className="border-y border-rule py-3">
      <summary className="cursor-pointer text-sm font-semibold">How this works</summary>
      <div className="mt-2 flex justify-end">
        <Button size="sm" variant="ghost" onClick={dismiss} data-onboarding-dismiss>
          Dismiss
        </Button>
      </div>
      <ol className="max-w-[70ch] list-decimal space-y-2 pl-5 pb-2 text-sm leading-relaxed text-ink-2">
        {ONBOARDING_STEPS.map((step) => <li key={step.icon}>{step.text}</li>)}
      </ol>
    </details>
  );
}
