import {
  CHALLENGES,
  DEADLINES,
  DEVICES,
  IDENTITIES,
  MDMS,
  ROSTERING_OPTIONS,
  type Challenge,
  type Deadline,
  type Device,
  type Identity,
  type Mdm,
  type Rostering,
  type Scenario,
} from "@/lib/types";

export type Preset = {
  id: string;
  label: string;
  detail: string;
  scenario: Scenario;
};

export const OAKRIDGE: Scenario = {
  presetId: "oakridge",
  name: "Oakridge Unified SD",
  students: 12500,
  schools: 18,
  devices: ["chromebook"],
  identity: "google",
  mdm: "google",
  rostering: "clever",
  challenge: "distractions",
  deadline: 60,
};

export const PINECREST: Scenario = {
  presetId: "pinecrest",
  name: "Pinecrest K-12",
  students: 3200,
  schools: 5,
  devices: ["chromebook", "ipad"],
  identity: "google",
  mdm: "jamf",
  rostering: "clever",
  challenge: "safety",
  deadline: 90,
};

export const METRO: Scenario = {
  presetId: "metro",
  name: "Metro Valley District",
  students: 42000,
  schools: 54,
  devices: ["chromebook", "windows", "macos"],
  identity: "entra",
  mdm: "intune",
  rostering: "classlink",
  challenge: "mixed",
  deadline: 30,
};

export const PRESETS: Preset[] = [
  {
    id: "oakridge",
    label: "Oakridge Unified SD",
    detail: "12,500 students, 18 schools",
    scenario: OAKRIDGE,
  },
  {
    id: "pinecrest",
    label: "Pinecrest K-12",
    detail: "3,200 students, 5 schools",
    scenario: PINECREST,
  },
  {
    id: "metro",
    label: "Metro Valley District",
    detail: "42,000 students, 54 schools",
    scenario: METRO,
  },
];

function isOneOf<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value);
}

export function parseScenario(value: unknown): Scenario | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  if (typeof raw.name !== "string" || raw.name.trim().length === 0) return null;
  if (typeof raw.students !== "number" || typeof raw.schools !== "number") return null;
  if (!Array.isArray(raw.devices) || raw.devices.length === 0) return null;
  if (!raw.devices.every((device) => isOneOf(device, DEVICES))) return null;
  if (!isOneOf(raw.identity, IDENTITIES)) return null;
  if (!isOneOf(raw.mdm, MDMS)) return null;
  if (!isOneOf(raw.rostering, ROSTERING_OPTIONS)) return null;
  if (!isOneOf(raw.challenge, CHALLENGES)) return null;
  if (!isOneOf(raw.deadline, DEADLINES.map(String)) && !DEADLINES.includes(raw.deadline as Deadline)) {
    return null;
  }
  const deadline = raw.deadline as Deadline;
  if (!DEADLINES.includes(deadline)) return null;

  const devices = Array.from(new Set(raw.devices)) as Device[];
  return {
    presetId: typeof raw.presetId === "string" ? raw.presetId : null,
    name: raw.name.trim().slice(0, 80),
    students: Math.min(500000, Math.max(0, Math.floor(raw.students))),
    schools: Math.min(2000, Math.max(0, Math.floor(raw.schools))),
    devices,
    identity: raw.identity as Identity,
    mdm: raw.mdm as Mdm,
    rostering: raw.rostering as Rostering,
    challenge: raw.challenge as Challenge,
    deadline,
  };
}

export function scenarioErrors(scenario: Scenario): string[] {
  const errors: string[] = [];
  if (!scenario.name.trim()) errors.push("Enter a district name.");
  if (scenario.students < 1) errors.push("Student count has to be at least 1.");
  if (scenario.schools < 1) errors.push("School count has to be at least 1.");
  if (scenario.devices.length === 0) errors.push("Select at least one student device.");
  return errors;
}
