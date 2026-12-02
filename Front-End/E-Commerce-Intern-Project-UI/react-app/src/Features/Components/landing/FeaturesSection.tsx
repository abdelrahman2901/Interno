import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Filter, Heart, ShieldCheck, Shirt, Smartphone, Zap } from "lucide-react";
import SpotlightCard from "../react-bits/SpotlightCard";

gsap.registerPlugin(ScrollTrigger);

const FEATURES = [
  {
    icon: Shirt,
    title: "Curated catalog",
    body: "Products, sizes, and colors organized the way shoppers expect.",
  },
  {
    icon: Filter,
    title: "Smart filters",
    body: "Narrow by category, price, and attributes without losing momentum.",
  },
  {
    icon: Heart,
    title: "Wishlist ready",
    body: "Save pieces across sessions and move them to cart when you are ready.",
  },
  {
    icon: Zap,
    title: "Fast gateway",
    body: "One API gateway keeps auth, catalog, and orders talking consistently.",
  },
  {
    icon: ShieldCheck,
    title: "Secure account",
    body: "Addresses, orders, and profile settings stay behind authenticated routes.",
  },
  {
    icon: Smartphone,
    title: "Mobile first",
    body: "Layouts stay usable from phone to desktop without a second redesign.",
  },
];

type Props = { reduceMotion: boolean };

export default function FeaturesSection({ reduceMotion }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!sectionRef.current || reduceMotion) {
      if (sectionRef.current) {
        sectionRef.current
          .querySelectorAll(".landing-feature-card")
          .forEach((el) => {
            (el as HTMLElement).style.opacity = "1";
          });
      }
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        sectionRef.current!.querySelectorAll(".landing-feature-card"),
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
            once: true,
          },
        },
      );
    }, sectionRef);
    return () => ctx.revert();
  }, [reduceMotion]);

  return (
    <section className="landing-section" ref={sectionRef} id="features">
      <div className="landing-section-label">Features</div>
      <h2>Built for browsing, buying, and coming back</h2>
      <p className="landing-section-lead">
        Spotlight cards follow your cursor — a quiet nod to the care we put into
        the shopping UI.
      </p>
      <div className="features-grid">
        {FEATURES.map((f) => {
          const Icon = f.icon;
          return (
            <SpotlightCard
              key={f.title}
              className="landing-spotlight landing-feature-card"
              theme="light"
              spotlightColor="#8b6f5e"
              intensity={0.25}
              proximity={100}
            >
              <Icon size={22} color="#8b6f5e" aria-hidden="true" />
              <h3 className="landing-feature-title">{f.title}</h3>
              <p className="landing-feature-body">{f.body}</p>
            </SpotlightCard>
          );
        })}
      </div>
    </section>
  );
}
