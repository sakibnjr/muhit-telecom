"use client";

import { createContext, useContext } from "react";
import { siteConfig as defaultSiteConfig } from "@/_data/siteConfig";
import type { DynamicSiteConfig } from "@/lib/siteConfig";

const SiteConfigContext = createContext<DynamicSiteConfig>(defaultSiteConfig);

export function SiteConfigProvider({
  config,
  children,
}: {
  config: DynamicSiteConfig;
  children: React.ReactNode;
}) {
  return (
    <SiteConfigContext.Provider value={config}>
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig(): DynamicSiteConfig {
  return useContext(SiteConfigContext);
}
