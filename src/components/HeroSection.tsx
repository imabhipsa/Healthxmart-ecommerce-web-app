"use client";

import { useConfigStore } from "@/lib/store/config-store";
import { DefaultHero } from "./hero/DefaultHero";
import { ModernHero } from "./hero/ModernHero";
import { MinimalHero } from "./hero/MinimalHero";
import { HeroSlider } from "./hero/HeroSlider";

export function HeroSection() {
  const config = useConfigStore();

  if (!config?.config) {
    return <DefaultHero />; // Fallback while loading or if config doesn't exist
  }

  switch (config.config.heroSection.design) {
    case "modern":
      return <ModernHero />;
    case "minimal":
      return <MinimalHero />;
    case "slider":
      return <HeroSlider />;
    default:
      return <DefaultHero />;
  }
}
