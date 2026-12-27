"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, X, FolderOpen, Play, Pause } from "lucide-react";
import {
  PROJECTS,
  WORK_CATEGORIES,
  DRIVE_ARCHIVES,
  ADDITIONAL_CLIENTS,
  STUDIO,
  type ProjectItem,
  type WorkCategory,
} from "@/data/studio";

function ProjectCard({
  project,
  onSelect,
}: {
  project: ProjectItem;
  onSelect: (project: ProjectItem) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hovered, setHovered] = useState(false);

  const handleEnter = () => {
    setHovered(true);
    const vid = videoRef.current;
    if (vid) {
      vid.play().catch(() => {});
    }
  };

  const handleLeave = () => {
    setHovered(false);
    const vid = videoRef.current;
    if (vid) {
      vid.pause();
      vid.currentTime = 0;
    }
  };

  const isPortrait = project.orientation === "portrait";

  return (
    <button
      type="button"
      onClick={() => onSelect(project)}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onFocus={handleEnter}
      onBlur={handleLeave}
      className="group flex h-full w-full flex-col text-left"
    >
      {/* Real Media Frame */}
      <div
        className={`relative w-full overflow-hidden border border-[var(--hairline)] bg-[#e8e8e3] transition-all duration-500 group-hover:border-[var(--hairline-strong)] ${
          isPortrait ? "aspect-[4/5]" : "aspect-[16/10]"
        }`}
      >
        <img
          src={project.poster}
          alt={`${project.title} — ${project.subtitle}`}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] ${
            isPortrait ? "object-top" : "object-center"
          }`}
        />

        {/* Muted looping preview clip loaded on hover for instant performance */}
        <video
          ref={videoRef}
          src={project.previewVideo}
          poster={project.poster}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            isPortrait ? "object-top" : "object-center"
          } ${hovered ? "opacity-100" : "opacity-0"}`}
        />

        {/* Subtle dark edge scrim strictly for legible corner chips */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/35 via-black/10 to-transparent"
          aria-hidden="true"
        />

        {/* Top index & play status */}
        <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between gap-2">
          <span className="rounded-full bg-[#f2f2ef]/88 px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--ink)] backdrop-blur-md">
            {project.index} · {project.category}
          </span>
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#f2f2ef]/88 text-[var(--ink)] backdrop-blur-md transition-all duration-300 group-hover:bg-[var(--ink)] group-hover:text-[var(--bg)]">
            {hovered ? (
              <ArrowUpRight className="h-3.5 w-3.5" />
            ) : (
              <Play className="ml-0.5 h-3 w-3 fill-current" />
            )}
          </span>
        </div>

        {/* Optional metric badge in bottom-left */}
        {project.metric && (
          <div className="pointer-events-none absolute bottom-4 left-4">
            <span className="rounded-full bg-[#141413]/80 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#f2f2ef] backdrop-blur-md">
              {project.metric}
            </span>
          </div>
        )}
      </div>

      {/* Minimal editorial caption directly on the alabaster canvas */}
      <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-[var(--hairline)] bg-[#f2f2ef]/88 px-2 pb-4 pt-2 backdrop-blur-[4px]">
        <div>
          <h3 className="text-[19px] font-normal tracking-[-0.02em] text-[var(--ink)] md:text-[21px]">
            {project.title}
          </h3>
          <p className="mt-1 text-[13px] text-[var(--ink-soft)]">
            {project.subtitle}
          </p>
        </div>
        <span className="font-mono-tech shrink-0 text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink)]">
          Preview
        </span>
      </div>
    </button>
  );
}

export function SelectedWork() {
  const [activeCategory, setActiveCategory] = useState<WorkCategory>("All");
  const [selected, setSelected] = useState<ProjectItem | null>(null);
  const [playing, setPlaying] = useState(true);
  const [mounted, setMounted] = useState(false);
  const drawerVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock background scroll & support Escape key when mobile/desktop drawer is open
  useEffect(() => {
    if (!selected) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [selected]);

  const filtered =
    activeCategory === "All"
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === activeCategory);

  const openProject = (project: ProjectItem) => {
    setSelected(project);
    setPlaying(true);
  };

  const toggleDrawerPlayback = () => {
    const vid = drawerVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setPlaying(true);
    } else {
      vid.pause();
      setPlaying(false);
    }
  };

  return (
    <section
      id="work"
      className="relative border-t border-[var(--hairline)] bg-transparent py-24 md:py-36"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="grid gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-3">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[var(--ink-muted)]">
              03 / Selected Work
            </span>
            <p className="mt-4 max-w-[220px] text-[13px] leading-relaxed text-[var(--ink-soft)]">
              Hover any frame to watch a live preview clip. Click to inspect
              details and open the full Google Drive folder.
            </p>
          </div>
          <div className="md:col-span-9">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <h2 className="text-[clamp(2rem,4vw,3.4rem)] font-light tracking-[-0.03em] text-[var(--ink)]">
                Where ideas come to{" "}
                <span className="font-display italic">life.</span>
              </h2>
              <a
                href={STUDIO.portfolioDrive}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex w-fit items-center gap-2 border-b border-[var(--ink)] pb-1 text-[13px] font-medium text-[var(--ink)] transition-opacity hover:opacity-70"
              >
                Open full Drive archive
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>

            {/* Clean editorial underline filter bar */}
            <div
              className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-b border-[var(--hairline)]"
              role="tablist"
              aria-label="Filter portfolio work"
            >
              {WORK_CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={`relative pb-3 text-[13px] tracking-[-0.01em] transition-colors ${
                      isActive
                        ? "font-medium text-[var(--ink)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {category}
                    {isActive && (
                      <motion.span
                        layoutId="work-filter-underline"
                        className="absolute inset-x-0 bottom-[-1px] h-[1.5px] bg-[var(--ink)]"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Balanced Masonry-Feel Gallery Grid respecting native aspect ratios */}
        <motion.div
          layout
          className="mt-14 grid grid-cols-1 items-start gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((project) => (
              <motion.article
                key={project.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <ProjectCard project={project} onSelect={openProject} />
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Additional studio clients + direct Drive folder index */}
        <div className="mt-20 space-y-6 border-t border-[var(--hairline)] pt-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              Also in Studio Profile & Branding Decks
            </span>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-[var(--ink-soft)]">
              {ADDITIONAL_CLIENTS.map((client) => (
                <span key={client}>{client}</span>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4 border-t border-[var(--hairline)]/70 pt-6 md:flex-row md:items-center md:justify-between">
            <span className="font-mono-tech inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              <FolderOpen className="h-3.5 w-3.5" />
              Direct Google Drive Folders
            </span>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {DRIVE_ARCHIVES.map((folder) => (
                <a
                  key={folder.name}
                  href={folder.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-1 text-[13px] text-[var(--ink-soft)] transition-colors hover:text-[var(--ink)]"
                >
                  {folder.name}
                  <ArrowUpRight className="h-3 w-3 opacity-60 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Case Study Slide-Over Drawer rendered at document.body so it always sits above ribbon & nav */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {selected && (
          <div
            className="fixed inset-0 z-[70] flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="absolute inset-0 bg-[#141413]/40 backdrop-blur-[2px]"
            />

            <motion.div
              data-lenis-prevent
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex h-full w-full max-w-xl flex-col justify-between overflow-y-auto overscroll-contain border-l border-[var(--hairline)] bg-[var(--bg)] p-6 pb-10 md:p-10"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-5">
                  <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                    Preview {selected.index} · {selected.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--hairline-strong)] text-[var(--ink)] transition-colors hover:bg-[var(--ink)] hover:text-[var(--bg)]"
                    aria-label="Close case study drawer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Real Video Preview Player */}
                <div className="relative mt-6 overflow-hidden border border-[var(--hairline)] bg-[#141413]">
                  <video
                    ref={drawerVideoRef}
                    key={selected.id}
                    src={selected.previewVideo}
                    poster={selected.poster}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className={`w-full object-contain ${
                      selected.orientation === "portrait"
                        ? "max-h-[420px]"
                        : "max-h-[300px]"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={toggleDrawerPlayback}
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#f2f2ef]/90 px-3 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[var(--ink)] backdrop-blur-md transition-colors hover:bg-white"
                  >
                    {playing ? (
                      <>
                        <Pause className="h-3 w-3" /> Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 fill-current" /> Play
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-2 font-mono-tech text-[10px] tracking-[0.12em] text-[var(--ink-muted)]">
                  6s muted preview · Source: {selected.sourceName}
                </p>

                <h3
                  id="case-study-title"
                  className="mt-7 text-[clamp(1.85rem,3.6vw,2.65rem)] font-light leading-[1.06] tracking-[-0.03em] text-[var(--ink)]"
                >
                  {selected.title}
                </h3>
                <p className="mt-1.5 font-display text-xl italic text-[var(--ink-soft)]">
                  {selected.subtitle}
                </p>

                <p className="mt-5 text-[14px] leading-[1.72] text-[var(--ink-soft)]">
                  {selected.description}
                </p>

                <div className="mt-7 border-t border-[var(--hairline)] pt-5">
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                    Scope of Work
                  </span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selected.scope.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-[var(--hairline-strong)] bg-[var(--bg-elevated)] px-3 py-1 font-mono-tech text-[11px] text-[var(--ink)]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8 border-t border-[var(--hairline)] pt-5">
                <a
                  href={selected.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex w-full items-center justify-between bg-[var(--ink)] px-6 py-4 text-[14px] font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
                >
                  <span>Watch full file in “{selected.folderLabel}”</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </motion.div>
          </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
