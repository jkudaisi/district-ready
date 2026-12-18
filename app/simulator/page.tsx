import type { Metadata } from "next";
import { PolicySimulator } from "@/components/simulator/policy-simulator";

export const metadata: Metadata = {
  title: "Policy Simulator",
};

export default function SimulatorPage() {
  return <PolicySimulator />;
}
