"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useConfigStore } from "@/lib/store/config-store";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { cn } from "@/lib/utils";
import { useConvexAuth } from "convex/react";

export function Footer() {
  const configStore = useConfigStore();
  const [mounted, setMounted] = useState(false);
  const { isAuthenticated } = useConvexAuth();
  
  // Fetch dynamic data
  const categories = useQuery(api.categories.getAll, {}) || [];

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !configStore?.config) {
    return (
      <footer className="bg-[#EEEFFB] dark:bg-gray-900 pt-16 pb-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="h-8 w-32 bg-gray-200 dark:bg-gray-800 animate-pulse rounded" />
              <div className="flex space-x-2">
                <div className="h-10 w-48 bg-gray-200 dark:bg-gray-800 animate-pulse rounded" />
                <div className="h-10 w-24 bg-gray-200 dark:bg-gray-800 animate-pulse rounded" />
              </div>
              <div className="h-4 w-40 bg-gray-200 dark:bg-gray-800 animate-pulse rounded" />
            </div>
            {/* Skeleton for other sections */}
            <div className="space-y-4">
              <div className="h-6 w-24 bg-gray-200 dark:bg-gray-800 animate-pulse rounded" />
              <div className="space-y-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="h-4 w-32 bg-gray-200 dark:bg-gray-800 animate-pulse rounded"
                  />
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <div className="h-6 w-24 bg-gray-200 dark:bg-gray-800 animate-pulse rounded" />
              <div className="space-y-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="h-4 w-32 bg-gray-200 dark:bg-gray-800 animate-pulse rounded"
                  />
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <div className="h-6 w-24 bg-gray-200 dark:bg-gray-800 animate-pulse rounded" />
              <div className="space-y-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="h-4 w-32 bg-gray-200 dark:bg-gray-800 animate-pulse rounded"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  const config = configStore.config;

  return (
    <footer className="bg-[#EEEFFB] dark:bg-gray-900 pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Section */}
          <div className="space-y-4">
            <h2
              className="text-2xl font-bold dark:text-white"
              style={{ color: config.themeColors.secondary }}
            >
              {config.companyName}
            </h2>
            <div className="flex space-x-2">
              <Input
                type="email"
                placeholder="Enter Email Address"
                className="bg-white dark:bg-gray-800 dark:border-gray-700 dark:placeholder-gray-400 dark:text-white"
              />
              <Button
                className={cn(
                  "text-white transition-colors",
                  "hover:opacity-90"
                )}
                style={{ backgroundColor: config.themeColors.primary }}
              >
                Sign Up
              </Button>
            </div>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Contact us: {config.contactEmail}
            </p>
          </div>

          {/* Categories */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-purple-900 dark:text-purple-400">
              Categories
            </h3>
            <ul className="space-y-2 text-gray-600 dark:text-gray-400">
              {categories.slice(0, 5).map((category) => (
                <li key={category._id}>
                  <Link
                    href={`/products?category=${category._id}`}
                    className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
              {categories.length === 0 && (
                <li className="text-sm italic">No categories available</li>
              )}
            </ul>
          </div>

          {/* Customer Care */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-purple-900 dark:text-purple-400">
              Customer Care
            </h3>
            <ul className="space-y-2 text-gray-600 dark:text-gray-400">
              {isAuthenticated && (
                <li>
                  <Link
                    href="/account"
                    className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors"
                  >
                    My Account
                  </Link>
                </li>
              )}
              {isAuthenticated && (
                <li>
                  <Link
                    href="/account/orders"
                    className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors"
                  >
                    My Orders
                  </Link>
                </li>
              )}
              {isAuthenticated && config.features.enableWishlist && (
                <li>
                  <Link
                    href="/account/wishlist"
                    className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors"
                  >
                    My Wishlist
                  </Link>
                </li>
              )}
              {isAuthenticated && (
                <li>
                  <Link
                    href="/account/addresses"
                    className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors"
                  >
                    Manage Addresses
                  </Link>
                </li>
              )}
              <li>
                <Link
                  href="/contact"
                  className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-purple-900 dark:text-purple-400">
              Quick Links
            </h3>
            <ul className="space-y-2 text-gray-600 dark:text-gray-400">
              <li>
                <Link
                  href="/products"
                  className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors"
                >
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  href="/categories"
                  className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors"
                >
                  Browse Categories
                </Link>
              </li>
              {config.features.enableCart && (
                <li>
                  <Link
                    href="/cart"
                    className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors"
                  >
                    Shopping Cart
                  </Link>
                </li>
              )}
              <li>
                <Link
                  href="/about"
                  className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-pink-600 dark:hover:text-pink-400 transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
