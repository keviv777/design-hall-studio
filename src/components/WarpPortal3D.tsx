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
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

interface ShardMeta {
  originX: number;
  originY: number;
  originZ: number;
  velX: number;
  velY: number;
  velZ: number;
  rotSpeedX: number;
  rotSpeedY: number;
  rotSpeedZ: number;
  initRotZ: number;
  scaleX: number;
  scaleY: number;
}

/** Smooth 0->1 clamp helper */
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const range = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function WarpPortal3D() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, lastX: 0, spinY: 0, velY: 0 });
  const visibleRef = useRef(false);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [modelLoaded, setModelLoaded] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    mass: 0.35,
    restDelta: 0.0005,
  });

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    progressRef.current = latest;
  });

  // Subtle background transition: Alabaster #F2F2EF -> Deep Obsidian #0B0D14
  const outerBg = useTransform(
    smoothProgress,
    [0, 0.46, 0.62, 1],
    ["#f2f2ef", "#f2f2ef", "#0a0c12", "#141413"]
  );

  // Subtle white-cobalt impact flash right at the glass shatter peak
  const flashOpacity = useTransform(
    smoothProgress,
    [0.44, 0.5, 0.6],
    [0, 0.28, 0]
  );

  // Framed monitor bezel silhouette sits visible until the astronaut bursts out
  const frameOpacity = useTransform(
    smoothProgress,
    [0, 0.14, 0.56, 0.72],
    [1, 1, 1, 0]
  );
  const frameScale = useTransform(
    smoothProgress,
    [0, 0.42, 0.65],
    [1, 1.04, 1.18]
  );

  // Beat A — Opening whisper above the cobalt monitor portal
  const introOpacity = useTransform(smoothProgress, [0.02, 0.14, 0.28], [1, 1, 0]);
  const introY = useTransform(smoothProgress, [0.02, 0.28], [0, -24]);

  // Beat B — Climax "Let's work together!" right behind/across the landed astronaut
  const climaxOpacity = useTransform(smoothProgress, [0.68, 0.82, 1], [0, 1, 1]);
  const climaxY = useTransform(smoothProgress, [0.68, 0.84], [32, 0]);

  // Hint pill fades in once the astronaut lands so users know they can interact
  const interactHintOpacity = useTransform(smoothProgress, [0.8, 0.92, 1], [0, 0.85, 0.85]);

  // Seamless bottom dissolve into #141413 ContactFooter
  const exitWash = useTransform(smoothProgress, [0.88, 1], [0, 0.75]);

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
      { rootMargin: "250px 0px" }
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
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2)
    );
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      46,
      window.innerWidth / window.innerHeight,
      0.1,
      120
    );
    camera.position.set(0, 0.2, 8.8);

    // Studio lighting tuned strictly to Design Hall Studio's palette:
    // alabaster white key + signature cobalt blue side/rim + cool glass bounce
    const hemiLight = new THREE.HemisphereLight(0xf2f2ef, 0x112dff, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.35);
    keyLight.position.set(4.5, 6.5, 7);
    scene.add(keyLight);

    const cobaltRim = new THREE.DirectionalLight(0x284bff, 3.0);
    cobaltRim.position.set(-5.5, 1.5, -2.5);
    scene.add(cobaltRim);

    const iceRim = new THREE.DirectionalLight(0xdce4e1, 1.6);
    iceRim.position.set(4.5, -1.5, -3.5);
    scene.add(iceRim);

    const tunnelGlowLight = new THREE.PointLight(0x1f3cff, 22, 42, 1.4);
    tunnelGlowLight.position.set(0, 0, -10);
    scene.add(tunnelGlowLight);

    // =========================================================================
    // 1. COBALT BLUE & CRISP WHITE GEOMETRIC PORTAL TUNNEL (matches our ribbon)
    // =========================================================================
    const tunnelGroup = new THREE.Group();
    const TUNNEL_SEGMENTS = isMobile ? 14 : 22;
    const TUNNEL_LENGTH = 46;

    // Deep cobalt interior cylinder walls with crisp graphic white rings texture
    const wallCanvas = document.createElement("canvas");
    wallCanvas.width = 512;
    wallCanvas.height = 512;
    const wctx = wallCanvas.getContext("2d");
    if (wctx) {
      wctx.fillStyle = "#0e26e8";
      wctx.fillRect(0, 0, 512, 512);
      // Soft gradient lighting bands echoing Lusion's cobalt architectural room
      const grad = wctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, "#0a1cc7");
      grad.addColorStop(0.5, "#1737ff");
      grad.addColorStop(1, "#07148f");
      wctx.fillStyle = grad;
      wctx.fillRect(0, 0, 512, 512);
      // Minimal bold alabaster geometric ring/arch motifs
      wctx.strokeStyle = "rgba(242, 242, 239, 0.85)";
      wctx.lineWidth = 14;
      wctx.beginPath();
      wctx.arc(128, 128, 72, 0, Math.PI * 2);
      wctx.stroke();
      wctx.beginPath();
      wctx.arc(384, 384, 58, 0, Math.PI * 2);
      wctx.stroke();
      wctx.lineWidth = 10;
      wctx.strokeStyle = "rgba(242, 242, 239, 0.6)";
      wctx.beginPath();
      wctx.arc(384, 140, 38, 0, Math.PI * 2);
      wctx.stroke();
      wctx.beginPath();
      wctx.arc(140, 370, 96, 0, Math.PI);
      wctx.stroke();
      // Subtle crisp grid seams
      wctx.strokeStyle = "rgba(255,255,255,0.12)";
      wctx.lineWidth = 2;
      wctx.strokeRect(2, 2, 508, 508);
    }
    const wallTex = new THREE.CanvasTexture(wallCanvas);
    wallTex.wrapS = THREE.RepeatWrapping;
    wallTex.wrapT = THREE.RepeatWrapping;
    wallTex.repeat.set(3, 7);
    wallTex.colorSpace = THREE.SRGBColorSpace;

    // Rectangular/chamfered cobalt portal corridor matched tightly to the monitor bezel
    const wallGeo = new THREE.BoxGeometry(10.2, 5.65, TUNNEL_LENGTH, 1, 1, 1);
    const wallMat = new THREE.MeshBasicMaterial({
      map: wallTex,
      side: THREE.BackSide,
      transparent: true,
      opacity: 1,
    });
    const tunnelBox = new THREE.Mesh(wallGeo, wallMat);
    tunnelBox.position.set(0, 0, -TUNNEL_LENGTH / 2 + 0.5);
    tunnelGroup.add(tunnelBox);

    // Repeating luminous alabaster-white architectural portal arches
    const archGeo = new THREE.TorusGeometry(4.4, 0.085, 8, 4);
    const archMat = new THREE.MeshBasicMaterial({
      color: 0xf2f2ef,
      transparent: true,
      opacity: 0.72,
    });
    const arches = new THREE.InstancedMesh(archGeo, archMat, TUNNEL_SEGMENTS);
    const archBaseZ: number[] = [];
    const dummy = new THREE.Object3D();
    for (let i = 0; i < TUNNEL_SEGMENTS; i++) {
      const z = -((i / TUNNEL_SEGMENTS) * TUNNEL_LENGTH) + 0.3;
      archBaseZ.push(z);
      dummy.position.set(0, 0, z);
      dummy.rotation.set(0, 0, Math.PI / 4);
      dummy.scale.set(1.22, 0.78, 1);
      dummy.updateMatrix();
      arches.setMatrixAt(i, dummy.matrix);
    }
    arches.instanceMatrix.needsUpdate = true;
    tunnelGroup.add(arches);

    scene.add(tunnelGroup);

    // =========================================================================
    // 2. SHATTERING GLASS PANE + 3D GLASS SHARDS (explodes as astronaut exits)
    // =========================================================================
    // Intact subtle frosted glass pane sitting across the portal mouth before shattering
    const intactGlassGeo = new THREE.PlaneGeometry(10.0, 5.5);
    const intactGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xeaf0f6,
      transparent: true,
      opacity: 0.14,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1.0,
      side: THREE.DoubleSide,
    });
    const intactGlass = new THREE.Mesh(intactGlassGeo, intactGlassMat);
    intactGlass.position.set(0, 0, 0.65);
    scene.add(intactGlass);

    // Razor-sharp triangular glass shard geometry
    const shardShape = new THREE.BufferGeometry();
    const verts = new Float32Array([
      -0.36, -0.22, 0.0,
       0.42, -0.1,  0.0,
      -0.06,  0.46, 0.0,
       0.42, -0.1,  0.04,
      -0.36, -0.22, 0.04,
      -0.06,  0.46, 0.04,
    ]);
    shardShape.setAttribute("position", new THREE.BufferAttribute(verts, 3));
    shardShape.computeVertexNormals();

    const SHARD_COUNT = isMobile ? 76 : 150;
    const glassShardMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbe6ff,
      metalness: 0.35,
      roughness: 0.06,
      transparent: true,
      opacity: 0.72,
      emissive: 0x1022a8,
      emissiveIntensity: 0.25,
      side: THREE.DoubleSide,
    });
    const shardMesh = new THREE.InstancedMesh(
      shardShape,
      glassShardMat,
      SHARD_COUNT
    );
    const shardPalette = [
      new THREE.Color(0xeaf2ff),
      new THREE.Color(0xc5d6ff),
      new THREE.Color(0x5273ff),
      new THREE.Color(0x2847e8),
      new THREE.Color(0xf2f2ef),
    ];
    const shards: ShardMeta[] = [];
    for (let i = 0; i < SHARD_COUNT; i++) {
      // Seed shards evenly across the monitor glass plane
      const ox = (Math.random() - 0.5) * 9.2;
      const oy = (Math.random() - 0.5) * 5.6;
      const dist = Math.hypot(ox, oy) + 0.3;
      const dirX = ox / dist;
      const dirY = oy / dist;
      shards.push({
        originX: ox,
        originY: oy,
        originZ: 0.65 + (Math.random() - 0.5) * 0.2,
        velX: dirX * (2.6 + Math.random() * 6.8) + (Math.random() - 0.5) * 1.4,
        velY: dirY * (2.2 + Math.random() * 5.6) + (Math.random() - 0.2) * 1.8,
        velZ: 3.8 + Math.random() * 9.2,
        rotSpeedX: (Math.random() - 0.5) * 10,
        rotSpeedY: (Math.random() - 0.5) * 10,
        rotSpeedZ: (Math.random() - 0.5) * 8,
        initRotZ: Math.random() * Math.PI * 2,
        scaleX: 0.5 + Math.random() * 1.65,
        scaleY: 0.45 + Math.random() * 1.5,
      });
      shardMesh.setColorAt(i, shardPalette[i % shardPalette.length]);
    }
    if (shardMesh.instanceColor) shardMesh.instanceColor.needsUpdate = true;
    shardMesh.visible = false;
    scene.add(shardMesh);

    // Subtle floating alabaster/cobalt dust motes inside the obsidian landing void
    const DUST_COUNT = isMobile ? 110 : 220;
    const dustPos = new Float32Array(DUST_COUNT * 3);
    for (let i = 0; i < DUST_COUNT; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 16;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 14;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xdce4ff,
      size: isMobile ? 0.055 : 0.065,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // =========================================================================
    // 3. REAL 3D ASTRONAUT MODEL (/models/astronaut.glb)
    // =========================================================================
    const astronautPivot = new THREE.Group();
    // Hidden safely until GLB finishes loading
    astronautPivot.position.set(0, -0.8, -14);
    scene.add(astronautPivot);

    // Subtle glowing cobalt-white visor dot eyes locked to the Astronaut helmet dome
    const visorEyesGroup = new THREE.Group();
    const eyeGeo = new THREE.CircleGeometry(0.026, 16);
    const eyeMat = new THREE.MeshBasicMaterial({
      color: 0xe6f0ff,
      transparent: true,
      opacity: 0,
    });
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.055, 1.72, 0.21);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.055, 1.72, 0.21);
    visorEyesGroup.add(leftEye, rightEye);

    const loader = new GLTFLoader();
    let disposed = false;
    loader.load(
      "/models/astronaut.glb",
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        // Center model vertically around pivot (model bounds: y=0..2.01)
        model.position.set(0, -1.02, 0);
        model.scale.setScalar(1.26);
        model.add(visorEyesGroup);
        model.traverse((child) => {
          if (child instanceof THREE.Mesh && child.material) {
            const mat = child.material as THREE.MeshStandardMaterial;
            if (mat.isMeshStandardMaterial) {
              mat.roughness = Math.min(mat.roughness ?? 0.5, 0.45);
              mat.metalness = Math.max(mat.metalness ?? 0.1, 0.15);
              mat.needsUpdate = true;
            }
          }
        });
        astronautPivot.add(model);
        setModelLoaded(true);
      },
      undefined,
      () => {
        // Silent graceful fallback if GLB fails to load
      }
    );

    let rafId = 0;
    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    let lost = false;
    let smoothedP = mq.matches ? 0.9 : 0;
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
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, mob ? 1.5 : 2)
      );
      renderer.setSize(w, h, false);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
        pointerRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
      }
      if (dragRef.current.active) {
        const dx = e.clientX - dragRef.current.lastX;
        dragRef.current.lastX = e.clientX;
        dragRef.current.velY = dx * 0.012;
        dragRef.current.spinY += dragRef.current.velY;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      // Allow interactive horizontal spin once astronaut lands
      if (progressRef.current > 0.68) {
        dragRef.current.active = true;
        dragRef.current.lastX = e.clientX;
      }
    };
    const onPointerUp = () => {
      dragRef.current.active = false;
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
    section.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (lost || !visibleRef.current) return;

      const t = mq.matches ? 0 : (now - startTime) * 0.001;
      const targetP = mq.matches ? 0.92 : progressRef.current;
      smoothedP += (targetP - smoothedP) * 0.09;

      pointerX += (pointerRef.current.x - pointerX) * 0.07;
      pointerY += (pointerRef.current.y - pointerY) * 0.07;

      // Gentle inertia decay on interactive spin
      if (!dragRef.current.active) {
        dragRef.current.velY *= 0.94;
        dragRef.current.spinY += dragRef.current.velY;
      }

      // Normalize key dramatic phases
      const diveT = easeInOutCubic(range(smoothedP, 0.05, 0.5));
      const shatterT = range(smoothedP, 0.45, 0.85);
      const landT = easeOutCubic(range(smoothedP, 0.56, 0.84));
      const tunnelFade = 1 - range(smoothedP, 0.54, 0.72);

      // 1. Scroll the cobalt tunnel texture + rushing arches
      wallTex.offset.y = -smoothedP * 2.6 - t * 0.05;
      wallMat.opacity = tunnelFade;
      archMat.opacity = 0.72 * tunnelFade;
      tunnelGlowLight.intensity = 22 * tunnelFade + 4;
      tunnelGroup.visible = tunnelFade > 0.01;

      const archTravel = smoothedP * 30 + t * 1.4;
      for (let i = 0; i < TUNNEL_SEGMENTS; i++) {
        let z = archBaseZ[i] + archTravel;
        z = ((((z + TUNNEL_LENGTH) % TUNNEL_LENGTH) + TUNNEL_LENGTH) % TUNNEL_LENGTH) - TUNNEL_LENGTH + 0.4;
        dummy.position.set(0, 0, z);
        dummy.rotation.set(0, 0, Math.PI / 4 + Math.sin(t * 0.3 + i * 0.4) * 0.06);
        dummy.scale.set(1.22, 0.78, 1);
        dummy.updateMatrix();
        arches.setMatrixAt(i, dummy.matrix);
      }
      arches.instanceMatrix.needsUpdate = true;

      // 2. Glass pane intact before 0.45 -> SHATTERS violently outward!
      intactGlass.visible = smoothedP < 0.46;
      intactGlassMat.opacity = 0.14 + range(smoothedP, 0.35, 0.45) * 0.2;

      if (shatterT > 0 && shatterT < 1) {
        shardMesh.visible = true;
        const burst = easeOutCubic(shatterT);
        const fadeOut = 1 - range(shatterT, 0.62, 1);
        glassShardMat.opacity = 0.78 * fadeOut;

        for (let i = 0; i < SHARD_COUNT; i++) {
          const s = shards[i];
          const px = s.originX + s.velX * burst * 2.1;
          const py = s.originY + s.velY * burst * 2.0 - burst * burst * 1.65;
          const pz = s.originZ + s.velZ * burst * 1.65;
          dummy.position.set(px, py, pz);
          dummy.rotation.set(
            burst * s.rotSpeedX,
            burst * s.rotSpeedY,
            s.initRotZ + burst * s.rotSpeedZ
          );
          const sc = 0.85 + burst * 0.35;
          dummy.scale.set(s.scaleX * sc, s.scaleY * sc, sc);
          dummy.updateMatrix();
          shardMesh.setMatrixAt(i, dummy.matrix);
        }
        shardMesh.instanceMatrix.needsUpdate = true;
      } else {
        shardMesh.visible = false;
      }

      // 3. Camera shake micro-impulse right when glass shatters (0.45..0.58)
      const shakeEnv =
        smoothedP > 0.45 && smoothedP < 0.6
          ? Math.sin(range(smoothedP, 0.45, 0.6) * Math.PI)
          : 0;
      const shakeX = Math.sin(t * 52) * 0.16 * shakeEnv;
      const shakeY = Math.cos(t * 47) * 0.12 * shakeEnv;

      // Dynamic FOV kick through the dive & shatter
      const targetFov = 46 + Math.sin(diveT * Math.PI) * 16 - landT * 2;
      camera.fov += (targetFov - camera.fov) * 0.08;
      camera.updateProjectionMatrix();

      camera.position.set(
        pointerX * 0.55 + shakeX,
        0.2 + pointerY * 0.35 + shakeY,
        8.8 - diveT * 2.6 + landT * 2.4
      );
      camera.lookAt(0, 0.05, 0);

      // 4. REAL 3D ASTRONAUT MOTION:
      //    Phase 1 (0..0.45): Tumbles forward from deep inside the cobalt tunnel
      //    Phase 2 (0.45..0.62): Bursts OUT through the shattering glass pane!
      //    Phase 3 (0.62..1.0): Lands upright gently, floats & responds to mouse/drag!
      const astroScale = isMobile ? 0.82 : 1.0;
      const startZ = -13.5;
      const burstZ = 2.6;
      const landZ = 1.65;

      let astroZ = THREE.MathUtils.lerp(startZ, burstZ, easeInOutCubic(range(smoothedP, 0.02, 0.54)));
      astroZ = THREE.MathUtils.lerp(astroZ, landZ, landT);

      const astroY =
        THREE.MathUtils.lerp(-0.4, 0.35, range(smoothedP, 0.25, 0.56)) * (1 - landT) +
        (isMobile ? -0.62 : -0.58) * landT +
        Math.sin(t * 1.4) * 0.08;

      const tumbleX = (1 - landT) * (Math.sin(smoothedP * 7.2) * 0.65 - 0.35);
      const tumbleZ = (1 - landT) * (Math.sin(smoothedP * 5.6 + 1.0) * 0.55);
      const tumbleY = (1 - landT) * (smoothedP * Math.PI * 1.65);

      const hoverTiltY = landT * pointerX * 0.48 + dragRef.current.spinY;
      const hoverTiltX = landT * -pointerY * 0.22;

      astronautPivot.position.set(pointerX * 0.18 * landT, astroY, astroZ);
      astronautPivot.rotation.set(
        tumbleX + hoverTiltX,
        tumbleY + hoverTiltY,
        tumbleZ + Math.sin(t * 0.9) * 0.04 * landT
      );
      astronautPivot.scale.setScalar(astroScale);

      // Gentle glowing dot eyes inside dark visor once astronaut lands
      eyeMat.opacity = range(smoothedP, 0.72, 0.86) * (0.75 + 0.25 * Math.sin(t * 2.5));

      // Gentle dust rotation
      dust.rotation.y = t * 0.03 + smoothedP * 0.5;
      dustMat.opacity = 0.25 + landT * 0.4;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      wallTex.dispose();
      wallGeo.dispose();
      wallMat.dispose();
      archGeo.dispose();
      archMat.dispose();
      intactGlassGeo.dispose();
      intactGlassMat.dispose();
      shardShape.dispose();
      glassShardMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      eyeGeo.dispose();
      eyeMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <motion.section
      ref={sectionRef}
      style={{ backgroundColor: outerBg }}
      aria-label="Interactive 3D Astronaut portal transition"
      className={
        reducedMotion
          ? "relative z-20 h-[100svh] bg-[#141413]"
          : "relative z-20 h-[340vh] md:h-[430vh]"
      }
    >
      <div className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden touch-pan-y">
        {/* Framed Lusion-style monitor bezel around the cobalt portal before shatter */}
        <motion.div
          style={{ opacity: frameOpacity, scale: frameScale }}
          className="pointer-events-none absolute inset-x-[11%] inset-y-[12%] hidden flex-col items-center md:flex"
          aria-hidden="true"
        >
          <div className="h-full w-full rounded-[22px] border-[8px] border-[#141413] bg-[#0e26e8]/10 shadow-[0_32px_90px_rgba(17,45,255,0.22)] md:rounded-[28px] md:border-[12px]" />
          <div className="h-5 w-28 rounded-b-xl bg-gradient-to-b from-[#d9dad5] to-[#b5b7b2] opacity-80 md:h-7 md:w-36" />
        </motion.div>

        {/* Full-bleed WebGL Canvas (cobalt tunnel + shattering glass + real 3D Astronaut) */}
        <canvas
          ref={canvasRef}
          className="relative z-10 block h-full w-full cursor-grab active:cursor-grabbing"
          aria-hidden="true"
        />

        {/* Crisp white-cobalt impact flash when glass shatters */}
        <motion.div
          style={{ opacity: flashOpacity }}
          className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-b from-[#dce6ff] via-white to-[#b9ccff]"
          aria-hidden="true"
        />

        {/* Minimalist corner crosshairs (+) echoing Lusion's HUD */}
        <motion.div
          style={{ opacity: climaxOpacity }}
          className="pointer-events-none absolute inset-x-8 inset-y-12 z-20 hidden justify-between sm:flex md:inset-x-16 md:inset-y-16"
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
        </motion.div>

        {/* BEAT A — Opening whisper above the cobalt monitor */}
        <motion.div
          style={{ opacity: introOpacity, y: introY }}
          className="pointer-events-none absolute inset-x-0 top-10 z-20 flex flex-col items-center px-6 text-center md:top-12"
        >
          <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#112dff] sm:text-[11px]">
            Scroll to break through
          </span>
          {!modelLoaded && (
            <span className="font-mono-tech mt-1 text-[9px] uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              Loading 3D Astronaut…
            </span>
          )}
        </motion.div>

        {/* BEAT B — Climax "Let's work together!" behind/across the landed 3D Astronaut */}
        <motion.div
          style={{ opacity: climaxOpacity, y: climaxY }}
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-between px-6 pb-10 pt-20 text-center md:pb-12 md:pt-24"
        >
          <div>
            <span className="font-mono-tech mb-4 block text-[10px] uppercase tracking-[0.24em] text-white/60 sm:text-[11px]">
              Is your big idea ready to go wild?
            </span>
            <h2 className="text-[clamp(2.8rem,8.4vw,7.4rem)] font-light leading-[0.94] tracking-[-0.04em] text-white drop-shadow-[0_12px_40px_rgba(17,45,255,0.35)]">
              Let&apos;s work
              <br />
              <span className="font-display italic text-[#dce6ff]">
                together!
              </span>
            </h2>
          </div>

          <div className="flex flex-col items-center gap-3">
            <motion.span
              style={{ opacity: interactHintOpacity }}
              className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-white/45"
            >
              Drag to spin 3D Astronaut
            </motion.span>
            <a
              href="#contact"
              className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full bg-[#f2f2ef] px-6 py-3 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#141413] shadow-[0_12px_36px_rgba(0,0,0,0.45)] transition-transform duration-300 hover:scale-105"
            >
              <ArrowDown className="h-3.5 w-3.5" />
              Continue to Contact
              <ArrowDown className="h-3.5 w-3.5" />
            </a>
          </div>
        </motion.div>

        {/* Seamless bottom blend into #141413 ContactFooter */}
        <motion.div
          style={{ opacity: exitWash }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-44 bg-gradient-to-t from-[#141413] to-transparent"
          aria-hidden="true"
        />
      </div>
    </motion.section>
  );
}
