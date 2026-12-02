import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SpotlightCard from "../react-bits/SpotlightCard";
import { getStats, LandingStat } from "../../../lib/stats";

gsap.registerPlugin(ScrollTrigger);

type Props = { reduceMotion: boolean };

export default function StatsSection({ reduceMotion }: Props) {
  const [stats] = useState<LandingStat[]>(() => getStats());
  const sectionRef = useRef<HTMLElement | null>(null);
  const valuesRef = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    if (!sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        sectionRef.current!.querySelectorAll(".landing-stat-card"),
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 78%",
            once: true,
            onEnter: () => {
              if (reduceMotion) {
                valuesRef.current.forEach((el, i) => {
                  if (!el) return;
                  const s = stats[i];
                  el.textContent = `${s.value}${s.suffix ?? ""}`;
                });
                return;
              }
              valuesRef.current.forEach((el, i) => {
                if (!el) return;
                const s = stats[i];
                const obj = { v: 0 };
                gsap.to(obj, {
                  v: s.value,
                  duration: 1.4,
                  ease: "power2.out",
                  onUpdate: () => {
                    const node = valuesRef.current[i];
                    if (!node) return;
                    const decimals = s.decimals ?? 0;
                    node.textContent = `${obj.v.toFixed(decimals)}${s.suffix ?? ""}`;
                  },
                });
              });
            },
          },
        },
      );
    }, sectionRef);
    return () => ctx.revert();
  }, [stats, reduceMotion]);

  return (
    <section className="landing-section" ref={sectionRef} id="stats">
      <div className="landing-section-label">Live pulse</div>
      <h2>Numbers that look like a busy store</h2>
      <p className="landing-section-lead">
        Placeholder metrics regenerated each visit — swap `getStats()` for real
        API data when ready.
      </p>
      <div className="stats-grid">
        {stats.map((stat, i) => (
          <SpotlightCard
            key={stat.id}
            className="landing-spotlight landing-stat-card"
            theme="light"
            spotlightColor="#8b6f5e"
            intensity={0.22}
          >
            <p className="landing-stat-value">
              <span
                ref={(el) => {
                  valuesRef.current[i] = el;
                }}
              >
                0
              </span>
            </p>
            <p className="landing-stat-label">{stat.label}</p>
          </SpotlightCard>
        ))}
      </div>
    </section>
  );
}
