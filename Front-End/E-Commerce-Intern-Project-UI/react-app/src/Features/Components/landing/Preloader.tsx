import { useEffect, useRef } from "react";
import gsap from "gsap";

type Props = {
  progress: number;
  onReadyToHide?: () => void;
  visible: boolean;
};

export default function Preloader({ progress, visible, onReadyToHide }: Props) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const countRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!fillRef.current || !countRef.current) return;
    gsap.to(fillRef.current, {
      width: `${Math.min(100, progress)}%`,
      duration: 0.35,
      ease: "power2.out",
    });
    countRef.current.textContent = `${Math.round(Math.min(100, progress))}%`;
  }, [progress]);

  useEffect(() => {
    if (visible || !rootRef.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      onReadyToHide?.();
      return;
    }
    const ctx = gsap.context(() => {
      gsap.to(rootRef.current, {
        yPercent: -100,
        opacity: 0,
        duration: 0.85,
        ease: "power3.inOut",
        onComplete: () => onReadyToHide?.(),
      });
    }, rootRef);
    return () => ctx.revert();
  }, [visible, onReadyToHide]);

  if (!visible && progress >= 100) {
    /* keep mounted until exit tween finishes via parent state */
  }

  return (
    <div
      ref={rootRef}
      className="landing-preloader"
      aria-busy={visible}
      aria-label="Loading Interno"
    >
      <div className="landing-preloader-brand">Interno</div>
      <div className="landing-preloader-bar" aria-hidden="true">
        <div className="landing-preloader-fill" ref={fillRef} />
      </div>
      <span className="landing-preloader-count" ref={countRef}>
        0%
      </span>
    </div>
  );
}
