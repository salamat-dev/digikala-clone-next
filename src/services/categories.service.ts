import { unstable_cache } from "next/cache";
import api from "./axios";
import type { Category, CategoriesResponse } from "@/types/categories";

function normalizeCategories(categories: Category[]): Category[] {
  return categories.map((category) => ({
    ...category,
    children: (category.children ?? []).map((subCategory) => ({
      ...subCategory,
      children: (subCategory.children ?? []).map((child) => ({
        ...child,
        image: child.image ?? "/images/no-image.webp",
      })),
    })),
  }));
}

/* درخت دسته‌بندی‌ها را می‌گیرد و کش می‌کند (منبع مگامنو و آکاردئون موبایل) */
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const getCategories = unstable_cache(
  async (): Promise<Category[]> => {
    let lastError = "";
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const { data } = await api.get<CategoriesResponse>("/categories");
        if (Array.isArray(data?.result)) {
          return normalizeCategories(data.result);
        }
        lastError = JSON.stringify(data)?.slice(0, 200);
      } catch (err) {
        lastError = String(err);
      }
      await sleep(attempt * 1500);
    }
    console.error("Categories failed after retries:", lastError);
    throw new Error("Categories API returned an invalid response.");
  },
  ["categories"],
  { revalidate: 3600 }
);