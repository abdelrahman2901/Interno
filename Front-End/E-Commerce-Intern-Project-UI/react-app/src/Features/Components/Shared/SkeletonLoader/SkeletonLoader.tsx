import "./SkeletonLoader.css";

export const ProductCardSkeleton = () => (
  <div className="skeleton-product-card">
    <div className="skeleton skeleton-image"></div>
    <div className="skeleton-content">
      <div className="skeleton skeleton-title"></div>
      <div className="skeleton skeleton-text"></div>
      <div className="skeleton skeleton-price"></div>
      <div className="skeleton skeleton-button"></div>
    </div>
  </div>
);

/** Matches `.category-card` layout while categories load. */
export const CategoryCardSkeleton = () => (
  <div className="skeleton-category-card">
    <div className="skeleton skeleton-category-card-image" />
    <div className="skeleton-category-card-overlay">
      <div className="skeleton skeleton-category-card-title" />
      <div className="skeleton skeleton-category-card-meta" />
    </div>
  </div>
);

/** @deprecated Prefer CategoryCardSkeleton for the shop grid. */
export const CategorySkeleton = () => (
  <div className="skeleton-category">
    <div className="skeleton skeleton-category-image"></div>
    <div className="skeleton skeleton-category-text"></div>
  </div>
);

/** Matches home hero (text + image) while banners load. */
export const BannerHeroSkeleton = () => (
  <section className="skeleton-hero">
    <div className="skeleton-hero-container">
      <div className="skeleton-hero-content">
        <div className="skeleton skeleton-hero-label" />
        <div className="skeleton skeleton-hero-title" />
        <div className="skeleton skeleton-hero-title skeleton-hero-title--short" />
        <div className="skeleton skeleton-hero-subtitle" />
        <div className="skeleton-hero-buttons">
          <div className="skeleton skeleton-hero-btn" />
          <div className="skeleton skeleton-hero-btn skeleton-hero-btn--outline" />
        </div>
        <div className="skeleton-hero-dots">
          <div className="skeleton skeleton-hero-dot skeleton-hero-dot--active" />
          <div className="skeleton skeleton-hero-dot" />
          <div className="skeleton skeleton-hero-dot" />
        </div>
      </div>
      <div className="skeleton-hero-image">
        <div className="skeleton skeleton-hero-img" />
      </div>
    </div>
  </section>
);

export const TextSkeleton = ({ width = "100%", height = "20px" }) => (
  <div className="skeleton skeleton-text" style={{ width, height }}></div>
);

export const ButtonSkeleton = ({ width = "120px", height = "40px" }) => (
  <div className="skeleton skeleton-button" style={{ width, height }}></div>
);

export const CartItemSkeleton = () => (
  <div className="skeleton-cart-item">
    <div className="skeleton skeleton-cart-image"></div>
    <div className="skeleton-cart-details">
      <div className="skeleton skeleton-cart-title"></div>
      <div className="skeleton skeleton-cart-text"></div>
      <div className="skeleton skeleton-cart-price"></div>
    </div>
    <div className="skeleton skeleton-cart-quantity"></div>
  </div>
);
