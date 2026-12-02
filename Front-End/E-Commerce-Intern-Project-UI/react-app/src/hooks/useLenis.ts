import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;

/** Pause document smooth-scroll (e.g. while a full-screen overlay is open). */
export function stopLenis() {
  lenisInstance?.stop();
}

/** Resume document smooth-scroll. */
export function startLenis() {
  lenisInstance?.start();
}

/**
 * Smooth scroll via Lenis, driven by GSAP's ticker and wired to ScrollTrigger.
 * Skips when prefers-reduced-motion is set.
 */
export function useLenis(enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
    });
    lenisInstance = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      if (lenisInstance === lenis) lenisInstance = null;
    };
  }, [enabled]);
}
