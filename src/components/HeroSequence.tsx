"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
} from "framer-motion";
import { ArrowDown } from "lucide-react";

const FRAME_COUNT = 96; // Default fallback updated dynamically from manifest.json
const getFrameSrc = (index: number) =>
  `/frames/frame_${String(index + 1).padStart(3, "0")}.webp`;

export function HeroSequence() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const lastDrawnRef = useRef<number>(-1);
  const frameCountRef = useRef<number>(FRAME_COUNT);

  const [totalFrames, setTotalFrames] = useState(FRAME_COUNT);
  const [loadedPct, setLoadedPct] = useState(0);
  const [ready, setReady] = useState(false);
  const [currentFrame, setCurrentFrame] = useState(1);
  const [reducedMotion, setReducedMotion] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.35,
    restDelta: 0.0005,
  });

  // Draw helper with Retina DPR scaling & seamless object-cover framing
  const drawFrame = (index: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const images = imagesRef.current;
    let img = images[index];

    // If requested frame isn't decoded yet, fall back to nearest loaded frame
    if (!img || !img.complete || img.naturalWidth === 0) {
      let nearest: HTMLImageElement | null = null;
      for (let d = 1; d < images.length; d++) {
        const prev = images[index - d];
        if (prev && prev.complete && prev.naturalWidth > 0) {
          nearest = prev;
          break;
        }
        const next = images[index + d];
        if (next && next.complete && next.naturalWidth > 0) {
          nearest = next;
          break;
        }
      }
      img = nearest;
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
    ctx.fillStyle = "#f2f2ef";
    ctx.fillRect(0, 0, width, height);

    const imgAspect = img.naturalWidth / img.naturalHeight;
    const canvasAspect = width / height;

    // On portrait smartphones, keep the full lens & glass panels visible instead of over-zooming
    let drawW = width;
    let drawH = height;
    let offsetY = 0;
    if (canvasAspect > imgAspect) {
      drawW = width;
      drawH = width / imgAspect;
      offsetY = (height - drawH) / 2;
    } else if (canvasAspect < 0.92) {
      // Portrait phone: show generous width so lens & frosted panels stay inside frame
      drawW = width * 1.18;
      drawH = drawW / imgAspect;
      offsetY = height * 0.44 - drawH / 2;
    } else {
      drawH = height;
      drawW = height * imgAspect;
      offsetY = (height - drawH) / 2;
    }

    const offsetX = (width - drawW) / 2;

    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    // Soft seamless edge feathering on portrait phones so the 16:9 canvas melts into #f2f2ef
    if (canvasAspect < 0.92) {
      const topGrad = ctx.createLinearGradient(0, Math.max(0, offsetY), 0, Math.max(0, offsetY + drawH * 0.22));
      topGrad.addColorStop(0, "rgba(242,242,239,1)");
      topGrad.addColorStop(1, "rgba(242,242,239,0)");
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, width, Math.max(0, offsetY + drawH * 0.22));

      const botStart = offsetY + drawH * 0.78;
      const botGrad = ctx.createLinearGradient(0, botStart, 0, offsetY + drawH);
      botGrad.addColorStop(0, "rgba(242,242,239,0)");
      botGrad.addColorStop(1, "rgba(242,242,239,1)");
      ctx.fillStyle = botGrad;
      ctx.fillRect(0, botStart, width, height - botStart);
    }
    lastDrawnRef.current = index;
  };

  // Fetch manifest & progressively preload WebP frames
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    let cancelled = false;

    const init = async () => {
      let count = FRAME_COUNT;
      try {
        const res = await fetch("/frames/manifest.json", { cache: "force-cache" });
        if (res.ok) {
          const data = await res.json();
          if (typeof data.frameCount === "number" && data.frameCount > 0) {
            count = data.frameCount;
          }
        }
      } catch {
        // Use default fallback count
      }

      if (cancelled) return;
      frameCountRef.current = count;
      setTotalFrames(count);
      imagesRef.current = new Array(count).fill(null);

      // Load frame 0 immediately so initial paint is instant
      const loadSingle = (i: number) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.decoding = "async";
          img.onload = () => {
            if (!cancelled) {
              imagesRef.current[i] = img;
              if (i === 0 && lastDrawnRef.current === -1) {
                drawFrame(0);
                setReady(true);
              }
            }
            resolve();
          };
          img.onerror = () => resolve();
          img.src = getFrameSrc(i);
        });

      await loadSingle(0);
      if (mq.matches || cancelled) {
        setLoadedPct(100);
        return;
      }

      // Stream the remaining frames in polite parallel batches
      let loaded = 1;
      const batchSize = 8;
      for (let start = 1; start < count; start += batchSize) {
        if (cancelled) break;
        const batch: Promise<void>[] = [];
        for (let i = start; i < Math.min(start + batchSize, count); i++) {
          batch.push(
            loadSingle(i).then(() => {
              loaded++;
              if (!cancelled) {
                setLoadedPct(Math.round((loaded / count) * 100));
              }
            })
          );
        }
        await Promise.all(batch);
      }

      if (!cancelled) {
        const activeIdx = Math.min(
          count - 1,
          Math.max(0, Math.round(smoothProgress.get() * (count - 1)))
        );
        drawFrame(activeIdx);
      }
    };

    init();

    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // Ignore small mobile browser URL-bar height shifts to prevent scroll jitter
      if (w === lastW && Math.abs(h - lastH) < 120) return;
      lastW = w;
      lastH = h;
      const idx = lastDrawnRef.current >= 0 ? lastDrawnRef.current : 0;
      drawFrame(idx);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync smoothed scroll progress -> active canvas frame
  useMotionValueEvent(smoothProgress, "change", (latest) => {
    if (reducedMotion) return;
    const count = frameCountRef.current;
    const idx = Math.min(count - 1, Math.max(0, Math.round(latest * (count - 1))));
    if (idx !== lastDrawnRef.current) {
      drawFrame(idx);
      setCurrentFrame(idx + 1);
    }
  });

  // Choreographed editorial text beats mapped across scroll progress
  const beat1Opacity = useTransform(smoothProgress, [0, 0.16, 0.27], [1, 1, 0]);
  const beat1Y = useTransform(smoothProgress, [0, 0.27], [0, -28]);

  const beat2Opacity = useTransform(
    smoothProgress,
    [0.29, 0.4, 0.56, 0.67],
    [0, 1, 1, 0]
  );
  const beat2Y = useTransform(smoothProgress, [0.29, 0.42, 0.67], [28, 0, -24]);

  const beat3Opacity = useTransform(
    smoothProgress,
    [0.69, 0.8, 0.96, 1],
    [0, 1, 1, 0.95]
  );
  const beat3Y = useTransform(smoothProgress, [0.69, 0.82], [28, 0]);

  const cueOpacity = useTransform(smoothProgress, [0, 0.1], [1, 0]);
  const progressScale = useTransform(smoothProgress, [0, 1], [0, 1]);

  return (
    <section
      id="top"
      ref={containerRef}
      className={reducedMotion ? "relative z-20 h-[100svh] bg-[var(--bg)]" : "relative z-20 h-[280vh] bg-[var(--bg)] md:h-[360vh]"}
      aria-label="Design Hall Studio hero showcase"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-[var(--bg)]">
        {/* Seamless full-bleed scroll-scrubbed canvas */}
        <canvas
          ref={canvasRef}
          className={`h-full w-full block transition-opacity duration-700 ${
            ready ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Delicate edge vignettes so typography stays razor legible on bright areas */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 90% 80% at 50% 50%, rgba(242,242,239,0) 48%, rgba(242,242,239,0.58) 100%)",
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[var(--bg)] via-[var(--bg)]/45 to-transparent"
          aria-hidden="true"
        />

        {/* BEAT 01 — Assembled Lens */}
        <motion.div
          style={{ opacity: beat1Opacity, y: beat1Y }}
          className="pointer-events-none absolute inset-0 mx-auto flex max-w-[1440px] flex-col justify-between px-6 pb-20 pt-24 md:px-10 md:pb-24 md:pt-28"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--ink-soft)]">
              Creative Studio · Remote
            </span>
            <span className="hidden font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)] sm:inline">
              Video · AI · Motion · Social
            </span>
          </div>

          <div className="grid items-end gap-6 md:grid-cols-12">
            <div className="md:col-span-7">
              <h1 className="text-[clamp(2.85rem,7.2vw,6.2rem)] font-light leading-[0.94] tracking-[-0.04em] text-[var(--ink)]">
                Design Hall
                <span className="font-display ml-2 block text-[clamp(3.15rem,7.8vw,6.7rem)] font-normal italic leading-[0.92] tracking-[-0.02em] text-[var(--ink)] sm:ml-3 sm:inline">
                  Studio
                </span>
              </h1>
            </div>
            <div className="md:col-span-5 md:justify-self-end md:text-right">
              <p className="max-w-xs text-[14px] leading-relaxed text-[var(--ink-soft)] md:ml-auto md:text-[15px]">
                A content-first creative partner crafting high-retention video,
                podcast, motion, and AI-powered stories for modern brands.
              </p>
            </div>
          </div>
        </motion.div>

        {/* BEAT 02 — Exploding Lens */}
        <motion.div
          style={{ opacity: beat2Opacity, y: beat2Y }}
          className="pointer-events-none absolute inset-0 mx-auto flex max-w-[1440px] flex-col justify-center px-6 md:px-10"
        >
          <div className="max-w-md md:max-w-lg">
            <span className="font-mono-tech mb-4 block text-[11px] uppercase tracking-[0.18em] text-[var(--ink-soft)]">
              01 / Philosophy
            </span>
            <h2 className="text-[clamp(2.4rem,5.4vw,4.5rem)] font-light leading-[0.98] tracking-[-0.035em] text-[var(--ink)]">
              Create.
              <br />
              <span className="font-display italic tracking-[-0.015em]">
                Engage.
              </span>
              <br />
              Grow.
            </h2>
            <p className="mt-5 max-w-xs text-[14px] leading-relaxed text-[var(--ink-soft)]">
              Precision storytelling assembled frame by frame — engineered to
              earn attention and compound brand recall.
            </p>
          </div>
        </motion.div>

        {/* BEAT 03 — Expanding Frosted Glass Panels */}
        <motion.div
          style={{ opacity: beat3Opacity, y: beat3Y }}
          className="pointer-events-none absolute inset-0 mx-auto flex max-w-[1440px] flex-col justify-end px-6 pb-20 md:px-10 md:pb-24"
        >
          <div className="flex flex-col justify-between gap-6 border-t border-[var(--hairline-strong)]/70 pt-6 md:flex-row md:items-end">
            <div>
              <span className="font-mono-tech mb-2 block text-[11px] uppercase tracking-[0.18em] text-[var(--ink-soft)]">
                02 / Disciplines
              </span>
              <h2 className="text-[clamp(2rem,4.6vw,3.8rem)] font-light leading-[1.02] tracking-[-0.03em] text-[var(--ink)]">
                Built for{" "}
                <span className="font-display italic">modern</span> brands.
              </h2>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--ink-soft)] md:max-w-sm md:justify-end md:text-right">
              <span>Video Production</span>
              <span>Podcasts</span>
              <span>Motion & CGI</span>
              <span>AI Content</span>
            </div>
          </div>
        </motion.div>

        {/* Scroll cue & subtle technical frame indicator */}
        <div className="pointer-events-none absolute inset-x-0 bottom-6 mx-auto flex max-w-[1440px] items-center justify-between px-6 md:px-10">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-[10px] tracking-[0.16em] text-[var(--ink-muted)]">
              FR {String(currentFrame).padStart(2, "0")} /{" "}
              {String(totalFrames).padStart(2, "0")}
            </span>
            {loadedPct < 100 && (
              <span className="font-mono-tech text-[10px] tracking-[0.12em] text-[var(--ink-muted)]">
                · {loadedPct}%
              </span>
            )}
          </div>

          <motion.div
            style={{ opacity: cueOpacity }}
            className="hidden items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[var(--ink-soft)] sm:flex"
          >
            <span>Scroll to unfold</span>
            <ArrowDown className="h-3 w-3 animate-bounce" />
          </motion.div>

          <div className="flex items-center gap-3">
            <div className="h-[1px] w-16 overflow-hidden bg-[var(--hairline-strong)] md:w-24">
              <motion.div
                style={{ scaleX: progressScale }}
                className="h-full w-full origin-left bg-[var(--ink)]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
