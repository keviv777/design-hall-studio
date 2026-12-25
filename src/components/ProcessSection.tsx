"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { PROCESS_STEPS } from "@/data/studio";

export function ProcessSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 75%", "end 60%"],
  });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="process"
      className="relative border-t border-[var(--hairline)] bg-transparent py-24 md:py-36"
    >
      <div className="mx-auto grid max-w-[1440px] gap-12 px-6 md:grid-cols-12 md:gap-8 md:px-10">
        <div className="md:col-span-3">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
            05 / Process
          </span>
          <p className="mt-5 max-w-[220px] text-[14px] leading-relaxed text-[var(--ink-soft)]">
            Our working model is built for clarity, speed, and long-term
            creative momentum.
          </p>
        </div>

        <div className="rounded-sm bg-[#f2f2ef]/72 p-6 backdrop-blur-[6px] md:col-span-9 md:p-10">
          <h2 className="text-[clamp(2rem,4vw,3.4rem)] font-light tracking-[-0.03em] text-[var(--ink)]">
            How we <span className="font-display italic">work.</span>
          </h2>

          <div ref={trackRef} className="relative mt-14 pl-8 md:pl-12">
            {/* Background hairline track */}
            <div
              className="absolute bottom-2 left-2 top-2 w-[1px] bg-[var(--hairline-strong)] md:left-3"
              aria-hidden="true"
            />
            {/* Scroll-linked drawn ink progress line */}
            <motion.div
              style={{ scaleY: lineScale }}
              className="absolute bottom-2 left-2 top-2 w-[1.5px] origin-top bg-[var(--ink)] md:left-3"
              aria-hidden="true"
            />

            <div className="space-y-14">
              {PROCESS_STEPS.map((step, i) => (
                <motion.div
                  key={step.index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.45 }}
                  transition={{
                    duration: 0.6,
                    delay: i * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="relative grid gap-3 md:grid-cols-12 md:items-baseline"
                >
                  <span
                    className="absolute -left-[27.5px] top-2 h-2 w-2 rounded-full border border-[var(--ink)] bg-[var(--bg)] md:-left-[39.5px]"
                    aria-hidden="true"
                  />
                  <span className="font-mono-tech text-[11px] tracking-[0.16em] text-[var(--ink-muted)] md:col-span-2">
                    STEP {step.index}
                  </span>
                  <h3 className="text-[clamp(1.4rem,2.4vw,2rem)] font-light tracking-[-0.025em] text-[var(--ink)] md:col-span-4">
                    {step.title}
                  </h3>
                  <p className="text-[15px] leading-relaxed text-[var(--ink-soft)] md:col-span-6">
                    {step.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="mt-16 border-t border-[var(--hairline)] pt-8">
            <p className="text-[15px] text-[var(--ink-soft)]">
              <span className="font-mono-tech mr-3 text-[11px] uppercase tracking-[0.16em] text-[var(--ink)]">
                Result
              </span>
              Clients get a creative partner who understands their vision and
              executes efficiently.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
