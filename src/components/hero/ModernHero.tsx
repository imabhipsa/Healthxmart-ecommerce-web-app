"use client";

import { useState, useEffect } from "react";
import { useConfigStore } from "@/lib/store/config-store";
import { Button } from "@/components/ui/button";
import Image from "next/image";

export function ModernHero() {
  const configStore = useConfigStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !configStore?.config) {
    return (
      <section className="relative py-16 md:py-24 lg:py-32 overflow-hidden bg-gray-50">
        <div className="container mx-auto px-6 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex flex-col lg:flex-row-reverse items-center gap-12 lg:gap-16">
            <div className="flex-1">
              <div className="aspect-video w-full bg-gray-200 animate-pulse rounded-3xl" />
            </div>
            <div className="flex-1 space-y-8">
              <div className="space-y-6">
                <div className="h-6 w-32 bg-gray-200 animate-pulse rounded" />
                <div className="h-24 w-full bg-gray-200 animate-pulse rounded" />
                <div className="h-20 w-full bg-gray-200 animate-pulse rounded" />
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="h-12 w-32 bg-gray-200 animate-pulse rounded" />
                <div className="h-12 w-32 bg-gray-200 animate-pulse rounded" />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const { heroSection, themeColors } = configStore.config;

  return (
    <section
      className="relative py-16 md:py-24 lg:py-32 overflow-hidden"
      style={
        {
          "--primary-color": themeColors.primary,
          "--secondary-color": themeColors.secondary,
          "--accent-color": themeColors.accent,
          background: `linear-gradient(to right, ${themeColors.primary}10, ${themeColors.secondary}10)`,
        } as React.CSSProperties
      }
    >
      <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" />

      <div className="container mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 relative">
        <div className="flex flex-col lg:flex-row-reverse items-center gap-12 lg:gap-16">
          {heroSection.showImage && (
            <div className="flex-1 relative">
              <div
                className="absolute -inset-4 rounded-full blur-3xl opacity-30"
                style={{
                  background: `linear-gradient(to right, ${themeColors.primary}40, ${themeColors.secondary}40)`,
                }}
              />
              <div className="relative w-full max-w-2xl lg:max-w-none">
                <Image
                  src={heroSection.imageUrl}
                  alt={heroSection.imageAlt}
                  width={800}
                  height={600}
                  className="relative w-full h-auto rounded-3xl shadow-xl object-cover"
                  priority
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 45vw"
                />
              </div>
            </div>
          )}

          <div className="flex-1 space-y-8">
            <div className="space-y-6">
              <div className="inline-block">
                <p
                  className="text-lg md:text-xl font-medium bg-clip-text text-transparent"
                  style={{
                    backgroundImage: `linear-gradient(to right, ${themeColors.primary}, ${themeColors.secondary})`,
                  }}
                >
                  {heroSection.tagline}
                </p>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight">
                {heroSection.heading}
              </h1>
              <p className="text-gray-600 text-lg md:text-xl leading-relaxed max-w-2xl">
                {heroSection.description}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className="transition-all duration-200"
                style={{
                  backgroundImage: `linear-gradient(to right, ${themeColors.primary}, ${themeColors.secondary})`,
                }}
                onMouseOver={(e) => {
                  const btn = e.target as HTMLButtonElement;
                  btn.style.backgroundImage = `linear-gradient(to right, ${themeColors.secondary}, ${themeColors.primary})`;
                }}
                onMouseOut={(e) => {
                  const btn = e.target as HTMLButtonElement;
                  btn.style.backgroundImage = `linear-gradient(to right, ${themeColors.primary}, ${themeColors.secondary})`;
                }}
              >
                {heroSection.primaryButtonText}
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-2 transition-colors duration-200"
                style={{
                  borderColor: themeColors.primary,
                  color: themeColors.primary,
                }}
                onMouseOver={(e) => {
                  const btn = e.target as HTMLButtonElement;
                  btn.style.borderColor = themeColors.secondary;
                  btn.style.color = themeColors.secondary;
                }}
                onMouseOut={(e) => {
                  const btn = e.target as HTMLButtonElement;
                  btn.style.borderColor = themeColors.primary;
                  btn.style.color = themeColors.primary;
                }}
              >
                {heroSection.secondaryButtonText}
              </Button>
            </div>

            {heroSection.showDiscount && (
              <div
                className="inline-block px-6 py-3 rounded-full"
                style={{
                  background: `linear-gradient(to right, ${themeColors.primary}10, ${themeColors.secondary}10)`,
                }}
              >
                <p
                  className="font-semibold bg-clip-text text-transparent"
                  style={{
                    backgroundImage: `linear-gradient(to right, ${themeColors.primary}, ${themeColors.secondary})`,
                  }}
                >
                  Save up to {heroSection.discountAmount} off
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
