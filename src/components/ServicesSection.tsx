"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import { SERVICES } from "@/data/studio";

export function ServicesSection() {
  const [openIndex, setOpenIndex] = useState<string>("01");

  return (
    <section
      id="services"
      className="relative border-t border-[var(--hairline)] bg-transparent py-24 md:py-36"
    >
      <div className="mx-auto grid max-w-[1440px] gap-12 px-6 md:grid-cols-12 md:gap-8 md:px-10">
        <div className="md:col-span-3">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
            02 / Services
          </span>
          <p className="mt-5 max-w-[220px] text-[14px] leading-relaxed text-[var(--ink-soft)]">
            Five focused creative disciplines structured for clarity, speed, and
            consistent brand output.
          </p>
        </div>

        <div className="md:col-span-9">
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 className="text-[clamp(2rem,4vw,3.4rem)] font-light tracking-[-0.03em] text-[var(--ink)]">
              What we do <span className="font-display italic">best.</span>
            </h2>
          </div>

          <div className="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)] bg-[#f7f7f4]/78 px-4 backdrop-blur-[6px] md:px-8">
            {SERVICES.map((service) => {
              const isOpen = openIndex === service.index;
              return (
                <div
                  key={service.index}
                  className="group transition-colors duration-300 hover:bg-[#e9ecea]/45"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpenIndex(isOpen ? "" : service.index)
                    }
                    className="flex w-full items-center justify-between gap-6 py-7 text-left md:py-9"
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-baseline gap-5 md:gap-10">
                      <span className="font-mono-tech text-[12px] tracking-[0.14em] text-[var(--ink-muted)]">
                        {service.index}
                      </span>
                      <h3 className="text-[clamp(1.35rem,2.6vw,2.2rem)] font-light tracking-[-0.025em] text-[var(--ink)] transition-transform duration-300 group-hover:translate-x-1">
                        {service.title}
                      </h3>
                    </div>

                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--hairline-strong)] text-[var(--ink-soft)] transition-all duration-300 group-hover:border-[var(--ink)] group-hover:text-[var(--ink)]">
                      {isOpen ? (
                        <Minus className="h-3.5 w-3.5" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" />
                      )}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="grid gap-6 pb-8 pl-9 pr-4 md:grid-cols-12 md:pb-10 md:pl-[4.75rem]">
                          <p className="text-[15px] leading-relaxed text-[var(--ink-soft)] md:col-span-7">
                            {service.summary}
                          </p>
                          <div className="flex flex-wrap gap-2 md:col-span-5 md:justify-end">
                            {service.deliverables.map((item) => (
                              <span
                                key={item}
                                className="inline-flex h-fit items-center rounded-full border border-[var(--hairline-strong)] bg-[var(--bg-elevated)] px-3.5 py-1.5 font-mono-tech text-[11px] tracking-[0.04em] text-[var(--ink-soft)]"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
