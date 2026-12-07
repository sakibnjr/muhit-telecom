import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { supabaseServer } from "@/lib/supabaseServer";
import { PRODUCTS_CACHE_TAG } from "@/lib/products";
import {
  PRODUCT_REVIEWS_CACHE_TAG,
  type ProductReviewItem,
} from "@/lib/productReviews";

async function readStoredProductReviews(): Promise<ProductReviewItem[]> {
  const { data, error } = await supabaseServer
    .from("store_settings")
    .select("address")
    .eq("id", "product_reviews")
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!data?.address) return [];

  try {
    const parsed = JSON.parse(data.address);
    return Array.isArray(parsed) ? (parsed as ProductReviewItem[]) : [];
  } catch {
    return [];
  }
}

async function syncProductRatingStats(
  productSlug: string,
  productId: string,
  allReviews: ProductReviewItem[],
) {
  const activeForProduct = allReviews.filter(
    (r) =>
      r.active !== false &&
      (r.productSlug === productSlug || (productId && r.productId === productId)),
  );
  const reviewsCount = activeForProduct.length;
  const averageRating =
    reviewsCount > 0
      ? Number(
          (
            activeForProduct.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
            reviewsCount
          ).toFixed(1),
        )
      : 0;

  const query = productId
    ? supabaseServer.from("products").update({ rating: averageRating, reviews_count: reviewsCount }).eq("id", productId)
    : supabaseServer.from("products").update({ rating: averageRating, reviews_count: reviewsCount }).eq("slug", productSlug);

  await query;
}

export async function GET(request: NextRequest) {
  try {
    const slug = new URL(request.url).searchParams.get("slug")?.trim() || "";
    if (!slug) {
      return NextResponse.json({ error: "Product slug is required" }, { status: 400 });
    }

    const all = await readStoredProductReviews();
    const reviews = all
      .filter((r) => r.active !== false && r.productSlug === slug)
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

    return NextResponse.json(
      { reviews },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("GET /api/product-reviews failed:", err);
    return NextResponse.json(
      { error: "Failed to load product reviews" },
      { status: 500 },
    );
  }
}

interface CreateProductReviewBody {
  productId?: string;
  productSlug?: string;
  productTitle?: string;
  rating?: number;
  comment?: string;
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
    if (!token) {
      return NextResponse.json(
        { error: "Please sign in with Google to submit a review." },
        { status: 401 },
      );
    }

    const { data: userData, error: userError } = await supabaseServer.auth.getUser(token);
    if (userError || !userData?.user) {
      return NextResponse.json(
        { error: "Invalid or expired session. Please sign in again." },
        { status: 401 },
      );
    }

    const body = (await request.json()) as CreateProductReviewBody;
    const productSlug = body.productSlug?.trim() || "";
    const productId = body.productId?.trim() || "";
    const productTitle = body.productTitle?.trim() || productSlug;
    const comment = body.comment?.trim() || "";
    const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)));

    if (!productSlug || !comment) {
      return NextResponse.json(
        { error: "Product slug and review comment are required." },
        { status: 400 },
      );
    }

    const user = userData.user;
    const reviewerName =
      (user.user_metadata?.full_name as string) ||
      (user.user_metadata?.name as string) ||
      user.email?.split("@")[0] ||
      "Verified Buyer";
    const avatarUrl =
      (user.user_metadata?.avatar_url as string) ||
      (user.user_metadata?.picture as string) ||
      undefined;

    const newReview: ProductReviewItem = {
      id: `prev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      productId,
      productSlug,
      productTitle,
      name: reviewerName,
      email: user.email || undefined,
      avatarUrl,
      rating,
      comment,
      createdAt: new Date().toISOString(),
      verified: true,
      active: true,
    };

    const existing = await readStoredProductReviews();
    const updated = [newReview, ...existing];

    const { error: upsertError } = await supabaseServer.from("store_settings").upsert(
      {
        id: "product_reviews",
        store_name: "Product Reviews",
        address: JSON.stringify(updated),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );

    if (upsertError) {
      return NextResponse.json({ error: upsertError.message }, { status: 500 });
    }

    await syncProductRatingStats(productSlug, productId, updated);

    revalidateTag(PRODUCT_REVIEWS_CACHE_TAG, { expire: 0 });
    revalidateTag(PRODUCTS_CACHE_TAG, { expire: 0 });
    revalidateTag(`product:${productSlug}`, { expire: 0 });
    revalidatePath(`/products/${productSlug}`);

    return NextResponse.json({ review: newReview }, { status: 201 });
  } catch (err) {
    console.error("POST /api/product-reviews failed:", err);
    return NextResponse.json(
      { error: "Failed to save product review" },
      { status: 500 },
    );
  }
}
