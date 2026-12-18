import { jsPDF } from "jspdf";
import {
  AUDIENCE_LABEL,
  CHALLENGE_LABEL,
  DEADLINE_LABEL,
  DISCLAIMER,
  IDENTITY_LABEL,
  MDM_LABEL,
  ROSTER_LABEL,
  devicePhrase,
  formatNumber,
} from "@/lib/labels";
import { METHODOLOGY_RULES, buildReport, fitLabel, type Report } from "@/lib/report";
import type { Audience, Scenario } from "@/lib/types";

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN = 48;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const FOOTER_TOP = PAGE_HEIGHT - 58;

function pdfSafe(value: string): string {
  return value
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–]/g, "-")
    .replace(/…/g, "...")
    .replace(/[^\x0A\x0D\x20-\x7E]/g, "");
}

type Cursor = { y: number };

function addPage(doc: jsPDF, cursor: Cursor, scenario: Scenario) {
  doc.addPage();
  doc.setFillColor(11, 25, 44);
  doc.rect(0, 0, PAGE_WIDTH, 32, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(20, 184, 166);
  doc.text("DistrictReady", MARGIN, 20);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(226, 232, 240);
  doc.text(pdfSafe(scenario.name), MARGIN + 78, 20);
  cursor.y = 52;
}

function ensure(doc: jsPDF, cursor: Cursor, scenario: Scenario, needed: number) {
  if (cursor.y + needed > FOOTER_TOP) addPage(doc, cursor, scenario);
}

function writeLines(
  doc: jsPDF,
  cursor: Cursor,
  scenario: Scenario,
  text: string,
  options?: { size?: number; bold?: boolean; color?: [number, number, number]; gap?: number },
) {
  const size = options?.size ?? 10.5;
  const gap = options?.gap ?? 4;
  doc.setFont("helvetica", options?.bold ? "bold" : "normal");
  doc.setFontSize(size);
  const color = options?.color ?? [15, 23, 42];
  doc.setTextColor(color[0], color[1], color[2]);
  const lines = doc.splitTextToSize(pdfSafe(text), CONTENT_WIDTH) as string[];
  const lineHeight = size + 3;
  for (const line of lines) {
    ensure(doc, cursor, scenario, lineHeight);
    doc.text(line, MARGIN, cursor.y);
    cursor.y += lineHeight;
  }
  cursor.y += gap;
}

function sectionHeading(doc: jsPDF, cursor: Cursor, scenario: Scenario, title: string) {
  ensure(doc, cursor, scenario, 28);
  cursor.y += 6;
  doc.setFillColor(13, 148, 136);
  doc.rect(MARGIN, cursor.y - 9, 18, 3, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(11, 25, 44);
  doc.text(pdfSafe(title), MARGIN, cursor.y + 4);
  cursor.y += 18;
}

function bullet(doc: jsPDF, cursor: Cursor, scenario: Scenario, text: string) {
  const size = 10.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(size);
  doc.setTextColor(15, 23, 42);
  const lines = doc.splitTextToSize(pdfSafe(text), CONTENT_WIDTH - 14) as string[];
  const lineHeight = size + 3;
  ensure(doc, cursor, scenario, lineHeight * lines.length + 2);
  doc.setFillColor(13, 148, 136);
  doc.circle(MARGIN + 2, cursor.y - 3, 1.4, "F");
  lines.forEach((line, index) => {
    doc.text(line, MARGIN + 12, cursor.y + index * lineHeight);
  });
  cursor.y += lineHeight * lines.length + 3;
}

function paintFooter(doc: jsPDF, audience: Audience) {
  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(226, 232, 240);
    doc.line(MARGIN, FOOTER_TOP, PAGE_WIDTH - MARGIN, FOOTER_TOP);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    const footer = doc.splitTextToSize(pdfSafe(DISCLAIMER), CONTENT_WIDTH - 70) as string[];
    footer.slice(0, 2).forEach((line, index) => {
      doc.text(line, MARGIN, FOOTER_TOP + 14 + index * 9);
    });
    doc.text(`${AUDIENCE_LABEL[audience]} view`, PAGE_WIDTH - MARGIN, FOOTER_TOP + 14, { align: "right" });
    doc.text(`Page ${page} of ${pages}`, PAGE_WIDTH - MARGIN, FOOTER_TOP + 24, { align: "right" });
  }
}

function say(audience: Audience, copy: { principal: string; administrator: string }): string {
  return copy[audience];
}

export function downloadReadinessPdf(scenario: Scenario, audience: Audience) {
  const report = buildReport(scenario);
  const doc = renderPdf(scenario, audience, report);
  const slug = scenario.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  doc.save(`DistrictReady-${slug || "district"}-readiness.pdf`);
}

function renderPdf(scenario: Scenario, audience: Audience, report: Report): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const cursor: Cursor = { y: 118 };
  const generated = new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });

  doc.setFillColor(11, 25, 44);
  doc.rect(0, 0, PAGE_WIDTH, 96, "F");
  doc.setFillColor(13, 148, 136);
  doc.rect(0, 96, PAGE_WIDTH, 4, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(20, 184, 166);
  doc.text("DISTRICTREADY", MARGIN, 36);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text("Deployment Readiness Report", MARGIN, 62);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(203, 213, 225);
  doc.text(pdfSafe(`${scenario.name}  ·  ${AUDIENCE_LABEL[audience]} view`), MARGIN, 82);

  writeLines(doc, cursor, scenario, DISCLAIMER, { size: 8.5, color: [71, 85, 105], gap: 8 });
  writeLines(
    doc,
    cursor,
    scenario,
    `Generated ${generated}. Scores use the Independent Assessment Methodology described in this report. They are not a GoGuardian score.`,
    { size: 9, color: [71, 85, 105], gap: 8 },
  );

  sectionHeading(doc, cursor, scenario, "District profile");
  const profile = [
    `Students: ${formatNumber(scenario.students)}`,
    `Schools: ${formatNumber(scenario.schools)}`,
    `Devices: ${devicePhrase(scenario.devices)}`,
    `Identity provider: ${IDENTITY_LABEL[scenario.identity]}`,
    `Device management: ${MDM_LABEL[scenario.mdm]}`,
    `Rostering: ${ROSTER_LABEL[scenario.rostering]}`,
    `Primary challenge: ${CHALLENGE_LABEL[scenario.challenge]}`,
    `Deployment deadline: ${DEADLINE_LABEL[scenario.deadline]}`,
  ];
  profile.forEach((line) => bullet(doc, cursor, scenario, line));

  sectionHeading(doc, cursor, scenario, "Infrastructure Readiness Score");
  writeLines(doc, cursor, scenario, "Independent Assessment Methodology", {
    size: 9,
    bold: true,
    color: [15, 118, 110],
    gap: 2,
  });
  writeLines(doc, cursor, scenario, `${report.score.total} / 100  ·  ${report.score.bandLabel}`, {
    size: 16,
    bold: true,
    color: [11, 25, 44],
    gap: 4,
  });
  writeLines(doc, cursor, scenario, say(audience, report.score.narrative));
  writeLines(
    doc,
    cursor,
    scenario,
    `Weighted component total ${report.score.weighted}. Challenge adjustment ${report.score.modifier}. Adjusted ${report.score.adjusted}, rounded to ${report.score.total}.`,
    { size: 9, color: [71, 85, 105] },
  );
  report.score.components.forEach((component) => {
    bullet(
      doc,
      cursor,
      scenario,
      `${component.label} (${Math.round(component.weight * 100)}%): ${component.score}/100. ${say(audience, component.note)}`,
    );
  });
  bullet(doc, cursor, scenario, say(audience, report.score.modifierNote));

  sectionHeading(doc, cursor, scenario, "How the score is built");
  METHODOLOGY_RULES.forEach((rule) => bullet(doc, cursor, scenario, rule));

  sectionHeading(doc, cursor, scenario, "Recommended GoGuardian products");
  report.products.forEach((product) => {
    writeLines(doc, cursor, scenario, `${product.name}  ·  ${fitLabel(product.fit)}`, {
      size: 11,
      bold: true,
      gap: 1,
    });
    writeLines(doc, cursor, scenario, say(audience, product.rationale));
  });

  sectionHeading(doc, cursor, scenario, "Potential compatibility issues and caveats");
  report.caveats.forEach((item) => {
    writeLines(doc, cursor, scenario, item.title, { size: 11, bold: true, gap: 1 });
    writeLines(doc, cursor, scenario, say(audience, item.body));
  });

  sectionHeading(doc, cursor, scenario, "Network and configuration prerequisites");
  report.prerequisites.forEach((item) => {
    writeLines(doc, cursor, scenario, item.title, { size: 11, bold: true, gap: 1 });
    writeLines(doc, cursor, scenario, say(audience, item.body));
  });

  sectionHeading(doc, cursor, scenario, "Risks and mitigation");
  report.risks.forEach((item) => {
    writeLines(doc, cursor, scenario, item.title, { size: 11, bold: true, gap: 1 });
    writeLines(doc, cursor, scenario, say(audience, item.body));
  });

  sectionHeading(doc, cursor, scenario, "Phased implementation timeline");
  report.phases.forEach((phase) => {
    writeLines(doc, cursor, scenario, `${phase.window}  ·  ${phase.name}`, { size: 11, bold: true, gap: 1 });
    writeLines(doc, cursor, scenario, say(audience, phase.body), { gap: 2 });
    phase.outcomes.forEach((outcome) => bullet(doc, cursor, scenario, outcome));
  });

  sectionHeading(doc, cursor, scenario, "Lead finding");
  writeLines(doc, cursor, scenario, say(audience, report.lead));

  paintFooter(doc, audience);
  return doc;
}
