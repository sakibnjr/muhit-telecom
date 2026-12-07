import { unstable_cache } from "next/cache";
import { supabase } from "@/lib/supabase";

export const PRODUCT_REVIEWS_CACHE_TAG = "product-reviews";
export const PRODUCT_REVIEWS_REVALIDATE_SECONDS = 60;

export interface ProductReviewItem {
  id: string;
  productId: string;
  productSlug: string;
  productTitle: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  rating: number;
  comment: string;
  createdAt: string;
  verified: boolean;
  active: boolean;
}

export async function fetchAllProductReviewsFromDb(): Promise<ProductReviewItem[]> {
  try {
    const { data, error } = await supabase
      .from("store_settings")
      .select("address")
      .eq("id", "product_reviews")
      .maybeSingle();

    if (error || !data?.address) return [];

    const parsed = JSON.parse(data.address);
    if (!Array.isArray(parsed)) return [];

    return (parsed as ProductReviewItem[]).filter(
      (rev) =>
        rev &&
        typeof rev.id === "string" &&
        typeof rev.productSlug === "string" &&
        typeof rev.comment === "string" &&
        rev.comment.trim().length > 0,
    );
  } catch (err) {
    console.error("Failed to fetch product_reviews from Supabase:", err);
    return [];
  }
}

export const getAllActiveProductReviews = unstable_cache(
  async (): Promise<ProductReviewItem[]> => {
    const all = await fetchAllProductReviewsFromDb();
    return all.filter((rev) => rev.active !== false);
  },
  ["product-reviews"],
  {
    revalidate: PRODUCT_REVIEWS_REVALIDATE_SECONDS,
    tags: [PRODUCT_REVIEWS_CACHE_TAG],
  },
);

export async function getProductReviewsBySlug(productSlug: string): Promise<ProductReviewItem[]> {
  const all = await getAllActiveProductReviews();
  return all.filter((rev) => rev.productSlug === productSlug);
}
