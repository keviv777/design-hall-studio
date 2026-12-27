"use client";

import { motion } from "framer-motion";
import { STUDIO } from "@/data/studio";

const STATS = [
  { value: "08", label: "CORE CREATIVE SERVICES" },
  { value: "AI-Driven", label: "NEXT-GEN PRODUCTION" },
  { value: "Cinematic-Grade", label: "PREMIUM VISUAL PRODUCTION" },
];

export function StudioOverview() {
  return (
    <section
      id="studio"
      className="relative border-t border-[var(--hairline)] bg-transparent py-24 md:py-36"
    >
      <div className="mx-auto grid max-w-[1440px] gap-12 px-6 md:grid-cols-12 md:gap-8 md:px-10">
        <div className="md:col-span-3">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
            01 / About Us
          </span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-sm bg-[#f2f2ef]/72 p-6 backdrop-blur-[6px] md:col-span-9 md:bg-[#f2f2ef]/62 md:p-10"
        >
          <h2 className="max-w-4xl text-[clamp(2rem,4vw,3.5rem)] font-light leading-[1.1] tracking-[-0.03em] text-[var(--ink)]">
            A content-first creative partner helping modern brands stand out
            through{" "}
            <span className="font-display italic">cinema-grade</span> video,
            storytelling, and AI-powered production.
          </h2>

          <div className="mt-10 grid max-w-3xl gap-6 text-[15px] leading-[1.7] text-[var(--ink-soft)] sm:grid-cols-2">
            <p>
              We specialize in crafting engaging short-form videos,
              professional podcast edits, promotional campaigns, and multimedia
              content designed to capture attention and drive measurable
              results.
            </p>
            <p>
              From Instagram Reels and YouTube Shorts to AI-generated visuals,
              CGI advertisements, and motion graphics, we combine creative craft
              with modern technology to scale content efficiently.
            </p>
          </div>

          <div className="mt-16 grid grid-cols-1 divide-y divide-[var(--hairline)] border-y border-[var(--hairline)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{
                  duration: 0.6,
                  delay: i * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="py-7 sm:px-7 sm:first:pl-0 sm:last:pr-0"
              >
                <div className="font-display text-[clamp(1.85rem,2.7vw,2.65rem)] leading-tight tracking-[-0.02em] text-[var(--ink)]">
                  {stat.value}
                </div>
                <div className="mt-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>

          <p className="mt-8 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--ink-soft)]">
            Philosophy — {STUDIO.philosophy}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
