"use client";

import { useState, useEffect } from "react";
import { useConfigStore } from "@/lib/store/config-store";
import { Button } from "@/components/ui/button";
import Image from "next/image";

export function DefaultHero() {
  const configStore = useConfigStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !configStore?.config) {
    return (
      <section className="relative bg-white py-16 md:py-24 lg:py-32">
        <div className="container mx-auto px-6 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
            <div className="flex-1 space-y-8">
              <div>
                <div className="h-6 w-32 bg-gray-200 animate-pulse rounded" />
                <div className="h-12 w-96 bg-gray-200 animate-pulse rounded mt-4" />
                <div className="h-20 w-full bg-gray-200 animate-pulse rounded mt-6" />
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="h-12 w-32 bg-gray-200 animate-pulse rounded" />
                <div className="h-12 w-32 bg-gray-200 animate-pulse rounded" />
              </div>
            </div>
            <div className="flex-1">
              <div className="aspect-video w-full bg-gray-200 animate-pulse rounded-2xl" />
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
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          <div className="flex-1 space-y-8">
            <div>
              <p
                className="text-lg md:text-xl font-medium mb-4"
                style={{ color: "var(--primary-color)" }}
              >
                {heroSection.tagline}
              </p>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">{heroSection.heading}</h1>
              <p className="text-gray-600 text-lg md:text-xl leading-relaxed max-w-2xl">{heroSection.description}</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                className="transition-colors duration-200"
                style={{
                  backgroundColor: "var(--primary-color)",
                }}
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
                className="transition-colors duration-200"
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
                className="inline-block px-4 py-2 rounded-full"
                style={{
                  backgroundColor: `${themeColors.accent}20`,
                  color: "var(--accent-color)",
                }}
              >
                <p className="font-semibold">
                  Save up to {heroSection.discountAmount} off
                </p>
              </div>
            )}
          </div>

          {heroSection.showImage && (
            <div className="flex-1">
              <div className="relative w-full max-w-2xl lg:max-w-none">
                <Image
                  src={heroSection.imageUrl}
                  alt={heroSection.imageAlt}
                  width={700}
                  height={500}
                  className="w-full h-auto rounded-2xl shadow-2xl object-cover"
                  priority
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 45vw"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
