import {
  BannerSlideResponse,
  GetProductsDto,
  InternoMicroserviceClient,
  SubCategoryResponse,
} from "../Core/API/Interno-Microservice-Client/Interno-Microservice-Client";
import { API, config } from "../Core/Shared/API-URL";

export type PrefetchCache = {
  banners?: BannerSlideResponse[];
  categories?: SubCategoryResponse[];
  products?: GetProductsDto;
  finishedAt?: number;
};

const cache: PrefetchCache = {};

export function getPrefetchCache() {
  return cache;
}

/** Read once — clears the slot so later mounts refetch if needed. */
export function takePrefetchBanners() {
  const value = cache.banners;
  if (value) delete cache.banners;
  return value;
}

export function takePrefetchCategories() {
  const value = cache.categories;
  if (value) delete cache.categories;
  return value;
}

export function takePrefetchProducts() {
  const value = cache.products;
  if (value) delete cache.products;
  return value;
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("prefetch timeout")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

async function minDelay(ms: number) {
  await new Promise((r) => setTimeout(r, ms));
}

/**
 * Warm Home data while the landing preloader plays.
 * Consumers must call takePrefetch* so the shop does not hit the same APIs again.
 */
export async function prefetchAppData(options?: {
  minMs?: number;
  timeoutMs?: number;
}) {
  const minMs = options?.minMs ?? 1800;
  const timeoutMs = options?.timeoutMs ?? 8000;
  const client = new InternoMicroserviceClient(config.gatewayUrl, API);

  const requests = Promise.allSettled([
    withTimeout(client.getAllBanners(), timeoutMs).then((r) => {
      if (r.isSuccess && r.data) cache.banners = r.data;
    }),
    withTimeout(client.getCategoriesWithSubCat(), timeoutMs).then((r) => {
      if (r.isSuccess && r.data) cache.categories = r.data;
    }),
    withTimeout(
      client.filterProducts(
        1,
        8,
        undefined,
        undefined,
        undefined,
        undefined,
        0,
        undefined,
      ),
      timeoutMs,
    ).then((r) => {
      if (r.isSuccess && r.data) cache.products = r.data;
    }),
  ]);

  await Promise.all([minDelay(minMs), requests]);
  cache.finishedAt = Date.now();
  return cache;
}

export const ONBOARD_KEY = "interno_onboarded";

export function isOnboarded() {
  try {
    return localStorage.getItem(ONBOARD_KEY) === "true";
  } catch {
    return false;
  }
}

export function setOnboarded(value = true) {
  try {
    localStorage.setItem(ONBOARD_KEY, value ? "true" : "false");
  } catch {
    /* ignore */
  }
}
