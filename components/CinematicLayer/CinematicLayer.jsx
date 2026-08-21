"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import siteConfig from "@/lib/siteConfig";

/**
 * CinematicLayer
 * A transparent, GPU-friendly Three.js overlay of warm bokeh particles.
 * - Particles are positioned around the perimeter to keep the speaker's face and focal area 100% clear.
 * - Masked center to ensure zero sparkle occlusion over the speaker in the video.
 * - Additive blending + soft radial sprite => dreamy atmospheric glow.
 */
export default function CinematicLayer({
  count = siteConfig.particles.count || 60,
  colors = siteConfig.particles.colors,
}) {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = mount.clientWidth || window.innerWidth;
    let height = mount.clientHeight || window.innerHeight;

    // ── Renderer (transparent, DPR-capped for performance) ──────────
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "default",
        failIfMajorPerformanceCaveat: false,
      });
    } catch (err) {
      if (typeof console !== "undefined") {
        console.warn("CinematicLayer: WebGL unavailable, skipping particles.", err);
      }
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const canvas = renderer.domElement;
    let running = true;
    let raf = 0;

    const onContextLost = (e) => {
      e.preventDefault();
      running = false;
      cancelAnimationFrame(raf);
    };
    canvas.addEventListener("webglcontextlost", onContextLost, false);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    camera.position.z = 28;

    // ── Soft radial sprite (drawn once on a canvas) ─────────────────
    const makeGlowTexture = () => {
      const s = 128;
      const cv = document.createElement("canvas");
      cv.width = cv.height = s;
      const ctx = cv.getContext("2d");
      const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0.0, "rgba(255,255,255,1)");
      g.addColorStop(0.2, "rgba(255,255,255,0.85)");
      g.addColorStop(0.5, "rgba(255,255,255,0.25)");
      g.addColorStop(1.0, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };
    const sprite = makeGlowTexture();
  

    // ── Geometry: positions, colors, per-particle phase/size ────────
    const palette = colors.map((c) => new THREE.Color(c));
    const positions = new Float32Array(count * 3);
    const colorArr = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const base = new Float32Array(count * 3);
    const phase = new Float32Array(count);
    const speed = new Float32Array(count);
    const amp = new Float32Array(count);

    const spread = { x: 50, y: 32, z: 24 };

    for (let i = 0; i < count; i++) {
      let x, y, z;
      // Guarantee particles spawn in perimeter zones and never in the face/speaker center
      let attempts = 0;
      do {
        x = (Math.random() - 0.5) * spread.x;
        y = (Math.random() - 0.5) * spread.y;
        z = (Math.random() - 0.5) * spread.z;
        attempts++;
      } while (
        attempts < 30 &&
        Math.abs(x) < 14 && // Keep at least 14 units horizontal distance from center
        y > -10 && // Keep clear of face & upper body
        y < 15
      );

      base[i * 3] = x;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = z;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const col = palette[(Math.random() * palette.length) | 0];
      const white = Math.random() > 0.85;
      const c = white ? new THREE.Color("#ffffff") : col;
      colorArr[i * 3] = c.r;
      colorArr[i * 3 + 1] = c.g;
      colorArr[i * 3 + 2] = c.b;

      const depth = (z + spread.z / 2) / spread.z;
      sizes[i] = 5 + depth * 18 + Math.random() * 5;

      phase[i] = Math.random() * Math.PI * 2;
      speed[i] = 0.06 + Math.random() * 0.18;
      amp[i] = 0.4 + Math.random() * 1.2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colorArr, 3));
    geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

    // ── Shader material: size attenuation + soft sprite + additive ──
    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTexture: { value: sprite },
        uOpacity: { value: 0.0 },
      },
      vertexShader: /* glsl */ `
        attribute float size;
        varying vec3 vColor;
        void main() {
          vColor = color;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * (300.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uTexture;
        uniform float uOpacity;
        varying vec3 vColor;
        void main() {
          vec4 tex = texture2D(uTexture, gl_PointCoord);
          gl_FragColor = vec4(vColor, tex.a * uOpacity);
        }
      `,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // ── Mouse parallax (smoothed) ───────────────────────────────────
    const mouse = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const onPointer = (e) => {
      const t = e.touches ? e.touches[0] : e;
      mouse.x = (t.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = (t.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    // ── Resize ──────────────────────────────────────────────────────
    const onResize = () => {
      width = mount.clientWidth || window.innerWidth;
      height = mount.clientHeight || window.innerHeight;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", onResize);

    // ── Animation loop ──────────────────────────────────────────────
    const clock = new THREE.Clock();
    const posAttr = geometry.attributes.position;

    const tick = () => {
      if (!running) return;
      raf = requestAnimationFrame(tick);

      const t = clock.getElapsedTime();

      // Fade in the ambient field
      if (material.uniforms.uOpacity.value < 0.8) {
        material.uniforms.uOpacity.value = Math.min(
          0.8,
          material.uniforms.uOpacity.value + 0.012
        );
      }

      // Gentle drift for ambient particles
      if (!prefersReduced) {
        const arr = posAttr.array;
        for (let i = 0; i < count; i++) {
          const ix = i * 3;
          const ph = phase[i] + t * speed[i];
          arr[ix] = base[ix] + Math.sin(ph) * amp[i];
          arr[ix + 1] = base[ix + 1] + Math.cos(ph * 0.8) * amp[i] * 0.7;
          arr[ix + 2] = base[ix + 2] + Math.sin(ph * 0.5) * amp[i] * 0.5;
        }
        posAttr.needsUpdate = true;
        points.rotation.y = Math.sin(t * 0.04) * 0.05;
      }

      // Smoothed parallax
      target.x += (mouse.x - target.x) * 0.03;
      target.y += (mouse.y - target.y) * 0.03;
      camera.position.x = target.x * 2.5;
      camera.position.y = -target.y * 1.8;
      camera.lookAt(scene.position);

      renderer.render(scene, camera);
    };
    tick();

    // Pause when tab hidden
    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        clock.getDelta();
        tick();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    // Pause when hero is scrolled out of view
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && document.visibilityState === "visible") {
          if (!running) {
            running = true;
            clock.getDelta();
            tick();
          }
        } else {
          running = false;
          cancelAnimationFrame(raf);
        }
      },
      { threshold: 0.02 }
    );
    io.observe(mount);

    // ── Cleanup / dispose ───────────────────────────────────────────
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      geometry.dispose();
      material.dispose();
      sprite.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, [count, colors]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 2,
        WebkitMaskImage:
          "radial-gradient(ellipse 60% 70% at 50% 38%, transparent 0%, transparent 35%, rgba(0,0,0,0.4) 60%, black 85%)",
        maskImage:
          "radial-gradient(ellipse 60% 70% at 50% 38%, transparent 0%, transparent 35%, rgba(0,0,0,0.4) 60%, black 85%)",
      }}
    />
  );
}
