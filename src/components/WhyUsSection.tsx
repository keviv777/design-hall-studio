"use client";

import { motion } from "framer-motion";
import { WHY_US } from "@/data/studio";

export function WhyUsSection() {
  return (
    <section className="relative border-t border-[var(--hairline)] bg-transparent py-24 md:py-32">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-3">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
              04 / Why Us
            </span>
          </div>
          <div className="rounded-sm bg-[#f7f7f4]/72 p-6 backdrop-blur-[6px] md:col-span-9 md:p-10">
            <h2 className="max-w-2xl text-[clamp(2rem,3.8vw,3.2rem)] font-light leading-[1.08] tracking-[-0.03em] text-[var(--ink)]">
              Why modern brands choose to{" "}
              <span className="font-display italic">stay</span> with us.
            </h2>

            <div className="mt-14 grid grid-cols-1 gap-x-10 gap-y-12 border-t border-[var(--hairline)] pt-12 sm:grid-cols-2 lg:grid-cols-3">
              {WHY_US.map((item, i) => (
                <motion.div
                  key={item.index}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{
                    duration: 0.55,
                    delay: i * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <span className="font-mono-tech text-[11px] tracking-[0.14em] text-[var(--ink-muted)]">
                    {item.index}
                  </span>
                  <h3 className="mt-3 text-[19px] font-normal tracking-[-0.02em] text-[var(--ink)]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-[1.68] text-[var(--ink-soft)]">
                    {item.body}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
