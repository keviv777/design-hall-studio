"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { STUDIO } from "@/data/studio";

export function ContactFooter() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${STUDIO.email}`;
    }
  };

  return (
    <footer
      id="contact"
      className="relative z-20 border-t border-[var(--hairline)] bg-[var(--ink)] text-[var(--bg)]"
    >
      <div className="mx-auto max-w-[1440px] px-6 pb-12 pt-24 md:px-10 md:pb-14 md:pt-32">
        <div className="grid gap-14 md:grid-cols-12">
          <div className="md:col-span-3">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-white/45">
              06 / Let&apos;s Talk
            </span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-9"
          >
            <h2 className="max-w-3xl text-[clamp(2.4rem,5.4vw,4.8rem)] font-light leading-[1.02] tracking-[-0.035em] text-[#f2f2ef]">
              Looking forward to creating content that gets noticed, shared, and{" "}
              <span className="font-display italic text-white">
                remembered.
              </span>
            </h2>

            <div className="mt-12 flex flex-wrap items-center gap-4">
              <a
                href={`mailto:${STUDIO.email}`}
                className="group inline-flex max-w-full items-center gap-2 rounded-full bg-[#f2f2ef] px-5 py-3 text-[13px] font-medium text-[var(--ink)] transition-transform duration-300 hover:scale-[1.02] sm:px-7 sm:py-3.5 sm:text-[14px]"
              >
                <span className="break-all sm:break-normal">{STUDIO.email}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3.5 text-[13px] text-white/80 transition-colors hover:border-white/50 hover:text-white"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy email
                  </>
                )}
              </button>
            </div>

            <div className="mt-16 grid gap-10 border-t border-white/15 pt-10 sm:grid-cols-3">
              <div>
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-white/40">
                  Contact
                </span>
                <p className="mt-2.5 text-[15px] text-white">
                  {STUDIO.founder}
                </p>
                <p className="text-[13px] text-white/55">
                  {STUDIO.founderRole} — {STUDIO.name}
                </p>
              </div>

              <div>
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-white/40">
                  Social
                </span>
                <div className="mt-2.5 flex flex-col gap-2 text-[14px]">
                  <a
                    href={STUDIO.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex w-fit items-center gap-1 text-white/80 transition-colors hover:text-white"
                  >
                    LinkedIn
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                  <a
                    href={STUDIO.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex w-fit items-center gap-1 text-white/80 transition-colors hover:text-white"
                  >
                    Instagram ({STUDIO.instagramHandle})
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              </div>

              <div>
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-white/40">
                  Portfolio Archive
                </span>
                <div className="mt-2.5">
                  <a
                    href={STUDIO.portfolioDrive}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex items-center gap-1 text-[14px] text-white/80 transition-colors hover:text-white"
                  >
                    Open Google Drive Folder
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
                <p className="mt-1.5 text-[12px] text-white/40">
                  {STUDIO.location} · {STUDIO.team}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-white/40 sm:flex-row sm:items-center">
          <span>© 2026 {STUDIO.name}</span>
          <span>{STUDIO.tagline}</span>
        </div>
      </div>
    </footer>
  );
}
