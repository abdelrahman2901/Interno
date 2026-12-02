import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import Preloader from "../../Components/landing/Preloader";
import LandingHero from "../../Components/landing/LandingHero";
import OnboardingSteps from "../../Components/landing/OnboardingSteps";
import StatsSection from "../../Components/landing/StatsSection";
import TrustedUsers from "../../Components/landing/TrustedUsers";
import FeaturesSection from "../../Components/landing/FeaturesSection";
import FinalCta from "../../Components/landing/FinalCta";
import "../../Components/landing/landing.css";
import { prefetchAppData, setOnboarded } from "../../../lib/prefetch";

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
      setProgress((p) => Math.min(92, p + Math.random() * 8 + 2));
    }, 220);

    prefetchAppData({ minMs: 1800, timeoutMs: 8000 })
      .catch(() => undefined)
      .finally(() => {
        if (cancelled) return;
        window.clearInterval(tick);
        setProgress(100);
        window.setTimeout(() => setShowPreloader(false), 200);
      });

    return () => {
      cancelled = true;
      window.clearInterval(tick);
    };
  }, []);

  const enterApp = useCallback(() => {
    setOnboarded(true);
    const root = document.querySelector(".landing-page");
    if (!root || reduceMotion) {
      navigate("/Home");
      return;
    }
    gsap.to(root, {
      opacity: 0,
      y: -18,
      duration: 0.45,
      ease: "power2.in",
      onComplete: () => navigate("/Home"),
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
