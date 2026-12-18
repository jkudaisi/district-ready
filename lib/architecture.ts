import type { Edge, Node } from "@xyflow/react";
import type { Copy } from "@/lib/types";

export type ArchIcon =
  | "district"
  | "identity"
  | "mdm"
  | "devices"
  | "suite"
  | "admin"
  | "teacher"
  | "roster";

export type ArchNodeData = {
  title: string;
  subtitle: string;
  icon: ArchIcon;
};

export type ArchDetail = {
  purpose: Copy;
  configuration: Copy[];
  notes: Copy[];
  failures: Copy[];
  sources: { label: string; href: string }[];
};

const ARCH_NODE_LIST: Node<ArchNodeData, "campus">[] = [
  {
    id: "district",
    type: "campus",
    position: { x: 0, y: 8 },
    data: { title: "School District", subtitle: "Policies, schools, and OUs", icon: "district" },
  },
  {
    id: "identity",
    type: "campus",
    position: { x: 300, y: 8 },
    data: { title: "Identity & Provisioning", subtitle: "Google Workspace or directory", icon: "identity" },
  },
  {
    id: "mdm",
    type: "campus",
    position: { x: 600, y: 8 },
    data: { title: "Device Management", subtitle: "Google Admin or Intune", icon: "mdm" },
  },
  {
    id: "devices",
    type: "campus",
    position: { x: 900, y: 8 },
    data: { title: "Managed Devices", subtitle: "Chromebooks and Windows", icon: "devices" },
  },
  {
    id: "suite",
    type: "campus",
    position: { x: 900, y: 210 },
    data: { title: "GoGuardian Solutions", subtitle: "Admin, Teacher, Beacon", icon: "suite" },
  },
  {
    id: "admin",
    type: "campus",
    position: { x: 600, y: 210 },
    data: { title: "GoGuardian Admin", subtitle: "Web filtering and policy", icon: "admin" },
  },
  {
    id: "teacher",
    type: "campus",
    position: { x: 900, y: 412 },
    data: { title: "GoGuardian Teacher", subtitle: "Sessions and Focus Scenes", icon: "teacher" },
  },
  {
    id: "roster",
    type: "campus",
    position: { x: 600, y: 412 },
    data: { title: "Rostering", subtitle: "Clever or ClassLink", icon: "roster" },
  },
];

export const ARCH_NODES: Node<ArchNodeData, "campus">[] = ARCH_NODE_LIST.map((node) => ({
  ...node,
  width: 200,
  height: 72,
}));

export const ARCH_EDGES: Edge[] = [
  {
    id: "e-district-identity",
    source: "district",
    target: "identity",
    sourceHandle: "out-right",
    targetHandle: "in-left",
    label: "Accounts",
  },
  {
    id: "e-identity-mdm",
    source: "identity",
    target: "mdm",
    sourceHandle: "out-right",
    targetHandle: "in-left",
    label: "Directory",
  },
  {
    id: "e-mdm-devices",
    source: "mdm",
    target: "devices",
    sourceHandle: "out-right",
    targetHandle: "in-left",
    label: "Enroll",
  },
  {
    id: "e-devices-suite",
    source: "devices",
    target: "suite",
    sourceHandle: "out-bottom",
    targetHandle: "in-top",
    label: "Extension or App",
  },
  {
    id: "e-suite-admin",
    source: "suite",
    target: "admin",
    sourceHandle: "out-left",
    targetHandle: "in-right",
    label: "Filtering",
  },
  {
    id: "e-suite-teacher",
    source: "suite",
    target: "teacher",
    sourceHandle: "out-bottom",
    targetHandle: "in-top",
    label: "Classroom session",
  },
  {
    id: "e-roster-teacher",
    source: "roster",
    target: "teacher",
    sourceHandle: "out-right",
    targetHandle: "in-left",
    label: "Classes",
  },
];

export const ARCH_DETAILS: Record<string, ArchDetail> = {
  district: {
    purpose: {
      principal:
        "The district decides which students are covered, which schools go first, and who is allowed to see a class. Everything else hangs off that map.",
      administrator:
        "The district is the OU tree, the policy assignments, and the rollout waves. GoGuardian does not invent that structure. It imports one OU source and applies products to those groups.",
    },
    configuration: [
      {
        principal: "Name a pilot school before a district-wide date.",
        administrator: "Pick one OU source: Google Admin, Clever, ClassLink, Active Directory, or OneRoster. Only one is active.",
      },
      {
        principal: "Decide which grades have stricter web rules, and which staff can see which students.",
        administrator: "Teacher and Admin permissions are OU-scoped. A teacher cannot see a student outside the OUs they were granted.",
      },
    ],
    notes: [
      {
        principal: "Importing the school groups does not by itself create student accounts.",
        administrator:
          "OU import does not import student accounts. A student record is created when they sign in with the extension or The GoGuardian App.",
      },
    ],
    failures: [
      {
        principal: "A schedule change moves students into a group the teacher cannot see, and the class looks empty.",
        administrator: "Mid-year OU moves without a matching permission update are a top cause of missing students.",
      },
      {
        principal: "One school quietly replaces a district setting and drops off the filter.",
        administrator: "Sub-OU overrides replace inheritance. A copied template can omit the force-installed extensions.",
      },
    ],
    sources: [
      { label: "Sync OUs from Google Admin", href: "https://docs.goguardian.com/products/org-management/sync-ous-from-google" },
    ],
  },
  identity: {
    purpose: {
      principal:
        "This is the account students type in the morning. If it is a personal account, or a different email than the class list, the teacher will not see them.",
      administrator:
        "Identity is the account the extension or App resolves. On Chromebooks that is Google. Entra can cover Windows sign-in and can sync groups into Admin custom groups. Clever is usually the roster and portal, not a substitute for the device account.",
    },
    configuration: [
      {
        principal: "School Chromebooks should accept school accounts only.",
        administrator:
          "Restrict managed-Chrome sign-in to the district domain in Google Admin. Block Consumer Google Accounts does not choose the initial account.",
      },
      {
        principal: "Class-list emails and login emails have to be the same address.",
        administrator: "Match Clever or ClassLink emails to the Google primary email before expecting integrated classes to populate.",
      },
    ],
    notes: [
      {
        principal: "Signing into a website is not always the same as signing into the browser profile.",
        administrator:
          "On the legacy Windows extension path, a pending name means the Chrome profile is signed out. A Gmail tab does not count. The supported Windows path is The GoGuardian App.",
      },
    ],
    failures: [
      {
        principal: "Personal Gmail on a school Chromebook removes the student from the filtered school session.",
        administrator: "Unrestricted device sign-in plus a students-subdomain roster is the classic pilot-week authentication incident.",
      },
    ],
    sources: [
      { label: "Block personal Google accounts", href: "https://docs.goguardian.com/products/admin/block-personal-google-accounts" },
      { label: "Pending names", href: "https://docs.goguardian.com/products/admin/troubleshoot-pending-students" },
    ],
  },
  mdm: {
    purpose: {
      principal:
        "This is how IT puts the software on devices. Chromebooks and other laptops do not get it the same way.",
      administrator:
        "Google Admin Console force-installs the two Chrome extensions for Chromebook users. Intune, Active Directory, PDQ, Jamf, and the other documented MDMs deploy The GoGuardian App to Windows, iPad, and Mac. Students cannot install the App themselves.",
    },
    configuration: [
      {
        principal: "Chromebooks need the Google step even if iPads are in Jamf.",
        administrator:
          "Extensions: Users and browsers, both org-specific IDs, Force install, Allow all permissions, on each student OU you mean to cover.",
      },
      {
        principal: "Windows, iPad, and Mac devices have to be enrolled before the app can be pushed.",
        administrator:
          "Minimums: ChromeOS 116, Windows 10, macOS 14, iPadOS 17. On Mac, pre-approve the network extension in the MDM. The App performs its own SSL decryption.",
      },
    ],
    notes: [
      {
        principal: "An inventory list is not the same tool as device management.",
        administrator:
          "Fleet syncs inventory from Google Admin and does not push OS updates or deploy the App. DNS needs no agent and is also not an MDM.",
      },
    ],
    failures: [
      {
        principal: "A wing of Chromebooks never receives the filter because that school’s settings were customized.",
        administrator: "An OU override drops inherited force-install. Verify with chrome://extensions, not only the console checkbox.",
      },
    ],
    sources: [
      { label: "Install extensions", href: "https://docs.goguardian.com/products/admin/install-extensions" },
      { label: "The GoGuardian App", href: "https://docs.goguardian.com/products/gg-app/overview" },
    ],
  },
  devices: {
    purpose: {
      principal:
        "The device a student holds decides which classroom tools the teacher actually has. The diagram splits here.",
      administrator:
        "Chromebooks run the extensions. Windows, iPad, and Mac run The GoGuardian App. Support is not uniform: Teacher is unsupported on macOS and limited on iPadOS.",
    },
    configuration: [
      {
        principal: "Tell teachers which carts can join a live class session before training day.",
        administrator:
          "Admin is supported on Chromebook, Windows, Mac, and iPad. Beacon is listed on the same four in the system-requirements matrix. Teacher is supported on Chromebook and Windows, supported with gaps on iPad, and not supported on Mac.",
      },
    ],
    notes: [
      {
        principal: "iPad students approve screen view at the start of each class. A three-tab rule does not apply on the iPad.",
        administrator:
          "iPad gaps include Scene auto-open, Scene tab limits, and a device lock that only disables browsing. Windows tab limits redirect extra tabs to a closed-site page. ChromeOS enforces the limit in the browser.",
      },
      {
        principal: "Guest phones on school Wi-Fi are a network question, not an app question.",
        administrator:
          "DNS filters any device on a filtered network at domain level only. It has no YouTube video rules and no per-student report unless Precision Filtering is deployed.",
      },
    ],
    failures: [
      {
        principal: "A Mac class is trained on screen view that the Macs cannot do.",
        administrator: "Promising Teacher sessions for macOS is a documented miss. Filter and Beacon still deploy via the App.",
      },
    ],
    sources: [
      { label: "System requirements", href: "https://docs.goguardian.com/system-requirements" },
      { label: "iPad app", href: "https://docs.goguardian.com/products/gg-app/ipad" },
      { label: "macOS app", href: "https://docs.goguardian.com/products/gg-app/macos" },
    ],
  },
  suite: {
    purpose: {
      principal:
        "GoGuardian is a set of tools that share the student groups and the installed software. Filtering, classroom sessions, safety alerts, and Chromebook inventory are different jobs.",
      administrator:
        "Admin is the policy plane. Teacher is the session plane and cannot weaken Admin. Beacon is an OU-scoped alerting workflow. Fleet and DNS are included with Admin and do different jobs: inventory versus network-level filtering.",
    },
    configuration: [
      {
        principal: "Roll out filtering and classroom sessions before safety alerts, unless counselors are already staffed.",
        administrator: "Same extension pair, or the same App, carries Admin, Teacher, and Beacon. Product access is still granted per staff user in Org Management.",
      },
    ],
    notes: [
      {
        principal: "A teacher being able to sign in is not the same as a student device being covered.",
        administrator:
          "Staff need a GoGuardian account with product access. Students need the extension or App. One without the other is a common pilot gap.",
      },
    ],
    failures: [
      {
        principal: "The district turns on every product on day one and nobody owns the alerts.",
        administrator: "Beacon without an escalation list, or Fleet mistaken for MDM, creates noise without coverage.",
      },
    ],
    sources: [
      { label: "GoGuardian Admin", href: "https://docs.goguardian.com/products/admin" },
      { label: "System requirements", href: "https://docs.goguardian.com/system-requirements" },
    ],
  },
  admin: {
    purpose: {
      principal:
        "Admin is the district rulebook. It decides which sites and videos are blocked on school devices, including after the bell if the district configured that.",
      administrator:
        "Filtering policies assign to OUs or custom groups. Explicit URL rules beat categories in the same policy. An assigned policy beats an inherited one unless Restrictive Mode is on. The closer OU wins when inherited policies conflict.",
    },
    configuration: [
      {
        principal: "Keep game blocks and approved video channels as district decisions, with a named way to request an exception.",
        administrator:
          "YouTube is its own layer. A Website URL allow does not override a YouTube channel or category block. Google Admin Restricted Mode can block a video before Admin runs. DNS, if used, is a separate layer a bypass password cannot override.",
      },
    ],
    notes: [
      {
        principal: "The block page names the district when Admin stopped the site. A different page means the classroom Scene stopped it.",
        administrator:
          "Block-page design is the fastest field diagnostic. Admin, Scene (“Hey there”), YouTube player, Google “Video unavailable”, and DNS each look different.",
      },
    ],
    failures: [
      {
        principal: "A teacher allows a site in class and students still see the district block.",
        administrator:
          "That is precedence, not a defect. Scenes and Quick Lists cannot override an Admin or custom-group block. The fix is an explicit URL allow on the assigned policy.",
      },
    ],
    sources: [
      { label: "How filtering rules interact", href: "https://docs.goguardian.com/products/admin/how-filtering-rules-interact" },
      { label: "Block pages", href: "https://docs.goguardian.com/products/admin/block-pages" },
      { label: "YouTube layers", href: "https://docs.goguardian.com/products/admin/youtube-filtering-layers" },
    ],
  },
  teacher: {
    purpose: {
      principal:
        "Teacher is the live class tool. The teacher starts a session, can limit the class to a Focus Scene, and can cap tabs. Ending the session lifts those classroom limits. It does not lift a district block.",
      administrator:
        "Scenes are Allow List or Block List, can auto-open tabs on supported devices, and can limit tab count. They apply during the session. Admin and Google Admin YouTube rules always take precedence. The website checker shows which layer blocked a URL.",
    },
    configuration: [
      {
        principal: "Train the two screens: district block versus classroom “Hey there.” Only the second one is the teacher’s to change.",
        administrator:
          "Integrated Clever and ClassLink classes are read-only in Teacher. Google Classroom is a separate import. OU access must include the student’s OU.",
      },
    ],
    notes: [
      {
        principal: "iPads will not honor a three-tab limit. Macs will not join the session at all.",
        administrator:
          "iPadOS: no Scene auto-open, no Scene tab limits, screen view needs a per-session student permission. Windows: extra tabs redirect to a closed-site page. macOS: Teacher unsupported.",
      },
    ],
    failures: [
      {
        principal: "Students missing from the class is usually the class list or a permission, not a session the teacher forgot to start.",
        administrator:
          "Missing students: OU access, no first sign-in, or a roster email that does not match. Hand-adding an integrated class is not available.",
      },
    ],
    sources: [
      { label: "Scenes overview", href: "https://docs.goguardian.com/products/teacher/scenes-overview" },
      { label: "Website checker", href: "https://docs.goguardian.com/products/teacher/website-checker" },
      { label: "Clever and ClassLink classes", href: "https://docs.goguardian.com/products/teacher/classroom-integrations" },
    ],
  },
  roster: {
    purpose: {
      principal:
        "Rostering is the class list that fills a teacher’s session. If Clever or ClassLink is the source, the teacher does not maintain that list inside GoGuardian.",
      administrator:
        "Clever and ClassLink sync classes into Teacher, including co-teachers. Class names and membership are edited in the roster system. New synced classes land on the owner’s Active list. Google Classroom remains an alternative import, not the same integration.",
    },
    configuration: [
      {
        principal: "Publish who changes a class list, and how long a change takes to show up.",
        administrator:
          "Treat the roster email as the join key to the Google account. Resync after section changes. Do not run a second OU source in parallel and expect both to win.",
      },
    ],
    notes: [
      {
        principal: "A CSV upload is a class list with a delay. Someone has to own the file.",
        administrator:
          "CSV/SFTP has no continuous sync. Where bell schedules are used, those files still move by SFTP even if other roster data uses another method.",
      },
    ],
    failures: [
      {
        principal: "The gradebook is right and the class session is short, because the two systems disagree.",
        administrator:
          "A students-subdomain in Clever against a different Google primary domain leaves students off the integrated class no matter how correct the section looks.",
      },
    ],
    sources: [
      { label: "Clever and ClassLink classes", href: "https://docs.goguardian.com/products/teacher/classroom-integrations" },
    ],
  },
};

export function neighborIds(nodeId: string): Set<string> {
  const neighbors = new Set<string>([nodeId]);
  for (const edge of ARCH_EDGES) {
    if (edge.source === nodeId || edge.target === nodeId) {
      neighbors.add(edge.source);
      neighbors.add(edge.target);
    }
  }
  return neighbors;
}
