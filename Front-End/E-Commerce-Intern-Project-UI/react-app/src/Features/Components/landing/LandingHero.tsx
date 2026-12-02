import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  onGetStarted: () => void;
  reduceMotion: boolean;
};

export default function LandingHero({ onGetStarted, reduceMotion }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!sectionRef.current || reduceMotion) return;
    const ctx = gsap.context(() => {
      const words = sectionRef.current!.querySelectorAll("[data-reveal]");
      gsap.fromTo(
        words,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: "power3.out",
          delay: 0.1,
        },
      );
      if (bgRef.current) {
        gsap.to(bgRef.current, {
          yPercent: 12,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }, sectionRef);
    return () => ctx.revert();
  }, [reduceMotion]);

  return (
    <section className="landing-hero" ref={sectionRef} id="landing-hero">
      <div className="landing-hero-bg" ref={bgRef} aria-hidden="true" />
      <div className="landing-hero-inner">
        <p className="landing-brand" data-reveal>
          Interno
        </p>
        <h1 data-reveal>Fashion that feels curated, not crowded.</h1>
        <p data-reveal>
          Discover premium pieces, smooth checkout, and a storefront built for
          the way you actually shop.
        </p>
        <div className="landing-hero-actions" data-reveal>
          <button
            type="button"
            className="landing-btn landing-btn-primary"
            onClick={onGetStarted}
          >
            Get Started
          </button>
          <a href="#onboarding" className="landing-btn landing-btn-ghost">
            See how it works
          </a>
        </div>
      </div>
    </section>
  );
}
