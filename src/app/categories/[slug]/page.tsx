import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCategories, getCategoryBySlug } from "@/lib/categories";
import { categoryContent } from "@/_data/categoryContent";
import { getProductsByCategory } from "@/lib/products";
import { Container } from "@/_components/layout/Container";
import { pageMetadata } from "@/_components/seo/metadata";
import { CategoryGuide } from "@/_components/categories/CategoryGuide";
import { CategoryImage } from "@/_components/categories/CategoryImage";
import { CategoryImageCatalogue } from "@/_components/categories/CategoryImageCatalogue";
import { CategoryJsonLd } from "@/_components/categories/CategoryJsonLd";
import { CategoryProducts } from "@/_components/categories/CategoryProducts";
import { CategorySupport } from "@/_components/categories/CategorySupport";
import { categoryImageCatalog } from "@/_data/categoryImageCatalog";

interface Props {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const list = await getCategories();
  return list.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  const content = categoryContent[category.slug];

  return pageMetadata({
    title: `${category.name} | Muhit Telecom`,
    description:
      content?.metaDescription ||
      category.description ||
      `Browse ${category.name} at Muhit Telecom in Hili, Dinajpur.`,
    path: `/categories/${category.slug}`,
  });
}

function CategoryLoading() {
  return (
    <div className="page-shell">
      <Container>
        <div className="surface-panel grid min-h-72 animate-pulse items-center gap-6 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_220px]">
          <div className="space-y-4">
            <div className="h-3 w-44 rounded bg-muted" />
            <div className="h-10 w-full rounded bg-muted" />
            <div className="h-16 w-full rounded bg-muted" />
          </div>
          <div className="mx-auto h-48 w-full max-w-56 rounded-lg bg-muted" />
        </div>
      </Container>
    </div>
  );
}

async function CategoryPageContent({ params }: Props) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();
  const content = categoryContent[category.slug];
  const products = await getProductsByCategory(category.slug);
  const heading = content?.heading || category.name;
  const intro =
    content?.intro ||
    category.description ||
    `Explore genuine ${category.name} with warranty and fast delivery across Bangladesh from Muhit Telecom.`;
  const metaDesc = content?.metaDescription || intro;
  const enquiryHint =
    content?.enquiryHint ||
    `Looking for a specific ${category.name.toLowerCase()} model? Message us on WhatsApp or call our Hili store.`;

  return (
    <div className="page-shell">
      <CategoryJsonLd name={category.name} description={metaDesc} slug={category.slug} products={products} />
      <Container>
        <header className="surface-panel grid items-center gap-6 p-6 shadow-sm sm:p-8 md:grid-cols-[minmax(0,1fr)_220px]">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">{heading}</h1>
            <p className="page-lede mt-4">{intro}</p>
            <Link href="#category-products" className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90">See listed products &amp; enquiry options</Link>
          </div>
          <div className="mx-auto w-full max-w-56 overflow-hidden rounded-lg"><CategoryImage category={category} /></div>
        </header>
        <CategoryProducts name={category.name} slug={category.slug} products={products} enquiryHint={enquiryHint} />
        <CategoryImageCatalogue name={category.name} images={categoryImageCatalog[category.slug] ?? []} />
        {content && <CategoryGuide name={category.name} content={content} />}
        <CategorySupport content={content} />
      </Container>
    </div>
  );
}

export default function CategoryPage({ params }: Props) {
  return (
    <Suspense fallback={<CategoryLoading />}>
      <CategoryPageContent params={params} />
    </Suspense>
  );
}
