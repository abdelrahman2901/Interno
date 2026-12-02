import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SpotlightCard from "../react-bits/SpotlightCard";
import { getAvatarUrl } from "../../../Core/config";
import { getTrustedUserCount } from "../../../lib/stats";

gsap.registerPlugin(ScrollTrigger);

const TESTIMONIALS = [
  {
    quote: "Clean layout, fast filters — finally a fashion shop that feels calm.",
    name: "Mona R.",
  },
  {
    quote: "Wishlist and cart just work. Checkout took under a minute.",
    name: "Karim A.",
  },
  {
    quote: "The product photography and categories make browsing actually fun.",
    name: "Layla H.",
  },
];

const AVATARS = ["Sara M", "Omar K", "Nour E", "Yara T", "Hassan B", "Dina L"];

type Props = { reduceMotion: boolean };

export default function TrustedUsers({ reduceMotion }: Props) {
  const [count] = useState(() => getTrustedUserCount());
  const sectionRef = useRef<HTMLElement | null>(null);
  const countRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!sectionRef.current) return;
    let countTween: gsap.core.Tween | undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        sectionRef.current!.querySelectorAll("[data-trusted]"),
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            once: true,
            onEnter: () => {
              const el = countRef.current;
              if (!el) return;
              if (reduceMotion) {
                el.textContent = count.toLocaleString();
                return;
              }
              const obj = { v: 0 };
              countTween = gsap.to(obj, {
                v: count,
                duration: 1.5,
                ease: "power2.out",
                onUpdate: () => {
                  if (!countRef.current) return;
                  countRef.current.textContent =
                    Math.round(obj.v).toLocaleString();
                },
              });
            },
          },
        },
      );
    }, sectionRef);
    return () => {
      countTween?.kill();
      ctx.revert();
    };
  }, [count, reduceMotion]);

  return (
    <section className="landing-section" ref={sectionRef} id="trusted">
      <div className="landing-section-label">Community</div>
      <div className="trusted-row" data-trusted>
        <p className="trusted-count">
          Trusted by <span ref={countRef}>0</span>+ users
        </p>
        <div className="avatar-row" aria-hidden="true">
          {AVATARS.map((name) => (
            <img key={name} src={getAvatarUrl(name)} alt="" />
          ))}
        </div>
      </div>
      <div className="testimonials-grid">
        {TESTIMONIALS.map((t) => (
          <SpotlightCard
            key={t.name}
            className="landing-spotlight landing-quote-card"
            theme="light"
            spotlightColor="#8b6f5e"
            data-trusted
          >
            <p className="landing-quote">“{t.quote}”</p>
            <cite>{t.name}</cite>
          </SpotlightCard>
        ))}
      </div>
    </section>
  );
}
