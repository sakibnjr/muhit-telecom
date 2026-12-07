import { unstable_cache } from "next/cache";
import { supabase } from "@/lib/supabase";
import type { Category, Product } from "@/_types";

export const CATEGORIES_REVALIDATE_SECONDS = 60;
export const CATEGORIES_CACHE_TAG = "categories";

interface DbCategoryRow {
  id: string;
  slug: string;
  name: string;
  name_bn?: string | null;
  icon?: string | null;
  image?: string | null;
  description?: string | null;
}

const FALLBACK_IMAGE = "/images/brand/muhit-telecom-mark.svg";

function mapDbCategory(row: DbCategoryRow): Category {
  return {
    id: String(row.id || row.slug),
    slug: String(row.slug),
    name: String(row.name || ""),
    name_bn: String(row.name_bn || row.name || ""),
    icon: String(row.icon || "Layers"),
    image:
      typeof row.image === "string" && row.image.trim()
        ? row.image.trim()
        : FALLBACK_IMAGE,
    description: String(row.description || ""),
    itemCount: 0,
  };
}

async function fetchCategoriesFromDb(): Promise<Category[]> {
  try {
    const { data, error } = await supabase
      .from("categories")
      .select("id, slug, name, name_bn, icon, image, description")
      .order("name", { ascending: true });

    if (error) {
      console.error("Failed to fetch categories from Supabase:", error.message);
      return [];
    }

    return (data ?? []).map((row) => mapDbCategory(row as DbCategoryRow));
  } catch (err) {
    console.error("Unexpected error fetching categories:", err);
    return [];
  }
}

export const getCategories = unstable_cache(
  fetchCategoriesFromDb,
  ["all-categories"],
  {
    revalidate: CATEGORIES_REVALIDATE_SECONDS,
    tags: [CATEGORIES_CACHE_TAG],
  },
);

export async function getCategoriesWithCounts(products: Product[]): Promise<Category[]> {
  const list = await getCategories();
  const counts = new Map<string, number>();
  for (const product of products) {
    counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
  }
  return list.map((category) => ({
    ...category,
    itemCount: counts.get(category.slug) ?? 0,
  }));
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const list = await getCategories();
  return list.find((category) => category.slug === slug) ?? null;
}
