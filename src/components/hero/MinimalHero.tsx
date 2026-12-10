"use client";

import { useState, useEffect } from "react";
import { useConfigStore } from "@/lib/store/config-store";
import { Button } from "@/components/ui/button";
import Image from "next/image";

export function MinimalHero() {
  const configStore = useConfigStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !configStore?.config) {
    return (
      <section className="relative bg-white py-16 md:py-24 lg:py-32">
        <div className="container mx-auto px-6 sm:px-8 lg:px-12 xl:px-16">
          <div className="max-w-5xl mx-auto text-center space-y-8">
            <div className="space-y-6">
              <div className="h-6 w-32 bg-gray-200 animate-pulse rounded mx-auto" />
              <div className="h-24 w-full bg-gray-200 animate-pulse rounded" />
              <div className="h-16 w-2/3 bg-gray-200 animate-pulse rounded mx-auto" />
            </div>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <div className="h-12 w-32 bg-gray-200 animate-pulse rounded" />
              <div className="h-12 w-32 bg-gray-200 animate-pulse rounded" />
            </div>
            <div className="mt-12">
              <div className="aspect-video w-full max-w-3xl mx-auto bg-gray-200 animate-pulse rounded-lg" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  const { heroSection, themeColors } = configStore.config;

  return (
    <section
      className="relative bg-white py-16 md:py-24 lg:py-32"
      style={
        {
          "--primary-color": themeColors.primary,
          "--secondary-color": themeColors.secondary,
          "--accent-color": themeColors.accent,
        } as React.CSSProperties
      }
    >
      <div className="container mx-auto px-6 sm:px-8 lg:px-12 xl:px-16">
        <div className="max-w-5xl mx-auto text-center space-y-8">
          <div className="space-y-6">
            <p
              className="text-lg md:text-xl font-medium"
              style={{ color: "var(--primary-color)" }}
            >
              {heroSection.tagline}
            </p>
            <h1
              className="text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-tight leading-tight"
              style={{ color: "var(--secondary-color)" }}
            >
              {heroSection.heading}
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              {heroSection.description}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button
              size="lg"
              className="transition-colors duration-200"
              style={{ backgroundColor: "var(--primary-color)" }}
              onMouseOver={(e) => {
                (e.target as HTMLButtonElement).style.backgroundColor =
                  "var(--secondary-color)";
              }}
              onMouseOut={(e) => {
                (e.target as HTMLButtonElement).style.backgroundColor =
                  "var(--primary-color)";
              }}
            >
              {heroSection.primaryButtonText}
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-2 transition-colors duration-200"
              style={{
                borderColor: "var(--primary-color)",
                color: "var(--primary-color)",
              }}
              onMouseOver={(e) => {
                const btn = e.target as HTMLButtonElement;
                btn.style.borderColor = "var(--secondary-color)";
                btn.style.color = "var(--secondary-color)";
              }}
              onMouseOut={(e) => {
                const btn = e.target as HTMLButtonElement;
                btn.style.borderColor = "var(--primary-color)";
                btn.style.color = "var(--primary-color)";
              }}
            >
              {heroSection.secondaryButtonText}
            </Button>
          </div>

          {heroSection.showDiscount && (
            <div
              className="inline-block px-6 py-3 rounded-full"
              style={{
                backgroundColor: `${themeColors.accent}10`,
                color: "var(--accent-color)",
              }}
            >
              <p className="font-semibold">
                Save up to {heroSection.discountAmount} off
              </p>
            </div>
          )}

          {heroSection.showImage && (
            <div className="mt-12">
              <div className="relative w-full max-w-4xl mx-auto">
                <Image
                  src={heroSection.imageUrl}
                  alt={heroSection.imageAlt}
                  width={900}
                  height={600}
                  className="w-full h-auto rounded-lg shadow-xl object-cover"
                  priority
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 80vw, 70vw"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
