import { devicePhrase, formatNumber } from "@/lib/labels";
import { buildReport, type Report } from "@/lib/report";
import type { Copy, Deadline, Scenario } from "@/lib/types";
import { assertNever } from "@/lib/labels";

export type CampusPhase = "Discovery" | "Pilot" | "Training" | "Live" | "Scheduled";

export type CampusRow = {
  name: string;
  phase: CampusPhase;
  students: number;
  teacherAdoption: string;
  focus: string;
  coverage: string;
  ou: string;
};

export type Snapshot = {
  day: number;
  phaseName: string;
  phaseDetail: Copy;
  reportingPct: number;
  teacherAdoptionPct: number;
  focusSessions: number;
  schoolsLive: number;
  extensionCoveragePct: number;
  roster: Copy;
  safety: Copy;
  nextActions: Copy[];
  rows: CampusRow[];
  hiddenSchools: number;
  activity: Copy[];
};

const OAK_CAMPUSES = [
  "Oakridge High",
  "Cedar Middle",
  "North Pine Elementary",
  "Westbrook Elementary",
  "Harbor View Middle",
  "Ridgeline High",
  "Maple Court Elementary",
  "South Oak Elementary",
  "Kingsley Middle",
  "Fairmont Elementary",
  "Lantern Hill Elementary",
  "Redwood Middle",
];

const PINE_CAMPUSES = [
  "Pinecrest High",
  "Pinecrest Middle",
  "East Pine Elementary",
  "West Pine Elementary",
  "Lakeshore Elementary",
];

const METRO_CAMPUSES = [
  "Metro Valley High",
  "Central Tech High",
  "Riverside Middle",
  "Grant Elementary",
  "North Loop High",
  "Hillcrest Middle",
  "Sycamore Elementary",
  "West End High",
  "Orchard Middle",
  "Beacon Park Elementary",
  "Foundry High",
  "Cinder Lane Elementary",
];

const GENERIC_STEMS = [
  "Central High",
  "Lakeside Middle",
  "North Elementary",
  "West High",
  "Ridge Middle",
  "Park Elementary",
  "Summit High",
  "Creek Middle",
  "Meadow Elementary",
  "Union High",
];

function demoClock(deadline: Deadline): { day: number; ratio: number; phaseName: string } {
  switch (deadline) {
    case 14:
      return { day: 11, ratio: 11 / 14, phaseName: "District rollout" };
    case 30:
      return { day: 16, ratio: 16 / 30, phaseName: "Staff training" };
    case 60:
      return { day: 20, ratio: 20 / 60, phaseName: "Pilot" };
    case 90:
      return { day: 18, ratio: 18 / 90, phaseName: "Discovery and OU design" };
    default:
      return assertNever(deadline);
  }
}

function campusBank(name: string): string[] {
  const key = name.toLowerCase();
  if (key.includes("oakridge")) return OAK_CAMPUSES;
  if (key.includes("pinecrest")) return PINE_CAMPUSES;
  if (key.includes("metro")) return METRO_CAMPUSES;
  return GENERIC_STEMS;
}

export function campusNames(scenario: Scenario): string[] {
  const bank = campusBank(scenario.name);
  const stem = scenario.name.split(/\s+/)[0] || "Campus";
  return Array.from({ length: scenario.schools }, (_, index) => {
    return bank[index] ?? `${stem} Campus ${index + 1}`;
  });
}

function phaseForIndex(index: number, total: number, deadline: Deadline): CampusPhase {
  const t = total <= 1 ? 0 : index / total;
  switch (deadline) {
    case 90:
      return "Discovery";
    case 60:
      if (t < 0.08) return "Live";
      if (t < 0.22) return "Pilot";
      return "Scheduled";
    case 30:
      if (t < 0.18) return "Live";
      if (t < 0.4) return "Training";
      return "Scheduled";
    case 14:
      if (t < 0.35) return "Live";
      if (t < 0.6) return "Pilot";
      return "Scheduled";
    default:
      return assertNever(deadline);
  }
}

function coverageFor(scenario: Scenario, phase: CampusPhase): string {
  if (phase === "Scheduled" || phase === "Discovery") return "Not deployed";
  const chromeOnly = scenario.devices.length === 1 && scenario.devices[0] === "chromebook";
  const chromeGap = scenario.devices.includes("chromebook") && scenario.mdm !== "google";
  if (chromeGap && phase !== "Live") return "Extension gap";
  if (chromeOnly) return phase === "Live" ? "Extensions verified" : "Force-install in progress";
  if (scenario.devices.includes("macos")) return "App on Mac, no Teacher";
  return phase === "Live" ? "App reporting" : "MDM pilot";
}

function focusFor(phase: CampusPhase): string {
  switch (phase) {
    case "Live":
      return "Daily";
    case "Pilot":
    case "Training":
      return "Practice";
    case "Discovery":
    case "Scheduled":
      return "Not yet";
    default:
      return assertNever(phase);
  }
}

function adoptionFor(phase: CampusPhase): string {
  switch (phase) {
    case "Live":
      return "Most teachers";
    case "Training":
      return "In training";
    case "Pilot":
      return "Pilot teachers";
    case "Discovery":
    case "Scheduled":
      return "Not started";
    default:
      return assertNever(phase);
  }
}

export function buildSnapshot(scenario: Scenario, report?: Report): Snapshot {
  const readiness = report ?? buildReport(scenario);
  const clock = demoClock(scenario.deadline);
  const names = campusNames(scenario);
  const shown = names.slice(0, Math.min(6, names.length));
  const base = Math.floor(scenario.students / Math.max(scenario.schools, 1));
  const rows: CampusRow[] = shown.map((name, index) => {
    const phase = phaseForIndex(index, scenario.schools, scenario.deadline);
    const ouLeaf = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return {
      name,
      phase,
      students: Math.max(180, base + ((index * 37) % 220) - 80),
      teacherAdoption: adoptionFor(phase),
      focus: focusFor(phase),
      coverage: coverageFor(scenario, phase),
      ou: `/Students/${ouLeaf}`,
    };
  });

  const schoolsLive = names.filter((_, index) => phaseForIndex(index, scenario.schools, scenario.deadline) === "Live").length;
  const deviceScore = readiness.score.components.find((item) => item.id === "devices")?.score ?? 70;
  const managementScore = readiness.score.components.find((item) => item.id === "management")?.score ?? 70;
  const phaseLift = clock.phaseName === "Discovery and OU design" ? 0.22 : clock.phaseName === "Pilot" ? 0.48 : clock.phaseName === "Staff training" ? 0.7 : 0.86;
  const reportingPct = Math.round(clamp((deviceScore * 0.45 + managementScore * 0.55) * phaseLift, 8, 99));
  const extensionCoveragePct = Math.round(clamp(managementScore * phaseLift, 6, 99));
  const teacherAdoptionPct = Math.round(clamp(62 * phaseLift + (scenario.challenge === "distractions" ? 6 : 0), 4, 96));
  const focusSessions = Math.max(0, Math.round((scenario.schools * 4 * phaseLift) / 3));

  const roster = rosterCopy(scenario);
  const safety = safetyCopy(scenario);
  const nextActions = actionsFor(scenario, readiness, clock.phaseName);
  const activity = activityFor(scenario, clock.phaseName);

  return {
    day: clock.day,
    phaseName: clock.phaseName,
    phaseDetail: {
      principal: `Day ${clock.day} of ${scenario.deadline}. The public story for this week is ${clock.phaseName.toLowerCase()}, across ${formatNumber(scenario.schools)} schools.`,
      administrator: `Demo clock: day ${clock.day} of ${scenario.deadline} (${clock.phaseName}). Readiness ${readiness.score.total}/100. Devices in scope: ${devicePhrase(scenario.devices)}.`,
    },
    reportingPct,
    teacherAdoptionPct,
    focusSessions,
    schoolsLive,
    extensionCoveragePct,
    roster,
    safety,
    nextActions,
    rows,
    hiddenSchools: Math.max(0, names.length - shown.length),
    activity,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function rosterCopy(scenario: Scenario): Copy {
  switch (scenario.rostering) {
    case "clever":
      return {
        principal: "Class lists are coming from Clever. Teachers change membership there, not inside the class session.",
        administrator: "Clever sync is the class source. OU access still has to cover each student's OU or the teacher will not see them.",
      };
    case "classlink":
      return {
        principal: "Class lists are coming from ClassLink and stay in sync when the section changes there.",
        administrator: "ClassLink is the source of truth for integrated classes. Names and membership are not edited in Teacher.",
      };
    case "classroom":
      return {
        principal: "Teachers are using their Google Classroom lists. Those lists are only as current as the Classroom itself.",
        administrator: "Google Classroom import is separate from OU sync. A current Classroom does not fix an OU-permission miss.",
      };
    case "csv":
      return {
        principal: "Class lists depend on the last file IT received. A new student can be missing for days.",
        administrator: "CSV/SFTP is the roster. There is no live Clever or ClassLink sync to reconcile a missing student.",
      };
    default:
      return assertNever(scenario.rostering);
  }
}

function safetyCopy(scenario: Scenario): Copy {
  if (scenario.challenge === "safety") {
    return {
      principal: "Safety alerts are in the plan. Counselors and a backup need to be named before alerts are turned on.",
      administrator: "Beacon is recommended. Escalation list, school hours, and OU deployment are still prerequisites, not a default switch.",
    };
  }
  return {
    principal: "Safety alerts are not part of this plan. Classroom focus and filtering are. A counselor workflow can be added later.",
    administrator: "Beacon is an evaluation item, not a pilot dependency, unless the safety team asks for an OU-scoped deployment.",
  };
}

function actionsFor(scenario: Scenario, report: Report, phaseName: string): Copy[] {
  const lead = report.lead;
  const shared: Copy[] = [lead];
  if (phaseName === "Discovery and OU design") {
    shared.push({
      principal: "Pick the pilot school and the teachers who will practice first. Do not announce a district start date to families yet.",
      administrator: "Import the pilot OU, create the test student in that OU, and confirm the roster email matches Google before any force-install is called done.",
    });
  } else if (phaseName === "Pilot") {
    shared.push({
      principal: "Visit one pilot classroom this week and ask the teacher which site they still cannot open. That answer belongs to IT if the block names the district.",
      administrator: "Run Policy Checker on the pilot teacher's YouTube URL and a games URL. Confirm both extensions, or the App, on a device in the pilot OU only.",
    });
  } else if (phaseName === "Staff training") {
    shared.push({
      principal: "Use training time on Focus Scenes and on the difference between a classroom block and a district block. Adoption fails when that difference is a surprise.",
      administrator: "Publish the website-checker steps and the explicit-URL-allow path for instructional exceptions. Teachers cannot clear an Admin block from a Scene.",
    });
  } else {
    shared.push({
      principal: "If the readiness score is still low, pause the next wave. A calendar milestone is not a reason to put every school into a broken first day.",
      administrator: "Verify each sub-OU after the template copy. Rollout week is when inherited force-install gets overridden and quietly disappears.",
    });
  }
  shared.push({
    principal: `Keep the ${scenario.deadline}-day story honest: ${report.score.bandLabel.toLowerCase()}.`,
    administrator: `Score ${report.score.total} (${report.score.bandLabel}). Treat the caveat list as the pilot exit criteria, not as an appendix.`,
  });
  return shared;
}

function activityFor(scenario: Scenario, phaseName: string): Copy[] {
  const school = campusNames(scenario)[0] ?? "Pilot school";
  if (phaseName === "Discovery and OU design") {
    return [
      {
        principal: `${school} was named the practice campus.`,
        administrator: `OU source selected. Pilot OU staged for ${school}.`,
      },
      {
        principal: "A test student account was created for IT to try before teachers do.",
        administrator: "Test student placed in the pilot OU. No student traffic yet.",
      },
      {
        principal: "The class-list source was confirmed with the data team.",
        administrator: "Roster sample compared to Google primary emails.",
      },
    ];
  }
  if (phaseName === "Pilot") {
    return [
      {
        principal: `${school} ran Focus Scenes in two classes today.`,
        administrator: `${school} pilot OU is reporting. Other OUs are still dark on purpose.`,
      },
      {
        principal: "One teacher asked for a games site during a review. IT still owns that decision.",
        administrator: "Scene allow attempted on a Games-category site. Admin block held. No exception granted.",
      },
      {
        principal: "The biology video is on the list for IT to approve before the next lab.",
        administrator: "YouTube channel rule, not a Scene, is blocking the pilot video.",
      },
    ];
  }
  if (phaseName === "Staff training") {
    return [
      {
        principal: "Teacher practice sessions are on the calendar for the next wave of schools.",
        administrator: "Help-desk macro for Admin versus Scene block pages is in review.",
      },
      {
        principal: `${school} teachers have a named IT contact for missing students.`,
        administrator: "OU access audit started for teachers whose classes sync from the roster.",
      },
      {
        principal: "Principals were briefed on what a district block looks like.",
        administrator: "Explicit URL allow process drafted for instructional exceptions.",
      },
    ];
  }
  return [
    {
      principal: "Several schools are live. The next wave should wait if teachers are still reporting missing students.",
      administrator: "Wave deployment is ahead of a full sub-OU extension check.",
    },
    {
      principal: "Family communication should say the filter is a school rule, not a teacher preference.",
      administrator: "Sign-in restriction to the district domain is the open identity item.",
    },
    {
      principal: "Training office hours are still open after the start date.",
      administrator: "Policy propagation window is still being treated as same-day. It is not.",
    },
  ];
}
