"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import gsap from "gsap";
import siteConfig from "@/lib/siteConfig";
import CinematicLayer from "@/components/CinematicLayer/CinematicLayer";
import styles from "./VideoIntro.module.css";

export default function VideoIntro() {
  const { badge, firstName, heroName, role, stack, actions, video } = siteConfig;
  const displayName = heroName || firstName;

  const rootRef = useRef(null);
  const videoRef = useRef(null);

  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [ready, setReady] = useState(false);

  // ── Unmute audio safely with user gesture ───────────────────────
  const enableAudio = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = false;
    v.play().catch(() => {});
    setMuted(false);
    setHasInteracted(true);
  }, []);

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.muted) {
      enableAudio();
    } else {
      v.muted = true;
      setMuted(true);
    }
  }, [enableAudio]);

  // ── Play / pause ────────────────────────────────────────────────
  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  }, []);

  // ── Smooth scroll to next section ───────────────────────────────
  const scrollNext = useCallback(() => {
    const hero = rootRef.current;
    const next = hero?.nextElementSibling;
    if (next) {
      next.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: window.innerHeight, behavior: "smooth" });
    }
  }, []);

  // ── Smooth scroll to a given anchor ─────────────────────────────
  const scrollTo = useCallback((e, href) => {
    if (!href || !href.startsWith("#")) return;
    e.preventDefault();
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  // ── Start video (muted first to guarantee autoplay) ─────────────
  useEffect(() => {
    console.log("VideoIntro mounted");
    requestMicrophone(); // Request microphone permission on mount
    const v = videoRef.current;
    if (!v) return;

    // Start playback muted (ensures 100% autoplay success across all browsers)
    v.muted = true;
    v.play().catch(() => {});

    // Try unmuting immediately; if allowed by browser MEI score, enable audio
    const testUnmute = async () => {
      try {
        v.muted = false;
        await v.play();
        setMuted(false);
        setHasInteracted(true);
      } catch {
        // Autoplay policy prevented immediate unmuting — revert to muted without throwing
        v.muted = true;
        setMuted(true);
      }
    };
    testUnmute();

    // Auto-unmute on first user gesture anywhere on the window
    const onFirstUserAction = () => {
      if (v && v.muted) {
        v.muted = false;
        v.play().catch(() => {});
        setMuted(false);
        setHasInteracted(true);
      }
      removeListeners();
    };

    const removeListeners = () => {
      window.removeEventListener("pointerdown", onFirstUserAction);
      window.removeEventListener("touchstart", onFirstUserAction);
      window.removeEventListener("keydown", onFirstUserAction);
      window.removeEventListener("scroll", onFirstUserAction);
    };

    window.addEventListener("pointerdown", onFirstUserAction, { once: true });
    window.addEventListener("touchstart", onFirstUserAction, { once: true });
    window.addEventListener("keydown", onFirstUserAction, { once: true });
    window.addEventListener("scroll", onFirstUserAction, { once: true });

    return () => removeListeners();
  }, []);

  // ── GSAP cinematic entrance ─────────────────────────────────────
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      gsap.to(`.${styles.stage}`, {
        opacity: 1,
        duration: 1.6,
        ease: "power2.out",
        onStart: () => setReady(true),
      });

      if (prefersReduced) return;

      const tl = gsap.timeline({ delay: 0.5 });
      tl.from(`.${styles.badge}`, { y: 20, opacity: 0, duration: 1, ease: "power3.out" })
        .from(`.${styles.line}`, { yPercent: 120, opacity: 0, duration: 1.3, ease: "expo.out" }, "-=0.6")
        .from(`.${styles.role}`, { y: 20, opacity: 0, duration: 1, ease: "power3.out" }, "-=0.85")
        .from(`.${styles.chip}`, { y: 16, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.08 }, "-=0.7")
        .from(`.${styles.actions}`, { y: 16, opacity: 0, duration: 0.9, ease: "power3.out" }, "-=0.55")
        .from(`.${styles.controls}`, { y: 16, opacity: 0, duration: 0.9, ease: "power3.out" }, "-=0.7")
        .from(`.${styles.scroll}`, { opacity: 0, duration: 1, ease: "power2.out" }, "-=0.5");
    }, rootRef);

    return () => ctx.revert();
  }, []);

const requestMicrophone = useCallback(async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
    });

    console.log("Microphone permission granted");

    // Keep the stream if you need it later.
    // stream.getTracks().forEach(track => track.stop());

    return stream;
  } catch (error) {
    console.error("Microphone permission denied:", error);
    return null;
  }
}, []);

  return (
    <section ref={rootRef} className={styles.hero}>
      <div className={styles.sticky}>
        <div className={styles.stage}>
          {/* Main full-bleed video */}
          <video
            ref={videoRef}
            className={styles.video}
            src={video.src}
            poster={video.poster || undefined}
            autoPlay
            muted
            // loop
            playsInline
            preload="auto"
            onCanPlay={() => setReady(true)}
          />

          {/* Cinematic Three.js particle overlay */}
          <CinematicLayer />

          {/* Gradient overlays */}
          <div className={styles.grain} aria-hidden="true" />
          <div className={styles.vignette} aria-hidden="true" />
          <div className={styles.gradient} aria-hidden="true" />

          {/* Landing content */}
          <div className={styles.content}>
            {badge && (
              <span className={styles.badge}>
                <span className={styles.badgeDot} aria-hidden="true" />
                {badge}
              </span>
            )}

            <h1 className={styles.name}>
              <span className={styles.lineWrap}>
                <span className={styles.line}>{displayName}</span>
              </span>
            </h1>

            <p className={styles.role}>{role}</p>

            {stack?.length > 0 && (
              <ul className={styles.stack} aria-label="Tech stack">
                {stack.map((item) => (
                  <li className={styles.chip} key={item}>
                    {item}
                  </li>
                ))}
              </ul>
            )}

            <div className={styles.actions}>
              <a
                className={styles.btnPrimary}
                href={actions.projects.href}
                onClick={(e) => scrollTo(e, actions.projects.href)}
              >
                {actions.projects.label}
              </a>
              <a
                className={styles.btnGhost}
                href={actions.github.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {actions.github.label}
                <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
                  <path
                    d="M7 17L17 7M9 7h8v8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </div>
          </div>

          {/* Glass controls */}
          <div className={styles.controls}>
            <button
              type="button"
              className={styles.glassBtn}
              onClick={togglePlay}
              aria-label={playing ? "Pause video" : "Play video"}
            >
              {playing ? <PauseIcon /> : <PlayIcon />}
            </button>

            <button
              type="button"
              className={styles.glassBtn}
              onClick={toggleMute}
              aria-label={muted ? "Unmute video" : "Mute video"}
            >
              {muted ? <MutedIcon /> : <SoundIcon />}
            </button>

            {/* Tap-for-sound badge */}
            {muted && (
              <button
                type="button"
                className={`${styles.soundHint} ${styles.soundHintShow}`}
                onClick={enableAudio}
              >
                <span className={styles.soundPulse} />
                🔊 Click to enable voice
              </button>
            )}
          </div>

          {/* Scroll indicator */}
          <button
            type="button"
            className={styles.scroll}
            onClick={scrollNext}
            aria-label="Scroll to next section"
          >
            <span className={styles.scrollLabel}>Scroll</span>
            <span className={styles.scrollLine}>
              <span className={styles.scrollPulse} />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M8 5v14l11-7z" fill="currentColor" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor" />
    </svg>
  );
}
function SoundIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M4 9v6h4l5 5V4L8 9H4z" fill="currentColor" />
      <path
        d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8 8 0 0 1 0 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
function MutedIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M4 9v6h4l5 5V4L8 9H4z" fill="currentColor" />
      <path
        d="M16 9l5 5M21 9l-5 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}