'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ProductImageGalleryProps {
  primaryImage: string;
  images?: string[];
  title: string;
  discount: number;
}

export function ProductImageGallery({
  primaryImage,
  images,
  title,
  discount,
}: ProductImageGalleryProps) {
  const gallery = useMemo(() => {
    const list = [primaryImage, ...(images || [])]
      .map((url) => url?.trim())
      .filter((url): url is string => Boolean(url));
    return Array.from(new Set(list));
  }, [primaryImage, images]);

  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = activeIndex < gallery.length ? activeIndex : 0;
  const activeSrc = gallery[safeIndex] || primaryImage;
  const hasMultiple = gallery.length > 1;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % gallery.length);
  };

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-start">
      {hasMultiple && (
        <div className="flex flex-row gap-2 overflow-x-auto pb-1 sm:w-[74px] sm:shrink-0 sm:flex-col sm:overflow-visible sm:pb-0">
          {gallery.map((imgUrl, idx) => {
            const isSelected = idx === safeIndex;
            return (
              <button
                key={`${imgUrl}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View image ${idx + 1} of ${gallery.length}`}
                className={`relative size-16 sm:size-[74px] shrink-0 overflow-hidden rounded-xl border bg-white p-1.5 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-primary ring-2 ring-primary/20'
                    : 'border-border/70 hover:border-foreground/30 opacity-75 hover:opacity-100'
                }`}
              >
                <Image
                  src={imgUrl}
                  alt={`${title} thumbnail ${idx + 1}`}
                  fill
                  sizes="80px"
                  className="object-contain p-1"
                />
              </button>
            );
          })}
        </div>
      )}

      <div className="group relative flex-1 aspect-square overflow-hidden rounded-2xl border border-border/60 bg-white">
        <Image
          src={activeSrc}
          alt={`${title} | Muhit Telecom Hili`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 45vw"
          className="object-contain p-4 sm:p-6 transition-all duration-200"
        />
        {discount > 0 && (
          <span className="absolute top-3.5 left-3.5 rounded-full bg-foreground px-2.5 py-1 text-[11px] font-semibold tracking-wide text-background">
            -{discount}%
          </span>
        )}

        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 flex size-8 items-center justify-center rounded-full border border-border/80 bg-white/90 text-foreground shadow-xs opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:bg-white cursor-pointer"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex size-8 items-center justify-center rounded-full border border-border/80 bg-white/90 text-foreground shadow-xs opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:bg-white cursor-pointer"
            >
              <ChevronRight className="size-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
