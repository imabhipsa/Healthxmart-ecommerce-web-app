"use client";

import { HeroSection } from "@/components/HeroSection";
import { ProductCard } from "@/components/products/ProductCard";
import { CategoryCard } from "@/components/CategoryCard";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { ConvexProduct, ConvexCategory } from "@/lib/types";
import { useConfigStore } from "@/lib/store/config-store";
import { useCategories } from "@/lib/hooks/useCategories";

export default function Home() {
  const products = useQuery(api.products.getAll, {
    page: 1,
    itemsPerPage: 8, // We only need 8 products for featured and latest sections
  });
  const featuredCategories = useQuery(api.categories.getFeatured);
  const { categories: allCategories, isLoading: isLoadingCategories } =
    useCategories();
  const configStore = useConfigStore();

  if (
    products === undefined ||
    featuredCategories === undefined ||
    isLoadingCategories ||
    !configStore?.config
  ) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  const { config } = configStore;

  const categoryCount = products.reduce(
    (acc: Record<string, number>, product: ConvexProduct) => {
      const categoryId = product.category;
      acc[categoryId] = (acc[categoryId] || 0) + 1;
      return acc;
    },
    {}
  );

  // Create a map of category IDs to names
  const categoryMap = allCategories.reduce(
    (acc: Record<string, string>, category: ConvexCategory) => {
      acc[category._id] = category.name;
      return acc;
    },
    {}
  );

  const featuredProducts = products.slice(0, 4).map((product) => ({
    ...product,
    category: categoryMap[product.category] || "Unknown Category",
    currency: config.currency,
  }));

  const latestProducts = products.slice(4, 8).map((product) => ({
    ...product,
    category: categoryMap[product.category] || "Unknown Category",
    currency: config.currency,
  }));

  return (
    <main className="min-h-screen dark:bg-gray-950">
      <HeroSection />

      {/* Featured Categories */}
      <section className="py-16 bg-white dark:bg-gray-950">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 dark:text-white">
            Featured Categories
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredCategories.map((category: ConvexCategory) => (
              <CategoryCard
                key={category._id}
                category={{
                  ...category,
                  productCount: categoryCount[category._id] || 0,
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 dark:text-white">
            Featured Products
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {featuredProducts.map((product: ConvexProduct) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Latest Products */}
      <section className="py-16 bg-white dark:bg-gray-950">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 dark:text-white">
            Latest Products
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {latestProducts.map((product: ConvexProduct) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-950/20 dark:to-purple-950/20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6 dark:text-white">
            Subscribe to Our Newsletter
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Get the latest updates about new products and upcoming sales
          </p>
          <div className="max-w-md mx-auto flex gap-4">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-pink-500 dark:bg-gray-800 dark:text-white dark:placeholder-gray-400"
            />
            <button className="px-6 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors">
              Subscribe
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
