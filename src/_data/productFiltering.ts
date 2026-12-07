import type { Product } from "@/_types";

export interface ProductFilterOptions {
  brand?: string | string[];
  price?: string | string[];
  availability?: string | string[];
  filter?: string | string[];
  sort?: string;
}

export interface FilterOption {
  value: string;
  label: string;
}

const priceRanges: Record<string, { label: string; min?: number; max?: number }> = {
  under_1000: { label: "Under ৳1,000", max: 999 },
  from_1000_to_4999: { label: "৳1,000–৳4,999", min: 1000, max: 4999 },
  from_5000_to_19999: { label: "৳5,000–৳19,999", min: 5000, max: 19999 },
  over_20000: { label: "৳20,000+", min: 20000 },
};

export function getProductBrands(products: Product[]) {
  return [...new Set(products.map(({ brand }) => brand))].sort((a, b) =>
    a.localeCompare(b),
  );
}

export function getDynamicBrandOptions(products: Product[]): FilterOption[] {
  const counts = new Map<string, number>();
  for (const p of products) {
    if (!p.brand) continue;
    counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([brand, count]) => ({
      value: brand,
      label: `${brand} (${count})`,
    }));
}

export function getDynamicPriceOptions(products: Product[]): FilterOption[] {
  return Object.entries(priceRanges)
    .map(([value, range]) => {
      const count = products.filter(
        (p) =>
          (range.min === undefined || p.price >= range.min) &&
          (range.max === undefined || p.price <= range.max),
      ).length;
      return { value, label: `${range.label} (${count})`, count };
    })
    .filter((opt) => opt.count > 0)
    .map(({ value, label }) => ({ value, label }));
}

export function filterProducts(
  products: Product[],
  options: ProductFilterOptions,
) {
  let filtered = [...products];
  const values = (value?: string | string[]) =>
    value === undefined ? [] : Array.isArray(value) ? value : [value];

  const brands = values(options.brand);
  if (brands.length) {
    filtered = filtered.filter((product) => brands.includes(product.brand));
  }

  const ranges = values(options.price)
    .map((price) => priceRanges[price])
    .filter((range): range is { label: string; min?: number; max?: number } => Boolean(range));
  if (ranges.length) {
    filtered = filtered.filter(
      (product) => ranges.some((range) =>
        (range.min === undefined || product.price >= range.min) &&
        (range.max === undefined || product.price <= range.max),
      ),
    );
  }

  if (values(options.availability).includes("in-stock")) {
    filtered = filtered.filter((product) => product.stock > 0);
  }

  if (values(options.filter).includes("deals")) {
    filtered = filtered.filter((product) => product.hotDeal || product.regularPrice > product.price);
  }

  if (options.sort === "price_asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (options.sort === "price_desc") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (options.sort === "rating") {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  return filtered;
}
