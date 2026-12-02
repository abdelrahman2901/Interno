import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ShoppingBag, Sparkles, Truck } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    icon: ShoppingBag,
    title: "Browse curated collections",
    body: "Interno surfaces fashion by category, size, and color so you find the right piece faster.",
  },
  {
    icon: Sparkles,
    title: "Save, cart, and checkout",
    body: "Wishlist favorites, build your cart, and pay with a flow that stays clear on every device.",
  },
  {
    icon: Truck,
    title: "Track orders with confidence",
    body: "Manage addresses, follow order status, and get notified when something important changes.",
  },
];

type Props = {
  reduceMotion: boolean;
  onSkip: () => void;
};

export default function OnboardingSteps({ reduceMotion, onSkip }: Props) {
  const [step, setStep] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!sectionRef.current || reduceMotion) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        sectionRef.current,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            once: true,
          },
        },
      );
    }, sectionRef);
    return () => ctx.revert();
  }, [reduceMotion]);

  useEffect(() => {
    if (!panelRef.current || reduceMotion) return;
    gsap.fromTo(
      panelRef.current,
      { opacity: 0, x: 24 },
      { opacity: 1, x: 0, duration: 0.4, ease: "power2.out" },
    );
  }, [step, reduceMotion]);

  const current = STEPS[step];
  const Icon = current.icon;

  return (
    <section
      className="landing-section"
      id="onboarding"
      ref={sectionRef}
      aria-labelledby="onboarding-title"
    >
      <div className="landing-section-label">Onboarding</div>
      <h2 id="onboarding-title">Three steps to shop Interno</h2>
      <p className="landing-section-lead">
        A short tour of what the storefront does — skip anytime.
      </p>

      <div
        className="onboard-panel"
        ref={panelRef}
        role="group"
        aria-roledescription="carousel"
        aria-label={`Step ${step + 1} of ${STEPS.length}`}
      >
        <div className="onboard-step-icon" aria-hidden="true">
          <Icon size={22} />
        </div>
        <h3 className="onboard-step-title">{current.title}</h3>
        <p className="onboard-step-body">{current.body}</p>
        <div className="onboard-nav">
          <button
            type="button"
            className="landing-btn landing-btn-ghost"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            Back
          </button>
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              className="landing-btn landing-btn-primary"
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              className="landing-btn landing-btn-primary"
              onClick={onSkip}
            >
              Continue
            </button>
          )}
          <button
            type="button"
            className="landing-btn landing-btn-ghost"
            onClick={onSkip}
          >
            Skip
          </button>
          <div className="onboard-progress" role="tablist" aria-label="Steps">
            {STEPS.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === step}
                aria-label={`Step ${i + 1}`}
                className={`onboard-dot ${i === step ? "active" : ""}`}
                onClick={() => setStep(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
