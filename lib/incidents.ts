import type { Copy } from "@/lib/types";

export type CheckStatus = "pass" | "warn" | "fail";

export type IncidentCheck = {
  id: string;
  title: string;
  intent: Copy;
  status: CheckStatus;
  resultTitle: string;
  result: Copy;
};

export type Incident = {
  id: string;
  code: string;
  title: string;
  reporter: string;
  school: string;
  symptom: string;
  impact: Copy;
  checks: IncidentCheck[];
  cause: Copy;
  steps: { principal: string[]; administrator: string[] };
  explanation: Copy;
  sources: { label: string; href: string }[];
};

export const INCIDENTS: Incident[] = [
  {
    id: "youtube",
    code: "01",
    title: "Students cannot access an educational YouTube video",
    reporter: "Maya Chen, biology",
    school: "Oakridge High",
    symptom:
      "Jordan Ellis and half of period 4 can open YouTube, but Mitosis in four minutes never plays. The player is blurred. Ms. Chen already added the video to a Scene last week and nothing changed. No class session is running right now.",
    impact: {
      principal:
        "A lab that depends on one video is stalled. The website itself is not down, and the teacher cannot clear it from the classroom tool.",
      administrator:
        "Playback is blocked while the YouTube page loads. That pattern points at the YouTube layer or at Google Admin Restricted Mode, not at a full-page Website URL block.",
    },
    checks: [
      {
        id: "surface",
        title: "Read the block surface",
        intent: {
          principal: "Look at what the student actually sees. The screen tells you whether a teacher or the district stopped the video.",
          administrator: "Match the page to the documented block types before changing any policy.",
        },
        status: "warn",
        resultTitle: "YouTube player block, not a full-page Admin block",
        result: {
          principal:
            "The YouTube site opens. The video area says the video is blocked because of its channel. It is not the full-page district block, and it is not the classroom “Hey there” page.",
          administrator:
            "The watch page loads and the player is blocked with a channel message. That is the YouTube-layer block. It is not the Admin filtering-policy block page, not a Scene “Hey there” page, and not Google’s “Video unavailable” page.",
        },
      },
      {
        id: "restricted",
        title: "Separate Google Admin Restricted Mode",
        intent: {
          principal: "Google has its own YouTube switch. If that switch is on, approving the video inside GoGuardian will not help.",
          administrator: "Restricted Mode is evaluated before GoGuardian Admin. An Admin allow does not override it.",
        },
        status: "pass",
        resultTitle: "Restricted Mode is off for this OU",
        result: {
          principal: "The district’s Google setting is not the thing blocking this video. IT can fix it inside the school filter.",
          administrator:
            "Chrome user settings for this OU do not force YouTube Restricted Mode. A Google block would display “Video unavailable” and would ignore a GoGuardian allow. That layer is clear.",
        },
      },
      {
        id: "policy",
        title: "Policy Checker on the student OU",
        intent: {
          principal: "Check the rule that applies to Jordan’s grade, not a rule written for a different school.",
          administrator: "Run Policy Checker for Jordan’s OU and this watch URL. Read the YouTube result, not only Website URLs.",
        },
        status: "fail",
        resultTitle: "Channel is not approved",
        result: {
          principal:
            "YouTube the website is allowed for this grade. This creator, LabBench Explainers, is not on the approved list, so the video will not play.",
          administrator:
            "Assigned policy Secondary Students allows youtube.com as a page and allows the Science category. The channel LabBench Explainers is not in the YouTube channel allow list. The effective playback result is block.",
        },
      },
      {
        id: "url-layer",
        title: "Confirm a page allow would not fix playback",
        intent: {
          principal: "Adding the link to a general allow list is the usual first try, and it does not play the video.",
          administrator: "A Website URL allow does not override a block that comes from the YouTube section.",
        },
        status: "fail",
        resultTitle: "The watch URL is already allowed as a page",
        result: {
          principal: "The link is allowed. The video still will not play. IT has to approve the channel, not the website address.",
          administrator:
            "An explicit allow for the watch URL exists and does not change playback. YouTube filtering is a separate layer. Fix the channel or video rule, then retest in Policy Checker.",
        },
      },
      {
        id: "scene",
        title: "Rule the Scene out",
        intent: {
          principal: "Make sure this is not a leftover classroom restriction from an earlier period.",
          administrator: "Confirm no session is active and the website checker does not attribute the block to a Scene.",
        },
        status: "pass",
        resultTitle: "No Scene is involved",
        result: {
          principal: "No class session is running. The teacher’s earlier Scene did not cause this, and it could not have cleared it either.",
          administrator:
            "No active session. Website checker would show a Scene row if the Scene were the block. Admin YouTube policy is the only failing layer.",
        },
      },
    ],
    cause: {
      principal:
        "The video’s channel is not on the district’s approved list. Students can open YouTube, and they still cannot play this video. A teacher cannot approve the channel from a Scene.",
      administrator:
        "Playback is blocked by the YouTube channel rules on the assigned policy. The page layer and Google Restricted Mode are both allowing the request. Scenes are not in the path. A Website URL allow will not override the YouTube section.",
    },
    steps: {
      principal: [
        "Tell Ms. Chen the website is allowed and this creator is not, so the lab video needs an IT approval.",
        "Decide whether the channel is approved for science or only this video is.",
        "Ask IT to retest with Jordan, or a test student in the same grade, before the next lab.",
        "Do not ask the teacher to keep re-adding the video to a Scene. That cannot override the district rule.",
      ],
      administrator: [
        "In the assigned policy’s YouTube section, allow the channel LabBench Explainers or the single video ID. Leave the Website URL rule unchanged.",
        "Retest in Policy Checker on the same OU, then on a test account in that OU.",
        "Confirm Google Admin Restricted Mode stays off, or the Admin allow will still lose.",
        "Tell the teacher the Scene path cannot override Admin or Google Admin YouTube filtering.",
      ],
    },
    explanation: {
      principal:
        "Students can get to YouTube, and this science video is stopped because the district has not approved that channel. IT can approve the channel without opening every video. Teachers cannot override that from a classroom Scene. I would like it retested before tomorrow’s lab.",
      administrator:
        "The player block is the YouTube layer on Secondary Students: the channel is unapproved, the page is allowed, and Restricted Mode is off. A Website URL allow does not override that layer, and a Teacher Scene cannot either. I will add a channel allow and retest with Policy Checker and a same-OU test student.",
    },
    sources: [
      { label: "YouTube filtering layers", href: "https://docs.goguardian.com/products/admin/youtube-filtering-layers" },
      { label: "YouTube video blocked unexpectedly", href: "https://docs.goguardian.com/products/admin/youtube-video-blocked-unexpectedly" },
      { label: "Block pages", href: "https://docs.goguardian.com/products/admin/block-pages" },
      { label: "Scenes overview", href: "https://docs.goguardian.com/products/teacher/scenes-overview" },
    ],
  },
  {
    id: "roster",
    code: "02",
    title: "Students are missing from a teacher's classroom",
    reporter: "Andre Wallace, English",
    school: "Cedar Middle",
    symptom:
      "English 7, period 3, shows 18 students in GoGuardian Teacher. Clever lists 27. The nine missing students are in the room and on the Clever section. Mr. Wallace cannot find a button that adds them.",
    impact: {
      principal:
        "The teacher cannot see a third of the class, so he cannot tell who is on the lesson. Taking attendance in the gradebook does not fix the screen in front of him.",
      administrator:
        "An integrated Clever class is short nine students. That is either OU access, a student who has never signed in, or an identity mismatch. It is not a Teacher UI bug until those are checked.",
    },
    checks: [
      {
        id: "clever",
        title: "Compare Clever to the Teacher roster",
        intent: {
          principal: "Check the official class list before asking the teacher to rebuild the class by hand.",
          administrator: "Clever is the source of truth for this integrated class. Compare section membership to the Active class.",
        },
        status: "warn",
        resultTitle: "Clever has all 27",
        result: {
          principal: "The official class list is complete. The nine students are missing only in the classroom tool.",
          administrator:
            "The Clever section has 27 active enrollments, including the nine. The class is integrated, so Teacher will not accept a hand-added student. The sync itself delivered the section.",
        },
      },
      {
        id: "ou",
        title: "Check the teacher's OU access",
        intent: {
          principal: "A schedule change can move students into a group the teacher is not allowed to see.",
          administrator: "Teacher users cannot see students whose OU they cannot access, even when the roster lists them.",
        },
        status: "fail",
        resultTitle: "Six students moved to an OU the teacher cannot see",
        result: {
          principal:
            "Six students were moved to the 7th-grade group after a schedule change. Mr. Wallace can still only see the 6th-grade group, so those six never appear.",
          administrator:
            "Six missing students now sit in /Students/Middle/Grade 7. Andre’s role grants /Students/Middle/Grade 6 only. Documented behavior: a Teacher user cannot see a student outside their OU access.",
        },
      },
      {
        id: "signin",
        title: "Check first sign-in on a managed device",
        intent: {
          principal: "A student who has never signed in on a school device may not exist in the system yet.",
          administrator: "Student records are created when they sign in with the extension or The GoGuardian App, not when the OU tree is imported.",
        },
        status: "fail",
        resultTitle: "Three students have never signed in",
        result: {
          principal:
            "Three students have not signed in to a managed Chromebook since the filter was installed, so the system has no record of them yet.",
          administrator:
            "No Admin record exists for three emails. OU import does not create student accounts. The extension creates the record on first sign-in. Names can also stay Pending for up to an hour after that first session, which is a different case.",
        },
      },
      {
        id: "email",
        title: "Compare email domains",
        intent: {
          principal: "The class list and the school login have to be the same email address.",
          administrator: "Integrated classes miss students when the roster email is not the Google primary email.",
        },
        status: "pass",
        resultTitle: "Emails match",
        result: {
          principal: "All 27 students use their school email in both places. The address itself is not the problem.",
          administrator:
            "Clever email and Google primary email are both @oakridgeusd.edu for all 27. Domain mismatch is not the cause on this ticket.",
        },
      },
      {
        id: "manual",
        title: "See whether the teacher can add them",
        intent: {
          principal: "Confirm the teacher is not missing a button they should have used.",
          administrator: "Integrated Clever classes do not allow free add or remove inside Teacher.",
        },
        status: "pass",
        resultTitle: "Hand-adding is not available",
        result: {
          principal: "Mr. Wallace cannot type the missing students into the class. Membership has to be fixed in Clever, and visibility has to be fixed by IT.",
          administrator:
            "Add and remove, and the class name, are owned by Clever. Co-teachers on the Clever roster are added automatically. A manual class would behave differently. This one is integrated.",
        },
      },
    ],
    cause: {
      principal:
        "The class list in Clever is right. Six students were moved into a group the teacher is not allowed to see, and three others have not signed in on a school Chromebook yet. He cannot fix either one from his screen.",
      administrator:
        "The Clever sync succeeded and the emails match. Six students are hidden by OU access after a move to Grade 7. Three have no GoGuardian record because they have not signed in with the extension. Teacher cannot mutate an integrated roster.",
    },
    steps: {
      principal: [
        "Tell Mr. Wallace the class list is not wrong, and that adding names himself is not possible for a Clever class.",
        "Ask IT to let him see the 7th-grade group his students moved into.",
        "Have the three students sign in to a school Chromebook with their school account before the next period.",
        "Recheck the count with him after both steps. It should read 27.",
      ],
      administrator: [
        "Grant the teacher OU access to /Students/Middle/Grade 7, or to the parent OU that covers both grades.",
        "Have the three unsigned students sign in on a managed Chromebook with the district account. The extension creates the record. Allow up to an hour if the name stays Pending after that first session.",
        "Do not add the students inside Teacher. If Clever itself were short, the change would be made in Clever and synced.",
        "Reopen the class and confirm 27. Spot-check OU access for other teachers affected by the same schedule change.",
      ],
    },
    explanation: {
      principal:
        "His Clever class is complete. Six students moved into a group he is not permitted to see, and three have not signed in on a school device, so they are not in the system yet. We will fix the permission and have those three sign in. He should see all 27 after that. There is no button he missed.",
      administrator:
        "Sync and email match are healthy. OU access is scoped to Grade 6 while six enrollments now live in Grade 7, which Teacher will not display. Three accounts were never created because OU import does not create students. I will extend OU access, get a first sign-in, and leave the Clever roster read-only.",
    },
    sources: [
      { label: "Sync OUs from Google Admin", href: "https://docs.goguardian.com/products/org-management/sync-ous-from-google" },
      { label: "Clever and ClassLink classes", href: "https://docs.goguardian.com/products/teacher/classroom-integrations" },
      { label: "A student name shows as Pending", href: "https://docs.goguardian.com/products/admin/troubleshoot-pending-students" },
    ],
  },
  {
    id: "precedence",
    code: "03",
    title: "A teacher allows a website in a Scene, but students still cannot open it",
    reporter: "Priya Shah, grade 5",
    school: "North Pine Elementary",
    symptom:
      "Ms. Shah added coolmathgames.com to an Allow List Scene called Friday review. Every student still gets a block page that names the district. She used the website checker and the Scene row says the site is allowed.",
    impact: {
      principal:
        "The review game she planned is blocked for the whole class. She did the classroom step correctly, and the district rule is still winning.",
      administrator:
        "The block page is the Admin filtering page, and the website checker attributes it to admin policy. The Scene allow was saved and is not the active block.",
    },
    checks: [
      {
        id: "page",
        title: "Identify the block page",
        intent: {
          principal: "The look of the page tells you whether the teacher or the district stopped the site.",
          administrator: "Admin and Scene block pages are documented as different screens. Use that before editing the Scene again.",
        },
        status: "fail",
        resultTitle: "Admin block page",
        result: {
          principal:
            "Students see a page that names the district and says the page is blocked. They do not see the classroom “Hey there” page.",
          administrator:
            "The page is the Admin filtering-policy block: organization name, reason, and the standard layout. A Scene block would say “Hey there” and would be lifted by ending the Scene.",
        },
      },
      {
        id: "checker",
        title: "Run the Teacher website checker",
        intent: {
          principal: "The checker tells the teacher whether she can fix it herself.",
          administrator: "The checker separates Scene blocks, which the teacher can change, from Admin blocks, which she cannot.",
        },
        status: "fail",
        resultTitle: "Blocked for the class by admin policy",
        result: {
          principal:
            "The checker says the site is blocked for every student by a district rule. It also shows her Scene already allows the site.",
          administrator:
            "Result text is “Website blocked for all students in this classroom (admin policy).” The Scene row shows the site allowed. Admin blocks cannot be changed from Teacher.",
        },
      },
      {
        id: "category",
        title: "Read the assigned policy",
        intent: {
          principal: "Find the district rule that covers games, since that is the kind of site she added.",
          administrator: "Check category rules and explicit URL rules on the policy assigned to this OU.",
        },
        status: "fail",
        resultTitle: "Games category is blocked",
        result: {
          principal: "Games sites are blocked for this grade. Her Scene cannot punch a hole in that rule.",
          administrator:
            "Student Default, assigned to the elementary OU, blocks the Games category. There is no explicit Website URL allow for coolmathgames.com. Inside a policy, an explicit URL allow would beat the category. A Scene allow does not.",
        },
      },
      {
        id: "group",
        title: "Check for a single-student penalty group",
        intent: {
          principal: "Make sure this is not one student on a stricter rule while the rest of the class is fine.",
          administrator: "A custom group can block a site the OU allows, and a Scene cannot override that group block either.",
        },
        status: "pass",
        resultTitle: "The whole class is on the same policy",
        result: {
          principal: "Every student in the class is blocked the same way. This is not one student on a special restriction.",
          administrator:
            "No custom group is applied. The block is the OU’s assigned policy, not a penalty-box group. If it were a group, removing the student from the group would be the lift. A Scene still could not override it.",
        },
      },
      {
        id: "precedence",
        title: "Confirm precedence",
        intent: {
          principal: "Be ready to explain why doing the Scene step again will not change the result.",
          administrator: "Cite the Scene rule: Admin filtering always wins over Scene rules.",
        },
        status: "fail",
        resultTitle: "Admin wins",
        result: {
          principal:
            "The classroom allow is saved, and the district block still wins. That is how the products are designed to work together.",
          administrator:
            "Scenes, including Allow List Scenes and Quick Lists, cannot allow a site Admin blocks. Quick Lists do not change Admin policy before, during, or after a session. The Scene is behaving correctly.",
        },
      },
    ],
    cause: {
      principal:
        "The Friday review Scene is saved correctly. The district blocks game sites for this grade, and a classroom Scene is not allowed to override that. Students will keep seeing the district block until IT changes the district rule.",
      administrator:
        "The active block is the Games category on the assigned Admin policy. The Scene allow is stored and visible in the website checker, and it loses by design. This is not a Scene bug and not a custom-group block.",
    },
    steps: {
      principal: [
        "Tell Ms. Shah she did the classroom step correctly and it cannot override a district game block.",
        "Decide whether this one site is instructionally worth an exception for the grade.",
        "If yes, IT adds a district exception. If no, she picks a site the district already allows.",
        "After any exception, she rechecks with the website checker before the review period.",
      ],
      administrator: [
        "If the exception is approved, add an explicit Website URL allow for coolmathgames.com on the assigned policy. That URL allow beats the Games category inside the policy.",
        "Do not tell the teacher to edit the Scene again. The Scene is already correct.",
        "Retest with the website checker. The admin-policy line should clear. Roblox and other games stay blocked unless they get their own allow.",
        "Leave a note on the policy so the category block remains the default for everything else.",
      ],
    },
    explanation: {
      principal:
        "She allowed the site for her class, and the district rule still blocks games for the grade. The classroom tool is not supposed to override that. If we want this one site for the review, IT has to make a district exception. Until then, students will keep seeing the district block page, not a classroom one.",
      administrator:
        "Website checker shows an Admin block for every student and a Scene that already allows the host. Games is blocked on the assigned policy, with no explicit URL allow. I can add that URL allow if instruction signs off. The Scene cannot be the thing that lifts it. Quick Lists will not change the Admin result either.",
    },
    sources: [
      { label: "Scenes overview", href: "https://docs.goguardian.com/products/teacher/scenes-overview" },
      { label: "Components of a Scene", href: "https://docs.goguardian.com/products/teacher/components-of-a-scene" },
      { label: "Website checker", href: "https://docs.goguardian.com/products/teacher/website-checker" },
      { label: "How filtering rules interact", href: "https://docs.goguardian.com/products/admin/how-filtering-rules-interact" },
    ],
  },
  {
    id: "extension",
    code: "04",
    title: "A filtering extension is missing from managed Chromebooks",
    reporter: "North Pine tech assistant",
    school: "North Pine Elementary",
    symptom:
      "A wing of managed Chromebooks is not filtering. On a student account in that wing, chrome://extensions shows neither GoGuardian nor GoGuardian License. The rest of the district is filtering normally. Someone asked whether to push The GoGuardian App instead.",
    impact: {
      principal:
        "Those Chromebooks are not enforcing the school filter. Students on them are not covered, and teachers on that wing cannot run a normal class session.",
      administrator:
        "Both required extensions are absent on accounts in one OU. Filtering, Teacher, and Beacon all depend on them being present for Chromebook users.",
    },
    checks: [
      {
        id: "extensions",
        title: "Open chrome://extensions on a test student",
        intent: {
          principal: "Look on a device from the affected wing, signed in as a student from that school.",
          administrator: "Use a test account in the same OU. Both the GoGuardian extension and the GoGuardian License extension have to be installed and enabled.",
        },
        status: "fail",
        resultTitle: "Both extensions are missing",
        result: {
          principal: "The filter is not installed on the test sign-in for that wing. This is not a student who turned it off.",
          administrator:
            "chrome://extensions on teststudent in /Students/Elementary/North Pine lists neither extension. Other schools’ test accounts show both, enabled.",
        },
      },
      {
        id: "parent",
        title: "Compare the parent OU",
        intent: {
          principal: "See whether the district-wide setting is fine and only this school drifted.",
          administrator: "Check Users and browsers at the parent OU before rewriting the whole domain.",
        },
        status: "pass",
        resultTitle: "The parent OU force-installs both",
        result: {
          principal: "The district setting is in place. This school’s own setting replaced it.",
          administrator:
            "/Students/Elementary force-installs both org-specific extension IDs, with Allow all permissions, on Users and browsers. The IDs match Org Management.",
        },
      },
      {
        id: "override",
        title: "Inspect the sub-OU for an override",
        intent: {
          principal: "A local override can drop a setting the rest of the district still has.",
          administrator: "Sub-OUs inherit until an override replaces the parent app list.",
        },
        status: "fail",
        resultTitle: "North Pine overrides and omits the extensions",
        result: {
          principal: "This school’s Chromebook settings were customized and no longer include the filter. Other schools were left alone.",
          administrator:
            "/Students/Elementary/North Pine is set to override. The two extensions are not in its app list. Inheritance stopped at that override. Devices are enterprise enrolled, and the test account is in this OU.",
        },
      },
      {
        id: "enrollment",
        title: "Confirm enrollment and the signed-in OU",
        intent: {
          principal: "Make sure these are school Chromebooks on school accounts, not personal laptops.",
          administrator: "Rule out unmanaged profiles and accounts sitting in a different OU than the one you edited.",
        },
        status: "pass",
        resultTitle: "Devices and accounts are in the right place",
        result: {
          principal: "These are school-managed Chromebooks on school accounts. The gap is the setting, not a personal device.",
          administrator:
            "Enterprise enrollment is intact. The test user resolves to the North Pine OU, not the root and not a /Test OU. A personal profile is not the cause.",
        },
      },
      {
        id: "app",
        title: "Reject the wrong installer",
        intent: {
          principal: "Do not spend the day installing a different app that Chromebooks do not use.",
          administrator: "Chromebooks use the two extensions. The GoGuardian App is for Windows, iPad, and Mac.",
        },
        status: "pass",
        resultTitle: "The App is the wrong package for ChromeOS",
        result: {
          principal: "IT should restore the browser filter, not roll out a different app to these Chromebooks.",
          administrator:
            "The GoGuardian App is deployed by MDM to Windows, iPadOS, and macOS. It is not the ChromeOS install. ChromeOS 128 is past the 116 line, so these devices will take the current Manifest V3 extensions once force-install is restored.",
        },
      },
    ],
    cause: {
      principal:
        "This school’s Chromebook settings override the district and leave the filter out. The devices are managed and the accounts are correct. Other schools are unaffected.",
      administrator:
        "An OU override on /Students/Elementary/North Pine dropped both force-installed extensions. The parent OU is correct. Enrollment is correct. The App is not the ChromeOS deployment path.",
    },
    steps: {
      principal: [
        "Keep that wing on a supervised activity until IT confirms the filter is back.",
        "Ask IT to say when a test student on that wing shows the filter again.",
        "Do not ask teachers to install anything from the Chrome Web Store.",
        "After the fix, have one teacher start a short session to confirm the class tool sees students.",
      ],
      administrator: [
        "On the North Pine OU, force-install both extensions from Org Management, Allow all permissions, or revert the OU to inherit the parent.",
        "Check sibling OUs that were copied from the same template.",
        "Sign the test student out and back in. Confirm both extensions at chrome://extensions. Policy can take time to propagate. Do not call it done from the admin console alone.",
        "Do not deploy The GoGuardian App to these Chromebooks.",
      ],
    },
    explanation: {
      principal:
        "One school’s settings replaced the district filter, so that wing’s Chromebooks never received it. The devices are still school-managed. IT is putting the filter back on that school only. Teachers do not install it themselves. We will confirm on a test sign-in before classes rely on it again.",
      administrator:
        "Parent OU force-install is intact. North Pine overrides Users and browsers and omits both extension IDs. I will restore Force install plus Allow all permissions, or inheritance, then verify on a same-OU test account at chrome://extensions. ChromeOS 128 takes the current extensions. The App is out of scope for these devices.",
    },
    sources: [
      { label: "Install the extensions", href: "https://docs.goguardian.com/products/admin/install-extensions" },
      { label: "Verify extension deployment", href: "https://docs.goguardian.com/products/org-management/verify-extension-deployment" },
      { label: "System requirements", href: "https://docs.goguardian.com/system-requirements" },
    ],
  },
  {
    id: "auth",
    code: "05",
    title: "Students hit authentication issues during deployment",
    reporter: "Pilot lead",
    school: "Metro Valley, pilot week",
    symptom:
      "During the first pilot week, some Chromebook students appear unfiltered and a few Windows students show as Pending. Clever lists students as @students.metrovalley.org. The Google accounts teachers expect are @metrovalley.org. Several Windows devices are signed into Windows and not into Chrome.",
    impact: {
      principal:
        "Teachers are meeting students the roster promised and a blank or pending tile instead. It reads like the class tool is down. It is an account mismatch.",
      administrator:
        "Three identity layers are disagreeing: Chromebook sign-in, the Chrome profile on Windows, and the Clever email used to match a class.",
    },
    checks: [
      {
        id: "profile",
        title: "Compare the Chrome profile with the device login",
        intent: {
          principal: "A student can be “signed in” to the laptop and still be signed out of the browser profile the class tool uses.",
          administrator: "On the legacy Windows path, identity is the Chrome profile. The Windows or Entra login is not enough, and a Gmail tab is not a profile sign-in.",
        },
        status: "fail",
        resultTitle: "Windows students are not in a Chrome profile",
        result: {
          principal:
            "Three Windows students are signed into the computer and not into Chrome with their school account. The class tool has no name to show, so it sits on Pending.",
          administrator:
            "Windows sessions are Entra-authenticated. Chrome profiles are signed out. Pending-name guidance calls this out: GoGuardian uses the Chrome profile on the extension path, not the Windows account. The supported Windows deploy is now The GoGuardian App, which these pilot devices do not have yet.",
        },
      },
      {
        id: "gmail",
        title: "Look for personal Google accounts on Chromebooks",
        intent: {
          principal: "Personal Gmail on a school Chromebook puts the student outside the school filter.",
          administrator: "See who Google Admin allows to sign in to the device. The GoGuardian consumer-account switch does not make that decision.",
        },
        status: "fail",
        resultTitle: "Device sign-in still allows any Google account",
        result: {
          principal:
            "Four Chromebooks are on personal Gmail accounts. The school never limited sign-in to school accounts, so those students are not in class.",
          administrator:
            "Google Admin device sign-in is unrestricted. Block Consumer Google Accounts only locks switching after the initial sign-in, and it does not remove accounts already added. Initial sign-in is a Google Admin restriction to the district domain.",
        },
      },
      {
        id: "domain",
        title: "Compare Clever emails to Google primary emails",
        intent: {
          principal: "If the class list uses a different email than the school login, the student will not join the class.",
          administrator: "Integrated classes match the roster identity to the account the extension sees.",
        },
        status: "fail",
        resultTitle: "Subdomain mismatch",
        result: {
          principal:
            "The class list uses @students.metrovalley.org and the Chromebook login uses @metrovalley.org. They are not the same address, so the class never fills in.",
          administrator:
            "Clever email and Google primary email differ by subdomain. The integrated class cannot match those students. Fixing sign-in alone will not attach them to the Teacher class until the emails align and Clever resyncs.",
        },
      },
      {
        id: "ou-source",
        title: "Confirm the OU import",
        intent: {
          principal: "Check that the pilot school was included when student groups were brought over.",
          administrator: "Only one OU source can be active. Confirm the pilot OU was part of the import.",
        },
        status: "pass",
        resultTitle: "OU import includes the pilot",
        result: {
          principal: "The pilot school’s student groups were imported. That part is done.",
          administrator:
            "OU source is Google Admin Console, and the pilot OU was selected. A second source is not configured. OU import is not the failing layer, and it would not have created the student accounts anyway.",
        },
      },
      {
        id: "windows-path",
        title: "Confirm the Windows deployment path",
        intent: {
          principal: "Windows laptops need the current app, not an older add-on the pilot notes still mention.",
          administrator: "The legacy extension-plus-MSI path has been replaced by The GoGuardian App.",
        },
        status: "fail",
        resultTitle: "Pilot notes still describe the legacy Windows install",
        result: {
          principal: "The Windows pilot is on an old install method. IT needs to put the current app on those laptops through device management.",
          administrator:
            "No GoGuardian App is installed. Intune is the documented MDM for Windows. The App filters every browser and is the supported deploy. The extension path’s Chrome-profile requirement is why Pending names showed up, and it is the path to retire.",
        },
      },
    ],
    cause: {
      principal:
        "Students are signing in with the wrong account, or with two accounts that do not match. Personal Gmail is allowed on Chromebooks, the class list uses a different email than the school login, and the Windows laptops are on an outdated setup that does not see a student until Chrome itself is signed in.",
      administrator:
        "Three mismatches stack. Google Admin does not restrict Chromebook sign-in to the district domain. Clever’s students subdomain does not match the Google primary email, so integrated classes cannot join. Windows pilot devices are on the legacy extension path with no Chrome profile, instead of The GoGuardian App via Intune. The OU import is fine.",
    },
    steps: {
      principal: [
        "Pause the “everyone is live” message until pilot students show up under their real names.",
        "Ask families and students to use the school account only, and tell teachers personal Gmail will not appear in class.",
        "Have IT align the class-list emails with the school login before the next pilot day.",
        "Give the pilot teachers a time to recheck the roster after students sign in again.",
      ],
      administrator: [
        "In Google Admin, restrict Chromebook sign-in to the district domain. Remove consumer accounts already on pilot devices. Do not expect Block Consumer Google Accounts to do the initial restriction.",
        "Align Clever emails to the Google primary address, or set the matching identifier your integration expects, then resync. Teachers still cannot hand-add an integrated class.",
        "Deploy The GoGuardian App to the Windows pilot through Intune. Retire the extension-plus-MSI notes. If any extension path remains temporarily, the student must sign in to the Chrome profile with the school account.",
        "Have each pilot student sign out and back in on the school account. Records are created on first successful sign-in. Recheck a test account before expanding the pilot.",
      ],
    },
    explanation: {
      principal:
        "The pilot is not failing because teachers built their classes wrong. Students are on personal Gmail, the class list uses a different email than the school login, and the Windows laptops are on an old setup that does not recognize the student. IT is limiting Chromebooks to school accounts, matching the emails, and installing the current app on Windows. We should recheck names before we call the next school live.",
      administrator:
        "OU import is healthy. Sign-in is not. Device policy still allows any Google account, Clever’s subdomain does not match Google primary email, and Windows is on the legacy extension path with signed-out Chrome profiles, which surfaces as Pending. I will restrict device sign-in, align and resync Clever, and deploy The GoGuardian App with Intune before the pilot grows.",
    },
    sources: [
      { label: "Block personal Google accounts", href: "https://docs.goguardian.com/products/admin/block-personal-google-accounts" },
      { label: "Pending student names", href: "https://docs.goguardian.com/products/admin/troubleshoot-pending-students" },
      { label: "The GoGuardian App on Windows", href: "https://docs.goguardian.com/products/gg-app/windows" },
      { label: "Clever and ClassLink classes", href: "https://docs.goguardian.com/products/teacher/classroom-integrations" },
    ],
  },
];
