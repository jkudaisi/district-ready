"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Download, ShieldAlert } from "lucide-react";
import { FadeSwap } from "@/components/fade-swap";
import { ScoreGauge } from "@/components/gauge";
import { useAudience, useScenario } from "@/components/providers";
import { Badge, Button } from "@/components/ui";
import { downloadReadinessPdf } from "@/lib/pdf";
import { PRESETS, scenarioErrors } from "@/lib/presets";
import {
  CHALLENGE_LABEL,
  DEADLINE_LABEL,
  DEVICE_LABEL,
  IDENTITY_LABEL,
  MDM_LABEL,
  ROSTER_LABEL,
  formatNumber,
} from "@/lib/labels";
import { METHODOLOGY_RULES, buildReport, fitLabel } from "@/lib/report";
import { cn } from "@/lib/cn";
import {
  CHALLENGES,
  DEADLINES,
  DEVICES,
  IDENTITIES,
  MDMS,
  ROSTERING_OPTIONS,
  type Device,
  type Fit,
  type Severity,
} from "@/lib/types";

const card = "rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_rgba(15,23,42,0.04)]";

function fitTone(fit: Fit): "teal" | "blue" | "amber" | "slate" | "red" {
  switch (fit) {
    case "recommend":
      return "teal";
    case "included":
      return "blue";
    case "evaluate":
      return "slate";
    case "gap":
      return "red";
    default: {
      const unreachable: never = fit;
      return unreachable;
    }
  }
}

function severityTone(severity: Severity): "teal" | "amber" | "red" | "blue" {
  switch (severity) {
    case "info":
      return "blue";
    case "watch":
      return "amber";
    case "risk":
      return "red";
    default: {
      const unreachable: never = severity;
      return unreachable;
    }
  }
}

export function DiscoveryStudio() {
  const { audience } = useAudience();
  const { scenario, updateScenario, applyPreset } = useScenario();
  const errors = scenarioErrors(scenario);
  const report = useMemo(() => (errors.length === 0 ? buildReport(scenario) : null), [scenario, errors.length]);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [showMethod, setShowMethod] = useState(false);

  function toggleDevice(device: Device) {
    const exists = scenario.devices.includes(device);
    if (exists && scenario.devices.length === 1) return;
    const devices = exists ? scenario.devices.filter((item) => item !== device) : [...scenario.devices, device];
    updateScenario({ devices });
  }

  function onDownload() {
    if (!report) return;
    setPdfBusy(true);
    setPdfError(null);
    try {
      downloadReadinessPdf(scenario, audience);
    } catch (error) {
      const message = error instanceof Error ? error.message : "The PDF could not be created.";
      setPdfError(message);
    } finally {
      setPdfBusy(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
      <form className={cn(card, "h-fit space-y-5 xl:sticky xl:top-28")} onSubmit={(event) => event.preventDefault()}>
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#0F766E] uppercase">District intake</p>
          <h2 className="mt-1 text-lg font-semibold text-[#0B192C]">Load a fictional district</h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            {audience === "principal"
              ? "The report rewrites itself for instructional time, teacher adoption, and the calendar."
              : "The report rewrites itself for OUs, force-install, roster sync, and MDM prerequisites."}
          </p>
        </div>
        <div className="space-y-2">
          {PRESETS.map((preset) => {
            const selected = scenario.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left transition-colors",
                  selected ? "border-[#0D9488] bg-teal-50" : "border-slate-200 hover:border-slate-300 hover:bg-slate-50",
                )}
                aria-pressed={selected}
              >
                <span>
                  <span className="block text-sm font-semibold text-[#0B192C]">{preset.label}</span>
                  <span className="block text-xs text-slate-500">{preset.detail}</span>
                </span>
                {selected ? <Badge tone="teal">Loaded</Badge> : null}
              </button>
            );
          })}
        </div>
        <label className="block text-sm">
          <span className="mb-1.5 block font-medium text-slate-700">District name</span>
          <input
            value={scenario.name}
            onChange={(event) => updateScenario({ name: event.target.value })}
            className="h-10 w-full rounded-lg border border-slate-200 px-3 outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-slate-700">Students</span>
            <input
              type="number"
              min={0}
              value={scenario.students}
              onChange={(event) => {
                const value = Number(event.target.value);
                if (Number.isFinite(value)) updateScenario({ students: value });
              }}
              className="h-10 w-full rounded-lg border border-slate-200 px-3 outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-slate-700">Schools</span>
            <input
              type="number"
              min={0}
              value={scenario.schools}
              onChange={(event) => {
                const value = Number(event.target.value);
                if (Number.isFinite(value)) updateScenario({ schools: value });
              }}
              className="h-10 w-full rounded-lg border border-slate-200 px-3 outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
            />
          </label>
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-700">Student devices</legend>
          <div className="flex flex-wrap gap-2">
            {DEVICES.map((device) => {
              const selected = scenario.devices.includes(device);
              return (
                <button
                  key={device}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleDevice(device)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-sm",
                    selected ? "border-[#0D9488] bg-teal-50 font-semibold text-teal-900" : "border-slate-200 text-slate-600",
                  )}
                >
                  {DEVICE_LABEL[device]}
                </button>
              );
            })}
          </div>
        </fieldset>
        <SelectField
          label="Identity provider"
          value={scenario.identity}
          options={IDENTITIES.map((value) => ({ value, label: IDENTITY_LABEL[value] }))}
          onChange={(identity) => updateScenario({ identity })}
        />
        <SelectField
          label="Device management"
          value={scenario.mdm}
          options={MDMS.map((value) => ({ value, label: MDM_LABEL[value] }))}
          onChange={(mdm) => updateScenario({ mdm })}
        />
        <SelectField
          label="Rostering"
          value={scenario.rostering}
          options={ROSTERING_OPTIONS.map((value) => ({ value, label: ROSTER_LABEL[value] }))}
          onChange={(rostering) => updateScenario({ rostering })}
        />
        <SelectField
          label="Primary challenge"
          value={scenario.challenge}
          options={CHALLENGES.map((value) => ({ value, label: CHALLENGE_LABEL[value] }))}
          onChange={(challenge) => updateScenario({ challenge })}
        />
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-700">Deployment deadline</legend>
          <div className="grid grid-cols-4 gap-2">
            {DEADLINES.map((deadline) => {
              const selected = scenario.deadline === deadline;
              return (
                <button
                  key={deadline}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => updateScenario({ deadline })}
                  className={cn(
                    "rounded-lg border py-2 text-sm",
                    selected ? "border-[#0B192C] bg-[#0B192C] font-semibold text-white" : "border-slate-200 text-slate-600",
                  )}
                >
                  {DEADLINE_LABEL[deadline]}
                </button>
              );
            })}
          </div>
        </fieldset>
        {errors.length > 0 ? (
          <ul className="space-y-1 text-sm text-rose-700">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        ) : null}
      </form>

      {report ? (
        <FadeSwap id={audience} className="space-y-4">
          <section className={cn(card, "border-t-4 border-t-[#0D9488]")}>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <ScoreGauge score={report.score.total} />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#0F766E] uppercase">
                  Independent Assessment Methodology
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl font-semibold tracking-tight text-[#0B192C]">Infrastructure Readiness Score</h2>
                  <Badge tone={report.score.total >= 85 ? "teal" : report.score.total >= 70 ? "blue" : report.score.total >= 50 ? "amber" : "red"}>
                    {report.score.bandLabel}
                  </Badge>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{report.score.narrative[audience]}</p>
                <p className="mt-2 text-xs text-slate-500">
                  Weighted {report.score.weighted} · challenge {report.score.modifier} · adjusted {report.score.adjusted}, rounded to {report.score.total}. Not a GoGuardian score.
                </p>
              </div>
            </div>
            <div className="mt-5 space-y-3">
              {report.score.components.map((component) => (
                <div key={component.id}>
                  <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
                    <span className="font-medium text-slate-800">
                      {component.label}
                      <span className="ml-1 font-normal text-slate-400">{Math.round(component.weight * 100)}%</span>
                    </span>
                    <span className="tabular-nums">{component.score}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-[#0D9488]" style={{ width: `${component.score}%` }} />
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">{component.note[audience]}</p>
                </div>
              ))}
            </div>
            <button type="button" className="mt-4 text-sm font-semibold text-[#0F766E]" onClick={() => setShowMethod((open) => !open)}>
              {showMethod ? "Hide methodology" : "How this score is built"}
            </button>
            {showMethod ? (
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600">
                {METHODOLOGY_RULES.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            ) : null}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button onClick={onDownload} disabled={pdfBusy}>
                <Download className="h-4 w-4" aria-hidden />
                {pdfBusy ? "Preparing PDF" : "Download PDF proposal"}
              </Button>
              <span className="text-xs text-slate-500">
                {audience === "principal" ? "Written for a school principal." : "Written for an IT administrator."}
              </span>
            </div>
            {pdfError ? <p className="mt-2 text-sm text-rose-700">{pdfError}</p> : null}
          </section>

          <ReportSection title="Recommended GoGuardian products" kicker="Fit and rationale">
            <div className="space-y-4">
              {report.products.map((product) => (
                <article key={product.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-[#0B192C]">{product.name}</h3>
                    <Badge tone={fitTone(product.fit)}>{fitLabel(product.fit)}</Badge>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{product.rationale[audience]}</p>
                </article>
              ))}
            </div>
          </ReportSection>

          <ReportSection title="Potential compatibility issues and caveats" kicker="What can surprise a rollout">
            <ItemList items={report.caveats.map((item) => ({ ...item, text: item.body[audience] }))} />
          </ReportSection>

          <ReportSection title="Network and configuration prerequisites" kicker="Before the pilot bell">
            <ItemList items={report.prerequisites.map((item) => ({ ...item, text: item.body[audience] }))} />
          </ReportSection>

          <ReportSection title="Risks and mitigation" kicker="What to staff before go-live">
            <ItemList items={report.risks.map((item) => ({ ...item, text: item.body[audience] }))} />
          </ReportSection>

          <ReportSection title="Phased implementation timeline" kicker={`${formatNumber(scenario.deadline)} day plan`}>
            <ol className="space-y-4">
              {report.phases.map((phase, index) => (
                <li key={phase.name} className="grid gap-3 sm:grid-cols-[120px_minmax(0,1fr)]">
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-[#0F766E] uppercase">{phase.window}</p>
                    <p className="text-sm font-semibold text-[#0B192C]">
                      {index + 1}. {phase.name}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm leading-relaxed text-slate-600">{phase.body[audience]}</p>
                    <ul className="mt-2 space-y-1 text-sm text-slate-700">
                      {phase.outcomes.map((outcome) => (
                        <li key={outcome} className="flex gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#14B8A6]" />
                          {outcome}
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </ReportSection>
        </FadeSwap>
      ) : (
        <div className={cn(card, "flex items-start gap-3")}>
          <ShieldAlert className="mt-0.5 h-5 w-5 text-amber-600" />
          <div>
            <h2 className="font-semibold text-[#0B192C]">The report needs a complete district.</h2>
            <p className="mt-1 text-sm text-slate-600">Add a name, a student count, a school count, and at least one device.</p>
          </div>
        </div>
      )}
    </div>
  );
}

function SelectField<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-slate-700">{label}</span>
      <select
        value={String(value)}
        onChange={(event) => {
          const next = options.find((option) => String(option.value) === event.target.value);
          if (next) onChange(next.value);
        }}
        className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none focus:border-[#0D9488] focus:ring-2 focus:ring-[#0D9488]/20"
      >
        {options.map((option) => (
          <option key={String(option.value)} value={String(option.value)}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function ReportSection({ title, kicker, children }: { title: string; kicker: string; children: ReactNode }) {
  return (
    <section className={card}>
      <p className="text-[11px] font-semibold tracking-[0.16em] text-[#0F766E] uppercase">{kicker}</p>
      <h2 className="mt-1 text-lg font-semibold text-[#0B192C]">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function ItemList({ items }: { items: { title: string; severity: Severity; text: string }[] }) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <article key={item.title} className="rounded-xl border border-slate-100 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-[#0B192C]">{item.title}</h3>
            <Badge tone={severityTone(item.severity)}>{item.severity}</Badge>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p>
        </article>
      ))}
    </div>
  );
}
