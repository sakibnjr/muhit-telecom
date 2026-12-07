import { unstable_cache } from "next/cache";
import { supabase } from "@/lib/supabase";
import type { CustomerReview } from "@/_types";

export const REVIEWS_REVALIDATE_SECONDS = 60;
export const REVIEWS_CACHE_TAG = "reviews";

interface StoredReview extends CustomerReview {
  active?: boolean;
}

async function fetchReviewsFromDb(): Promise<CustomerReview[]> {
  try {
    const { data, error } = await supabase
      .from("store_settings")
      .select("address")
      .eq("id", "customer_reviews")
      .maybeSingle();

    if (error || !data?.address) return [];

    const parsed = JSON.parse(data.address);
    if (!Array.isArray(parsed)) return [];

    return (parsed as StoredReview[]).filter(
      (rev) => rev && rev.active !== false && typeof rev.comment === "string" && rev.comment.trim().length > 0,
    );
  } catch (err) {
    console.error("Failed to fetch customer reviews from Supabase:", err);
    return [];
  }
}

export const getReviews = unstable_cache(
  fetchReviewsFromDb,
  ["customer-reviews"],
  {
    revalidate: REVIEWS_REVALIDATE_SECONDS,
    tags: [REVIEWS_CACHE_TAG],
  },
);
