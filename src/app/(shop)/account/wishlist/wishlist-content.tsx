"use client";

import { Button } from "@/components/ui/button";
import { useWishlist } from "@/lib/hooks/useWishlist";
import { useConfigStore } from "@/lib/store/config-store";
import { ArrowLeftIcon, Heart } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { WishlistFilters } from "@/components/wishlist/WishlistFilters";
import { VirtualizedWishlistList } from "@/components/wishlist/VirtualizedWishlistList";

export default function WishlistContent() {
  const { items, isLoading, isEmpty } = useWishlist();
  const { config } = useConfigStore();

  // Show message if wishlist is disabled
  if (!config?.features.enableWishlist) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4 py-8 flex flex-col items-center justify-center min-h-[400px] gap-4">
          <Heart className="h-16 w-16 text-gray-400" />
          <h2 className="text-2xl font-semibold">Wishlist Feature Disabled</h2>
          <p className="text-muted-foreground text-center">
            The wishlist feature is currently disabled. Please contact the administrator if you need access to this feature.
          </p>
          <Link href="/products">
            <Button>Continue Shopping</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Show loading state
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="animate-pulse">
          <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded mb-4" />
          <div className="grid grid-cols-1 gap-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-[120px] bg-gray-200 dark:bg-gray-700 rounded"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Show empty state
  if (isEmpty) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="container mx-auto px-4 py-6 flex flex-col items-center justify-center min-h-[400px] gap-4"
      >
        <Heart className="h-16 w-16 text-gray-400" />
        <h2 className="text-2xl font-semibold">Your wishlist is empty</h2>
        <p className="text-muted-foreground">
          Add items to your wishlist to save them for later
        </p>
        <Link href="/products">
          <Button>Continue Shopping</Button>
        </Link>
      </motion.div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/account">
              <ArrowLeftIcon className="h-4 w-4" />
            </Link>
          </Button>
          <h1 className="text-3xl font-bold dark:text-white">My Wishlist</h1>
          <Badge variant="secondary" className="ml-2">
            {items.length} {items.length === 1 ? "item" : "items"}
          </Badge>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Wishlist Items */}
          <div className="lg:col-span-12">
            {/* Filters */}
            <WishlistFilters />

            {/* Products List */}
            <div className="mt-4">
              <VirtualizedWishlistList items={items} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
