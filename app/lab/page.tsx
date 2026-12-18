import type { Metadata } from "next";
import { TroubleshootingLab } from "@/components/lab/troubleshooting-lab";

export const metadata: Metadata = {
  title: "Troubleshooting Lab",
};

export default function LabPage() {
  return <TroubleshootingLab />;
}
