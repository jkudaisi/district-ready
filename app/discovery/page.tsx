import type { Metadata } from "next";
import { DiscoveryStudio } from "@/components/discovery/discovery-studio";

export const metadata: Metadata = {
  title: "Discovery",
};

export default function DiscoveryPage() {
  return <DiscoveryStudio />;
}
