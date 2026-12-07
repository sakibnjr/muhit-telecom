import { unstable_cache } from "next/cache";
import { supabase } from "@/lib/supabase";
import { siteConfig as defaultSiteConfig } from "@/_data/siteConfig";

export const SITE_CONFIG_REVALIDATE_SECONDS = 60;
export const SITE_CONFIG_CACHE_TAG = "site-config";

export type DynamicSiteConfig = typeof defaultSiteConfig & {
  instagram?: string;
  youtube?: string;
  tiktok?: string;
};

async function fetchSiteConfigFromDb(): Promise<DynamicSiteConfig> {
  try {
    const { data, error } = await supabase
      .from("store_settings")
      .select("address")
      .eq("id", "site_config")
      .maybeSingle();

    if (error || !data?.address) {
      return defaultSiteConfig;
    }

    const parsed = JSON.parse(data.address) as Partial<DynamicSiteConfig>;
    return {
      ...defaultSiteConfig,
      ...parsed,
      address: {
        ...defaultSiteConfig.address,
        ...(parsed.address || {}),
      },
      hours: {
        ...defaultSiteConfig.hours,
        ...(parsed.hours || {}),
      },
      deliveryFees: {
        ...defaultSiteConfig.deliveryFees,
        ...(parsed.deliveryFees || {}),
      },
    };
  } catch (err) {
    console.error("Failed to fetch site_config from Supabase:", err);
    return defaultSiteConfig;
  }
}

export const getSiteConfig = unstable_cache(
  fetchSiteConfigFromDb,
  ["site-config"],
  {
    revalidate: SITE_CONFIG_REVALIDATE_SECONDS,
    tags: [SITE_CONFIG_CACHE_TAG],
  },
);
