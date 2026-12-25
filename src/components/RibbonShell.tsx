"use client";

import { useRef } from "react";
import { LusionRibbon3D } from "@/components/LusionRibbon3D";

export function RibbonShell({ children }: { children: React.ReactNode }) {
  const zoneRef = useRef<HTMLDivElement>(null);

  return (
    <div ref={zoneRef} className="relative">
      <LusionRibbon3D zoneRef={zoneRef} />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
