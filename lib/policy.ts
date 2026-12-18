export type PolicyInputs = {
  blockGaming: boolean;
  restrictYoutube: boolean;
  safeSearch: boolean;
  session: boolean;
  focusScene: boolean;
  eduResources: boolean;
  tabLimit: boolean;
  sceneAllowsGaming: boolean;
  gamingUrlException: boolean;
};

export type SiteKind =
  | "newtab"
  | "docs"
  | "khan"
  | "quizlet"
  | "gaming"
  | "youtube-home"
  | "youtube-watch"
  | "twitch"
  | "search"
  | "generic";

export type ClassifiedSite = {
  kind: SiteKind;
  host: string;
  href: string;
  label: string;
  gaming: boolean;
  blocklisted: boolean;
};

export type Verdict =
  | { kind: "allow"; title: string; summary: string }
  | { kind: "admin"; title: string; summary: string; policy: string; category: string }
  | { kind: "youtube"; title: string; summary: string; policy: string }
  | { kind: "scene"; title: string; summary: string };

export type BrowserTab = {
  id: string;
  history: string[];
  index: number;
};

export const GAMING_HOSTS = ["coolmathgames.com", "roblox.com", "poki.com"] as const;
export const BLOCKLIST_HOSTS = ["twitch.tv", "discord.com", "tiktok.com", "netflix.com"] as const;

export const BOOKMARKS: { href: string; label: string }[] = [
  { href: "https://khanacademy.org", label: "khanacademy.org" },
  { href: "https://docs.google.com", label: "docs.google.com" },
  { href: "https://coolmathgames.com", label: "coolmathgames.com" },
  { href: "https://youtube.com/watch?v=biology-lab", label: "youtube.com/watch?v=biology-lab" },
  { href: "https://twitch.tv", label: "twitch.tv" },
  { href: "https://quizlet.com", label: "quizlet.com" },
];

const WORKSPACE_HOSTS = new Set([
  "docs.google.com",
  "slides.google.com",
  "drive.google.com",
  "classroom.google.com",
]);

export function currentUrl(tab: BrowserTab): string {
  return tab.history[tab.index] ?? "about:newtab";
}

export function normalizeInput(input: string): string {
  const trimmed = input.trim();
  if (!trimmed || trimmed === "about:newtab") return "about:newtab";
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withProtocol);
    const host = url.hostname.replace(/^www\./i, "").toLowerCase();
    const path = `${url.pathname}${url.search}`;
    if (path === "/" || path === "") return `https://${host}`;
    return `https://${host}${path}`;
  } catch {
    return "about:newtab";
  }
}

export function displayUrl(href: string): string {
  if (href === "about:newtab") return "";
  return href.replace(/^https?:\/\//, "");
}

export function classify(href: string): ClassifiedSite {
  if (href === "about:newtab") {
    return {
      kind: "newtab",
      host: "",
      href,
      label: "New Tab",
      gaming: false,
      blocklisted: false,
    };
  }
  let host = "";
  let path = "/";
  try {
    const url = new URL(href);
    host = url.hostname.replace(/^www\./i, "").toLowerCase();
    path = `${url.pathname}${url.search}`;
  } catch {
    host = href;
  }

  const gaming = GAMING_HOSTS.some((item) => host === item || host.endsWith(`.${item}`));
  const blocklisted = BLOCKLIST_HOSTS.some((item) => host === item || host.endsWith(`.${item}`));

  let kind: SiteKind = "generic";
  if (WORKSPACE_HOSTS.has(host)) kind = "docs";
  else if (host === "khanacademy.org" || host.endsWith(".khanacademy.org")) kind = "khan";
  else if (host === "quizlet.com" || host.endsWith(".quizlet.com")) kind = "quizlet";
  else if (gaming) kind = "gaming";
  else if (host === "twitch.tv" || host.endsWith(".twitch.tv")) kind = "twitch";
  else if (host === "youtube.com" || host === "youtu.be" || host.endsWith(".youtube.com")) {
    kind = /\/watch|youtu\.be\/|v=/.test(path) || host === "youtu.be" ? "youtube-watch" : "youtube-home";
  } else if (host === "google.com" && path.startsWith("/search")) kind = "search";

  const label = tabLabel(kind, host);
  return { kind, host, href, label, gaming, blocklisted };
}

function tabLabel(kind: SiteKind, host: string): string {
  switch (kind) {
    case "newtab":
      return "New Tab";
    case "docs":
      return "Lab report — Period 3";
    case "khan":
      return "Cellular respiration";
    case "quizlet":
      return "Biology unit 4";
    case "gaming":
      return host.includes("roblox") ? "Roblox" : host.includes("poki") ? "Poki" : "Coolmath Games";
    case "youtube-home":
      return "YouTube";
    case "youtube-watch":
      return "Mitosis in four minutes";
    case "twitch":
      return "Twitch";
    case "search":
      return "Search";
    case "generic":
      return host || "Page";
    default:
      return assertSite(kind);
  }
}

function assertSite(value: never): never {
  throw new Error(`Unknown site kind: ${String(value)}`);
}

function onFocusAllowList(site: ClassifiedSite, input: PolicyInputs): boolean {
  if (WORKSPACE_HOSTS.has(site.host)) return true;
  if (site.kind === "khan" || site.kind === "quizlet") return input.eduResources;
  if (site.host === "coolmathgames.com" || site.host.endsWith(".coolmathgames.com")) {
    return input.sceneAllowsGaming;
  }
  return false;
}

export function evaluateNavigation(href: string, input: PolicyInputs): Verdict {
  const site = classify(href);
  if (site.kind === "newtab") {
    return {
      kind: "allow",
      title: "New tab",
      summary: "No filter decision. The new tab page is local to this simulated browser.",
    };
  }

  const gamingException =
    input.gamingUrlException && (site.host === "coolmathgames.com" || site.host.endsWith(".coolmathgames.com"));

  if (input.blockGaming && site.gaming && !gamingException) {
    return {
      kind: "admin",
      title: "Blocked by GoGuardian Admin",
      summary: `${site.host} is in the Games category on the assigned policy Student Default. A Teacher Scene allow list cannot override this block.`,
      policy: "Student Default",
      category: "Games",
    };
  }

  if (input.safeSearch && site.blocklisted) {
    return {
      kind: "admin",
      title: "Blocked by GoGuardian Admin",
      summary: `${site.host} matches the district global blocklist enforced with SafeSearch. Scene rules do not lift a global block.`,
      policy: "Student Default",
      category: "Global blocklist",
    };
  }

  const sceneOn = input.session && input.focusScene;
  if (sceneOn && !onFocusAllowList(site, input)) {
    const alsoAdminYoutube = input.restrictYoutube && site.kind === "youtube-watch";
    return {
      kind: "scene",
      title: "Blocked by a Focus Scene",
      summary: alsoAdminYoutube
        ? `${site.host} is not on the Focus Scene allow list, so the page never loads. GoGuardian Admin also restricts this channel. The Scene is the block you see because it is stricter, and it still cannot override Admin.`
        : `${site.host} is not on the Focus Scene allow list. Students can only open the class workspace${input.eduResources ? ", Khan Academy, and Quizlet" : ""}. This Scene block ends when the session ends.`,
    };
  }

  if (input.restrictYoutube && site.kind === "youtube-watch") {
    return {
      kind: "youtube",
      title: "Video blocked by GoGuardian Admin",
      summary:
        "The YouTube page is allowed. Playback is blocked because the channel LabBench Explainers is not on the approved channel list. A Website URL allow would not override this YouTube-layer block, and a Teacher Scene cannot override it either.",
      policy: "Student Default · YouTube",
    };
  }

  if (gamingException && site.gaming) {
    return {
      kind: "allow",
      title: "Allowed by an OU exception",
      summary:
        "An explicit Website URL allow for coolmathgames.com overrides the Games category inside the assigned policy. Roblox and Poki stay blocked. The Focus Scene is not what lifted the Admin block.",
    };
  }

  return {
    kind: "allow",
    title: "Allowed",
    summary: sceneOn
      ? "The site is on the Focus Scene allow list, and GoGuardian Admin does not block it."
      : "No Admin rule blocks this site, and no Teacher Scene is restricting it.",
  };
}

export function logLine(href: string, verdict: Verdict): string {
  const shown = href === "about:newtab" ? "the new tab page" : displayUrl(href);
  switch (verdict.kind) {
    case "allow":
      return `Allowed ${shown}. ${verdict.summary}`;
    case "admin":
      return `Admin blocked ${shown}. ${verdict.summary}`;
    case "youtube":
      return `Admin YouTube layer blocked playback on ${shown}. ${verdict.summary}`;
    case "scene":
      return `Teacher Scene blocked ${shown}. ${verdict.summary}`;
    default:
      return assertVerdict(verdict);
  }
}

function assertVerdict(value: never): never {
  throw new Error(`Unknown verdict: ${String(value)}`);
}
