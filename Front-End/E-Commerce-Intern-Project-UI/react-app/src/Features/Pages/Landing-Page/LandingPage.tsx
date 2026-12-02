import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Preloader from "../../Components/landing/Preloader";
import LandingHero from "../../Components/landing/LandingHero";
import OnboardingSteps from "../../Components/landing/OnboardingSteps";
import StatsSection from "../../Components/landing/StatsSection";
import TrustedUsers from "../../Components/landing/TrustedUsers";
import FeaturesSection from "../../Components/landing/FeaturesSection";
import FinalCta from "../../Components/landing/FinalCta";
import { setOnboarded } from "../../../lib/onboarding";
import "../../Components/landing/landing.css";

gsap.registerPlugin(ScrollTrigger);

/** Dedicated landing/onboarding page — no prefetch; Home loads its own APIs after redirect. */
export default function LandingPage() {
  const navigate = useNavigate();
  const [showPreloader, setShowPreloader] = useState(true);
  const [preloaderMounted, setPreloaderMounted] = useState(true);
  const [progress, setProgress] = useState(8);

  const reduceMotion = useMemo(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  useEffect(() => {
    let cancelled = false;
    const tick = window.setInterval(() => {
      setProgress((p) => Math.min(92, p + Math.random() * 10 + 3));
    }, 180);

    const finish = window.setTimeout(() => {
      if (cancelled) return;
      window.clearInterval(tick);
      setProgress(100);
      window.setTimeout(() => setShowPreloader(false), 150);
    }, 1800);

    return () => {
      cancelled = true;
      window.clearInterval(tick);
      window.clearTimeout(finish);
    };
  }, []);

  const enterApp = useCallback(() => {
    setOnboarded(true);
    ScrollTrigger.getAll().forEach((t) => t.kill());

    const root = document.querySelector(".landing-page");
    if (!root || reduceMotion) {
      navigate("/Home", { replace: true });
      return;
    }

    gsap.to(root, {
      opacity: 0,
      y: -12,
      duration: 0.35,
      ease: "power2.in",
      onComplete: () => navigate("/Home", { replace: true }),
    });
  }, [navigate, reduceMotion]);

  const hidePreloader = useCallback(() => setPreloaderMounted(false), []);

  const scrollToOnboarding = () => {
    document.getElementById("onboarding")?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <div className="landing-page">
      {preloaderMounted && (
        <Preloader
          progress={progress}
          visible={showPreloader}
          onReadyToHide={hidePreloader}
        />
      )}

      <button type="button" className="landing-skip" onClick={enterApp}>
        Skip
      </button>

      <LandingHero
        onGetStarted={scrollToOnboarding}
        reduceMotion={reduceMotion}
      />
      <OnboardingSteps reduceMotion={reduceMotion} onSkip={enterApp} />
      <StatsSection reduceMotion={reduceMotion} />
      <TrustedUsers reduceMotion={reduceMotion} />
      <FeaturesSection reduceMotion={reduceMotion} />
      <FinalCta reduceMotion={reduceMotion} onEnterApp={enterApp} />
    </div>
  );
}
