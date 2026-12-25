import React, { createContext, useContext, useMemo, useState } from "react";
import {
  BlackScholesInputs,
  BlackScholesResult,
  calculateBlackScholes,
} from "./calculations";

export interface ScenarioPreset {
  label: string;
  subtitle: string;
  color: string;
  inputs: BlackScholesInputs;
}

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    label: "ATM 30-Day Baseline",
    subtitle: "$200 Spot / $200 Strike / 20% IV",
    color: "#0284c7",
    inputs: {
      spot: 200,
      strike: 200,
      daysToExpiry: 30,
      volatilityPct: 20,
      riskFreeRatePct: 4.5,
      dividendYieldPct: 0,
    },
  },
  {
    label: "Pre-Earnings High IV",
    subtitle: "Elevated 35% IV before report",
    color: "#f59e0b",
    inputs: {
      spot: 200,
      strike: 200,
      daysToExpiry: 30,
      volatilityPct: 35,
      riskFreeRatePct: 4.5,
      dividendYieldPct: 0,
    },
  },
  {
    label: "Post-Earnings IV Crush",
    subtitle: "+$4 rally, 1d later, IV drops to 20%",
    color: "#ef4444",
    inputs: {
      spot: 204,
      strike: 200,
      daysToExpiry: 29,
      volatilityPct: 20,
      riskFreeRatePct: 4.5,
      dividendYieldPct: 0,
    },
  },
  {
    label: "2-DTE Gamma Explosion",
    subtitle: "Final 48h steep Gamma & Theta",
    color: "#7c3aed",
    inputs: {
      spot: 200,
      strike: 200,
      daysToExpiry: 2,
      volatilityPct: 22,
      riskFreeRatePct: 4.5,
      dividendYieldPct: 0,
    },
  },
  {
    label: "1-Year LEAPS",
    subtitle: "365d deep horizon (higher Vega & Rho)",
    color: "#10b981",
    inputs: {
      spot: 200,
      strike: 200,
      daysToExpiry: 365,
      volatilityPct: 22,
      riskFreeRatePct: 4.5,
      dividendYieldPct: 0.5,
    },
  },
];

interface BlackScholesContextValue {
  inputs: BlackScholesInputs;
  result: BlackScholesResult;
  updateInput: <K extends keyof BlackScholesInputs>(
    key: K,
    value: BlackScholesInputs[K],
  ) => void;
  applyPreset: (preset: ScenarioPreset) => void;
}

const BlackScholesContext = createContext<BlackScholesContextValue | undefined>(
  undefined,
);

export const BlackScholesProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [inputs, setInputs] = useState<BlackScholesInputs>(
    SCENARIO_PRESETS[0].inputs,
  );

  const updateInput = <K extends keyof BlackScholesInputs>(
    key: K,
    value: BlackScholesInputs[K],
  ) => {
    setInputs((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const applyPreset = (preset: ScenarioPreset) => {
    setInputs({ ...preset.inputs });
  };

  const result = useMemo(() => calculateBlackScholes(inputs), [inputs]);

  return (
    <BlackScholesContext.Provider
      value={{ inputs, result, updateInput, applyPreset }}
    >
      {children}
    </BlackScholesContext.Provider>
  );
};

export function useBlackScholes(): BlackScholesContextValue {
  const ctx = useContext(BlackScholesContext);
  if (!ctx) {
    throw new Error(
      "useBlackScholes must be used within a BlackScholesProvider",
    );
  }
  return ctx;
}
