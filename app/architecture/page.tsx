import type { Metadata } from "next";
import { ArchitectureMap } from "@/components/architecture/architecture-map";

export const metadata: Metadata = {
  title: "Architecture",
};

export default function ArchitecturePage() {
  return <ArchitectureMap />;
}
