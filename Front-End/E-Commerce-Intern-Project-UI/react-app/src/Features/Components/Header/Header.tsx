import "./Header.css";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import {
  Truck,
  RotateCcw,
  Shield,
  Diamond,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  BannerSlideResponse,
  InternoMicroserviceClient,
} from "../../../Core/API/Interno-Microservice-Client/Interno-Microservice-Client";
import { API, config, getBannerImageUrl } from "../../../Core/Shared/API-URL";
import { getApiErrorMessage } from "../../../Core/Shared/getApiErrorMessage";
import { BannerHeroSkeleton } from "../Shared/SkeletonLoader/SkeletonLoader";

export default function Header() {
  const navigate = useNavigate();
  const [slide, setSlide] = useState<BannerSlideResponse>();
  const [slides, setSlides] = useState<BannerSlideResponse[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const Client = new InternoMicroserviceClient(config.gatewayUrl, API);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const heroImageRef = useRef<HTMLDivElement | null>(null);
  const trustRef = useRef<HTMLDivElement | null>(null);
  const hasAnimated = useRef(false);

  const loadSlides = async () => {
    setIsLoading(true);
    try {
      const response = await Client.getAllBanners();
      if (response.data && response.isSuccess) {
        setCurrentIndex(0);
        setSlides(response.data);
        setSlide(response.data[0]);
      }
    } catch (err) {
      console.error(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSlides();
  }, []);

  useEffect(() => {
    if (!heroRef.current || !slide || hasAnimated.current) return;
    hasAnimated.current = true;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        heroRef.current,
        { opacity: 0, y: 22 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
      );
      if (heroImageRef.current) {
        gsap.fromTo(
          heroImageRef.current,
          { opacity: 0, x: 28, scale: 1.04 },
          { opacity: 1, x: 0, scale: 1, duration: 0.85, ease: "power3.out" },
        );
      }
      if (trustRef.current) {
        gsap.fromTo(
          trustRef.current.querySelectorAll(".trust-item"),
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.08,
            delay: 0.2,
            ease: "power2.out",
          },
        );
      }
    });
    return () => ctx.revert();
  }, [!!slide]);

  function goToSlide(index: number) {
    if (!slides.length) return;
    const next = ((index % slides.length) + slides.length) % slides.length;
    setCurrentIndex(next);
    setSlide(slides[next]);
  }

  function imageSlide(direction: "Left" | "Right") {
    const delta = direction === "Right" ? 1 : -1;
    goToSlide(currentIndex + delta);
  }

  function goToBannerLink(link?: string) {
    const target = link?.trim();
    if (!target) return;
    if (/^https?:\/\//i.test(target)) {
      window.location.assign(target);
      return;
    }
    navigate(target.startsWith("/") ? target : `/${target}`);
  }

  return (
    <>
      <div className="announcement-bar">
        FREE SHIPPING ON ORDERS OVER $75 &nbsp;|&nbsp; USE CODE:
        <strong>WELCOME10</strong> FOR 10% OFF
      </div>

      {isLoading ? (
        <BannerHeroSkeleton />
      ) : (
        <section
          className="hero"
          style={{ background: slide?.backgroundColor?.colorHexCode }}
        >
          <div className="hero-container">
            <div className="hero-content" ref={heroRef}>
              <div
                className="hero-label"
                style={{ color: slide?.accentColor?.colorHexCode }}
              >
                ── {slide?.label}
              </div>
              <h1
                className="hero-title"
                dangerouslySetInnerHTML={{ __html: slide?.title! }}
              />
              <p className="hero-subtitle">{slide?.subtitle}</p>
              <div className="hero-buttons">
                <button
                  type="button"
                  className="btn-primary "
                  style={{ background: slide?.accentColor?.colorHexCode }}
                  onClick={() => goToBannerLink(slide?.bannerLink)}
                >
                  {slide?.cta}
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => goToBannerLink("/Home/Products")}
                >
                  View All
                </button>
              </div>
              <div className="slide-dots" role="tablist" aria-label="Hero slides">
                {slides.map((item, index) => (
                  <button
                    key={item.bannerSlideID ?? index}
                    type="button"
                    role="tab"
                    aria-selected={currentIndex === index}
                    aria-label={`Go to slide ${index + 1}`}
                    className={`dot ${currentIndex === index ? "active" : ""}`}
                    onClick={() => goToSlide(index)}
                  />
                ))}
              </div>
            </div>
            <div className="hero-image" ref={heroImageRef}>
              <div className="hero-image-frame">
                <button
                  type="button"
                  className="slide-btn prev"
                  aria-label="Previous slide"
                  onClick={() => imageSlide("Left")}
                >
                  <ChevronLeft size={18} />
                </button>
                <img
                  src={getBannerImageUrl(
                    slide?.bannerSlideID ?? slide?.imageUrl,
                  )}
                  alt=""
                />
                <button
                  type="button"
                  className="slide-btn next"
                  aria-label="Next slide"
                  onClick={() => imageSlide("Right")}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="trust-badges">
        <div className="trust-container" ref={trustRef}>
          <div className="trust-item">
            <span className="trust-icon">
              <Truck size={22} />
            </span>
            <div>
              <div className="trust-title">Free Shipping</div>
              <div className="trust-sub">On orders over $75</div>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon">
              <RotateCcw size={22} />
            </span>
            <div>
              <div className="trust-title">Easy Returns</div>
              <div className="trust-sub">30-day return policy</div>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon">
              <Shield size={22} />
            </span>
            <div>
              <div className="trust-title">Secure Payment</div>
              <div className="trust-sub">100% protected</div>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon">
              <Diamond size={22} />
            </span>
            <div>
              <div className="trust-title">Premium Quality</div>
              <div className="trust-sub">Crafted with care</div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
