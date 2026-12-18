"use client";

import { motion, useReducedMotion } from "framer-motion";

export function ScoreGauge({ score }: { score: number }) {
  const reduce = useReducedMotion();
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const color = score >= 85 ? "#0F766E" : score >= 70 ? "#2563EB" : score >= 50 ? "#D97706" : "#E11D48";

  return (
    <div className="relative h-36 w-36 shrink-0" aria-hidden>
      <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="10" />
        <motion.circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - score / 100) }}
          transition={reduce ? { duration: 0 } : { duration: 0.8, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-semibold tracking-tight text-[#0B192C]">{score}</span>
        <span className="text-[11px] font-medium text-slate-500">of 100</span>
      </div>
    </div>
  );
}
