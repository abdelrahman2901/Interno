import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  reduceMotion: boolean;
  onEnterApp: () => void;
};

export default function FinalCta({ reduceMotion, onEnterApp }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!sectionRef.current || reduceMotion) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        sectionRef.current!.children,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 85%",
            once: true,
          },
        },
      );
    }, sectionRef);
    return () => ctx.revert();
  }, [reduceMotion]);

  return (
    <section className="landing-final" ref={sectionRef} id="enter-app">
      <h2>Ready when you are</h2>
      <p>Step into the storefront — collections, cart, and account are waiting.</p>
      <button
        type="button"
        className="landing-btn landing-btn-primary"
        onClick={onEnterApp}
      >
        Go to Interno
      </button>
    </section>
  );
}
