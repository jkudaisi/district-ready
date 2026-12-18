import {
  CHALLENGE_LABEL,
  IDENTITY_LABEL,
  MDM_LABEL,
  ROSTER_LABEL,
  assertNever,
  devicePhrase,
  formatNumber,
} from "@/lib/labels";
import type {
  Challenge,
  Copy,
  Deadline,
  Device,
  Fit,
  Identity,
  Mdm,
  Rostering,
  Scenario,
  Severity,
} from "@/lib/types";

export type ScoreComponent = {
  id: "identity" | "devices" | "management" | "rostering" | "timeline";
  label: string;
  weight: number;
  score: number;
  note: Copy;
};

export type ScoreBand = "ready" | "conditioned" | "foundational" | "high-risk";

export type ProductId = "admin" | "teacher" | "beacon" | "fleet" | "dns";

export type ProductRecommendation = {
  id: ProductId;
  name: string;
  fit: Fit;
  rationale: Copy;
};

export type ReportItem = {
  title: string;
  severity: Severity;
  body: Copy;
};

export type Phase = {
  name: string;
  window: string;
  body: Copy;
  outcomes: string[];
};

export type Report = {
  score: {
    total: number;
    weighted: number;
    adjusted: number;
    modifier: number;
    modifierNote: Copy;
    components: ScoreComponent[];
    band: ScoreBand;
    bandLabel: string;
    narrative: Copy;
  };
  lead: Copy;
  products: ProductRecommendation[];
  caveats: ReportItem[];
  prerequisites: ReportItem[];
  risks: ReportItem[];
  phases: Phase[];
};

const WEIGHTS = {
  identity: 0.2,
  devices: 0.25,
  management: 0.2,
  rostering: 0.15,
  timeline: 0.2,
} as const;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function has(devices: Device[], device: Device): boolean {
  return devices.includes(device);
}

function identityScore(identity: Identity): number {
  switch (identity) {
    case "google":
      return 94;
    case "clever":
      return 80;
    case "entra":
      return 72;
    default:
      return assertNever(identity);
  }
}

function identityNote(identity: Identity): Copy {
  switch (identity) {
    case "google":
      return {
        principal:
          "Students already sign in with the school Google account teachers and families recognize.",
        administrator:
          "Google Workspace is the account GoGuardian resolves on Chromebooks. Extension deployment and OU sync both start in Google Admin Console.",
      };
    case "clever":
      return {
        principal:
          "Clever is a strong class list and student portal. Device sign-in is usually still a school Google or Windows account, and those emails have to match.",
        administrator:
          "Clever can be the roster source and a portal. Chromebook sign-in is still Google, and The GoGuardian App on Windows, iPad, and Mac still needs an MDM. Matching emails are the integration.",
      };
    case "entra":
      return {
        principal:
          "Staff and Windows sign-in can stay in the district directory. Student Chromebooks still use school Google accounts, so families may see two logins during the rollout.",
        administrator:
          "Entra ID covers Windows identity and can sync groups into Admin custom groups. Chromebooks still authenticate with Google Workspace. The GoGuardian App is the supported path for Windows, iPad, and Mac.",
      };
    default:
      return assertNever(identity);
  }
}

function deviceScore(devices: Device[]): number {
  let score = 96;
  if (!has(devices, "chromebook")) score -= 16;
  if (has(devices, "windows")) score -= 8;
  if (has(devices, "macos")) score -= 14;
  if (has(devices, "ipad")) score -= 10;
  if (devices.length >= 3) score -= 6;
  return clamp(score, 34, 98);
}

function deviceNote(devices: Device[]): Copy {
  const phrase = devicePhrase(devices);
  const mac = has(devices, "macos");
  const ipad = has(devices, "ipad");
  const windows = has(devices, "windows");
  const chrome = has(devices, "chromebook");
  return {
    principal: mac
      ? `${phrase} are in scope. Classroom management from the teacher laptop view does not extend to Macs today, so those students need a different expectation.`
      : ipad
        ? `${phrase} are in scope. iPad classes can be managed, with a few classroom limits Apple does not allow an app to enforce.`
        : windows && chrome
          ? `${phrase} can both be covered. Teachers will see small differences in how a closed tab or a tab limit appears.`
          : chrome
            ? "Chromebooks are the most direct classroom path. Teachers get sessions, Focus Scenes, and tab limits on the browser students already use."
            : `${phrase} need The GoGuardian App through device management, not a Chrome extension.`,
    administrator: mac
      ? "System requirements list GoGuardian Teacher as not supported on macOS. Admin filtering and Beacon are supported via The GoGuardian App on macOS 14 or later. Chromebooks use the extensions; Windows and iPad use the App."
      : ipad
        ? "iPadOS 17 or later uses The GoGuardian App from a supported MDM. Scene web filtering works. Scene auto-open and Scene tab limits are not supported, and screen view needs a student permission each session."
        : windows
          ? "Windows 10 or later uses The GoGuardian App (Intune, Active Directory, or PDQ). It filters every browser. The legacy extension-plus-MSI path has been replaced. Tab limits redirect extra tabs instead of refusing them."
          : "Chromebooks on ChromeOS 116 or later take the current Manifest V3 extensions. Older ChromeOS gets the Manifest V2 build, which no longer receives fixes. Force-install both the GoGuardian extension and the GoGuardian License extension.",
  };
}

function managementScore(mdm: Mdm, devices: Device[]): number {
  let score = 76;
  if (mdm === "google" && has(devices, "chromebook")) score += 18;
  if (mdm === "intune" && has(devices, "windows")) score += 12;
  if (mdm === "jamf" && (has(devices, "ipad") || has(devices, "macos"))) score += 12;
  if (has(devices, "chromebook") && mdm !== "google") score -= 16;
  if (has(devices, "windows") && mdm !== "intune") score -= 10;
  if ((has(devices, "ipad") || has(devices, "macos")) && mdm === "google") score -= 10;
  if ((has(devices, "ipad") || has(devices, "macos")) && mdm === "intune") score += 4;
  return clamp(score, 32, 98);
}

function managementNote(mdm: Mdm, devices: Device[]): Copy {
  const chromeGap = has(devices, "chromebook") && mdm !== "google";
  const appOnGoogle = !has(devices, "chromebook") && mdm === "google";
  return {
    principal: chromeGap
      ? "The selected device-management tool does not replace the Google settings Chromebooks need. Plan a short IT workstream before teachers are asked to run classes."
      : appOnGoogle
        ? "Google Admin is the right home for Chromebooks. These devices need their own management tool to install the GoGuardian app."
        : `${MDM_LABEL[mdm]} lines up with the main device plan, which keeps the rollout calendar shorter for teachers.`,
    administrator: chromeGap
      ? `${MDM_LABEL[mdm]} can deploy The GoGuardian App, but Chromebooks still need both extensions force-installed in Google Admin Console under Devices, Chrome, Apps and extensions, Users and browsers. Sub-OUs inherit only until an override removes them.`
      : appOnGoogle
        ? "Google Admin Console force-installs the Chrome extensions. It does not deploy The GoGuardian App to Windows, iPad, or Mac. Those platforms need a supported MDM, and students cannot install the App themselves."
        : `${MDM_LABEL[mdm]} is a documented deployment tool for the platforms it matches. Confirm version minimums: ChromeOS 116, Windows 10, macOS 14, iPadOS 17.`,
  };
}

function rosterScore(rostering: Rostering): number {
  switch (rostering) {
    case "clever":
      return 92;
    case "classlink":
      return 90;
    case "classroom":
      return 78;
    case "csv":
      return 54;
    default:
      return assertNever(rostering);
  }
}

function rosterNote(rostering: Rostering): Copy {
  switch (rostering) {
    case "clever":
      return {
        principal:
          "Class lists can arrive in the teacher tool automatically. Teachers change membership in Clever, not by typing names into a class.",
        administrator:
          "Clever is a documented Teacher integration and can also be the OU source. Only one OU source is active at a time. Integrated classes treat Clever as the source of truth: teachers cannot add or remove students, or rename the class, inside Teacher.",
      };
    case "classlink":
      return {
        principal:
          "Class lists can sync from ClassLink. Roster changes belong in ClassLink, then they show up for the teacher.",
        administrator:
          "ClassLink is a documented Teacher integration alongside Clever. Co-teachers on the roster are added automatically. Class names come from ClassLink and are not edited in Teacher. OU import is a separate choice, and only one OU source can be selected.",
      };
    case "classroom":
      return {
        principal:
          "Teachers who already keep Google Classroom rosters current can use those classes. Someone still has to keep each Classroom accurate.",
        administrator:
          "Google Classroom import is supported alongside manual classes. It does not replace OU sync from Google Admin, Clever, ClassLink, Active Directory, or OneRoster. Classroom membership and OU placement are different layers.",
      };
    case "csv":
      return {
        principal:
          "Class lists depend on a file someone uploads. Expect a lag whenever a student changes sections.",
        administrator:
          "CSV/SFTP is the brittle end of rostering. There is no live Clever or ClassLink source of truth, so section changes drift until the next file. Bell-schedule data, where used, still expects SFTP even if other roster data uses another method.",
      };
    default:
      return assertNever(rostering);
  }
}

function timelineScore(scenario: Scenario): number {
  const { deadline, students, schools } = scenario;
  let score: number;
  switch (deadline) {
    case 90:
      score = 94;
      break;
    case 60:
      score = 86;
      break;
    case 30:
      score = 64;
      break;
    case 14:
      score = 40;
      break;
    default:
      return assertNever(deadline);
  }
  if (students >= 20000 && deadline <= 30) score -= 14;
  else if (students >= 20000 && deadline === 60) score -= 6;
  if (schools >= 40 && deadline <= 30) score -= 6;
  if (students < 5000 && deadline >= 60) score += 4;
  return clamp(score, 22, 98);
}

function timelineNote(scenario: Scenario): Copy {
  const { deadline, students, schools } = scenario;
  const tight = deadline <= 30;
  return {
    principal: tight
      ? `${deadline} days across ${formatNumber(schools)} schools is a tight calendar. Protect a real pilot and a teacher practice day before a district-wide start.`
      : `${deadline} days is enough to discover, pilot, train, and roll out in waves without asking every school to change on the same morning.`,
    administrator: tight
      ? `${formatNumber(students)} students and a ${deadline}-day date leave little room for OU cleanup, extension propagation, and a roster resync. Chrome policy can take hours to reach every device.`
      : `A ${deadline}-day window covers OU import, a same-OU test student, a pilot school, and staged rollout. Large-district penalty applies above 20,000 students on a 60-day or shorter plan.`,
  };
}

function modifierFor(challenge: Challenge): number {
  switch (challenge) {
    case "filtering":
      return -1;
    case "distractions":
      return -2;
    case "safety":
      return -3;
    case "roster":
      return -4;
    case "mixed":
      return -5;
    default:
      return assertNever(challenge);
  }
}

function modifierNote(challenge: Challenge): Copy {
  const label = CHALLENGE_LABEL[challenge].toLowerCase();
  return {
    principal: `The stated challenge, ${label}, adjusts the score because it changes teacher workload and how carefully the first month has to be staffed.`,
    administrator: `Challenge adjustment for ${label}. Filtering is closest to Admin's core path. Mixed-OS and roster gaps add design work before a pilot can be honest.`,
  };
}

function bandFor(total: number): ScoreBand {
  if (total >= 85) return "ready";
  if (total >= 70) return "conditioned";
  if (total >= 50) return "foundational";
  return "high-risk";
}

function bandLabel(band: ScoreBand): string {
  switch (band) {
    case "ready":
      return "Ready to pilot";
    case "conditioned":
      return "Ready with conditions";
    case "foundational":
      return "Foundational work first";
    case "high-risk":
      return "High risk for this deadline";
    default:
      return assertNever(band);
  }
}

export function leadFinding(scenario: Scenario): Copy {
  const { devices, mdm, deadline, rostering, challenge, identity } = scenario;
  if (has(devices, "macos") && devices.length > 1) {
    return {
      principal:
        "Mac students will not appear in a teacher's live classroom. Plan those classes without screen view or Focus Scenes, and tell teachers before the pilot so it does not look like a broken roster.",
      administrator:
        "GoGuardian Teacher is not supported on macOS. The GoGuardian App on macOS 14+ provides Admin filtering and Beacon only, and it needs a network extension the MDM can pre-approve. Do not promise Teacher sessions for Mac sections.",
    };
  }
  if (has(devices, "macos")) {
    return {
      principal:
        "This device plan covers filtering and safety alerts on Macs. It does not include live classroom management, so teacher training should not demo sessions that Macs cannot join.",
      administrator:
        "A Mac-only fleet deploys The GoGuardian App for Admin and Beacon. Teacher is unsupported. Jamf, Intune, Mosyle, and the other documented Mac MDMs can pre-approve the network extension.",
    };
  }
  if (has(devices, "chromebook") && mdm !== "google") {
    return {
      principal:
        "Chromebooks still need a Google setup step even though another tool was selected for device management. Teachers should not start class sessions until that step is verified on a test student.",
      administrator:
        "Chromebooks do not use The GoGuardian App. Both extensions must be force-installed from Google Admin Console on the student OU, with Allow all permissions. Selecting Intune or Jamf does not do that work.",
    };
  }
  if (deadline === 14) {
    return {
      principal:
        "Fourteen days can support a single-school pilot and a short teacher practice session. It is not a calm district-wide cutover.",
      administrator:
        "A 14-day date fits OU confirmation, force-install verification, and one pilot OU. Full roster reconciliation and multi-school policy tuning will spill past the date.",
    };
  }
  if (rostering === "csv") {
    return {
      principal:
        "Class lists will be wrong whenever the file is stale. Give teachers a named person to call when a student is missing, and do not ask them to fix it inside the class tool.",
      administrator:
        "CSV/SFTP has no continuous sync. Integrated Clever or ClassLink classes cannot be hand-edited in Teacher anyway, and a file-based roster has the same source-of-truth problem with more delay.",
    };
  }
  if (challenge === "safety") {
    return {
      principal:
        "Safety alerts only help if a named counselor and a backup are on duty to receive them, including after school if that is the district's choice. Agree the response path before the feature is turned on.",
      administrator:
        "Beacon is scoped by OU deployment, school hours, and an escalation list. Alerts are for designated staff. Do not enable categories until the escalation list and school-hours calendar are staffed.",
    };
  }
  if (has(devices, "ipad")) {
    return {
      principal:
        "iPad classes can join, and students will be asked to allow screen view at the start of each session. A three-tab limit will not apply on those iPads.",
      administrator:
        "iPadOS 17+ supports Teacher with documented gaps: no Scene auto-open, no Scene tab limits, device lock only disables browsing, and screen broadcast requires a student permission prompt each session. Notifications for the app have to be allowed on the device.",
    };
  }
  if (identity === "entra" && has(devices, "windows")) {
    return {
      principal:
        "A Windows login is not the same as the school account inside the browser. Students need to be in the right school profile or the teacher will see a pending name instead of a student.",
      administrator:
        "On the legacy Windows extension path, GoGuardian reads the Chrome profile, not the Windows or Entra sign-in. The supported path is The GoGuardian App. A Gmail tab sign-in is not a Chrome profile sign-in.",
    };
  }
  return {
    principal:
      "The platform path is straightforward. The rollout will be won on teacher practice: starting a session, using a Focus Scene, and knowing which blocks only IT can lift.",
    administrator:
      "This is a native Chromebook path: Google Workspace, Google Admin force-install, and a real roster source. Spend week one on OU inheritance and a test student in the same OU, not on a mixed-OS design.",
  };
}

function narrative(scenario: Scenario, total: number, band: ScoreBand, lead: Copy): Copy {
  const bandText = bandLabel(band).toLowerCase();
  return {
    principal: `${scenario.name} scores ${total} out of 100, ${bandText}, for a ${scenario.deadline}-day plan across ${formatNumber(scenario.schools)} schools and ${formatNumber(scenario.students)} students on ${devicePhrase(scenario.devices)}. ${lead.principal}`,
    administrator: `${scenario.name} scores ${total}/100 under the independent methodology (${bandText}). Stack: ${IDENTITY_LABEL[scenario.identity]}, ${MDM_LABEL[scenario.mdm]}, ${ROSTER_LABEL[scenario.rostering]}, deadline ${scenario.deadline} days. ${lead.administrator}`,
  };
}

function productsFor(scenario: Scenario): ProductRecommendation[] {
  const macOnly = scenario.devices.length === 1 && has(scenario.devices, "macos");
  const macInMix = has(scenario.devices, "macos");
  const chrome = has(scenario.devices, "chromebook");
  const needsDns =
    scenario.devices.length > 1 ||
    has(scenario.devices, "ipad") ||
    scenario.challenge === "filtering" ||
    !chrome;

  const teacher: ProductRecommendation = macOnly
    ? {
        id: "teacher",
        name: "GoGuardian Teacher",
        fit: "gap",
        rationale: {
          principal:
            "Do not train teachers on live classroom sessions for this Mac fleet. The product does not join Macs to a class session today.",
          administrator:
            "Teacher is not supported on macOS. Skip Teacher licensing assumptions for these devices and keep the conversation on Admin filtering and Beacon.",
        },
      }
    : {
        id: "teacher",
        name: "GoGuardian Teacher",
        fit: "recommend",
        rationale: {
          principal: macInMix
            ? "Use Teacher for Chromebook, Windows, and iPad classes: sessions, Focus Scenes, and a way to see who is off the lesson. Mac students stay outside the live session."
            : scenario.challenge === "distractions"
              ? "Teacher is the classroom piece. A Focus Scene keeps the class on the lesson, and a tab limit cuts the extra tabs that pull attention away. Teachers cannot override a district block."
              : "Teacher is how class lists become a live session. Scenes and tab limits apply only while the session runs, then they lift. District blocks stay in place.",
          administrator: macInMix
            ? "Recommend Teacher for ChromeOS, Windows, and iPadOS cohorts only. Macs will not appear in sessions. Scenes cannot override Admin or a custom-group block. iPad has no Scene tab limits or auto-open."
            : "Teacher sessions, Allow List and Block List Scenes, tab limits, and the website checker all depend on the extension or The GoGuardian App. Admin policy still wins over any Scene allow.",
        },
      };

  const beaconFit: Fit = scenario.challenge === "safety" ? "recommend" : "evaluate";
  const beacon: ProductRecommendation = {
    id: "beacon",
    name: "GoGuardian Beacon",
    fit: beaconFit,
    rationale: {
      principal:
        beaconFit === "recommend"
          ? "Beacon alerts designated staff when school-device activity signals self-harm, suicide risk, or violence. Name the counselors and the backup before it is turned on, and decide what happens after school."
          : "Beacon is a safety-team product, not a classroom-management feature. Bring it in only if counselors have a response path. It is not required to solve the stated challenge.",
      administrator:
        beaconFit === "recommend"
          ? "Beacon is supported on Chromebook, Windows, Mac, and iPad per the current device matrix. Deployments are OU-scoped, with their own escalation list, school hours, and alert categories. Staff the list before enabling categories."
          : "Leave Beacon as a scoped follow-up. It needs its own OU deployment and escalation list. The system-requirements matrix lists it on Chromebook, Windows, Mac, and iPad; confirm that matrix before a mixed-OS safety rollout.",
    },
  };

  const fleet: ProductRecommendation = chrome
    ? {
        id: "fleet",
        name: "GoGuardian Fleet",
        fit: "included",
        rationale: {
          principal:
            "Fleet is included with filtering and gives IT a repair and inventory list for Chromebooks. It does not change what students can open, and it does not update the devices by itself.",
          administrator:
            "Fleet is included with Admin and syncs from Google Admin Console: serial, asset ID, OU, assigned user, location, and repair history. It does not push OS or firmware. Non-Chrome devices are outside that sync.",
        },
      }
    : {
        id: "fleet",
        name: "GoGuardian Fleet",
        fit: "gap",
        rationale: {
          principal:
            "The inventory tool is built around Chromebooks in Google Admin. It will not be the system of record for this device mix.",
          administrator:
            "Fleet tracks devices synced from Google Admin Console and does not deploy The GoGuardian App. Without Chromebooks in Google Admin, treat Fleet as unused rather than as the MDM.",
        },
      };

  const dns: ProductRecommendation = {
    id: "dns",
    name: "GoGuardian DNS",
    fit: needsDns ? "recommend" : "evaluate",
    rationale: {
      principal: needsDns
        ? "DNS filtering covers guest and unmanaged devices on the school network, including phones that never get an app. It is broader and less precise than the filter on a school Chromebook."
        : "Network filtering is optional here because managed Chromebooks already get a per-student filter. Add it later if guest Wi-Fi has to meet the same bar.",
      administrator: needsDns
        ? "DNS is included with Admin and is device-agnostic at the network layer. It filters domains, not URL paths, has no YouTube video rules, and no per-student report unless DNS Precision Filtering is deployed. A DNS block is not lifted by an Admin URL allow or a bypass password."
        : "DNS stays available with Admin for BYOD and guest networks. On a Chromebook-only plan it is a second layer, not the pilot path. Remember it is evaluated independently of the extension.",
    },
  };

  const admin: ProductRecommendation = {
    id: "admin",
    name: "GoGuardian Admin",
    fit: "recommend",
    rationale: {
      principal:
        scenario.challenge === "filtering"
          ? "Admin is the district filter. It is what keeps the school inside its web rules on school devices, and it is the layer a teacher cannot quietly turn off for one class."
          : "Admin is the district rulebook for school devices. Classroom tools can be stricter during a lesson. They cannot open a site the district has blocked.",
      administrator:
        "Admin is the filtering control plane for ChromeOS, Windows, macOS, and iPadOS. Policies assign to OUs or custom groups. Inside a policy, an explicit URL rule beats a category. An assigned policy beats an inherited one unless Restrictive Mode is on. YouTube has its own layer, separate from Website URL rules, and Google Admin Restricted Mode can block a video before Admin is consulted.",
    },
  };

  return [admin, teacher, beacon, fleet, dns];
}

function caveatsFor(scenario: Scenario): ReportItem[] {
  const items: ReportItem[] = [];
  const { devices, mdm, identity, deadline, rostering, students, schools } = scenario;

  if (has(devices, "chromebook") && devices.some((device) => device !== "chromebook")) {
    items.push({
      title: "Chromebooks and other operating systems are different installs",
      severity: "watch",
      body: {
        principal:
          "Chromebooks get a browser extension. Windows, iPad, and Mac get an app. Teachers will notice small differences, especially on iPad and Mac.",
        administrator:
          "ChromeOS uses the GoGuardian and GoGuardian License extensions, force-installed per user OU. Windows, iPadOS, and macOS use The GoGuardian App, deployed by MDM, with local SSL decryption. Do not document one install guide for every cart.",
      },
    });
  }

  if (has(devices, "macos")) {
    items.push({
      title: "GoGuardian Teacher does not support macOS",
      severity: "risk",
      body: {
        principal:
          "Students on Macs are filtered, and safety alerts can still run. Their teacher cannot see the screen, start a Focus Scene, or limit tabs on that Mac.",
        administrator:
          "The GoGuardian App on macOS supports Admin and Beacon only. Teacher commands, chat, and sessions do not include Macs. Screenshots of student activity are also unsupported. The MDM should pre-approve the network extension.",
      },
    });
  }

  if (has(devices, "ipad")) {
    items.push({
      title: "iPad classroom controls are narrower",
      severity: "watch",
      body: {
        principal:
          "iPad students must tap to allow screen view each class. The teacher cannot lock the whole iPad, and a three-tab rule will not apply there.",
        administrator:
          "Documented iPad gaps: no Scene auto-open, no Scene tab limits, Open Tab is a notification the student taps, device lock only disables browsing, and only one app can broadcast the screen at a time. Notifications must be allowed. Supported MDMs include Jamf, Intune, Mosyle, and others listed in the App overview.",
      },
    });
  }

  if (has(devices, "windows")) {
    items.push({
      title: "Windows uses The GoGuardian App, not the old extension package",
      severity: "watch",
      body: {
        principal:
          "Windows classes are supported. A tab limit looks a little different: extra tabs stay open on a page that says the teacher closed the site.",
        administrator:
          "The App replaces extensions plus an MSI. It is browser-agnostic. Video calls and voice-only calls are not supported on Windows. At the tab limit, extra tabs redirect to a closed-site page rather than being refused. Students must not be identified by the Windows login alone if any legacy extension path remains.",
      },
    });
  }

  if (has(devices, "chromebook") && mdm !== "google") {
    items.push({
      title: "Chromebook force-install still lives in Google Admin",
      severity: "risk",
      body: {
        principal:
          "Choosing Jamf or Intune does not set up Chromebooks. IT still has a Google step before those carts are filtered.",
        administrator:
          `${MDM_LABEL[mdm]} does not force-install Chrome extensions. The student OU in Google Admin still needs both extension IDs from Org Management, Installation policy Force install, Allow all permissions. Verify at chrome://extensions with a test account in that OU.`,
      },
    });
  }

  if (identity === "entra" && has(devices, "chromebook")) {
    items.push({
      title: "Entra does not sign students into Chromebooks",
      severity: "watch",
      body: {
        principal:
          "Staff may use the district directory while students use school Google accounts. Those are not interchangeable during a class.",
        administrator:
          "Chromebook device sign-in is a Google Admin setting. Entra group sync can feed Admin custom groups, but it does not replace the Google account the extension reads. Restrict device sign-in to the district domain.",
      },
    });
  }

  if (identity === "clever") {
    items.push({
      title: "Clever as the identity provider still needs a device account",
      severity: "info",
      body: {
        principal:
          "Clever badges get students to their apps. The Chromebook itself still signs in with the school Google account.",
        administrator:
          "Treat Clever as rostering and portal unless the district has a separate IdP design. Extension identity is the Google account. Class matching fails when the Clever email and the Google primary email differ.",
      },
    });
  }

  if (rostering === "csv") {
    items.push({
      title: "File-based rostering will drift",
      severity: "risk",
      body: {
        principal:
          "A student who changes classes will be missing until the next file. Build that delay into how teachers report problems.",
        administrator:
          "CSV/SFTP has no Clever or ClassLink sync. Schedule the file, name an owner, and do not expect Teacher to accept hand-added students on an integrated class model.",
      },
    });
  }

  if (deadline <= 30) {
    items.push({
      title: `${deadline}-day calendar is tight for ${formatNumber(schools)} schools`,
      severity: deadline === 14 || students >= 20000 ? "risk" : "watch",
      body: {
        principal:
          deadline === 14
            ? "Use the two weeks for one pilot school and a short practice session. Tell the board the rest of the district follows after that, not during it."
            : "Thirty days can cover a pilot and training if OU and roster work is already clean. It is a poor window for a first-time directory cleanup.",
        administrator:
          "Policy propagation is not instant. Budget a same-OU test student, a chrome://extensions check, and a roster resync before teachers are invited. A 14- or 30-day date on a large district should be a pilot, not a cutover.",
      },
    });
  }

  if (items.length === 0) {
    items.push({
      title: "No mixed-OS conflict on this plan",
      severity: "info",
      body: {
        principal:
          "One device type and a matching sign-in keep the teacher experience consistent. The remaining work is training and a clear calendar.",
        administrator:
          "Platform, MDM, and identity agree. Residual risk is OU override drift, YouTube layers, and Scene-versus-Admin expectations, not a missing installer.",
      },
    });
  }

  return items;
}

function prerequisitesFor(scenario: Scenario): ReportItem[] {
  const chrome = has(scenario.devices, "chromebook");
  const app = scenario.devices.some((device) => device !== "chromebook");
  const items: ReportItem[] = [
    {
      title: "OU map and a single OU source",
      severity: "info",
      body: {
        principal:
          "Students need to sit in the right school group so teachers only see their own classes, and so rules can differ by grade when they should.",
        administrator:
          "Import OUs from one source only: Google Admin Console, Clever, ClassLink, Active Directory, or OneRoster. Importing OUs does not import student accounts. Accounts appear when a student signs in with the extension or The GoGuardian App. Teacher users cannot see a student whose OU they cannot access.",
      },
    },
  ];

  if (chrome) {
    items.push({
      title: "Force-install both Chrome extensions",
      severity: "info",
      body: {
        principal:
          "Each managed Chromebook needs the school filter installed before the first class. IT verifies this. Teachers should not be asked to add it from the Chrome Web Store.",
        administrator:
          "In Google Admin, Devices, Chrome, Apps and extensions, Users and browsers, select the student OU. Force-install both org-specific extensions from Org Management and set Allow all permissions. Sub-OUs inherit until an override replaces the parent. Confirm on chrome://extensions with a test student in that OU. ChromeOS 116 or later gets the current extension.",
      },
    });
  }

  if (app) {
    items.push({
      title: "MDM deployment of The GoGuardian App",
      severity: "info",
      body: {
        principal:
          "Windows, iPad, and Mac devices get an app from IT. Students cannot install it themselves, and a personal laptop on guest Wi-Fi is not the same thing.",
        administrator:
          "The App requires the device to be enrolled in a supported MDM before deployment. Windows: Active Directory, Intune, or PDQ, Windows 10 or later. iPad: iPadOS 17 or later. Mac: macOS 14 or later, with the network extension pre-approved. The App locally proxies traffic with SSL decryption. Avoid a second SSL inspector on the same path until that combination is tested.",
      },
    });
  }

  items.push({
    title: "Roster sync and matching emails",
    severity: "info",
    body: {
      principal:
        "The class a teacher sees should be the same class they take attendance for. If a student is missing, the fix is usually the class list or a permission, not the teacher's button.",
      administrator: `Roster source: ${ROSTER_LABEL[scenario.rostering]}. Clever and ClassLink integrated classes are read-only inside Teacher. Google Classroom is a separate import. The roster email has to match the Google primary email or the student never joins the class. Teacher OU access has to include the student's OU.`,
    },
  });

  items.push({
    title: "Sign-in limited to school accounts",
    severity: "info",
    body: {
      principal:
        "Students need to be on their school account. A personal Gmail login looks like a different person, or like nobody, in the class tool.",
      administrator:
        "Google Admin controls who may sign in to a managed Chromebook. Block Consumer Google Accounts in GoGuardian only stops switching after the first sign-in. It does not choose the initial account. On Windows, a pending name often means the Chrome profile is signed out even though Windows is signed in.",
    },
  });

  items.push({
    title: "YouTube and Google Admin are separate layers",
    severity: "info",
    body: {
      principal:
        "A video can be blocked even when the YouTube website opens. Approving a channel is an IT change. A teacher Scene cannot force the video to play.",
      administrator:
        "Google Admin Restricted Mode can block playback before GoGuardian Admin evaluates the request. Inside Admin, Website URL rules and YouTube channel, category, and keyword rules are different layers. An allow on the watch URL does not override a YouTube-section block. DNS filtering has no YouTube-specific video rules.",
    },
  });

  if (
    scenario.challenge === "filtering" ||
    scenario.devices.length > 1 ||
    has(scenario.devices, "ipad")
  ) {
    items.push({
      title: "Network filtering, if guest and unmanaged devices matter",
      severity: "info",
      body: {
        principal:
          "The school network can filter devices that never receive an app. That filter is coarser: it understands sites, not a specific page, and it does not show who clicked.",
        administrator:
          "GoGuardian DNS is included with Admin. Point filtered VLANs at the resolvers in the current DNS setup guide, assign a policy, and expect domain-level decisions only. A DNS block cannot be bypassed with an Admin URL allow. Confirm current network requirements with GoGuardian rather than guessing an allowlist.",
      },
    });
  }

  return items;
}

function risksFor(scenario: Scenario): ReportItem[] {
  const items: ReportItem[] = [
    {
      title: "Teachers try to override a district block with a Scene",
      severity: "watch",
      body: {
        principal:
          "A teacher can add a site to a class Scene and students will still be blocked if the district rule blocks it. The class page looks different from a district block, so staff can tell them apart once they know the two screens.",
        administrator:
          "Documented behavior: Admin filtering always takes precedence over Scene rules, including Allow List Scenes and Quick Lists. Custom-group blocks are also not overridden by a Scene. The fix is an explicit URL allow on the assigned policy, which beats a category block inside that policy. Train teachers to use the website checker and to read which layer blocked the site.",
      },
    },
    {
      title: "A sub-OU override silently drops the extension",
      severity: "risk",
      body: {
        principal:
          "One school can look unfiltered while the rest of the district is fine. That is usually a local settings override, not a student bypass.",
        administrator:
          "Sub-OUs inherit force-install from the parent until someone sets an override. A copied OU template is a common miss. Verify both extensions on every student OU you intend to cover, not only at the domain root.",
      },
    },
  ];

  if (scenario.deadline <= 30 || scenario.students >= 20000) {
    items.push({
      title: "The date arrives before training sticks",
      severity: scenario.deadline <= 14 ? "risk" : "watch",
      body: {
        principal:
          "Adoption fails when every teacher is told to start on Monday without a practice period. Hold the date for a pilot school and a named training window.",
        administrator:
          "Ship a pilot OU first. Use the pilot to catch YouTube layers, roster mismatches, and OU access before the calendar calls it a district rollout.",
      },
    });
  }

  if (scenario.challenge === "safety" || scenario.students >= 20000) {
    items.push({
      title: "Safety alerts with nobody assigned",
      severity: scenario.challenge === "safety" ? "risk" : "watch",
      body: {
        principal:
          "An alert that reaches an empty inbox is worse than waiting a week to name the on-call counselor and a backup.",
        administrator:
          "Beacon routes by escalation list, OU, severity, and school hours. Configure the list and the calendar, then enable categories. Do not turn the product on as an unowned feed.",
      },
    });
  }

  if (scenario.rostering === "csv" || scenario.challenge === "roster" || scenario.identity === "clever") {
    items.push({
      title: "Roster email and Google email do not match",
      severity: "watch",
      body: {
        principal:
          "A student can be in the teacher's gradebook and still be invisible in the class session if the two systems use different email addresses.",
        administrator:
          "Integrated classes match on the roster identity. A students-subdomain address in Clever or ClassLink that is not the Google primary email will not join the class. Fix the source, then resync. Do not hand-add students to an integrated class.",
      },
    });
  }

  if (has(scenario.devices, "windows") || scenario.identity === "entra") {
    items.push({
      title: "Personal or half-signed-in accounts",
      severity: "watch",
      body: {
        principal:
          "If a student is on a personal Google account, the teacher is not looking at that student's school session.",
        administrator:
          "Restrict Chromebook sign-in to the district domain in Google Admin. Block Consumer Google Accounts does not remove accounts that were already added, and it does not set the initial sign-in. On Windows, confirm the Chrome profile, not only the Entra login, if any extension-based agent remains.",
      },
    });
  }

  return items;
}

function phasesFor(scenario: Scenario): Phase[] {
  const { deadline } = scenario;
  const windows = windowsFor(deadline);
  const lead = leadFinding(scenario);
  const pilotSchool = scenario.schools === 1 ? "the school" : "one pilot school";

  return [
    {
      name: "Discovery and OU design",
      window: windows[0] ?? "Week 1",
      body: {
        principal: `Confirm the school list, who trains teachers, and which classes are in the first wave. ${lead.principal}`,
        administrator: `Map student OUs, pick the single OU source, and inventory ${devicePhrase(scenario.devices)}. ${lead.administrator}`,
      },
      outcomes: [
        "OU tree agreed and imported from one source",
        "Test student in the pilot OU",
        "Roster source and email match checked",
      ],
    },
    {
      name: "Pilot",
      window: windows[1] ?? "Week 2",
      body: {
        principal: `Run real classes at ${pilotSchool} before any announcement to the whole district. Watch instructional time, not just whether the filter is on.`,
        administrator:
          "Force-install or deploy the App only on the pilot OU. Verify chrome://extensions or the App, run Policy Checker on a YouTube URL the pilot teacher needs, and confirm the teacher can see every rostered student.",
      },
      outcomes: [
        "Pilot OU filtering verified on a test account",
        "One Teacher session with a Focus Scene",
        "Website checker used on a site the teacher cares about",
      ],
    },
    {
      name: "Staff training",
      window: windows[2] ?? "Week 3",
      body: {
        principal:
          "Train teachers on starting a session, using a Focus Scene, and recognizing a district block they cannot lift. Principals should hear the same distinction in one staff meeting.",
        administrator:
          "Training content has to include Admin precedence, the two block pages, and how a missing student is escalated to rostering. Do not teach teachers to edit an integrated Clever or ClassLink class by hand.",
      },
      outcomes: [
        "Teacher practice session completed",
        "Principal briefing on what IT owns",
        "Help-desk macro for block-page types",
      ],
    },
    {
      name: "District rollout",
      window: windows[3] ?? "Week 4",
      body: {
        principal:
          deadline <= 14
            ? "Keep this window to the pilot campus. A district-wide start in the same two weeks will create support debt."
            : `Move school by school. ${formatNumber(scenario.schools)} schools do not need the same morning. Publish the wave so principals know when their building is in it.`,
        administrator:
          deadline <= 14
            ? "Treat anything past the pilot OU as out of scope for this date. Expand only after the extension check and roster check are clean."
            : "Stage OU force-install or App deployment by wave. Re-verify sub-OUs after each copy. Watch for YouTube layer misses and OU access gaps as new schools come online.",
      },
      outcomes: [
        "Wave plan published",
        "Each wave verified before the next",
        "Exception process for instructional URL allows",
      ],
    },
  ];
}

function windowsFor(deadline: Deadline): string[] {
  switch (deadline) {
    case 14:
      return ["Days 1–2", "Days 3–6", "Days 7–9", "Days 10–14"];
    case 30:
      return ["Week 1", "Week 2", "Week 3", "Week 4"];
    case 60:
      return ["Weeks 1–2", "Weeks 3–4", "Weeks 5–6", "Weeks 7–8"];
    case 90:
      return ["Weeks 1–3", "Weeks 4–6", "Weeks 7–8", "Weeks 9–13"];
    default:
      return assertNever(deadline);
  }
}

export function buildReport(scenario: Scenario): Report {
  const components: ScoreComponent[] = [
    {
      id: "identity",
      label: "Identity and sign-in",
      weight: WEIGHTS.identity,
      score: identityScore(scenario.identity),
      note: identityNote(scenario.identity),
    },
    {
      id: "devices",
      label: "Device platform fit",
      weight: WEIGHTS.devices,
      score: deviceScore(scenario.devices),
      note: deviceNote(scenario.devices),
    },
    {
      id: "management",
      label: "Device management alignment",
      weight: WEIGHTS.management,
      score: managementScore(scenario.mdm, scenario.devices),
      note: managementNote(scenario.mdm, scenario.devices),
    },
    {
      id: "rostering",
      label: "Rostering maturity",
      weight: WEIGHTS.rostering,
      score: rosterScore(scenario.rostering),
      note: rosterNote(scenario.rostering),
    },
    {
      id: "timeline",
      label: "Timeline feasibility",
      weight: WEIGHTS.timeline,
      score: timelineScore(scenario),
      note: timelineNote(scenario),
    },
  ];

  const raw = components.reduce((sum, component) => sum + component.score * component.weight, 0);
  const modifier = modifierFor(scenario.challenge);
  const weighted = Math.round(raw * 10) / 10;
  const adjusted = Math.round((raw + modifier) * 10) / 10;
  const total = clamp(Math.round(adjusted), 5, 99);
  const band = bandFor(total);
  const lead = leadFinding(scenario);

  return {
    score: {
      total,
      weighted,
      adjusted,
      modifier,
      modifierNote: modifierNote(scenario.challenge),
      components,
      band,
      bandLabel: bandLabel(band),
      narrative: narrative(scenario, total, band, lead),
    },
    lead,
    products: productsFor(scenario),
    caveats: caveatsFor(scenario),
    prerequisites: prerequisitesFor(scenario),
    risks: risksFor(scenario),
    phases: phasesFor(scenario),
  };
}

export const METHODOLOGY_RULES: string[] = [
  "Identity is 20%. Google Workspace scores highest because Chromebook sign-in and the extension resolve that account. Entra and Clever score lower when a second directory still has to match.",
  "Device fit is 25%. Chromebooks score highest. Windows, iPad, and especially macOS lower the score because Teacher support changes by OS. Three or more platforms add a further reduction.",
  "Device management is 20%. Google Admin plus Chromebooks scores highest. Chromebooks without Google Admin are penalized, because extensions are not deployed by Intune or Jamf. The App path rewards Intune for Windows and Jamf for iPad or Mac.",
  "Rostering is 15%. Clever and ClassLink score highest. Google Classroom is in the middle. CSV/SFTP scores lowest because it drifts.",
  "Timeline is 20%. Ninety days scores highest and 14 days lowest. Districts over 20,000 students, and plans covering 40 or more schools, are penalized on short deadlines. Districts under 5,000 students get a small lift on a 60- or 90-day plan.",
  "The stated challenge then applies a small adjustment: filtering -1, distractions -2, safety -3, roster sync -4, mixed-OS -5.",
  "The published score is the weighted total plus that adjustment, rounded to a whole number. It is an independent portfolio methodology, not a GoGuardian assessment or a guarantee.",
];

export function fitLabel(fit: Fit): string {
  switch (fit) {
    case "recommend":
      return "Recommend";
    case "included":
      return "Included with Admin";
    case "evaluate":
      return "Evaluate";
    case "gap":
      return "Gap";
    default:
      return assertNever(fit);
  }
}
