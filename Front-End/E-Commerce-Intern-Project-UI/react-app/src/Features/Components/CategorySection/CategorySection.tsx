import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./CategorySection.css";
import { Link } from "react-router-dom";
import {
  InternoMicroserviceClient,
  SubCategoryResponse,
} from "../../../Core/API/Interno-Microservice-Client/Interno-Microservice-Client";
import { API, config } from "../../../Core/Shared/API-URL";
import { getApiErrorMessage } from "../../../Core/Shared/getApiErrorMessage";
import { getCategoryImage } from "../../../Core/Shared/getCategoryImage";
import { CategoryCardSkeleton } from "../Shared/SkeletonLoader/SkeletonLoader";

gsap.registerPlugin(ScrollTrigger);

export default function CategorySection() {
  const [Categories, SetCategories] = useState<SubCategoryResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const Client = new InternoMicroserviceClient(config.gatewayUrl, API);

  useEffect(() => {
    const loadCats = async () => {
      setIsLoading(true);
      try {
        const response = await Client.getCategoriesWithSubCat();

        if (response.statusCode! > 200) {
          console.log(getApiErrorMessage(response));
        }
        if (response.data) {
          SetCategories(response.data!);
        }
      } catch (err) {
        console.error(getApiErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };
    loadCats();
  }, []);

  useEffect(() => {
    if (!gridRef.current || Categories.length === 0 || isLoading) return;
    const cards = gridRef.current.querySelectorAll(".category-card");
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 85%",
          },
        },
      );
    }, gridRef);
    return () => ctx.revert();
  }, [Categories, isLoading]);

  return (
    <>
      <section className="categories-section">
        <div className="main-section-header">
          <div className="main-section-label">Browse By</div>
          <h2 className="main-section-title">Shop By Category</h2>
          <div className="main-title-underline"></div>
        </div>
        <div className="categories-grid" ref={gridRef}>
          {isLoading
            ? Array.from({ length: 4 }).map((_, index) => (
                <CategoryCardSkeleton key={index} />
              ))
            : Categories.map((cat, index) => (
                <div
                  className="category-card"
                  key={cat.categoryID}
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.style.setProperty(
                      "--spot-x",
                      `${e.clientX - rect.left}px`,
                    );
                    e.currentTarget.style.setProperty(
                      "--spot-y",
                      `${e.clientY - rect.top}px`,
                    );
                  }}
                >
                  <Link
                    to={`/Home/Products?Category=${cat.categoryName}&SubCategory=All&Price=0&Size=All&Color=All`}
                  >
                    <img
                      src={getCategoryImage(cat, index)}
                      alt={cat.categoryName}
                    />
                  </Link>
                  <div className="category-overlay">
                    <div className="category-name">{cat.categoryName}</div>
                    <div className="category-count">
                      {cat.subCategories?.length! > 0
                        ? `${cat.subCategories?.length!}+ styles`
                        : "No Styles Was Added Recently"}
                    </div>
                  </div>
                </div>
              ))}
        </div>
      </section>
    </>
  );
}
