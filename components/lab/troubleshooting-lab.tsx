"use client";

import { useState } from "react";
import { Check, ExternalLink, LoaderCircle } from "lucide-react";
import { FadeSwap } from "@/components/fade-swap";
import { useAudience } from "@/components/providers";
import { Badge, Button } from "@/components/ui";
import { INCIDENTS, type CheckStatus, type Incident } from "@/lib/incidents";
import { cn } from "@/lib/cn";

type RunState = "idle" | "running" | "done";

export function TroubleshootingLab() {
  const { audience } = useAudience();
  const [activeId, setActiveId] = useState(INCIDENTS[0]?.id ?? "youtube");
  const [runs, setRuns] = useState<Record<string, Record<string, RunState>>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const incident = INCIDENTS.find((item) => item.id === activeId) ?? INCIDENTS[0];

  if (!incident) return null;

  const incidentRuns = runs[incident.id] ?? {};
  const doneCount = incident.checks.filter((check) => incidentRuns[check.id] === "done").length;
  const findingsOpen = revealed[incident.id] || doneCount === incident.checks.length;

  function runCheck(checkId: string) {
    setRuns((current) => ({
      ...current,
      [incident.id]: { ...current[incident.id], [checkId]: "running" },
    }));
    window.setTimeout(() => {
      setRuns((current) => ({
        ...current,
        [incident.id]: { ...current[incident.id], [checkId]: "done" },
      }));
    }, 650);
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
      <div className="space-y-2 lg:sticky lg:top-36 lg:self-start">
        {INCIDENTS.map((item) => {
          const selected = item.id === incident.id;
          const itemRuns = runs[item.id] ?? {};
          const complete = item.checks.every((check) => itemRuns[check.id] === "done") || revealed[item.id];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveId(item.id)}
              className={cn(
                "w-full rounded-xl border px-3 py-3 text-left",
                selected ? "border-[#0D9488] bg-white shadow-sm" : "border-transparent bg-white/60 hover:bg-white",
              )}
              aria-pressed={selected}
            >
              <span className="text-[11px] font-semibold tracking-[0.14em] text-[#0F766E] uppercase">Incident {item.code}</span>
              <span className="mt-1 block text-sm font-semibold text-[#0B192C]">{item.title}</span>
              <span className="mt-1 block text-xs text-slate-500">
                {item.school}
                {complete ? " · reviewed" : ""}
              </span>
            </button>
          );
        })}
      </div>

      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-[#0F766E] uppercase">Incident {incident.code}</p>
        <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#0B192C]">{incident.title}</h2>
        <p className="mt-1 text-sm text-slate-500">
          {incident.reporter} · {incident.school}
        </p>
        <p className="mt-4 text-sm leading-relaxed text-slate-700">{incident.symptom}</p>
        <FadeSwap id={audience}>
          <p className="mt-3 rounded-xl bg-slate-50 px-3 py-3 text-sm leading-relaxed text-slate-700">{incident.impact[audience]}</p>
        </FadeSwap>

        <div className="mt-6 flex items-center justify-between gap-3">
          <h3 className="font-semibold text-[#0B192C]">Diagnostic checks</h3>
          <span className="text-xs text-slate-500">
            {doneCount} of {incident.checks.length} run
          </span>
        </div>
        <ol className="mt-3 space-y-3">
          {incident.checks.map((check, index) => {
            const state = incidentRuns[check.id] ?? "idle";
            return (
              <li key={check.id} className="rounded-xl border border-slate-100 p-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-400">Check {index + 1}</p>
                    <p className="font-medium text-slate-900">{check.title}</p>
                    <p className="mt-1 text-sm text-slate-600">{check.intent[audience]}</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => runCheck(check.id)} disabled={state === "running"}>
                    {state === "running" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
                    {state === "done" ? "Run again" : "Run check"}
                  </Button>
                </div>
                {state === "done" ? <CheckResult status={check.status} title={check.resultTitle} body={check.result[audience]} /> : null}
              </li>
            );
          })}
        </ol>

        {!findingsOpen ? (
          <div className="mt-4">
            <Button variant="navy" onClick={() => setRevealed((current) => ({ ...current, [incident.id]: true }))}>
              Reveal findings
            </Button>
            <p className="mt-2 text-xs text-slate-500">Run the checks first if you want the lab to earn the answer.</p>
          </div>
        ) : (
          <Findings incident={incident} audienceKey={audience} />
        )}
      </article>
    </div>
  );
}

function CheckResult({ status, title, body }: { status: CheckStatus; title: string; body: string }) {
  const tone = status === "pass" ? "teal" : status === "warn" ? "amber" : "red";
  const label = status === "pass" ? "Clear" : status === "warn" ? "Watch" : "Failed";
  return (
    <div className="mt-3 rounded-lg bg-slate-50 p-3">
      <div className="flex items-center gap-2">
        <Badge tone={tone}>{label}</Badge>
        <p className="text-sm font-semibold text-[#0B192C]">{title}</p>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{body}</p>
    </div>
  );
}

function Findings({ incident, audienceKey }: { incident: Incident; audienceKey: "principal" | "administrator" }) {
  const steps = incident.steps[audienceKey];
  return (
    <FadeSwap id={audienceKey} className="mt-6 space-y-4 border-t border-slate-100 pt-5">
      <section>
        <h3 className="font-semibold text-[#0B192C]">Root cause</h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">{incident.cause[audienceKey]}</p>
      </section>
      <section>
        <h3 className="font-semibold text-[#0B192C]">Resolution</h3>
        <ol className="mt-2 space-y-2">
          {steps.map((step, index) => (
            <li key={step} className="flex gap-2 text-sm leading-relaxed text-slate-700">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#0B192C] text-[11px] text-white">{index + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </section>
      <section className="rounded-xl border border-teal-100 bg-teal-50/70 p-4">
        <div className="flex items-center gap-2">
          <Check className="h-4 w-4 text-[#0F766E]" />
          <h3 className="font-semibold text-[#0B192C]">
            {audienceKey === "principal" ? "How to explain this to a school principal" : "How to explain this to an IT administrator"}
          </h3>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">{incident.explanation[audienceKey]}</p>
      </section>
      <ul className="flex flex-wrap gap-3 text-sm">
        {incident.sources.map((source) => (
          <li key={source.href}>
            <a className="inline-flex items-center gap-1 text-[#0F766E] hover:underline" href={source.href} target="_blank" rel="noreferrer">
              {source.label}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </li>
        ))}
      </ul>
    </FadeSwap>
  );
}
