"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface LusionRibbon3DProps {
  /** Wrapper element spanning the sections where the 3D ribbon flows */
  zoneRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Builds a flat-beveled, twisting 3D ribbon mesh along a smooth spline.
 * Using a stadium/lens cross-section gives glossy curved edges that catch
 * studio specular highlights exactly like Lusion's cobalt scroll ribbon.
 */
function buildSculptedRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  lengthSegments: number,
  radialSegments: number,
  baseHalfWidth: number,
  baseThickness: number,
  totalTwists: number
): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const centerPts: number[] = [];
  const indices: number[] = [];

  const points = curve.getSpacedPoints(lengthSegments);
  const tangents: THREE.Vector3[] = [];
  for (let i = 0; i <= lengthSegments; i++) {
    tangents.push(curve.getTangentAt(i / lengthSegments).normalize());
  }

  // Parallel-transport frame avoids sudden Frenet flips on inflection points
  const nFrames: THREE.Vector3[] = [];
  const bFrames: THREE.Vector3[] = [];

  const initT = tangents[0];
  const worldZ = new THREE.Vector3(0, 0, 1);
  let refUp = new THREE.Vector3().crossVectors(worldZ, initT);
  if (refUp.lengthSq() < 0.001) {
    refUp = new THREE.Vector3(0, 1, 0);
  }
  refUp.normalize();
  const initB = new THREE.Vector3().crossVectors(initT, refUp).normalize();
  nFrames.push(refUp);
  bFrames.push(initB);

  const q = new THREE.Quaternion();
  for (let i = 1; i <= lengthSegments; i++) {
    const prevT = tangents[i - 1];
    const currT = tangents[i];
    const prevN = nFrames[i - 1].clone();
    q.setFromUnitVectors(prevT, currT);
    prevN.applyQuaternion(q).normalize();
    const currB = new THREE.Vector3().crossVectors(currT, prevN).normalize();
    nFrames.push(prevN);
    bFrames.push(currB);
  }

  const localPos = new THREE.Vector3();
  const localNorm = new THREE.Vector3();

  for (let i = 0; i <= lengthSegments; i++) {
    const u = i / lengthSegments;
    const center = points[i];

    // Smooth artistic twist along the spline so studio light rolls across the ribbon
    const twist =
      u * Math.PI * 2 * totalTwists + Math.sin(u * Math.PI * 3.2) * 0.65;
    const cosT = Math.cos(twist);
    const sinT = Math.sin(twist);

    const side = new THREE.Vector3()
      .addScaledVector(nFrames[i], cosT)
      .addScaledVector(bFrames[i], sinT)
      .normalize();
    const face = new THREE.Vector3()
      .addScaledVector(nFrames[i], -sinT)
      .addScaledVector(bFrames[i], cosT)
      .normalize();

    // Subtle breathing width variation down the scroll journey
    const widthPulse = 1 + 0.18 * Math.sin(u * Math.PI * 5.0 + 0.4);
    const halfW = baseHalfWidth * widthPulse;
    const halfH = baseThickness * (0.9 + 0.15 * Math.cos(u * Math.PI * 4.0));

    for (let j = 0; j <= radialSegments; j++) {
      const v = j / radialSegments;
      const theta = v * Math.PI * 2;
      const c = Math.cos(theta);
      const s = Math.sin(theta);

      // Rounded superellipse cross-section: flat sculptural ribbon with soft beveled edges
      const sx = Math.sign(c) * Math.pow(Math.abs(c), 0.72) * halfW;
      const sy = Math.sign(s) * Math.pow(Math.abs(s), 0.9) * halfH;

      localPos
        .copy(center)
        .addScaledVector(side, sx)
        .addScaledVector(face, sy);

      // Analytical normal approximation for clean specular roll
      const nx = (c / Math.max(halfW, 0.001)) * 1.1;
      const ny = (s / Math.max(halfH, 0.001)) * 0.7;
      localNorm
        .set(0, 0, 0)
        .addScaledVector(side, nx)
        .addScaledVector(face, ny)
        .normalize();

      positions.push(localPos.x, localPos.y, localPos.z);
      normals.push(localNorm.x, localNorm.y, localNorm.z);
      uvs.push(u, v);
      centerPts.push(center.x, center.y, center.z);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < lengthSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute(
    "aCenter",
    new THREE.Float32BufferAttribute(centerPts, 3)
  );
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();

  return geometry;
}

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 aCenter;

  uniform float uProgress;
  uniform float uTime;

  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec2 vUv;
  varying float vTipFade;

  void main() {
    vUv = uv;

    // Taper smoothly down to a sculpted rounded liquid tip right at uProgress
    float distAhead = uv.x - uProgress;
    float headTaper = 1.0 - smoothstep(-0.075, 0.002, distAhead);
    // Gentle entrance taper right off the left edge
    float tailTaper = smoothstep(0.0, 0.025, uv.x);
    float scale = max(0.0001, headTaper * tailTaper);

    // Subtle living silk undulation
    vec3 offset = position - aCenter;
    vec3 centerMod = aCenter;
    centerMod.x += sin(uv.x * 16.0 + uTime * 0.55) * 0.045 * smoothstep(0.0, 0.1, uv.x);
    centerMod.z += cos(uv.x * 12.0 + uTime * 0.45) * 0.06;

    vec3 finalPos = centerMod + offset * scale;

    vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
    vViewPos = -mvPosition.xyz;
    vNormalView = normalize(normalMatrix * normal);
    vTipFade = 1.0 - smoothstep(-0.012, 0.004, distAhead);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uProgress;
  uniform float uZoneOpacity;

  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying vec2 vUv;
  varying float vTipFade;

  void main() {
    if (vUv.x > uProgress + 0.006 || vTipFade <= 0.01) discard;

    vec3 N = normalize(gl_FrontFacing ? vNormalView : -vNormalView);
    vec3 V = normalize(vViewPos);

    // Two studio softbox directional lights + crisp rim highlight
    vec3 L1 = normalize(vec3(0.55, 0.8, 0.72));
    vec3 L2 = normalize(vec3(-0.75, -0.25, 0.55));
    vec3 H1 = normalize(L1 + V);
    vec3 H2 = normalize(L2 + V);

    float diff1 = max(dot(N, L1), 0.0);
    float diff2 = max(dot(N, L2), 0.0);
    float spec1 = pow(max(dot(N, H1), 0.0), 42.0);
    float spec2 = pow(max(dot(N, H2), 0.0), 22.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

    // Signature Lusion royal cobalt palette tuned for gallery alabaster (#F2F2EF)
    vec3 deepCobalt = vec3(0.028, 0.075, 0.56);     // rich shadow fold
    vec3 coreCobalt = vec3(0.06, 0.17, 0.96);       // vibrant electric blue
    vec3 brightSapphire = vec3(0.28, 0.44, 1.0);    // bounced side fill
    vec3 sheen = vec3(0.84, 0.89, 1.0);             // satin-gloss studio highlight

    // Subtle striped architectural micro-sheen running along the ribbon length
    float stripe = 0.5 + 0.5 * cos(vUv.y * 6.28318 * 2.0);
    vec3 baseColor = mix(deepCobalt, coreCobalt, 0.25 + diff1 * 0.75);
    baseColor = mix(baseColor, brightSapphire, diff2 * 0.32 + fresnel * 0.42);
    baseColor += vec3(0.015, 0.03, 0.08) * stripe;

    // Satin-gloss specular reflection
    vec3 color = baseColor + sheen * (spec1 * 0.62 + spec2 * 0.2);

    float alpha = vTipFade * uZoneOpacity * 0.96;
    gl_FragColor = vec4(color, alpha);
  }
`;

export function LusionRibbon3D({ zoneRef }: LusionRibbon3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const zone = zoneRef.current;
    if (!canvas || !zone) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return; // Graceful fallback if WebGL is unavailable
    }

    const isMobile = window.innerWidth < 768;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2)
    );
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );
    camera.position.set(0, 0, 18);

    // Build a continuous vertical 3D spline matched to actual viewport width
    // so the ribbon sweeps visibly edge-to-edge on portrait smartphones AND desktops.
    const WORLD_HEIGHT = 56;
    const halfFrustumH =
      Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const halfFrustumW = halfFrustumH * camera.aspect;
    const xSpan = isMobile
      ? Math.max(2.6, Math.min(4.8, halfFrustumW * 1.15))
      : Math.max(8.5, Math.min(12.2, halfFrustumW * 1.08));

    // Sweeping choreography: enters boldly from the LEFT edge, glides across Studio,
    // arcs around Services, weaves behind Selected Work, loops by Why Us, dives toward Contact.
    const controlPts = [
      new THREE.Vector3(-xSpan * 1.15, 2.2, -1.8),
      new THREE.Vector3(-xSpan * 0.55, -2.5, 0.8),
      new THREE.Vector3(xSpan * 0.34, -6.4, -2.2),
      new THREE.Vector3(xSpan * 0.96, -10.8, 0.9),
      new THREE.Vector3(xSpan * 0.4, -16.5, -1.5),
      new THREE.Vector3(-xSpan * 0.68, -21.2, 1.2),
      new THREE.Vector3(-xSpan * 1.0, -27.4, -1.6),
      new THREE.Vector3(-xSpan * 0.12, -32.8, 0.7),
      new THREE.Vector3(xSpan * 0.85, -37.2, -1.4),
      new THREE.Vector3(xSpan * 0.6, -43.5, 1.1),
      new THREE.Vector3(-xSpan * 0.35, -48.2, -1.2),
      new THREE.Vector3(-xSpan * 0.82, -53.2, 0.4),
      new THREE.Vector3(-xSpan * 0.05, -WORLD_HEIGHT - 2.5, -1.5),
    ];

    const curve = new THREE.CatmullRomCurve3(controlPts, false, "catmullrom", 0.55);

    const geometry = buildSculptedRibbonGeometry(
      curve,
      isMobile ? 260 : 480,
      isMobile ? 14 : 24,
      isMobile ? 0.48 : 1.05,
      isMobile ? 0.11 : 0.19,
      isMobile ? 2.1 : 2.8
    );

    const uniforms = {
      uProgress: { value: reducedMotion ? 0.85 : 0.01 },
      uTime: { value: 0 },
      uZoneOpacity: { value: 0 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: true,
      side: THREE.DoubleSide,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let rafId = 0;
    let currentProgress = reducedMotion ? 0.85 : 0;
    let targetProgress = reducedMotion ? 0.85 : 0;
    let currentCamY = 0;
    let targetCamY = 0;
    let currentOpacity = 0;
    let targetOpacity = 0;
    let startTime = performance.now();
    let lost = false;

    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // Skip tiny mobile URL-bar height shifts to prevent WebGL stutter while scrolling
      if (w === lastW && Math.abs(h - lastH) < 120) return;
      lastW = w;
      lastH = h;
      const mobileNow = w < 768;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, mobileNow ? 1.5 : 2)
      );
      renderer.setSize(w, h, false);
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      lost = true;
    };
    const handleContextRestored = () => {
      lost = false;
    };

    window.addEventListener("resize", handleResize);
    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);

    const computeScrollTargets = () => {
      const rect = zone.getBoundingClientRect();
      const vh = window.innerHeight;
      const zoneHeight = Math.max(rect.height, 1);

      // Start appearing as soon as the zone enters the lower half of viewport
      const entered = vh * 0.88 - rect.top;
      const raw = entered / (zoneHeight + vh * 0.12);
      const clamped = Math.max(0, Math.min(1, raw));

      // Lead slightly ahead of camera so the glowing cobalt tip draws dynamically in view
      targetProgress = reducedMotion ? 0.85 : Math.min(1, clamped * 1.03 + 0.02);

      // Keep camera smoothly gliding vertically down the 3D ribbon spline
      const camRatio = Math.max(0, Math.min(1, -rect.top / Math.max(zoneHeight - vh * 0.35, 1)));
      targetCamY = -camRatio * (WORLD_HEIGHT - 12) - 4.0;

      // Fade in smoothly exiting the Hero and fade slightly as entering the dark Contact footer
      const fadeIn = Math.max(0, Math.min(1, (vh * 0.95 - rect.top) / (vh * 0.45)));
      const fadeOut = Math.max(0, Math.min(1, (rect.bottom - vh * 0.05) / (vh * 0.45)));
      targetOpacity = fadeIn * fadeOut;
    };

    const renderLoop = (now: number) => {
      rafId = requestAnimationFrame(renderLoop);
      if (lost) return;

      computeScrollTargets();

      const ease = reducedMotion ? 1 : 0.085;
      currentProgress += (targetProgress - currentProgress) * ease;
      currentCamY += (targetCamY - currentCamY) * ease;
      currentOpacity += (targetOpacity - currentOpacity) * 0.12;

      uniforms.uProgress.value = currentProgress;
      uniforms.uTime.value = reducedMotion ? 0 : (now - startTime) * 0.001;
      uniforms.uZoneOpacity.value = currentOpacity;

      camera.position.y = currentCamY;
      // Subtle horizontal breathing parallax tied to scroll progress
      camera.position.x = Math.sin(currentProgress * Math.PI * 2) * 0.45;
      camera.lookAt(0, currentCamY - 0.8, 0);

      // Skip draw work completely when invisible (e.g. while at the very top of Hero)
      if (currentOpacity > 0.005) {
        renderer.render(scene, camera);
      } else {
        renderer.clear();
      }
    };

    computeScrollTargets();
    currentCamY = targetCamY;
    rafId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [zoneRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] h-full w-full"
    />
  );
}
