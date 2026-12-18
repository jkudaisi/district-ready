"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { StudentBrowser } from "@/components/simulator/student-browser";
import { useAudience, useScenario } from "@/components/providers";
import { Button, Switch } from "@/components/ui";
import { districtDomain } from "@/lib/labels";
import {
  currentUrl,
  evaluateNavigation,
  logLine,
  normalizeInput,
  type BrowserTab,
  type PolicyInputs,
} from "@/lib/policy";

type LogTone = "admin" | "teacher" | "student" | "system";

type LogEvent = {
  id: string;
  time: string;
  actor: string;
  tone: LogTone;
  message: string;
};

const INITIAL_TAB: BrowserTab = { id: "tab-1", history: ["about:newtab"], index: 0 };

function stamp(): string {
  return new Date().toLocaleTimeString("en-US", { hour12: false });
}

export function PolicySimulator() {
  const { audience } = useAudience();
  const { scenario } = useScenario();
  const [blockGaming, setBlockGaming] = useState(true);
  const [restrictYoutube, setRestrictYoutube] = useState(true);
  const [safeSearch, setSafeSearch] = useState(true);
  const [session, setSession] = useState(false);
  const [focusScene, setFocusScene] = useState(true);
  const [eduResources, setEduResources] = useState(true);
  const [tabLimit, setTabLimit] = useState(true);
  const [sceneAllowsGaming, setSceneAllowsGaming] = useState(false);
  const [gamingUrlException, setGamingUrlException] = useState(false);
  const [notice, setNotice] = useState<"conflict" | "added" | "exception" | null>(null);
  const [tabs, setTabs] = useState<BrowserTab[]>([INITIAL_TAB]);
  const [activeId, setActiveId] = useState(INITIAL_TAB.id);
  const [events, setEvents] = useState<LogEvent[]>([
    {
      id: "boot",
      time: "--:--:--",
      actor: "System",
      tone: "system",
      message: "Simulator ready. Admin rules are already on. Start a classroom session to enforce the Focus Scene and the tab limit.",
    },
  ]);
  const [toast, setToast] = useState<string | null>(null);
  const nextId = useRef(2);
  const toastTimer = useRef<number | null>(null);

  const inputs: PolicyInputs = {
    blockGaming,
    restrictYoutube,
    safeSearch,
    session,
    focusScene,
    eduResources,
    tabLimit,
    sceneAllowsGaming,
    gamingUrlException,
  };

  const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0];
  const href = active ? currentUrl(active) : "about:newtab";
  const verdict = evaluateNavigation(href, inputs);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  function pushLog(tone: LogTone, actor: string, message: string) {
    const id = `log-${nextId.current}`;
    nextId.current += 1;
    setEvents((current) => [{ id, time: stamp(), actor, tone, message }, ...current].slice(0, 40));
  }

  function showToast(message: string) {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 4200);
  }

  function recordNavigation(nextHref: string, reason: string) {
    const decision = evaluateNavigation(nextHref, inputs);
    pushLog(decision.kind === "scene" ? "teacher" : decision.kind === "allow" ? "student" : "admin", reason, logLine(nextHref, decision));
  }

  function onNavigate(raw: string) {
    const nextHref = normalizeInput(raw);
    setTabs((current) =>
      current.map((tab) => {
        if (tab.id !== activeId) return tab;
        if (currentUrl(tab) === nextHref) return tab;
        const history = tab.history.slice(0, tab.index + 1).concat(nextHref);
        return { ...tab, history, index: history.length - 1 };
      }),
    );
    recordNavigation(nextHref, "Student");
  }

  function moveHistory(delta: number) {
    const tab = tabs.find((item) => item.id === activeId);
    if (!tab) return;
    const index = Math.min(tab.history.length - 1, Math.max(0, tab.index + delta));
    if (index === tab.index) return;
    const nextHref = tab.history[index] ?? "about:newtab";
    setTabs((current) => current.map((item) => (item.id === activeId ? { ...item, index } : item)));
    recordNavigation(nextHref, delta < 0 ? "Student back" : "Student forward");
  }

  function onNewTab() {
    if (session && tabLimit && tabs.length >= 3) {
      showToast("Tab limit reached. This class allows 3 tabs. Close one before opening another.");
      pushLog("teacher", "GoGuardian Teacher", "Blocked a 4th tab. The 3-tab limit is active for this classroom session.");
      return;
    }
    const id = `tab-${nextId.current}`;
    nextId.current += 1;
    setTabs((current) => current.concat({ id, history: ["about:newtab"], index: 0 }));
    setActiveId(id);
    pushLog("student", "Student", "Opened a new tab.");
  }

  function onClose(id: string) {
    if (tabs.length === 1) {
      setTabs([{ id, history: ["about:newtab"], index: 0 }]);
      return;
    }
    const index = tabs.findIndex((tab) => tab.id === id);
    const remaining = tabs.filter((tab) => tab.id !== id);
    setTabs(remaining);
    if (id === activeId) {
      const neighbor = remaining[Math.max(0, index - 1)];
      if (neighbor) setActiveId(neighbor.id);
    }
  }

  function toggleSession() {
    if (session) {
      setSession(false);
      pushLog("teacher", "GoGuardian Teacher", "Classroom session ended. Focus Scene and the tab limit stopped. GoGuardian Admin policies are still in effect.");
      return;
    }
    setSession(true);
    pushLog(
      "teacher",
      "GoGuardian Teacher",
      `Classroom session started for Period 3.${focusScene ? " Focus Scene will restrict sites that are not on the allow list." : ""}${tabLimit ? " 3-tab limit is armed." : ""}`,
    );
  }

  function allowGamingSite() {
    setSceneAllowsGaming(true);
    if (blockGaming && !gamingUrlException) {
      setNotice("conflict");
      pushLog(
        "admin",
        "Policy conflict",
        "Teacher added coolmathgames.com to the Focus Scene allow list. GoGuardian Admin still blocks the Games category, so the Scene cannot make the site reachable.",
      );
      return;
    }
    setNotice("added");
    pushLog(
      "teacher",
      "GoGuardian Teacher",
      "coolmathgames.com is on the Focus Scene allow list. Admin is not blocking it, so the Scene may permit it during a session.",
    );
  }

  function grantException() {
    setGamingUrlException(true);
    setNotice("exception");
    pushLog(
      "admin",
      "IT Admin",
      "Granted an explicit Website URL allow for coolmathgames.com on /Students/Pilot. Inside the assigned policy, that URL allow overrides the Games category. Roblox and Poki stay blocked. This is an Admin change, not a teacher override.",
    );
  }

  function resetSimulator() {
    setBlockGaming(true);
    setRestrictYoutube(true);
    setSafeSearch(true);
    setSession(false);
    setFocusScene(true);
    setEduResources(true);
    setTabLimit(true);
    setSceneAllowsGaming(false);
    setGamingUrlException(false);
    setNotice(null);
    setTabs([INITIAL_TAB]);
    setActiveId(INITIAL_TAB.id);
    setToast(null);
    pushLog("system", "System", "Simulator reset to the default district policy.");
  }

  const mac = scenario.devices.includes("macos");
  const ipad = scenario.devices.includes("ipad");
  const domain = districtDomain(scenario.name);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="max-w-3xl">
          <p className="text-sm leading-relaxed text-slate-600">
            {audience === "principal"
              ? "Left side is what the teacher and the district can do. Right side is Jordan Ellis’s Chromebook. A classroom Scene can be stricter than the district. It cannot open a site the district has blocked."
              : "Left side is GoGuardian Admin and a live Teacher session. Right side evaluates the same request a managed Chromebook would. Admin filtering wins over a Scene allow. An explicit URL allow is how IT lifts a category block."}
          </p>
          {mac || ipad ? (
            <p className="mt-2 text-sm text-slate-700">
              {scenario.name} also has {mac ? "Macs" : ""}
              {mac && ipad ? " and " : ""}
              {ipad ? "iPads" : ""}. This pane is a Chromebook. Teacher is not supported on macOS. Scene tab limits and auto-open are not supported on iPadOS.
            </p>
          ) : null}
        </div>
        <Button variant="outline" size="sm" onClick={resetSimulator}>
          Reset simulator
        </Button>
      </div>

      <div className="grid items-start gap-4 xl:grid-cols-2">
        <div className="space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <header className="mb-3">
              <p className="text-[11px] font-semibold tracking-[0.16em] text-[#0F766E] uppercase">GoGuardian Admin</p>
              <h2 className="text-base font-semibold text-[#0B192C]">District policy · Student Default</h2>
              <p className="text-xs text-slate-500">OU /Students/Pilot · stays in effect when the class session ends</p>
            </header>
            <Control
              label="Block gaming websites"
              detail="Coolmath Games, Roblox, and Poki. A Scene cannot allow these while the category block is on."
              checked={blockGaming}
              onChange={setBlockGaming}
            />
            <Control
              label="Restrict YouTube categories / unapproved channels"
              detail="The biology video’s channel is not approved. Turn the Focus Scene off to see the player block instead of a Scene page."
              checked={restrictYoutube}
              onChange={setRestrictYoutube}
            />
            <Control
              label="Enforce SafeSearch and global blocklist"
              detail="SafeSearch on Google, plus a blocklist that includes Twitch."
              checked={safeSearch}
              onChange={setSafeSearch}
            />
            {gamingUrlException ? (
              <p className="mt-3 rounded-lg bg-teal-50 px-3 py-2 text-xs leading-relaxed text-teal-900">
                OU exception active: explicit allow for coolmathgames.com. Other gaming sites remain blocked.
              </p>
            ) : null}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <header className="mb-3 flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#2563EB] uppercase">GoGuardian Teacher</p>
                <h2 className="text-base font-semibold text-[#0B192C]">Period 3 · Ms. Chen</h2>
                <p className="text-xs text-slate-500">{session ? "Session running" : "No session. Scene and tab limit are staged only."}</p>
              </div>
              <Button variant={session ? "outline" : "navy"} size="sm" onClick={toggleSession}>
                {session ? "End classroom session" : "Start classroom session"}
              </Button>
            </header>
            <Control
              label="Apply Focus Scene"
              detail={
                eduResources
                  ? "Allow-only mode. Google Docs, Khan Academy, and Quizlet. Everything else is blocked for the session."
                  : "Allow-only mode. Google Docs stays available. Khan Academy and Quizlet are off until educational resources are allowed."
              }
              checked={focusScene}
              onChange={setFocusScene}
            />
            <Control
              label="Allow educational resources"
              detail="Adds Khan Academy and Quizlet to the Focus allow list. Google Docs stays on either way."
              checked={eduResources}
              onChange={setEduResources}
            />
            <Control
              label="Enforce 3-tab limit"
              detail="The 4th tab is refused with a classroom toast on this Chromebook. Windows redirects that tab instead. iPadOS does not support Scene tab limits."
              checked={tabLimit}
              onChange={setTabLimit}
            />
            <div className="mt-4 border-t border-slate-100 pt-4">
              <Button variant="amber" onClick={allowGamingSite}>
                Add Gaming Site to Teacher Scene Allow List
              </Button>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Adds coolmathgames.com only. Documented behavior: a Scene cannot override a website block enforced by GoGuardian Admin.
              </p>
            </div>
            <AnimatePresence initial={false}>
              {notice ? (
                <motion.div
                  key={notice}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className={
                    notice === "conflict"
                      ? "mt-3 rounded-xl border border-amber-300 bg-amber-50 p-4"
                      : "mt-3 rounded-xl border border-teal-200 bg-teal-50 p-4"
                  }
                  role="alert"
                >
                  {notice === "conflict" ? (
                    <>
                      <p className="text-sm font-semibold text-amber-950">GoGuardian Admin wins</p>
                      <p className="mt-1 text-sm leading-relaxed text-amber-950">
                        The Scene saved coolmathgames.com on the allow list, and students will still see the Admin block page while the Games category is blocked. Admin filtering policies always take precedence over Scene rules. Quick Lists do not change Admin policy either.
                      </p>
                      <Button className="mt-3" size="sm" onClick={grantException}>
                        IT Admin: Grant OU Policy Exception
                      </Button>
                    </>
                  ) : null}
                  {notice === "added" ? (
                    <p className="text-sm leading-relaxed text-teal-950">
                      coolmathgames.com is on the Focus Scene allow list. Admin is not blocking it, so the Scene can permit it while the session and Focus Scene are on.
                    </p>
                  ) : null}
                  {notice === "exception" ? (
                    <p className="text-sm leading-relaxed text-teal-950">
                      IT added an explicit Website URL allow on the pilot OU. That beats the Games category inside the assigned policy. Open coolmathgames.com again. If the Focus Scene is on, the site also has to be on the Scene allow list.
                    </p>
                  ) : null}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-600 shadow-sm">
            <h2 className="font-semibold text-[#0B192C]">Order of enforcement</h2>
            <ol className="mt-2 list-decimal space-y-1 pl-4">
              <li>GoGuardian Admin, including the YouTube layer. A Scene cannot loosen this.</li>
              <li>Teacher Focus Scene, only while a session is running, and only to be stricter.</li>
              <li>Tab limit, only during the session. Ending the session clears Scene and tab-limit rules immediately.</li>
            </ol>
            <a
              className="mt-2 inline-block text-[#0F766E] underline-offset-2 hover:underline"
              href="https://docs.goguardian.com/products/teacher/scenes-overview"
              target="_blank"
              rel="noreferrer"
            >
              Scenes overview
            </a>
          </section>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
            <span>Jordan Ellis · jellis@{domain}</span>
            <span>Managed Chromebook · OU /Students/Pilot</span>
          </div>
          <StudentBrowser
            tabs={tabs}
            activeId={activeId}
            inputs={inputs}
            verdict={verdict}
            districtName={scenario.name}
            domain={domain}
            toast={toast}
            onSelect={setActiveId}
            onClose={onClose}
            onNewTab={onNewTab}
            onNavigate={onNavigate}
            onBack={() => moveHistory(-1)}
            onForward={() => moveHistory(1)}
            onReload={() => recordNavigation(href, "Student reload")}
          />
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <h2 className="text-sm font-semibold text-[#0B192C]">Live policy event log</h2>
          <span className="text-xs text-slate-500">Newest first · Admin versus Teacher</span>
        </header>
        <ol className="max-h-56 divide-y divide-slate-100 overflow-auto" aria-live="polite">
          {events.map((event) => (
            <li key={event.id} className="grid gap-2 px-4 py-2.5 text-sm sm:grid-cols-[88px_140px_minmax(0,1fr)]">
              <span className="font-mono text-xs text-slate-400">{event.time}</span>
              <span
                className={
                  event.tone === "admin"
                    ? "font-semibold text-[#0F766E]"
                    : event.tone === "teacher"
                      ? "font-semibold text-[#1D4ED8]"
                      : "font-medium text-slate-500"
                }
              >
                {event.actor}
              </span>
              <span className="text-slate-700">{event.message}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function Control({
  label,
  detail,
  checked,
  onChange,
  disabled = false,
}: {
  label: string;
  detail: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 border-t border-slate-100 py-3 first:border-t-0">
      <Switch checked={checked} onChange={onChange} label={label} disabled={disabled} />
      <div>
        <p className="text-sm font-medium text-slate-800">{label}</p>
        <p className="text-xs leading-relaxed text-slate-500">{detail}</p>
      </div>
    </div>
  );
}
