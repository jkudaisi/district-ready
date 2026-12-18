"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, ClipboardCheck, LifeBuoy, MonitorSmartphone, Waypoints } from "lucide-react";
import { FadeSwap } from "@/components/fade-swap";
import { ScoreGauge } from "@/components/gauge";
import { useAudience, useScenario } from "@/components/providers";
import { Badge } from "@/components/ui";
import { formatNumber } from "@/lib/labels";
import { buildReport } from "@/lib/report";
import { buildSnapshot, type CampusPhase } from "@/lib/snapshot";

const card = "rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_12px_32px_rgba(15,23,42,0.04)]";

function phaseTone(phase: CampusPhase): "teal" | "blue" | "amber" | "slate" {
  switch (phase) {
    case "Live":
      return "teal";
    case "Pilot":
    case "Training":
      return "blue";
    case "Discovery":
      return "amber";
    case "Scheduled":
      return "slate";
    default: {
      const unreachable: never = phase;
      return unreachable;
    }
  }
}

const MODULES = [
  {
    href: "/discovery",
    title: "Discovery",
    module: "Module 1",
    icon: ClipboardCheck,
    text: "Score a district and download the readiness proposal.",
  },
  {
    href: "/simulator",
    title: "Policy Simulator",
    module: "Module 2",
    icon: MonitorSmartphone,
    text: "Put Admin and a Teacher Scene on opposite sides of a Chromebook.",
  },
  {
    href: "/lab",
    title: "Troubleshooting Lab",
    module: "Module 3",
    icon: LifeBuoy,
    text: "Work five incidents from the block page to the stakeholder explanation.",
  },
  {
    href: "/architecture",
    title: "Architecture",
    module: "Module 4",
    icon: Waypoints,
    text: "Click the path from directory and MDM to Admin and Teacher.",
  },
];

export function CommandCenter() {
  const { audience } = useAudience();
  const { scenario } = useScenario();
  const report = useMemo(() => buildReport(scenario), [scenario]);
  const snapshot = useMemo(() => buildSnapshot(scenario, report), [scenario, report]);
  const ratio = Math.min(100, Math.round((snapshot.day / scenario.deadline) * 100));

  return (
    <div className="space-y-6">
      <section className={`${card} overflow-hidden`}>
        <div className="grid gap-6 p-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:p-6">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#0F766E] uppercase">Module 5 · Live rollout snapshot</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#0B192C] sm:text-3xl">{scenario.name}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              Synthetic district, fictional staff, and an independent score. The header toggle changes this page, and every other workspace, between a school principal and an IT administrator.
            </p>
            <FadeSwap id={audience}>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-700">{snapshot.phaseDetail[audience]}</p>
            </FadeSwap>
            <div className="mt-5">
              <div className="mb-1 flex justify-between text-xs text-slate-500">
                <span>
                  Day {snapshot.day} of {scenario.deadline}
                </span>
                <span>{snapshot.phaseName}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-[#0D9488]" style={{ width: `${ratio}%` }} />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-2xl bg-[#0B192C] px-4 py-3 text-white">
            <div className="rounded-full bg-white">
              <ScoreGauge score={report.score.total} />
            </div>
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[#14B8A6] uppercase">Independent methodology</p>
              <p className="mt-1 text-lg font-semibold">{report.score.bandLabel}</p>
              <Link href="/discovery" className="mt-2 inline-flex items-center gap-1 text-sm text-teal-100 hover:text-white">
                Open the full report <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <FadeSwap id={`${audience}-${scenario.presetId}-${scenario.deadline}-${scenario.challenge}`}>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Kpi
            label={audience === "principal" ? "Teachers running sessions" : "Devices checking in"}
            value={audience === "principal" ? `${snapshot.teacherAdoptionPct}%` : `${snapshot.reportingPct}%`}
            detail={audience === "principal" ? "Share of teachers who have started a class session in this wave." : "Share of in-scope devices reporting through the extension or the App."}
          />
          <Kpi
            label={audience === "principal" ? "Focus Scenes this wave" : "OU coverage verified"}
            value={audience === "principal" ? String(snapshot.focusSessions) : `${snapshot.extensionCoveragePct}%`}
            detail={audience === "principal" ? "Classroom sessions using a Focus Scene, counted for the schools already in motion." : "Student OUs where force-install or the App deploy has been checked, not only planned."}
          />
          <Kpi
            label={audience === "principal" ? "Schools live" : "Roster source"}
            value={audience === "principal" ? `${snapshot.schoolsLive}/${formatNumber(scenario.schools)}` : scenario.rostering === "csv" ? "File" : "Synced"}
            detail={audience === "principal" ? snapshot.roster.principal : snapshot.roster.administrator}
          />
          <Kpi
            label={audience === "principal" ? "Student safety path" : "Safety product"}
            value={scenario.challenge === "safety" ? "In plan" : "Later"}
            detail={audience === "principal" ? snapshot.safety.principal : snapshot.safety.administrator}
          />
        </div>
      </FadeSwap>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
        <section className={card}>
          <div className="flex items-end justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-semibold text-[#0B192C]">School wave</h2>
              <p className="text-sm text-slate-500">
                Showing {snapshot.rows.length} of {formatNumber(scenario.schools)} fictional campuses.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-xs tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3 font-medium">School</th>
                  <th className="px-3 py-3 font-medium">Phase</th>
                  <th className="px-3 py-3 font-medium">Students</th>
                  {audience === "principal" ? (
                    <>
                      <th className="px-3 py-3 font-medium">Teachers</th>
                      <th className="px-5 py-3 font-medium">Focus Scene</th>
                    </>
                  ) : (
                    <>
                      <th className="px-3 py-3 font-medium">Coverage</th>
                      <th className="px-5 py-3 font-medium">OU</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {snapshot.rows.map((row) => (
                  <tr key={row.name} className="border-t border-slate-100">
                    <td className="px-5 py-3 font-medium text-[#0B192C]">{row.name}</td>
                    <td className="px-3 py-3">
                      <Badge tone={phaseTone(row.phase)}>{row.phase}</Badge>
                    </td>
                    <td className="px-3 py-3 tabular-nums text-slate-600">{formatNumber(row.students)}</td>
                    {audience === "principal" ? (
                      <>
                        <td className="px-3 py-3 text-slate-600">{row.teacherAdoption}</td>
                        <td className="px-5 py-3 text-slate-600">{row.focus}</td>
                      </>
                    ) : (
                      <>
                        <td className="px-3 py-3 text-slate-600">{row.coverage}</td>
                        <td className="px-5 py-3 font-mono text-xs text-slate-600">{row.ou}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {snapshot.hiddenSchools > 0 ? (
            <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
              {formatNumber(snapshot.hiddenSchools)} more campuses sit in later waves and are not listed here.
            </p>
          ) : null}
        </section>

        <div className="space-y-6">
          <section className={`${card} p-5`}>
            <h2 className="font-semibold text-[#0B192C]">Next actions</h2>
            <FadeSwap id={audience}>
              <ol className="mt-3 space-y-3">
                {snapshot.nextActions.map((action, index) => (
                  <li key={action.administrator} className="flex gap-3 text-sm leading-relaxed text-slate-600">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-teal-50 text-xs font-semibold text-teal-800">
                      {index + 1}
                    </span>
                    {action[audience]}
                  </li>
                ))}
              </ol>
            </FadeSwap>
          </section>
          <section className={`${card} p-5`}>
            <h2 className="font-semibold text-[#0B192C]">This week</h2>
            <ul className="mt-3 space-y-3">
              {snapshot.activity.map((item) => (
                <li key={item.administrator} className="border-l-2 border-[#14B8A6] pl-3 text-sm leading-relaxed text-slate-600">
                  {item[audience]}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-sm font-semibold tracking-[0.14em] text-slate-500 uppercase">The other four workspaces</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {MODULES.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${card} group flex items-start gap-3 p-4 transition-colors hover:border-[#0D9488]`}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#0B192C] text-[#14B8A6]">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span>
                  <span className="text-[11px] font-semibold tracking-[0.14em] text-[#0F766E] uppercase">{item.module}</span>
                  <span className="mt-0.5 block font-semibold text-[#0B192C]">{item.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-slate-600">{item.text}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Kpi({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <article className={`${card} p-4`}>
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-[#0B192C]">{value}</p>
      <p className="mt-2 text-xs leading-relaxed text-slate-500">{detail}</p>
    </article>
  );
}
