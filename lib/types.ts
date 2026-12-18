export const DEVICES = ["chromebook", "windows", "macos", "ipad"] as const;
export type Device = (typeof DEVICES)[number];

export const IDENTITIES = ["google", "entra", "clever"] as const;
export type Identity = (typeof IDENTITIES)[number];

export const MDMS = ["google", "intune", "jamf"] as const;
export type Mdm = (typeof MDMS)[number];

export const ROSTERING_OPTIONS = ["clever", "classlink", "classroom", "csv"] as const;
export type Rostering = (typeof ROSTERING_OPTIONS)[number];

export const CHALLENGES = ["distractions", "filtering", "mixed", "safety", "roster"] as const;
export type Challenge = (typeof CHALLENGES)[number];

export const DEADLINES = [14, 30, 60, 90] as const;
export type Deadline = (typeof DEADLINES)[number];

export type Audience = "principal" | "administrator";

export type Copy = {
  principal: string;
  administrator: string;
};

export type Scenario = {
  presetId: string | null;
  name: string;
  students: number;
  schools: number;
  devices: Device[];
  identity: Identity;
  mdm: Mdm;
  rostering: Rostering;
  challenge: Challenge;
  deadline: Deadline;
};

export type Fit = "recommend" | "included" | "evaluate" | "gap";

export type Severity = "info" | "watch" | "risk";
