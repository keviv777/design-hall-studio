"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useMotionValueEvent,
} from "framer-motion";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { STUDIO } from "@/data/studio";

const LOGO_FRAME_COUNT = 69;
const getLogoFrameSrc = (index: number) =>
  `/logo-frames/frame_${String(index + 1).padStart(3, "0")}.webp`;

export function ContactFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const lastDrawnRef = useRef(-1);
  const frameCountRef = useRef(LOGO_FRAME_COUNT);
  const startedLoadRef = useRef(false);

  const [copied, setCopied] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ["start 92%", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.35,
    restDelta: 0.0005,
  });

  const drawLogoFrame = (index: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const images = imagesRef.current;
    let img = images[index];
    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let d = 1; d < images.length; d++) {
        const prev = images[index - d];
        if (prev && prev.complete && prev.naturalWidth > 0) {
          img = prev;
          break;
        }
        const next = images[index + d];
        if (next && next.complete && next.naturalWidth > 0) {
          img = next;
          break;
        }
      }
    }
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width === 0 || height === 0) return;

    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Exact background match to DHS_LOGO_REVEAL.mp4 matte dark olive-charcoal
    ctx.fillStyle = "#191a13";
    ctx.fillRect(0, 0, width, height);

    const imgAspect = img.naturalWidth / img.naturalHeight;
    const canvasAspect = width / height;

    // Keep full illuminated emblem & "DESIGN HALL STUDIO" wordmark uncropped
    let drawW = width;
    let drawH = height;
    if (canvasAspect > imgAspect) {
      // Wide desktop: fit smoothly by height with slight scale so rays breathe across width
      drawH = height * 1.02;
      drawW = drawH * imgAspect;
    } else {
      // Portrait phone / narrow screen: fit cleanly to width so wordmark never clips
      drawW = width * 1.08;
      drawH = drawW / imgAspect;
    }

    const offsetX = (width - drawW) / 2;
    const offsetY = (height - drawH) / 2;

    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    lastDrawnRef.current = index;
  };

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    const footer = footerRef.current;
    if (!footer) return;

    let cancelled = false;

    const preloadSequence = async () => {
      if (startedLoadRef.current) return;
      startedLoadRef.current = true;

      let count = LOGO_FRAME_COUNT;
      try {
        const res = await fetch("/logo-frames/manifest.json", {
          cache: "force-cache",
        });
        if (res.ok) {
          const data = await res.json();
          if (typeof data.frameCount === "number" && data.frameCount > 0) {
            count = data.frameCount;
          }
        }
      } catch {
        // Use fallback count
      }
      if (cancelled) return;
      frameCountRef.current = count;
      imagesRef.current = new Array(count).fill(null);

      const loadOne = (i: number) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.decoding = "async";
          img.onload = () => {
            if (!cancelled) {
              imagesRef.current[i] = img;
              if (mq.matches && i === count - 1) {
                drawLogoFrame(count - 1);
              } else if (!mq.matches && lastDrawnRef.current === -1) {
                drawLogoFrame(i);
              }
            }
            resolve();
          };
          img.onerror = () => resolve();
          img.src = getLogoFrameSrc(i);
        });

      // Reduced motion: load only the crisp final logo lockup
      if (mq.matches) {
        await loadOne(count - 1);
        return;
      }

      // Load opening frame + final lockup first, then stream remaining in batches
      await Promise.all([loadOne(0), loadOne(Math.floor(count * 0.45)), loadOne(count - 1)]);
      const batchSize = 8;
      for (let start = 1; start < count; start += batchSize) {
        if (cancelled) break;
        const batch: Promise<void>[] = [];
        for (let i = start; i < Math.min(start + batchSize, count); i++) {
          if (!imagesRef.current[i]) {
            batch.push(loadOne(i));
          }
        }
        await Promise.all(batch);
      }

      if (!cancelled) {
        const idx = Math.min(
          count - 1,
          Math.max(0, Math.round(smoothProgress.get() * (count - 1)))
        );
        drawLogoFrame(idx);
      }
    };

    // Lazy-load sequence as user approaches the footer so Hero stays instant
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          preloadSequence();
          io.disconnect();
        }
      },
      { rootMargin: "900px 0px" }
    );
    io.observe(footer);

    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w === lastW && Math.abs(h - lastH) < 120) return;
      lastW = w;
      lastH = h;
      const idx = lastDrawnRef.current >= 0 ? lastDrawnRef.current : 0;
      drawLogoFrame(idx);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelled = true;
      io.disconnect();
      window.removeEventListener("resize", onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    if (reducedMotion) return;
    const count = frameCountRef.current;
    // Map scroll cleanly across the reveal so the lockup shines at the end
    const idx = Math.min(
      count - 1,
      Math.max(0, Math.round(latest * (count - 1)))
    );
    if (idx !== lastDrawnRef.current) {
      drawLogoFrame(idx);
    }
  });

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
      ref={footerRef}
      className="relative z-20 min-h-[100svh] overflow-hidden border-t border-[var(--hairline)] bg-[#191a13] text-[var(--bg)]"
    >
      {/* Scroll-scrubbed DHS_LOGO_REVEAL.mp4 Canvas Background */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <canvas ref={canvasRef} className="block h-full w-full" />
        {/* Soft top & bottom edge scrims so text stays ultra-legible while center logo shines clear */}
        <div className="absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[#191a13]/92 via-[#191a13]/45 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-[#191a13]/94 via-[#191a13]/50 to-transparent" />
      </div>

      {/* Editorial content layered gracefully around the illuminated DHS Logo Reveal */}
      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1440px] flex-col justify-between px-6 pb-10 pt-20 md:px-10 md:pb-12 md:pt-24">
        {/* Top CTA Band */}
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-3">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-white/55">
              06 / Let&apos;s Talk
            </span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="md:col-span-9"
          >
            <h2 className="max-w-3xl text-[clamp(2rem,4.4vw,3.9rem)] font-light leading-[1.04] tracking-[-0.035em] text-[#f2f2ef]">
              Looking forward to creating content that gets noticed, shared, and{" "}
              <span className="font-display italic text-white">
                remembered.
              </span>
            </h2>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${STUDIO.email}`}
                className="group inline-flex max-w-full items-center gap-2 rounded-full bg-[#f2f2ef] px-5 py-3 text-[13px] font-medium text-[#191a13] transition-transform duration-300 hover:scale-[1.02] sm:px-7 sm:py-3.5 sm:text-[14px]"
              >
                <span className="break-all sm:break-normal">{STUDIO.email}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#191a13]/40 px-5 py-3 text-[13px] text-white/85 backdrop-blur-sm transition-colors hover:border-white/55 hover:text-white sm:py-3.5"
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
          </motion.div>
        </div>

        {/* Dedicated cinematic breathing room so the full glowing DHS logo reveal shines unobstructed */}
        <div className="min-h-[260px] sm:min-h-[320px] md:min-h-[380px]" aria-hidden="true" />

        {/* Bottom Contact, Social & Colophon */}
        <div>
          <div className="grid gap-8 border-t border-white/15 pt-8 sm:grid-cols-3 md:ml-[25%]">
            <div>
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-white/45">
                Contact
              </span>
              <p className="mt-2 text-[15px] text-white">{STUDIO.founder}</p>
              <p className="text-[13px] text-white/60">
                {STUDIO.founderRole} — {STUDIO.name}
              </p>
            </div>

            <div>
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-white/45">
                Social
              </span>
              <div className="mt-2 flex flex-col gap-1.5 text-[14px]">
                <a
                  href={STUDIO.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex w-fit items-center gap-1 text-white/85 transition-colors hover:text-white"
                >
                  LinkedIn
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
                <a
                  href={STUDIO.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex w-fit items-center gap-1 text-white/85 transition-colors hover:text-white"
                >
                  Instagram ({STUDIO.instagramHandle})
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </div>

            <div>
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-white/45">
                Portfolio Archive
              </span>
              <div className="mt-2">
                <a
                  href={STUDIO.portfolioDrive}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-1 text-[14px] text-white/85 transition-colors hover:text-white"
                >
                  Open Google Drive Folder
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
              <p className="mt-1 text-[12px] text-white/45">
                {STUDIO.location} · {STUDIO.team}
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-white/45 sm:flex-row sm:items-center">
            <span>© 2026 {STUDIO.name}</span>
            <span>{STUDIO.tagline}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
