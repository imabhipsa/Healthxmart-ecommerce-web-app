"use client";

import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { useCart } from "@/lib/cart-context-convex";
import { Product, useWishlistStore } from "@/lib/store/wishlist-store";
import { useConfigStore } from "@/lib/store/config-store";
import type { ConvexProduct } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useQuery, useConvexAuth } from "convex/react";
import { Check, Eye, Heart, ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { SignInButton } from "@clerk/nextjs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface ProductCardProps {
  product: ConvexProduct;
  currencySymbol?: string;
}

function ProductImage({ storageId, alt }: { storageId: string; alt: string }) {
  const imageUrl = useQuery(api.products.getImageUrl, { storageId });

  if (!imageUrl) return null;

  return (
    <Image
      src={imageUrl}
      alt={alt}
      fill
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      className="object-cover transition-all group-hover:scale-105"
      priority
      onError={(e) => {
        console.error("Failed to load image:", storageId);
        (e.target as HTMLImageElement).style.display = "none";
      }}
    />
  );
}

export function ProductCard({
  product,
  currencySymbol = "₹",
}: ProductCardProps) {
  const { addItem } = useCart();
  const {
    addItem: addToWishlist,
    removeItem: removeFromWishlist,
    isInWishlist,
  } = useWishlistStore();
  const { config } = useConfigStore();
  const [isAdding, setIsAdding] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isAddingToWishlist, setIsAddingToWishlist] = useState(false);
  const isWishlisted = isInWishlist(product._id);
  const { isAuthenticated } = useConvexAuth();

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();

    try {
      setIsAdding(true);
      await addItem(product._id, 1);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    } catch (error) {
      console.error("Failed to add item to cart:", error);
    } finally {
      setIsAdding(false);
    }
  };

  const handleWishlistToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated || !config?.features.enableWishlist) return;

    setIsAddingToWishlist(true);
    try {
      if (isWishlisted) {
        removeFromWishlist(product._id);
      } else {
        const wishlistProduct: Product = {
          _id: product._id,
          name: product.name,
          description: product.description,
          price: product.price,
          image: product.image,
          category: product.category,
          stock: product.stock,
        };
        addToWishlist(wishlistProduct);
      }
    } finally {
      setIsAddingToWishlist(false);
    }
  };

  const LoginDialog = () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          size="icon"
          variant={isWishlisted ? "default" : "secondary"}
          className={cn(
            "rounded-full transition-colors",
            isWishlisted && "bg-pink-600 hover:bg-pink-700"
          )}
        >
          <Heart className={cn("h-4 w-4", isWishlisted && "fill-current")} />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Sign in required</DialogTitle>
          <DialogDescription>
            Please sign in to add items to your wishlist and cart.
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-center mt-4">
          <SignInButton mode="modal">
            <Button>Sign In</Button>
          </SignInButton>
        </div>
      </DialogContent>
    </Dialog>
  );

  return (
    <div className="group relative bg-white dark:bg-gray-900 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 dark:border dark:border-gray-800">
      {/* Image Container */}
      <div className="relative aspect-square overflow-hidden rounded-t-xl bg-gray-100 dark:bg-gray-800">
        {product.image ? (
          <ProductImage storageId={product.image} alt={product.name} />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-gray-400 dark:text-gray-500">No image</span>
          </div>
        )}

        {/* Hover Actions */}
        <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 transition-opacity group-hover:opacity-100 bg-black/5 dark:bg-black/20 backdrop-blur-sm">
          {config?.features.enableWishlist && (
            isAuthenticated ? (
              <Button
                size="icon"
                variant={isWishlisted ? "default" : "secondary"}
                className={cn(
                  "rounded-full transition-colors",
                  isWishlisted && "bg-pink-600 hover:bg-pink-700"
                )}
                onClick={handleWishlistToggle}
                disabled={isAddingToWishlist}
              >
                {isAddingToWishlist ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-white"/>
                ) : (
                  <Heart
                    className={cn("h-4 w-4", isWishlisted && "fill-current")}
                  />
                )}
              </Button>
            ) : (
              <LoginDialog />
            )
          )}
          -


          <Button
            size="icon"
            variant="secondary"
            className="rounded-full"
            // onClick={handleAddToCart}
            disabled={isAdding || showSuccess}
          >
            {isAdding ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-white" />
            ) : showSuccess ? (
              <Check className="h-4 w-4" />
            ) : (
              <ShoppingCart className="h-4 w-4" />
            )}
          </Button>

          <Link href={`/products/${product._id}`}>
          
            {/* {(e) => e.stopPropagation()} add this onclick */}
            <Button onClick={(e) => e.stopPropagation()} size="icon" variant="secondary" className="rounded-full">
              <Eye className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <Link href={`/products/${product._id}`}>
          <h3 className="font-medium text-gray-900 dark:text-white group-hover:text-pink-600 transition-colors line-clamp-1">
            {product.name}
          </h3>
        </Link>

        <div className="mt-2 flex items-center gap-2">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            ({product.stock} in stock)
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between">
          <span className="text-sm text-gray-500 dark:text-gray-400 capitalize">
            {product.category}
          </span>
          <span className="font-medium text-pink-600 dark:text-pink-400">
            {currencySymbol}
            {product.price.toFixed(2)}
          </span>
        </div>
      </div>
    </div>
  );
}
