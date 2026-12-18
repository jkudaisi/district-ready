import type {
  Audience,
  Challenge,
  Deadline,
  Device,
  Identity,
  Mdm,
  Rostering,
} from "@/lib/types";

export const DISCLAIMER =
  "Independent portfolio project built by Jedidiah Kudaisi for Solutions Engineering demonstration purposes. Not affiliated with or endorsed by GoGuardian. Assessment scores reflect an independent methodology.";

export const AUTHOR = "Jedidiah Kudaisi";

export const DEVICE_LABEL: Record<Device, string> = {
  chromebook: "Chromebooks",
  windows: "Windows",
  macos: "macOS",
  ipad: "iPads",
};

export const IDENTITY_LABEL: Record<Identity, string> = {
  google: "Google Workspace",
  entra: "Active Directory / Entra ID",
  clever: "Clever",
};

export const MDM_LABEL: Record<Mdm, string> = {
  google: "Google Admin Console",
  intune: "Microsoft Intune",
  jamf: "Jamf",
};

export const ROSTER_LABEL: Record<Rostering, string> = {
  clever: "Clever",
  classlink: "ClassLink",
  classroom: "Google Classroom",
  csv: "CSV / SFTP",
};

export const CHALLENGE_LABEL: Record<Challenge, string> = {
  distractions: "Classroom distractions",
  filtering: "Web filtering and CIPA compliance",
  mixed: "Mixed-OS rollout",
  safety: "Student safety",
  roster: "Roster sync issues",
};

export const DEADLINE_LABEL: Record<Deadline, string> = {
  14: "14 days",
  30: "30 days",
  60: "60 days",
  90: "90 days",
};

export const AUDIENCE_LABEL: Record<Audience, string> = {
  principal: "School Principal",
  administrator: "IT Administrator",
};

export function joinList(items: string[]): string {
  if (items.length === 0) return "none selected";
  if (items.length === 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

export function devicePhrase(devices: Device[]): string {
  return joinList(devices.map((device) => DEVICE_LABEL[device]));
}

export function districtDomain(name: string): string {
  const stop = new Set([
    "unified",
    "sd",
    "k12",
    "district",
    "school",
    "schools",
    "public",
    "independent",
  ]);
  const words = name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word && !stop.has(word) && !/^\d+$/.test(word));
  const stem = (words.slice(0, 2).join("") || "district").slice(0, 22);
  return `${stem}usd.edu`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

export function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`);
}
