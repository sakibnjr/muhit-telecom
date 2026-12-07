import { unstable_cache } from "next/cache";
import { supabase } from "@/lib/supabase";
import type { SlideData } from "@/_components/sections/SlideItem";

export const HERO_SLIDES_REVALIDATE_SECONDS = 60;
export const HERO_SLIDES_CACHE_TAG = "hero-slides";

interface StoredHeroSlide extends SlideData {
  active?: boolean;
}

async function fetchHeroSlidesFromDb(): Promise<SlideData[]> {
  try {
    const { data, error } = await supabase
      .from("store_settings")
      .select("address")
      .eq("id", "hero_slides")
      .maybeSingle();

    if (error) {
      console.error("Failed to fetch hero slides from Supabase:", error.message);
      return [];
    }

    if (!data?.address) return [];

    const parsed = JSON.parse(data.address);
    if (!Array.isArray(parsed)) return [];

    return (parsed as StoredHeroSlide[]).filter(
      (slide) =>
        slide &&
        slide.active !== false &&
        typeof slide.title === "string" &&
        typeof slide.bgImage === "string" &&
        slide.bgImage.trim().length > 0,
    );
  } catch (err) {
    console.error("Unexpected error fetching hero slides:", err);
    return [];
  }
}

export const getHeroSlides = unstable_cache(
  fetchHeroSlidesFromDb,
  ["hero-slides"],
  {
    revalidate: HERO_SLIDES_REVALIDATE_SECONDS,
    tags: [HERO_SLIDES_CACHE_TAG],
  },
);
