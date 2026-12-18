"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-[11px] font-semibold tracking-[0.16em] text-[#0F766E] uppercase">Something broke</p>
      <h2 className="mt-2 text-xl font-semibold text-[#0B192C]">This workspace hit an error.</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{error.message}</p>
      <Button className="mt-4" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
