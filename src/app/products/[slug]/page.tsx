import type { Metadata } from "next";
import { pageMetadata } from "@/_components/seo/metadata";
import { Suspense } from "react";
import { ProductCategoryLinks } from "@/_components/cards/ProductCategoryLinks";
import { notFound } from "next/navigation";
import { getProductBySlug, getProducts, getRelatedProducts } from "@/lib/products";
import { Container } from "@/_components/layout/Container";
import { ProductActions } from "@/_components/forms/ProductActions";
import { ProductCard } from "@/_components/cards/ProductCard";
import { ProductDetailsTabs } from "@/_components/cards/ProductDetailsTabs";
import { ProductTrustBadges } from "@/_components/cards/ProductTrustBadges";
import { ProductJsonLd } from "@/_components/seo/ProductJsonLd";
import { formatPrice, calculateDiscount } from "@/lib/utils";
import { ProductRatingHeader } from "@/_components/cards/ProductRatingHeader";
import { ProductImageGallery } from "@/_components/cards/ProductImageGallery";

interface Props {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  return pageMetadata({
    title: product.seoTitle || `${product.title} | Muhit Telecom`,
    description:
      product.seoDescription ||
      `${product.shortDesc} Price: ${formatPrice(product.price)}. Order from Muhit Telecom in Hili with COD across BD.`,
    path: `/products/${product.slug}`,
    image: product.image,
  });
}

function ProductLoading() {
  return (
    <div className="page-shell">
      <Container>
        <div className="surface-panel grid animate-pulse gap-6 p-4 sm:p-7 lg:grid-cols-2 lg:p-8">
          <div className="aspect-square rounded-lg bg-muted" />
          <div className="space-y-4 py-2">
            <div className="h-4 w-32 rounded bg-muted" />
            <div className="h-10 max-w-lg rounded bg-muted" />
            <div className="h-16 max-w-xl rounded bg-muted" />
          </div>
        </div>
      </Container>
    </div>
  );
}

async function ProductDetailsContent({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const discount = calculateDiscount(product.regularPrice, product.price);
  const related = await getRelatedProducts(product.category, product.id, 4);

  return (
    <div className="page-shell">
      <ProductJsonLd product={product} />
      <Container>
        <div className="surface-panel grid grid-cols-1 gap-8 p-4 sm:p-7 lg:grid-cols-12 lg:gap-12 lg:p-8">
          <div className="lg:col-span-6">
            <ProductImageGallery
              primaryImage={product.image}
              images={product.images}
              title={product.title}
              discount={discount}
            />
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <span className="font-semibold uppercase tracking-wider text-primary">
                    {product.brand}
                  </span>
                  {product.sku && (
                    <>
                      <span className="text-border">·</span>
                      <span className="font-mono text-[11px]">SKU {product.sku}</span>
                    </>
                  )}
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  {product.stockStatus
                    ? product.stockStatus === "In Stock" && product.stock > 0
                      ? `In Stock (${product.stock})`
                      : product.stockStatus
                    : product.stock > 0
                      ? `In Stock (${product.stock})`
                      : "Out of Stock"}
                </span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {product.title}
              </h1>

              {product.shortDesc && (
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {product.shortDesc}
                </p>
              )}

              <ProductRatingHeader product={product} />
            </div>

            <div className="flex flex-wrap items-baseline gap-3 border-y border-border/60 py-4">
              <span className="text-3xl font-bold tracking-tight text-foreground">
                {formatPrice(product.price)}
              </span>
              {product.regularPrice > product.price && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatPrice(product.regularPrice)}
                </span>
              )}
              {discount > 0 && (
                <span className="text-xs font-semibold text-emerald-700">
                  Save {formatPrice(product.regularPrice - product.price)}
                </span>
              )}
              {product.priceRange && (
                <span className="ml-auto text-xs text-muted-foreground">
                  {product.priceRange}
                </span>
              )}
            </div>

            <ProductActions product={product} />

            <ProductTrustBadges
              warranty={product.warranty}
              trustBadges={product.trustBadges}
            />
          </div>
        </div>

        <ProductDetailsTabs product={product} />
        <ProductCategoryLinks product={product} />

        {related.length > 0 && (
          <div className="mt-14">
            <h2 className="mb-6 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Related Tech Gear
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6 xl:grid-cols-6">
              {related.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}

export default function ProductDetailsPage({ params }: Props) {
  return (
    <Suspense fallback={<ProductLoading />}>
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}
