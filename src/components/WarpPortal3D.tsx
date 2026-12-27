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
import * as THREE from "three";

const FLOATING_BADGES = [
  { label: "AI & CGI", x: "8%", y: "22%", depth: 1.0, rotate: -6, color: "from-[#ff2bd6]/30 to-[#00e5ff]/20" },
  { label: "REELS", x: "80%", y: "20%", depth: 1.35, rotate: 5, color: "from-[#00e5ff]/30 to-[#7b61ff]/20" },
  { label: "MOTION", x: "11%", y: "72%", depth: 1.2, rotate: 4, color: "from-[#ff4fa3]/30 to-[#ff2bd6]/15" },
  { label: "PODCAST", x: "78%", y: "71%", depth: 0.9, rotate: -5, color: "from-[#00e5ff]/25 to-[#ff4fa3]/20" },
];

export function WarpPortal3D() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const visibleRef = useRef(false);

  const [reducedMotion, setReducedMotion] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.35,
    restDelta: 0.0005,
  });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    progressRef.current = latest;
  });

  // Portal window expansion: framed dark card -> full-bleed dark viewport
  const portalScale = useTransform(smoothProgress, [0, 0.22, 1], [0.84, 1, 1]);
  const portalRadius = useTransform(smoothProgress, [0, 0.22], [28, 0]);
  const portalBorderOpacity = useTransform(smoothProgress, [0, 0.2, 0.28], [1, 0.7, 0]);

  // Chromatic aberration edge ring peaks mid-warp
  const chromaOpacity = useTransform(
    smoothProgress,
    [0.14, 0.38, 0.62, 0.85],
    [0, 0.95, 0.85, 0.25]
  );

  // Beat A: Intro whisper inside opening dark portal
  const introOpacity = useTransform(smoothProgress, [0.02, 0.14, 0.28], [1, 1, 0]);
  const introY = useTransform(smoothProgress, [0.02, 0.28], [0, -32]);

  // Beat B: Climax "Let's work together!" reveal
  const climaxOpacity = useTransform(smoothProgress, [0.6, 0.76, 1], [0, 1, 1]);
  const climaxScale = useTransform(smoothProgress, [0.6, 0.78, 1], [0.88, 1, 1.02]);
  const climaxY = useTransform(smoothProgress, [0.6, 0.78], [40, 0]);

  // Floating badge scatter outward into focus
  const badgesOpacity = useTransform(smoothProgress, [0.64, 0.8, 0.98], [0, 1, 0.9]);
  const badgesSpread = useTransform(smoothProgress, [0.62, 0.88], [0.6, 1]);

  // Subtle dark footer transition wash right at the very end
  const exitWash = useTransform(smoothProgress, [0.88, 1], [0, 0.55]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const io = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries.some((e) => e.isIntersecting);
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(section);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return () => io.disconnect();
    }

    const isMobile = window.innerWidth < 768;
    renderer.setClearColor(0x05040a, 1);
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2)
    );
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x05040a, 0.032);

    const camera = new THREE.PerspectiveCamera(
      52,
      window.innerWidth / window.innerHeight,
      0.1,
      140
    );
    camera.position.set(0, 0, 10);

    // Subtle ambient + vibrant magenta/cyan point lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambient);

    const magentaLight = new THREE.PointLight(0xff2bd6, 16, 48, 1.4);
    magentaLight.position.set(-4, 3, 2);
    scene.add(magentaLight);

    const cyanLight = new THREE.PointLight(0x00e5ff, 14, 48, 1.4);
    cyanLight.position.set(4, -3, -8);
    scene.add(cyanLight);

    const pinkCoreLight = new THREE.PointLight(0xff4fa3, 22, 60, 1.2);
    pinkCoreLight.position.set(0, 0, -28);
    scene.add(pinkCoreLight);

    const TUNNEL_DEPTH = 90;
    const RING_COUNT = isMobile ? 16 : 26;
    const SHARD_COUNT = isMobile ? 95 : 180;
    const STRUT_COUNT = isMobile ? 64 : 112;
    const PARTICLE_COUNT = isMobile ? 280 : 520;

    // 1. Octagonal glowing neon tunnel frames (InstancedMesh)
    const ringGeo = new THREE.TorusGeometry(6.8, 0.055, 6, 8);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ringMesh = new THREE.InstancedMesh(ringGeo, ringMat, RING_COUNT);
    const ringPalette = [
      new THREE.Color(0xff2bd6), // electric magenta
      new THREE.Color(0xff4fa3), // neon pink
      new THREE.Color(0x00e5ff), // electric cyan
      new THREE.Color(0xb8c8ff), // ice glow
    ];
    const ringMeta: { z: number; rot: number; speed: number; scale: number }[] = [];
    for (let i = 0; i < RING_COUNT; i++) {
      ringMeta.push({
        z: -((i / RING_COUNT) * TUNNEL_DEPTH),
        rot: i * 0.18,
        speed: (i % 2 === 0 ? 1 : -1) * (0.14 + (i % 5) * 0.03),
        scale: 0.92 + (i % 3) * 0.12,
      });
      ringMesh.setColorAt(i, ringPalette[i % ringPalette.length]);
    }
    if (ringMesh.instanceColor) ringMesh.instanceColor.needsUpdate = true;
    scene.add(ringMesh);

    // 2. Metallic lattice tunnel struts rushing past (gives the Lusion wireframe cage depth)
    const strutGeo = new THREE.BoxGeometry(0.11, 0.11, 7.2);
    const strutMat = new THREE.MeshStandardMaterial({
      color: 0x1b1a28,
      metalness: 0.88,
      roughness: 0.25,
      emissive: 0x140b24,
      emissiveIntensity: 0.65,
    });
    const strutMesh = new THREE.InstancedMesh(strutGeo, strutMat, STRUT_COUNT);
    const strutMeta: {
      angle: number;
      radius: number;
      z: number;
      tilt: number;
    }[] = [];
    for (let i = 0; i < STRUT_COUNT; i++) {
      const band = i % 8;
      strutMeta.push({
        angle: (band / 8) * Math.PI * 2 + (Math.random() - 0.5) * 0.28,
        radius: 5.8 + Math.random() * 4.5,
        z: -Math.random() * TUNNEL_DEPTH,
        tilt: (Math.random() - 0.5) * 0.25,
      });
    }
    scene.add(strutMesh);

    // 3. Faceted prismatic neon shards & diamond crystals
    const shardGeo = new THREE.OctahedronGeometry(0.32, 0);
    const shardMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.72,
      roughness: 0.18,
      emissive: 0x22082a,
      emissiveIntensity: 0.8,
    });
    const shardMesh = new THREE.InstancedMesh(shardGeo, shardMat, SHARD_COUNT);
    const shardPalette = [
      new THREE.Color(0xff2bd6),
      new THREE.Color(0xff5bb5),
      new THREE.Color(0x00e5ff),
      new THREE.Color(0xeef6ff),
      new THREE.Color(0x8c5cff),
    ];
    const shardMeta: {
      angle: number;
      radius: number;
      z: number;
      spinX: number;
      spinY: number;
      scale: number;
    }[] = [];
    for (let i = 0; i < SHARD_COUNT; i++) {
      shardMeta.push({
        angle: Math.random() * Math.PI * 2,
        radius: 2.3 + Math.random() * 7.8,
        z: -Math.random() * TUNNEL_DEPTH,
        spinX: (Math.random() - 0.5) * 1.4,
        spinY: (Math.random() - 0.5) * 1.6,
        scale: 0.45 + Math.random() * 1.35,
      });
      shardMesh.setColorAt(i, shardPalette[i % shardPalette.length]);
    }
    if (shardMesh.instanceColor) shardMesh.instanceColor.needsUpdate = true;
    scene.add(shardMesh);

    // 4. Deep glowing star / spark field
    const partPos = new Float32Array(PARTICLE_COUNT * 3);
    const partCol = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 1.6 + Math.random() * 11.5;
      partPos[i * 3] = Math.cos(a) * r;
      partPos[i * 3 + 1] = Math.sin(a) * r;
      partPos[i * 3 + 2] = -Math.random() * TUNNEL_DEPTH;
      const c = shardPalette[i % shardPalette.length];
      partCol[i * 3] = c.r;
      partCol[i * 3 + 1] = c.g;
      partCol[i * 3 + 2] = c.b;
    }
    const partGeo = new THREE.BufferGeometry();
    partGeo.setAttribute("position", new THREE.BufferAttribute(partPos, 3));
    partGeo.setAttribute("color", new THREE.BufferAttribute(partCol, 3));
    const partMat = new THREE.PointsMaterial({
      size: isMobile ? 0.14 : 0.17,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(partGeo, partMat);
    scene.add(particles);

    // 5. Central glowing portal diamond horizon deep in the tunnel
    const coreGroup = new THREE.Group();
    const coreRingOuter = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.08, 10, 4),
      new THREE.MeshBasicMaterial({
        color: 0xff4fa3,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
      })
    );
    const coreRingInner = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.06, 10, 4),
      new THREE.MeshBasicMaterial({
        color: 0x00e5ff,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
      })
    );
    const coreOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.95, 1),
      new THREE.MeshBasicMaterial({
        color: 0xffe6f8,
        wireframe: true,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
      })
    );
    coreGroup.add(coreRingOuter, coreRingInner, coreOrb);
    coreGroup.position.set(0, 0, -46);
    scene.add(coreGroup);

    const dummy = new THREE.Object3D();
    let rafId = 0;
    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    let lost = false;
    let smoothedP = 0;
    let pointerX = 0;
    let pointerY = 0;
    const startTime = performance.now();

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w === lastW && Math.abs(h - lastH) < 120) return;
      lastW = w;
      lastH = h;
      const mob = w < 768;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mob ? 1.5 : 2));
      renderer.setSize(w, h, false);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      lost = true;
    };
    const onContextRestored = () => {
      lost = false;
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    const wrapZ = (z: number) => {
      const shifted = ((z % TUNNEL_DEPTH) + TUNNEL_DEPTH) % TUNNEL_DEPTH;
      return shifted - TUNNEL_DEPTH + 14;
    };

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (lost || !visibleRef.current) return;

      const t = mq.matches ? 0 : (now - startTime) * 0.001;
      const targetP = mq.matches ? 0.55 : progressRef.current;
      smoothedP += (targetP - smoothedP) * 0.1;

      pointerX += (pointerRef.current.x - pointerX) * 0.06;
      pointerY += (pointerRef.current.y - pointerY) * 0.06;

      // Warp speed peaks strongly across 0.2 -> 0.72, then softens for the climax landing
      const warpIntensity =
        Math.sin(Math.max(0, Math.min(1, (smoothedP - 0.1) / 0.78)) * Math.PI);
      const travel = smoothedP * 115 + t * 2.4;

      // Dynamic FOV kick during hyperspace jump
      const targetFov = 50 + warpIntensity * 24;
      camera.fov += (targetFov - camera.fov) * 0.08;
      camera.updateProjectionMatrix();

      // Gentle camera parallax + subtle banking tilt on mouse move
      const swayX = pointerX * 1.35 + Math.sin(t * 0.35) * 0.28;
      const swayY = pointerY * 0.95 + Math.cos(t * 0.28) * 0.2;
      camera.position.set(swayX, swayY, 10);
      camera.rotation.set(
        swayY * 0.04,
        -swayX * 0.04,
        -pointerX * 0.06 + Math.sin(smoothedP * Math.PI * 2) * 0.14
      );

      // Update tunnel rings (fade slightly as climax text lands)
      ringMat.opacity = 0.22 + warpIntensity * 0.72;
      for (let i = 0; i < RING_COUNT; i++) {
        const m = ringMeta[i];
        const z = wrapZ(m.z + travel);
        dummy.position.set(0, 0, z);
        dummy.rotation.set(0, 0, m.rot + t * m.speed + smoothedP * 1.8);
        const s = m.scale * (1 + (1 - warpIntensity) * 0.35);
        dummy.scale.set(s, s, 1);
        dummy.updateMatrix();
        ringMesh.setMatrixAt(i, dummy.matrix);
      }
      ringMesh.instanceMatrix.needsUpdate = true;

      // Update wireframe struts
      for (let i = 0; i < STRUT_COUNT; i++) {
        const m = strutMeta[i];
        const z = wrapZ(m.z + travel * 1.08);
        const a = m.angle + smoothedP * 0.9 + t * 0.05;
        const spreadR = m.radius + (smoothedP > 0.65 ? (smoothedP - 0.65) * 14 : 0);
        dummy.position.set(Math.cos(a) * spreadR, Math.sin(a) * spreadR, z);
        dummy.rotation.set(m.tilt, 0, a);
        const zStretch = 1 + warpIntensity * 1.4;
        dummy.scale.set(1, 1, zStretch);
        dummy.updateMatrix();
        strutMesh.setMatrixAt(i, dummy.matrix);
      }
      strutMesh.instanceMatrix.needsUpdate = true;

      // Update prismatic neon shards
      for (let i = 0; i < SHARD_COUNT; i++) {
        const m = shardMeta[i];
        const z = wrapZ(m.z + travel * 1.25);
        const a = m.angle + t * 0.12;
        const r = m.radius + (smoothedP > 0.68 ? (smoothedP - 0.68) * 9 : 0);
        dummy.position.set(Math.cos(a) * r, Math.sin(a) * r, z);
        dummy.rotation.set(t * m.spinX + smoothedP * 3, t * m.spinY, a);
        dummy.scale.setScalar(m.scale);
        dummy.updateMatrix();
        shardMesh.setMatrixAt(i, dummy.matrix);
      }
      shardMesh.instanceMatrix.needsUpdate = true;

      // Advance particle field smoothly
      const pAttr = partGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        let z = pAttr.getZ(i) + (0.14 + warpIntensity * 0.65);
        if (z > 13) z -= TUNNEL_DEPTH;
        pAttr.setZ(i, z);
      }
      pAttr.needsUpdate = true;

      // Rotate & pulse dimensional core deep ahead
      coreGroup.position.z = -48 + warpIntensity * 20;
      coreGroup.rotation.z = t * 0.45 + smoothedP * 2.5;
      coreRingInner.rotation.z = -t * 0.9;
      coreOrb.rotation.x = t * 0.7;
      coreOrb.rotation.y = t * 0.55;
      const coreScale = 0.7 + warpIntensity * 1.15;
      coreGroup.scale.setScalar(coreScale);
      const coreFade = Math.max(0.08, 1 - Math.max(0, (smoothedP - 0.72) / 0.28));
      (coreRingOuter.material as THREE.MeshBasicMaterial).opacity = 0.9 * coreFade;
      (coreRingInner.material as THREE.MeshBasicMaterial).opacity = 0.95 * coreFade;
      (coreOrb.material as THREE.MeshBasicMaterial).opacity = 0.55 * coreFade;

      // Drift neon lights for living reflections across struts & crystals
      magentaLight.position.x = Math.sin(t * 0.7) * 5;
      cyanLight.position.y = Math.cos(t * 0.6) * 4;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      ringGeo.dispose();
      ringMat.dispose();
      strutGeo.dispose();
      strutMat.dispose();
      shardGeo.dispose();
      shardMat.dispose();
      partGeo.dispose();
      partMat.dispose();
      coreRingOuter.geometry.dispose();
      (coreRingOuter.material as THREE.Material).dispose();
      coreRingInner.geometry.dispose();
      (coreRingInner.material as THREE.Material).dispose();
      coreOrb.geometry.dispose();
      (coreOrb.material as THREE.Material).dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Enter the Design Hall Studio creative portal"
      className={
        reducedMotion
          ? "relative z-20 h-[100svh] bg-[#05040a]"
          : "relative z-20 h-[310vh] bg-[var(--bg)] md:h-[390vh]"
      }
    >
      <div className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden">
        {/* Framed dark portal viewport expanding smoothly to 100% full-bleed */}
        <motion.div
          style={{
            scale: portalScale,
            borderRadius: portalRadius,
          }}
          className="relative h-full w-full overflow-hidden bg-[#05040a] shadow-[0_30px_100px_rgba(5,4,10,0.45)]"
        >
          {/* Real-time Three.js Magenta / Pink / Cyan Warp Tunnel */}
          <canvas
            ref={canvasRef}
            className="block h-full w-full"
            aria-hidden="true"
          />

          {/* Subtle neon perimeter ring while framed */}
          <motion.div
            style={{ opacity: portalBorderOpacity, borderRadius: portalRadius }}
            className="pointer-events-none absolute inset-0 border border-white/15 ring-1 ring-inset ring-[#ff2bd6]/25"
            aria-hidden="true"
          />

          {/* Lusion-inspired radial chromatic aberration halo (lightweight GPU composite) */}
          <motion.div
            style={{
              opacity: chromaOpacity,
              background:
                "radial-gradient(circle at 50% 50%, rgba(5,4,10,0) 34%, rgba(255,43,214,0.22) 64%, rgba(0,229,255,0.22) 82%, rgba(5,4,10,0.92) 100%)",
            }}
            className="pointer-events-none absolute inset-0 mix-blend-screen"
            aria-hidden="true"
          />

          {/* Deep vignette ensuring razor typography readability */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 75% 70% at 50% 50%, rgba(5,4,10,0.18) 0%, rgba(5,4,10,0.72) 100%)",
            }}
            aria-hidden="true"
          />

          {/* Subtle minimalist corner crosshairs (+) echoing Lusion's HUD framing */}
          <div
            className="pointer-events-none absolute inset-x-8 inset-y-12 hidden justify-between sm:flex md:inset-x-16 md:inset-y-16"
            aria-hidden="true"
          >
            <div className="flex flex-col justify-between font-mono-tech text-[14px] text-white/35">
              <span>+</span>
              <span>+</span>
            </div>
            <div className="flex flex-col justify-between font-mono-tech text-[14px] text-white/35">
              <span>+</span>
              <span>+</span>
            </div>
          </div>

          {/* BEAT A — Opening portal whisper */}
          <motion.div
            style={{ opacity: introOpacity, y: introY }}
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
          >
            <span className="font-mono-tech mb-4 text-[11px] uppercase tracking-[0.24em] text-[#00e5ff]/85">
              Enter the Studio
            </span>
            <p className="max-w-xl text-[clamp(1.65rem,3.6vw,3rem)] font-light leading-[1.12] tracking-[-0.03em] text-white">
              Where raw ideas jump into{" "}
              <span className="font-display italic text-[#ff6ec7]">
                motion.
              </span>
            </p>
          </motion.div>

          {/* Floating Neon / Frosted Discipline Badges at Climax */}
          <motion.div
            style={{ opacity: badgesOpacity, scale: badgesSpread }}
            className="pointer-events-none absolute inset-0 hidden md:block"
            aria-hidden="true"
          >
            {FLOATING_BADGES.map((badge, i) => (
              <motion.div
                key={badge.label}
                animate={{
                  y: [0, i % 2 === 0 ? -12 : 12, 0],
                  rotate: [badge.rotate, badge.rotate + (i % 2 === 0 ? 3 : -3), badge.rotate],
                }}
                transition={{
                  duration: 5 + i * 0.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                style={{ left: badge.x, top: badge.y }}
                className={`absolute rounded-full border border-white/25 bg-gradient-to-br ${badge.color} px-5 py-2.5 font-mono-tech text-[11px] uppercase tracking-[0.2em] text-white/90 shadow-[0_0_32px_rgba(255,43,214,0.22)] backdrop-blur-md`}
              >
                {badge.label}
              </motion.div>
            ))}
          </motion.div>

          {/* BEAT B — Climax "Let's work together!" */}
          <motion.div
            style={{
              opacity: climaxOpacity,
              scale: climaxScale,
              y: climaxY,
            }}
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
          >
            <span className="font-mono-tech mb-5 text-[10px] uppercase tracking-[0.24em] text-white/65 sm:text-[11px]">
              Is your big idea ready to go wild?
            </span>
            <h2 className="text-[clamp(2.9rem,8.5vw,7.4rem)] font-light leading-[0.94] tracking-[-0.04em] text-white drop-shadow-[0_0_40px_rgba(255,43,214,0.28)]">
              Let&apos;s work
              <br />
              <span className="font-display bg-gradient-to-r from-[#ff7ad9] via-white to-[#5ef0ff] bg-clip-text italic text-transparent">
                together!
              </span>
            </h2>
            <a
              href="#contact"
              className="pointer-events-auto mt-10 inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white px-6 py-3 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#05040a] transition-transform duration-300 hover:scale-105"
            >
              <ArrowDown className="h-3.5 w-3.5" />
              Continue to Contact
              <ArrowDown className="h-3.5 w-3.5" />
            </a>
          </motion.div>

          {/* Soft seam blend into #141413 ContactFooter */}
          <motion.div
            style={{ opacity: exitWash }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#141413] to-transparent"
            aria-hidden="true"
          />
        </motion.div>
      </div>
    </section>
  );
}
