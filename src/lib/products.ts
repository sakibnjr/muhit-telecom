import { unstable_cache } from "next/cache";
import { supabase } from "@/lib/supabase";
import type { Product, ProductTrustBadge } from "@/_types";

export const PRODUCTS_REVALIDATE_SECONDS = 60;
export const PRODUCTS_CACHE_TAG = "products";

interface DbProductRow {
  id: string;
  slug: string;
  title: string;
  title_bn?: string | null;
  category_slug?: string | null;
  brand?: string | null;
  price?: number | string | null;
  regular_price?: number | string | null;
  stock?: number | string | null;
  rating?: number | string | null;
  reviews_count?: number | string | null;
  image?: string | null;
  images?: string[] | null;
  featured?: boolean | null;
  hot_deal?: boolean | null;
  warranty?: string | null;
  short_desc?: string | null;
  short_desc_bn?: string | null;
  description?: string[] | null;
  specs?: Record<string, unknown> | null;
  tags?: string[] | null;
  created_at?: string | null;
  updated_at?: string | null;
}

const FALLBACK_IMAGE = "/images/brand/muhit-telecom-mark.svg";

export function mapDbProduct(row: DbProductRow): Product {
  const price = Number(row.price) || 0;
  const regularPrice = Number(row.regular_price) || price;
  const stock = typeof row.stock === "number" ? row.stock : Number(row.stock) || 0;
  const reviewsCount = Number(row.reviews_count) || 0;
  const rating = reviewsCount > 0 ? Number(row.rating) || 0 : 0;

  const imagesList =
    Array.isArray(row.images) && row.images.length > 0
      ? row.images.filter((img): img is string => typeof img === "string" && img.length > 0)
      : [];

  const primaryImage =
    (typeof row.image === "string" && row.image.trim()) ||
    imagesList[0] ||
    FALLBACK_IMAGE;

  const images = imagesList.length > 0 ? imagesList : [primaryImage];
  const shortDesc = typeof row.short_desc === "string" ? row.short_desc : "";
  const description =
    Array.isArray(row.description) && row.description.length > 0
      ? row.description.filter((d): d is string => typeof d === "string" && d.length > 0)
      : shortDesc
        ? [shortDesc]
        : [];

  const rawSpecs =
    row.specs && typeof row.specs === "object" && !Array.isArray(row.specs)
      ? row.specs
      : {};

  const meta =
    rawSpecs._meta &&
    typeof rawSpecs._meta === "object" &&
    !Array.isArray(rawSpecs._meta)
      ? (rawSpecs._meta as {
          sku?: string;
          stockStatus?: string;
          descriptionHtml?: string;
          priceRange?: string;
          features?: string[];
          trustBadges?: ProductTrustBadge[];
          seoTitle?: string;
          seoDescription?: string;
          newArrival?: boolean;
        })
      : {};

  const specs: Record<string, string> = {};
  for (const [k, v] of Object.entries(rawSpecs)) {
    if (k === "_meta") continue;
    if (typeof v === "string" || typeof v === "number") {
      specs[k] = String(v);
    }
  }

  const features = Array.isArray(meta.features)
    ? meta.features.filter((f): f is string => typeof f === "string" && f.trim().length > 0)
    : [];

  const tags = Array.isArray(row.tags)
    ? row.tags.filter((t): t is string => typeof t === "string")
    : [];

  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title ?? ""),
    title_bn: String(row.title_bn || row.title || ""),
    sku: meta.sku || undefined,
    category: String(row.category_slug || "general"),
    brand: String(row.brand || "Generic"),
    price,
    regularPrice,
    priceRange: meta.priceRange || undefined,
    stock,
    stockStatus: meta.stockStatus || undefined,
    rating,
    reviewsCount,
    image: primaryImage,
    images,
    featured: Boolean(row.featured),
    newArrival: typeof meta.newArrival === "boolean" ? meta.newArrival : undefined,
    hotDeal: Boolean(row.hot_deal),
    warranty: String(row.warranty || "Official Warranty Support"),
    shortDesc,
    shortDesc_bn: String(row.short_desc_bn || ""),
    description,
    descriptionHtml: meta.descriptionHtml || undefined,
    features,
    trustBadges:
      Array.isArray(meta.trustBadges) && meta.trustBadges.length > 0
        ? meta.trustBadges.slice(0, 3)
        : undefined,
    specs,
    tags,
    seoTitle: meta.seoTitle || undefined,
    seoDescription: meta.seoDescription || undefined,
  };
}

function isTrashedRow(row: DbProductRow): boolean {
  if (!row.specs || typeof row.specs !== "object" || Array.isArray(row.specs)) return false;
  const meta = (row.specs as Record<string, unknown>)._meta;
  if (!meta || typeof meta !== "object" || Array.isArray(meta)) return false;
  return Boolean((meta as Record<string, unknown>).deletedAt);
}

async function fetchAllProductsFromDb(): Promise<Product[]> {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("updated_at", { ascending: false });

    if (error) {
      console.error("Failed to fetch products from Supabase:", error.message);
      return [];
    }

    return (data ?? [])
      .filter((row) => !isTrashedRow(row as DbProductRow))
      .map((row) => mapDbProduct(row as DbProductRow));
  } catch (err) {
    console.error("Unexpected error fetching products from Supabase:", err);
    return [];
  }
}

export const getProducts = unstable_cache(
  fetchAllProductsFromDb,
  ["all-products"],
  {
    revalidate: PRODUCTS_REVALIDATE_SECONDS,
    tags: [PRODUCTS_CACHE_TAG],
  },
);

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const cachedLookup = unstable_cache(
    async () => {
      try {
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .eq("slug", slug)
          .maybeSingle();

        if (error) {
          console.error(`Failed to fetch product "${slug}" from Supabase:`, error.message);
          return null;
        }

        return data && !isTrashedRow(data as DbProductRow)
          ? mapDbProduct(data as DbProductRow)
          : null;
      } catch (err) {
        console.error(`Unexpected error fetching product "${slug}":`, err);
        return null;
      }
    },
    ["product-by-slug", slug],
    {
      revalidate: PRODUCTS_REVALIDATE_SECONDS,
      tags: [PRODUCTS_CACHE_TAG, `product:${slug}`],
    },
  );

  return cachedLookup();
}

export async function getProductsByCategory(categorySlug: string): Promise<Product[]> {
  const cachedLookup = unstable_cache(
    async () => {
      try {
        const { data, error } = await supabase
          .from("products")
          .select("*")
          .eq("category_slug", categorySlug)
          .order("updated_at", { ascending: false });

        if (error) {
          console.error(
            `Failed to fetch products for category "${categorySlug}":`,
            error.message,
          );
          return [];
        }

        return (data ?? [])
          .filter((row) => !isTrashedRow(row as DbProductRow))
          .map((row) => mapDbProduct(row as DbProductRow));
      } catch (err) {
        console.error(
          `Unexpected error fetching products for category "${categorySlug}":`,
          err,
        );
        return [];
      }
    },
    ["products-by-category", categorySlug],
    {
      revalidate: PRODUCTS_REVALIDATE_SECONDS,
      tags: [PRODUCTS_CACHE_TAG, `category:${categorySlug}`],
    },
  );

  return cachedLookup();
}

export async function getRelatedProducts(
  categorySlug: string,
  excludeId: string,
  limit = 4,
): Promise<Product[]> {
  const categoryProducts = await getProductsByCategory(categorySlug);
  return categoryProducts
    .filter((product) => product.id !== excludeId)
    .slice(0, limit);
}

export async function searchProducts(query: string, limit = 6): Promise<Product[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const all = await getProducts();
  return all
    .filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.title_bn && p.title_bn.toLowerCase().includes(q)) ||
        p.brand.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)),
    )
    .slice(0, limit);
}
