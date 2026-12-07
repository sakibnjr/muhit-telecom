'use client';

import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import type { Product } from '@/_types';

export function ProductRatingHeader({ product }: { product: Product }) {
  const [count, setCount] = useState<number>(product.reviewsCount || 0);
  const [avg, setAvg] = useState<number>(product.rating || 0);

  useEffect(() => {
    let active = true;
    const syncRating = async () => {
      try {
        const res = await fetch(`/api/product-reviews?slug=${encodeURIComponent(product.slug)}`, {
          cache: 'no-store',
        });
        if (!res.ok || !active) return;
        const data = (await res.json()) as { reviews?: Array<{ rating: number }> };
        if (Array.isArray(data.reviews) && active) {
          const nextCount = data.reviews.length;
          const nextAvg =
            nextCount > 0
              ? data.reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / nextCount
              : 0;
          setCount(nextCount);
          setAvg(nextAvg);
        }
      } catch {
        // Fallback to SSR product rating
      }
    };

    void syncRating();
    const onUpdated = () => {
      void syncRating();
    };
    window.addEventListener('muhit_product_reviews_updated', onUpdated);
    return () => {
      active = false;
      window.removeEventListener('muhit_product_reviews_updated', onUpdated);
    };
  }, [product.slug]);

  if (count > 0) {
    return (
      <a href="#reviews" className="inline-flex items-center gap-2 mt-3 group cursor-pointer">
        <div className="flex items-center text-amber-500">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`size-4 ${i < Math.round(avg) ? 'fill-current text-amber-500' : 'text-muted-foreground/30'}`}
            />
          ))}
        </div>
        <span className="text-xs font-bold text-foreground">{avg.toFixed(1)}</span>
        <span className="text-xs text-muted-foreground group-hover:text-primary transition-colors">
          ({count} {count === 1 ? 'review' : 'reviews'})
        </span>
      </a>
    );
  }

  return (
    <a href="#reviews" className="inline-flex items-center gap-2 mt-3 group cursor-pointer">
      <div className="flex items-center text-muted-foreground/30">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className="size-4 text-muted-foreground/30" />
        ))}
      </div>
      <span className="text-xs text-muted-foreground font-medium">No customer reviews yet</span>
      <span className="text-xs text-primary font-semibold underline underline-offset-2 group-hover:text-primary/80 transition-colors">
        Be the first to review
      </span>
    </a>
  );
}
