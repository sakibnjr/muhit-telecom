import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { PRODUCTS_CACHE_TAG } from "@/lib/products";
import { CATEGORIES_CACHE_TAG } from "@/lib/categories";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, x-revalidate-secret",
};

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}

export async function POST(request: NextRequest) {
  const configuredSecret = process.env.REVALIDATE_SECRET;
  if (configuredSecret) {
    const providedSecret =
      request.headers.get("x-revalidate-secret") ??
      new URL(request.url).searchParams.get("secret");

    if (providedSecret !== configuredSecret) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401, headers: corsHeaders },
      );
    }
  }

  let body: { slug?: string; category?: string } = {};
  try {
    body = await request.json();
  } catch {
    // Empty body is valid for full catalog revalidation.
  }

  revalidateTag(PRODUCTS_CACHE_TAG, { expire: 0 });
  revalidateTag(CATEGORIES_CACHE_TAG, { expire: 0 });
  revalidateTag("hero-slides", { expire: 0 });
  revalidateTag("site-config", { expire: 0 });
  revalidateTag("reviews", { expire: 0 });
  revalidateTag("product-reviews", { expire: 0 });

  if (body.slug) {
    revalidateTag(`product:${body.slug}`, { expire: 0 });
    revalidatePath(`/products/${body.slug}`);
  }
  if (body.category) {
    revalidateTag(`category:${body.category}`, { expire: 0 });
    revalidatePath(`/categories/${body.category}`);
  }

  revalidatePath("/", "layout");

  return NextResponse.json(
    {
      revalidated: true,
      timestamp: new Date().toISOString(),
    },
    { headers: corsHeaders },
  );
}
