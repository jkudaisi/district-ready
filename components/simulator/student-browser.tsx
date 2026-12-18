"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Lock, Plus, RotateCw, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { BOOKMARKS, classify, currentUrl, displayUrl, type BrowserTab, type PolicyInputs, type Verdict } from "@/lib/policy";
import { cn } from "@/lib/cn";

type Props = {
  tabs: BrowserTab[];
  activeId: string;
  inputs: PolicyInputs;
  verdict: Verdict;
  districtName: string;
  domain: string;
  toast: string | null;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  onNewTab: () => void;
  onNavigate: (href: string) => void;
  onBack: () => void;
  onForward: () => void;
  onReload: () => void;
};

export function StudentBrowser(props: Props) {
  const active = props.tabs.find((tab) => tab.id === props.activeId) ?? props.tabs[0];
  const href = active ? currentUrl(active) : "about:newtab";
  const site = classify(href);
  const canBack = active ? active.index > 0 : false;
  const canForward = active ? active.index < active.history.length - 1 : false;
  const reduce = useReducedMotion();

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-300 bg-[#DEE1E6] shadow-[0_16px_40px_rgba(15,23,42,0.12)]">
      <div className="flex items-end gap-1 px-2 pt-2">
        <div className="flex min-w-0 flex-1 items-end gap-1 overflow-x-auto">
          {props.tabs.map((tab) => {
            const selected = tab.id === props.activeId;
            const label = classify(currentUrl(tab)).label;
            return (
              <div
                key={tab.id}
                className={cn(
                  "group flex h-9 max-w-[190px] min-w-[120px] items-center gap-1 rounded-t-lg px-2 text-xs",
                  selected ? "bg-white text-slate-800" : "bg-[#C8CCD1] text-slate-600",
                )}
              >
                <button type="button" className="min-w-0 flex-1 truncate text-left" onClick={() => props.onSelect(tab.id)}>
                  {label}
                </button>
                <button type="button" aria-label={`Close ${label}`} className="rounded p-0.5 hover:bg-black/5" onClick={() => props.onClose(tab.id)}>
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>
        <button
          type="button"
          aria-label="New tab"
          onClick={props.onNewTab}
          className="mb-1 grid h-7 w-7 shrink-0 place-items-center rounded-full text-slate-600 hover:bg-white/70"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
      <div className="flex items-center gap-1.5 bg-white px-2 py-2">
        <IconButton label="Back" disabled={!canBack} onClick={props.onBack}>
          <ArrowLeft className="h-4 w-4" />
        </IconButton>
        <IconButton label="Forward" disabled={!canForward} onClick={props.onForward}>
          <ArrowRight className="h-4 w-4" />
        </IconButton>
        <IconButton label="Reload" onClick={props.onReload}>
          <RotateCw className="h-4 w-4" />
        </IconButton>
        <Omnibox key={href} url={href} onSubmit={props.onNavigate} />
      </div>
      <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-white px-2 py-1.5">
        {BOOKMARKS.map((bookmark) => (
          <button
            key={bookmark.href}
            type="button"
            onClick={() => props.onNavigate(bookmark.href)}
            className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] text-slate-700 hover:bg-slate-200"
          >
            {bookmark.label}
          </button>
        ))}
      </div>
      <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-slate-50 px-2 py-1.5">
        <Chip on={props.inputs.blockGaming} label={props.inputs.gamingUrlException ? "Admin · URL exception" : props.inputs.blockGaming ? "Admin · Games blocked" : "Admin · Games open"} />
        <Chip on={props.inputs.restrictYoutube} label={props.inputs.restrictYoutube ? "YouTube · channel rules" : "YouTube · open"} />
        <Chip on={props.inputs.safeSearch} label={props.inputs.safeSearch ? "SafeSearch + blocklist" : "Blocklist off"} />
        <Chip on={props.inputs.session && props.inputs.focusScene} label={props.inputs.session && props.inputs.focusScene ? "Focus Scene" : "No Scene"} />
        <Chip on={props.inputs.session && props.inputs.tabLimit} label={props.inputs.session && props.inputs.tabLimit ? "3-tab limit" : "No tab limit"} />
      </div>
      <div className="relative h-[460px] overflow-hidden bg-white">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${href}-${props.verdict.kind}`}
            className="h-full overflow-auto"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
          >
            <Stage href={href} verdict={props.verdict} inputs={props.inputs} districtName={props.districtName} domain={props.domain} onNavigate={props.onNavigate} />
          </motion.div>
        </AnimatePresence>
        <AnimatePresence>
          {props.toast ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="absolute right-3 bottom-3 left-3 rounded-xl border border-[#0B192C] bg-[#0B192C] px-3 py-3 text-sm text-white shadow-lg sm:left-auto sm:max-w-sm"
              role="status"
            >
              <p className="text-[11px] font-semibold tracking-wide text-[#14B8A6] uppercase">GoGuardian Teacher</p>
              <p className="mt-1 leading-relaxed">{props.toast}</p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
      <p className="sr-only">
        {site.label}. {props.verdict.summary}
      </p>
    </div>
  );
}

function Omnibox({ url, onSubmit }: { url: string; onSubmit: (value: string) => void }) {
  const [draft, setDraft] = useState(displayUrl(url));
  return (
    <form
      className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full bg-[#F1F3F4] px-3"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(draft);
      }}
    >
      <Lock className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden />
      <input
        aria-label="Address"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder="Search or enter a site"
        className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none"
      />
    </form>
  );
}

function IconButton({
  children,
  label,
  onClick,
  disabled,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid h-8 w-8 place-items-center rounded-full text-slate-600 hover:bg-slate-100 disabled:opacity-30"
    >
      {children}
    </button>
  );
}

function Chip({ on, label }: { on: boolean; label: string }) {
  return (
    <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold", on ? "bg-teal-50 text-teal-800" : "bg-slate-200 text-slate-600")}>
      {label}
    </span>
  );
}

function Stage({
  href,
  verdict,
  inputs,
  districtName,
  domain,
  onNavigate,
}: {
  href: string;
  verdict: Verdict;
  inputs: PolicyInputs;
  districtName: string;
  domain: string;
  onNavigate: (href: string) => void;
}) {
  if (verdict.kind === "admin") {
    return (
      <div className="flex h-full flex-col bg-white">
        <div className="h-1.5 bg-[#0B192C]" />
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-8 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#0B192C] text-[#14B8A6]">
            <Lock className="h-6 w-6" />
          </div>
          <p className="mt-4 text-xs font-semibold tracking-wide text-slate-500 uppercase">{districtName}</p>
          <h3 className="mt-1 text-2xl font-semibold text-[#0B192C]">This page is blocked</h3>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">{verdict.summary}</p>
          <p className="mt-3 font-mono text-xs text-slate-500">{displayUrl(href)}</p>
          <p className="mt-4 text-xs text-slate-500">Attempts to visit this page are logged.</p>
          <p className="mt-4 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            GoGuardian Admin · {verdict.policy} · {verdict.category}
          </p>
          <p className="mt-3 text-[11px] text-slate-400">Bypass is not enabled in this demonstration.</p>
        </div>
      </div>
    );
  }

  if (verdict.kind === "scene") {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-[#F6F1E8] px-6 text-center">
        <p className="text-xs font-semibold tracking-[0.16em] text-[#9A3412] uppercase">GoGuardian Teacher</p>
        <h3 className="mt-2 text-3xl font-semibold text-[#0B192C]">Hey there</h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-700">
          A Focus Scene is active for this class, and this site is not on the allow list.
        </p>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">{verdict.summary}</p>
        <p className="mt-4 font-mono text-xs text-slate-500">{displayUrl(href)}</p>
        <p className="mt-4 text-xs text-slate-500">Ask your teacher if this site is part of the lesson. Ending the session removes this Scene.</p>
      </div>
    );
  }

  return <AllowedPage href={href} verdict={verdict} inputs={inputs} domain={domain} onNavigate={onNavigate} />;
}

function AllowedPage({
  href,
  verdict,
  inputs,
  domain,
  onNavigate,
}: {
  href: string;
  verdict: Verdict;
  inputs: PolicyInputs;
  domain: string;
  onNavigate: (href: string) => void;
}) {
  const site = classify(href);
  return (
    <div className="relative h-full">
      <span className="absolute top-2 right-2 z-10 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium text-slate-500 shadow-sm">
        Simulated page
      </span>
      {site.kind === "newtab" ? <NewTab domain={domain} onNavigate={onNavigate} /> : null}
      {site.kind === "docs" ? <DocPage /> : null}
      {site.kind === "khan" ? <KhanPage /> : null}
      {site.kind === "quizlet" ? <QuizletPage /> : null}
      {site.kind === "gaming" ? <GamePage host={site.host} /> : null}
      {site.kind === "youtube-home" ? <YouTubeHome restricted={inputs.restrictYoutube} onNavigate={onNavigate} /> : null}
      {site.kind === "youtube-watch" ? <YouTubeWatch blocked={verdict.kind === "youtube"} summary={verdict.summary} /> : null}
      {site.kind === "twitch" ? <TwitchPage /> : null}
      {site.kind === "search" ? <SearchPage safe={inputs.safeSearch} /> : null}
      {site.kind === "generic" ? <GenericPage host={site.host} summary={verdict.summary} /> : null}
    </div>
  );
}

function NewTab({ domain, onNavigate }: { domain: string; onNavigate: (href: string) => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center bg-gradient-to-b from-white to-slate-100 px-4">
      <p className="text-sm text-slate-500">Signed in as Jordan Ellis · jellis@{domain}</p>
      <h3 className="mt-1 text-2xl font-semibold text-[#0B192C]">Good morning, Jordan</h3>
      <div className="mt-6 grid w-full max-w-lg grid-cols-3 gap-2">
        {BOOKMARKS.map((bookmark) => (
          <button
            key={bookmark.href}
            type="button"
            onClick={() => onNavigate(bookmark.href)}
            className="rounded-xl border border-slate-200 bg-white px-2 py-3 text-[11px] text-slate-700 shadow-sm hover:border-[#0D9488]"
          >
            {bookmark.label.split("/")[0]}
          </button>
        ))}
      </div>
    </div>
  );
}

function DocPage() {
  return (
    <div className="h-full bg-[#F8F9FA] p-4">
      <div className="mx-auto h-full max-w-xl rounded-sm bg-white p-6 shadow">
        <p className="text-xs text-slate-400">docs.google.com · Period 3 · shared with Ms. Chen</p>
        <h3 className="mt-2 text-xl font-semibold text-slate-900">Lab report, period 3</h3>
        <p className="mt-4 text-sm leading-7 text-slate-700">
          Question: what happens to oxygen during cellular respiration? Jordan Ellis is editing paragraph two. The cursor is in the document, and the page is on the Focus allow list as the class workspace.
        </p>
        <div className="mt-4 h-2 w-2/3 rounded bg-slate-100" />
        <div className="mt-2 h-2 w-1/2 rounded bg-slate-100" />
      </div>
    </div>
  );
}

function KhanPage() {
  return (
    <div className="h-full bg-white">
      <div className="h-12 bg-[#0B192C]" />
      <div className="p-5">
        <p className="text-xs font-semibold text-[#0F766E]">Biology · Unit 4</p>
        <h3 className="mt-1 text-xl font-semibold text-[#0B192C]">Cellular respiration</h3>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-600">
          A simulated lesson page. Cells release energy from glucose. The next practice set asks students to order glycolysis, the Krebs cycle, and the electron transport chain.
        </p>
        <div className="mt-4 h-2 w-full max-w-md overflow-hidden rounded-full bg-slate-100">
          <div className="h-full w-2/3 rounded-full bg-[#14B8A6]" />
        </div>
        <p className="mt-1 text-xs text-slate-500">Lesson progress 68%</p>
      </div>
    </div>
  );
}

function QuizletPage() {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="flex h-full flex-col items-center justify-center bg-slate-50 p-6">
      <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Biology unit 4 · 12 terms</p>
      <button
        type="button"
        onClick={() => setFlipped((value) => !value)}
        className="mt-4 w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"
      >
        <p className="text-xs text-slate-400">{flipped ? "Definition" : "Term"}</p>
        <p className="mt-2 text-xl font-semibold text-[#0B192C]">{flipped ? "Division of the nucleus" : "Mitosis"}</p>
        <p className="mt-4 text-xs text-slate-500">Click the card to flip</p>
      </button>
    </div>
  );
}

function GamePage({ host }: { host: string }) {
  const tiles = ["Fraction Reef", "Integer Run", "Factor Forest"];
  return (
    <div className="h-full bg-[#ECFDF5] p-5">
      <h3 className="text-lg font-semibold text-[#0B192C]">{host}</h3>
      <p className="mt-1 text-sm text-slate-600">The Games category is not blocking this host right now.</p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {tiles.map((tile) => (
          <div key={tile} className="rounded-xl bg-white p-3 text-center text-xs font-medium text-slate-700 shadow-sm">
            {tile}
          </div>
        ))}
      </div>
    </div>
  );
}

function YouTubeHome({ restricted, onNavigate }: { restricted: boolean; onNavigate: (href: string) => void }) {
  return (
    <div className="h-full bg-white p-4">
      <h3 className="text-lg font-semibold">Video home</h3>
      {restricted ? (
        <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-950">
          Unapproved channels will not play. The site itself is still allowed.
        </p>
      ) : null}
      <button
        type="button"
        onClick={() => onNavigate("https://youtube.com/watch?v=biology-lab")}
        className="mt-4 block w-full max-w-sm rounded-xl border border-slate-200 p-3 text-left hover:border-[#0D9488]"
      >
        <div className="h-24 rounded-lg bg-slate-900" />
        <p className="mt-2 text-sm font-semibold">Mitosis in four minutes</p>
        <p className="text-xs text-slate-500">LabBench Explainers</p>
      </button>
    </div>
  );
}

function YouTubeWatch({ blocked, summary }: { blocked: boolean; summary: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="h-full bg-slate-950 text-white">
      <div className="relative flex h-64 items-center justify-center bg-slate-900">
        {blocked ? (
          <div className="mx-4 max-w-md rounded-xl bg-black/80 p-4 text-center backdrop-blur">
            <p className="text-sm font-semibold">This video is blocked because it belongs to an unapproved channel.</p>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">{summary}</p>
            <p className="mt-3 text-[11px] text-[#14B8A6]">GoGuardian Admin · YouTube filtering</p>
          </div>
        ) : (
          <button type="button" onClick={() => setPlaying((value) => !value)} className="text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white text-slate-900">
              {playing ? "II" : "▶"}
            </span>
            <p className="mt-3 text-sm">{playing ? "Playing a simulated lesson" : "Play simulated lesson"}</p>
          </button>
        )}
      </div>
      <div className="p-4">
        <h3 className="text-lg font-semibold">Mitosis in four minutes</h3>
        <p className="text-sm text-slate-400">LabBench Explainers · Science</p>
      </div>
    </div>
  );
}

function TwitchPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center bg-[#0E0E10] text-white">
      <h3 className="text-xl font-semibold">Chess club clubhouse</h3>
      <p className="mt-2 text-sm text-slate-400">Stream offline. This page is only visible because the global blocklist is off and no Focus Scene is hiding it.</p>
    </div>
  );
}

function SearchPage({ safe }: { safe: boolean }) {
  return (
    <div className="p-6">
      <p className="text-xs font-semibold text-slate-500">{safe ? "SafeSearch enforced by the district" : "SafeSearch is not enforced in this simulation"}</p>
      <h3 className="mt-2 text-lg font-semibold text-[#0B192C]">cell biology</h3>
      <ul className="mt-4 space-y-3 text-sm">
        <li>
          <p className="text-[#0F766E]">Cellular respiration · Khan Academy</p>
          <p className="text-slate-500">A lesson already on the educational allow list.</p>
        </li>
        <li>
          <p className="text-[#0F766E]">Mitosis review · school notes</p>
          <p className="text-slate-500">Results stay school-appropriate in this demo either way.</p>
        </li>
      </ul>
    </div>
  );
}

function GenericPage({ host, summary }: { host: string; summary: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center">
      <h3 className="text-xl font-semibold text-[#0B192C]">{host || "Page"}</h3>
      <p className="mt-2 max-w-md text-sm text-slate-600">{summary}</p>
    </div>
  );
}
