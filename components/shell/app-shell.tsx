"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ClipboardCheck,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  MonitorSmartphone,
  Waypoints,
  X,
  type LucideIcon,
} from "lucide-react";
import { useAudience, useScenario } from "@/components/providers";
import { AUDIENCE_LABEL, DISCLAIMER } from "@/lib/labels";
import { cn } from "@/lib/cn";
import type { Audience } from "@/lib/types";

type NavItem = {
  href: string;
  label: string;
  eyebrow: string;
  icon: LucideIcon;
  blurb: Record<Audience, string>;
};

const NAV: NavItem[] = [
  {
    href: "/",
    label: "Command Center",
    eyebrow: "Rollout view",
    icon: LayoutDashboard,
    blurb: {
      principal: "Where the rollout stands for instructional time, adoption, and the next school wave.",
      administrator: "Where the rollout stands for OU coverage, device reporting, and roster health.",
    },
  },
  {
    href: "/discovery",
    label: "Discovery",
    eyebrow: "Module 1",
    icon: ClipboardCheck,
    blurb: {
      principal: "A readiness read for timeline, teacher adoption, and classroom focus.",
      administrator: "A readiness read for OUs, force-install, rostering, and MDM fit.",
    },
  },
  {
    href: "/simulator",
    label: "Policy Simulator",
    eyebrow: "Module 2",
    icon: MonitorSmartphone,
    blurb: {
      principal: "See what a student sees when a district rule and a classroom Scene disagree.",
      administrator: "Watch Admin precedence, Scene allow lists, and the tab limit on a simulated Chromebook.",
    },
  },
  {
    href: "/lab",
    label: "Troubleshooting Lab",
    eyebrow: "Module 3",
    icon: LifeBuoy,
    blurb: {
      principal: "Five support stories, explained the way a principal needs to hear them.",
      administrator: "Five support stories with the checks, the layer, and the fix.",
    },
  },
  {
    href: "/architecture",
    label: "Architecture",
    eyebrow: "Module 4",
    icon: Waypoints,
    blurb: {
      principal: "How identity, devices, filtering, and class lists connect.",
      administrator: "The deployment path from directory and MDM to Admin and Teacher.",
    },
  },
];

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#14B8A6] text-[13px] font-bold tracking-tight text-[#0B192C]">
        DR
      </span>
      {compact ? null : (
        <span className="leading-tight">
          <span className="block text-[15px] font-semibold tracking-tight text-white">DistrictReady</span>
          <span className="block text-[11px] text-slate-400">K-12 deployment studio</span>
        </span>
      )}
    </div>
  );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col bg-[#0B192C] text-slate-300">
      <div className="px-4 pt-5 pb-4">
        <Logo />
      </div>
      <nav className="flex-1 space-y-1 px-3" aria-label="Workspaces">
        <p className="px-2 pb-2 text-[10px] font-semibold tracking-[0.16em] text-slate-500 uppercase">Workspaces</p>
        {NAV.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                active ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white",
              )}
            >
              <Icon className={cn("h-4 w-4 shrink-0", active ? "text-[#14B8A6]" : "text-slate-400")} aria-hidden />
              <span className="min-w-0">
                <span className="block leading-5 font-medium">{item.label}</span>
                <span className="block text-[11px] text-slate-500">{item.eyebrow}</span>
              </span>
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/10 px-4 py-4">
        <p className="text-[11px] leading-relaxed text-slate-400">
          Portfolio demo by <span className="text-slate-200">Jedidiah Kudaisi</span>
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">Not affiliated with GoGuardian.</p>
      </div>
    </div>
  );
}

function AudienceToggle() {
  const { audience, setAudience } = useAudience();
  return (
    <div
      role="radiogroup"
      aria-label="View as"
      className="grid w-full grid-cols-2 rounded-xl bg-slate-100 p-1 lg:flex lg:w-auto"
      onKeyDown={(event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        setAudience(audience === "principal" ? "administrator" : "principal");
      }}
    >
      {(["principal", "administrator"] as const).map((value) => {
        const selected = audience === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => setAudience(value)}
            className={cn(
              "rounded-lg px-2.5 py-2 text-center text-[12px] leading-tight font-semibold transition-colors lg:px-3 lg:text-left lg:text-[13px]",
              selected ? "bg-[#0B192C] text-white shadow-sm" : "text-slate-600 hover:text-slate-900",
            )}
          >
            {AUDIENCE_LABEL[value]}
          </button>
        );
      })}
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { audience } = useAudience();
  const { scenario } = useScenario();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const open = menuPath === pathname;
  const current = NAV.find((item) => (item.href === "/" ? pathname === "/" : pathname.startsWith(item.href))) ?? NAV[0];

  function setOpen(next: boolean) {
    setMenuPath(next ? pathname : null);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuPath(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="min-h-full bg-[#F4F7FB] text-slate-900">
      <div className="lg:grid lg:min-h-screen lg:grid-cols-[248px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-0 h-screen">
            <Sidebar />
          </div>
        </aside>
        <div className="flex min-w-0 flex-col">
          <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
            <div className="flex flex-wrap items-center gap-3 px-4 py-3 lg:px-6">
              <button
                type="button"
                className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-slate-700 lg:hidden"
                aria-label="Open navigation"
                onClick={() => setOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#0F766E] uppercase">{current?.eyebrow}</p>
                <h1 className="text-lg font-semibold tracking-tight text-[#0B192C]">{current?.label}</h1>
              </div>
              <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600 md:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-[#14B8A6]" aria-hidden />
                <span className="max-w-[220px] truncate">{scenario.name}</span>
              </div>
              <AudienceToggle />
            </div>
            <div className="border-t border-teal-100 bg-[#F0FDFA] px-4 py-2 lg:px-6">
              <p className="text-[12px] leading-relaxed text-teal-900">{DISCLAIMER}</p>
            </div>
          </header>
          <main className="flex-1 px-4 py-6 lg:px-6 lg:py-8">{children}</main>
          <footer className="border-t border-slate-200 bg-white px-4 py-4 lg:px-6">
            <p className="max-w-4xl text-[12px] leading-relaxed text-slate-500">{DISCLAIMER}</p>
            <p className="mt-2 text-[12px] text-slate-400">{current ? current.blurb[audience] : null}</p>
          </footer>
        </div>
      </div>
      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" className="absolute inset-0 bg-[#0B192C]/60" aria-label="Close navigation" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[272px] shadow-xl">
            <button
              type="button"
              className="absolute top-3 right-3 z-10 grid h-8 w-8 place-items-center rounded-md text-slate-300 hover:bg-white/10"
              aria-label="Close navigation"
              onClick={() => setOpen(false)}
            >
              <X className="h-4 w-4" />
            </button>
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
