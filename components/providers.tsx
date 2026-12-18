"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { OAKRIDGE, PRESETS, type Preset } from "@/lib/presets";
import type { Audience, Scenario } from "@/lib/types";

type AudienceContextValue = {
  audience: Audience;
  setAudience: (audience: Audience) => void;
};

type ScenarioContextValue = {
  scenario: Scenario;
  updateScenario: (partial: Partial<Scenario>) => void;
  applyPreset: (preset: Preset) => void;
};

const AudienceContext = createContext<AudienceContextValue | null>(null);
const ScenarioContext = createContext<ScenarioContextValue | null>(null);

export function Providers({ children }: { children: ReactNode }) {
  const [audience, setAudience] = useState<Audience>("principal");
  const [scenario, setScenario] = useState<Scenario>(OAKRIDGE);

  const audienceValue = useMemo(() => ({ audience, setAudience }), [audience]);

  const scenarioValue = useMemo<ScenarioContextValue>(
    () => ({
      scenario,
      updateScenario: (partial) => {
        setScenario((current) => ({
          ...current,
          ...partial,
          presetId: Object.prototype.hasOwnProperty.call(partial, "presetId") ? (partial.presetId ?? null) : null,
        }));
      },
      applyPreset: (preset) => setScenario(preset.scenario),
    }),
    [scenario],
  );

  return (
    <AudienceContext.Provider value={audienceValue}>
      <ScenarioContext.Provider value={scenarioValue}>{children}</ScenarioContext.Provider>
    </AudienceContext.Provider>
  );
}

export function useAudience() {
  const value = useContext(AudienceContext);
  if (!value) throw new Error("useAudience must be used within Providers");
  return value;
}

export function useScenario() {
  const value = useContext(ScenarioContext);
  if (!value) throw new Error("useScenario must be used within Providers");
  return value;
}

export { PRESETS };
