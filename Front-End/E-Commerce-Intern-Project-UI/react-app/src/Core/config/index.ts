import {
  BANNER_IMAGES,
  CATEGORY_IMAGES,
  PRODUCT_IMAGES,
} from "./images";

export interface AppConfig {
  gatewayUrl: string;
  filesBaseUrl: string;
  avatarApiUrl: string;
}

export const config: AppConfig = {
  gatewayUrl:
    import.meta.env.VITE_GATEWAY_URL ||
    (import.meta.env.PROD
      ? "https://internogateway.runasp.net/gateway"
      : "http://localhost:5003/gateway"),
  filesBaseUrl:
    import.meta.env.VITE_FILES_BASE_URL ||
    (import.meta.env.PROD
      ? "https://internoapi.runasp.net"
      : "http://localhost:5000"),
  avatarApiUrl:
    import.meta.env.VITE_AVATAR_API_URL || "https://ui-avatars.com/api",
};

export const getAvatarUrl = (
  name: string,
  background?: string,
  color?: string,
): string => {
  const params = new URLSearchParams({
    name,
    background: background || "8b6f5e",
    color: color || "fff",
  });
  return `${config.avatarApiUrl}/?${params.toString()}`;
};

function pickImage(seed: string | undefined, images: string[]) {
  const key = seed?.trim() || "placeholder";
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash << 5) - hash + key.charCodeAt(i);
    hash |= 0;
  }
  return images[Math.abs(hash) % images.length];
}

export const getProductImageUrl = (seed?: string) =>
  pickImage(seed, PRODUCT_IMAGES);

export const getBannerImageUrl = (seed?: string) =>
  pickImage(seed, BANNER_IMAGES);

export const getCategoryImageUrl = (seed?: string) =>
  pickImage(seed, CATEGORY_IMAGES);
