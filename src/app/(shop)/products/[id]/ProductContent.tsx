"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useCart } from "@/lib/cart-context-convex";
import { useConfigStore } from "@/lib/store/config-store";
import { useWishlistStore } from "@/lib/store/wishlist-store";
import { cn } from "@/lib/utils";
import { SignInButton } from "@clerk/nextjs";
import { useConvexAuth, useQuery } from "convex/react";
import {
  Check,
  ChevronRight,
  Facebook,
  Heart,
  Instagram,
  MinusIcon,
  PlusIcon,
  ShoppingCart,
  Trash2Icon,
  Twitter
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

function ProductImage({ storageId, alt }: { storageId: string; alt: string }) {
  const imageUrl = useQuery(api.products.getImageUrl, { storageId });

  if (!imageUrl) return null;

  return (
    <Image
      src={imageUrl}
      alt={alt}
      fill
      className="object-contain"
      sizes="(max-width: 768px) 100vw, 50vw"
      priority
      onError={(e) => {
        console.error("Failed to load image:", storageId);
        (e.target as HTMLImageElement).style.display = "none";
      }}
    />
  );
}

type ProductContentProps = {
  productId: string;
};

export default function ProductContent({ productId }: ProductContentProps) {
  const { addItem, removeItem, items } = useCart();
  const {
    addItem: addToWishlist,
    removeItem: removeFromWishlist,
    isInWishlist,
  } = useWishlistStore();
  const [isAdding, setIsAdding] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [isAddingToWishlist, setIsAddingToWishlist] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const { isAuthenticated } = useConvexAuth();
  const { config } = useConfigStore();

  // Fetch product data
  const product = useQuery(api.products.getById, {
    id: productId as Id<"products">,
  });

  // Fetch category data
  const category = useQuery(
    api.categories.getById,
    product?.category ? { id: product.category as Id<"categories"> } : "skip"
  );

  const isWishlisted = product ? isInWishlist(product._id) : false;
  const isInCart = product
    ? items.some((item) => item.productId === product._id)
    : false;

  const handleQuantityUpdate = (newQuantity: number) => {
    if (newQuantity < 1) {
      toast.error("Quantity cannot be less than 1");
      return;
    }
    if (product && newQuantity > product.stock) {
      toast.error(`Only ${product.stock} items available in stock`);
      return;
    }
    const maxQuantity = Math.min(10, product?.stock || 10);
    if (newQuantity > maxQuantity) {
      toast.error(`Maximum quantity allowed is ${maxQuantity}`);
      return;
    }
    setQuantity(newQuantity);
  };

  const handleAddToCart = async () => {
    if (!product) return;

    // Validate required selections
    if (product.colors && product.colors.length > 0 && !selectedColor) {
      toast.error("Please select a color");
      return;
    }

    if (product.sizes && product.sizes.length > 0 && !selectedSize) {
      toast.error("Please select a size");
      return;
    }

    if (product.stock <= 0) {
      toast.error("Product is out of stock");
      return;
    }

    if (quantity > product.stock) {
      toast.error(`Only ${product.stock} items available in stock`);
      return;
    }

    try {
      setIsAdding(true);
      await addItem(product._id, quantity);
      setShowSuccess(true);
      toast.success(
        `Added ${quantity} item${quantity > 1 ? "s" : ""} to cart!`
      );
      // Reset success message and quantity after 2 seconds
      setTimeout(() => {
        setShowSuccess(false);
        setQuantity(1);
      }, 2000);
    } catch (error) {
      console.error("Failed to add item to cart:", error);
      toast.error("Failed to add item to cart");
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveFromCart = async () => {
    if (!product) return;

    try {
      setIsRemoving(true);
      await removeItem(product._id);
    } catch (error) {
      console.error("Failed to remove item from cart:", error);
      toast.error("Failed to remove item from cart");
    } finally {
      setIsRemoving(false);
    }
  };

  const handleWishlistToggle = async () => {
    if (!product || !isAuthenticated || isAddingToWishlist || !category || !config?.features.enableWishlist) return;

    setIsAddingToWishlist(true);
    try {
      if (isWishlisted) {
        removeFromWishlist(product._id);
        toast.success("Removed from wishlist");
      } else {
        const wishlistProduct = {
          _id: product._id,
          name: product.name,
          description: product.description,
          price: product.price,
          image: product.image,
          category: category.name,
          stock: product.stock,
          createdAt: Date.now(),
        };
        addToWishlist(wishlistProduct);
        toast.success("Added to wishlist");
      }
    } catch (error) {
      console.error("Failed to update wishlist:", error);
      toast.error("Failed to update wishlist");
    } finally {
      setIsAddingToWishlist(false);
    }
  };

  if (!product) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Breadcrumb */}
      <div className="container mx-auto px-2 sm:px-4 py-4">
        <div className="flex flex-wrap items-center text-sm text-gray-600 dark:text-gray-400 gap-x-2 gap-y-1">
          <Link
            href="/"
            className="hover:text-pink-600 dark:hover:text-pink-400"
          >
            Home
          </Link>
          <ChevronRight className="h-4 w-4 mx-2" />
          <Link
            href="/products"
            className="hover:text-pink-600 dark:hover:text-pink-400"
          >
            Products
          </Link>
          {category && (
            <>
              <ChevronRight className="h-4 w-4 mx-2" />
              <Link
                href={`/products?category=${product?.category}`}
                className="hover:text-pink-600 dark:hover:text-pink-400"
              >
                {category.name}
              </Link>
            </>
          )}
          <ChevronRight className="h-4 w-4 mx-2" />
          <span className="text-gray-900 dark:text-gray-100">
            {product?.name}
          </span>
        </div>
      </div>

      <div className="container mx-auto px-2 sm:px-4 py-4 md:py-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 sm:p-6 md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
            {/* Product Images */}
            <div className="space-y-4">
              <div className="aspect-square relative rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700 w-full max-w-md mx-auto">
                <ProductImage storageId={product.image} alt={product.name} />
              </div>
              {/* Additional product images - will be dynamic when multiple images are available */}
              {product.additionalImages && product.additionalImages.length > 0 && (
                <div className="grid grid-cols-4 gap-2 sm:gap-4">
                  {product.additionalImages.slice(0, 4).map((imageId, i) => (
                    <div
                      key={i}
                      className="aspect-square relative rounded-md overflow-hidden bg-gray-100 dark:bg-gray-700 cursor-pointer hover:ring-2 hover:ring-pink-500 w-full"
                    >
                      <ProductImage
                        storageId={imageId}
                        alt={`${product.name} view ${i + 1}`}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-6 flex flex-col justify-between">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold mb-2 dark:text-white break-words">
                  {product?.name}
                </h1>
                <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                <div className="flex items-center gap-1">
                  <span className={`text-sm ${
                    product?.stock > 0 
                      ? product?.stock <= 5 
                        ? "text-orange-600 dark:text-orange-400" 
                        : "text-green-600 dark:text-green-400"
                      : "text-red-600 dark:text-red-400"
                  }`}>
                    {product?.stock > 0 
                      ? product?.stock <= 5 
                        ? `Only ${product?.stock} left in stock` 
                        : `${product?.stock} in stock`
                      : "Out of stock"
                    }
                  </span>
                </div>
                  {category && (
                    <Link
                      href={`/products?category=${product?.category}`}
                      className="hover:opacity-80 transition-opacity"
                    >
                      <Badge
                        variant="secondary"
                        className="text-sm cursor-pointer hover:bg-secondary/80"
                      >
                        {category.name}
                      </Badge>
                    </Link>
                  )}
                  {config?.features.enableWishlist && (
                    isAuthenticated ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className={cn(
                          "text-gray-600 hover:text-pink-600 dark:text-gray-400 dark:hover:text-pink-400",
                          isWishlisted && "text-pink-600 dark:text-pink-400"
                        )}
                        onClick={handleWishlistToggle}
                        disabled={isAddingToWishlist}
                      >
                        {isAddingToWishlist ? (
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-white dark:border-gray-600 dark:border-t-gray-300 mr-2" />
                        ) : (
                          <Heart
                            className={cn(
                              "h-5 w-5 mr-2",
                              isWishlisted && "fill-current"
                            )}
                          />
                        )}
                        {isWishlisted
                          ? "Remove from Wishlist"
                          : "Add to Wishlist"}
                      </Button>
                    ) : (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-gray-600 hover:text-pink-600 dark:text-gray-400 dark:hover:text-pink-400"
                          >
                            <Heart className="h-5 w-5 mr-2" />
                            Add to Wishlist
                          </Button>
                        </DialogTrigger>

                        <DialogContent className="dark:bg-gray-800">
                          <DialogHeader>
                            <DialogTitle className="dark:text-white">
                              Sign in required
                            </DialogTitle>
                            <DialogDescription className="dark:text-gray-400">
                              Please sign in to add items to your wishlist and
                              cart.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="flex justify-center mt-4">
                            <SignInButton mode="modal">
                              <Button>Sign In</Button>
                            </SignInButton>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )
                  )}
                </div>
              </div>

              <div className="flex items-baseline gap-2 sm:gap-4 flex-wrap">
                <span className="text-2xl sm:text-3xl font-bold text-pink-600 dark:text-pink-400">
                  {config?.currency?.symbol || "$"}
                  {product.salePrice || product.price}
                </span>
                {product.salePrice && product.salePrice < product.price && (
                  <>
                    <span className="text-base sm:text-lg text-gray-500 dark:text-gray-400 line-through">
                      {config?.currency?.symbol || "$"}
                      {product.price}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-green-600 dark:text-green-400">
                      {Math.round(((product.price - product.salePrice) / product.price) * 100)}% OFF
                    </span>
                  </>
                )}
              </div>

              {/* Dynamic size selection - only show if product has size variants */}
              {product.sizes && product.sizes.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3 dark:text-white">Size</h3>
                  <div className="flex gap-2 flex-wrap">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        className={`px-4 py-2 border rounded-md text-sm font-medium transition-all duration-200 ${
                          selectedSize === size
                            ? "border-pink-500 bg-pink-500 text-white"
                            : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-pink-500 hover:text-pink-500 dark:hover:text-pink-400"
                        } focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800`}
                        onClick={() => setSelectedSize(size)}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Dynamic color selection - only show if product has color variants */}
              {product.colors && product.colors.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3 dark:text-white">Color</h3>
                  <div className="flex gap-3 flex-wrap">
                    {product.colors.map((color) => (
                      <button
                        key={color.name}
                        className={`w-12 h-12 rounded-full border-2 ${
                          selectedColor === color.name
                            ? "border-pink-500 ring-2 ring-pink-500 ring-offset-2 dark:ring-offset-gray-800"
                            : "border-gray-300 dark:border-gray-600 hover:border-pink-500"
                        } focus:outline-none transition-all duration-200`}
                        style={{ backgroundColor: color.value || color.name.toLowerCase() }}
                        aria-label={color.name}
                        onClick={() => setSelectedColor(color.name)}
                        title={color.name}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Product tags - only show if product has tags */}
              {product.tags && product.tags.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3 dark:text-white">Tags</h3>
                  <div className="flex gap-2 flex-wrap">
                    {product.tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="outline"
                        className="text-xs border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                {product.description}
              </p>

              <div className="flex flex-col gap-2 sm:gap-4 items-stretch sm:flex-row sm:items-center">
                {!isInCart ? (
                  <>
                    <div className="flex items-center gap-2 bg-white dark:bg-gray-700 rounded-lg border dark:border-gray-600 p-1 w-full sm:w-auto">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleQuantityUpdate(quantity - 1)}
                        className="hover:text-pink-600 dark:hover:text-pink-400"
                      >
                        <MinusIcon className="h-4 w-4" />
                      </Button>
                      <span className="w-8 text-center font-medium dark:text-gray-200">
                        {quantity}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleQuantityUpdate(quantity + 1)}
                        className="hover:text-pink-600 dark:hover:text-pink-400"
                      >
                        <PlusIcon className="h-4 w-4" />
                      </Button>
                    </div>
                    <Button
                      size="lg"
                      className={`w-full sm:flex-1 relative ${
                        product.stock <= 0
                          ? "bg-gray-400 hover:bg-gray-400 cursor-not-allowed"
                          : "bg-pink-600 hover:bg-pink-700 dark:bg-pink-500 dark:hover:bg-pink-600"
                      }`}
                      onClick={handleAddToCart}
                      disabled={isAdding || showSuccess || product.stock <= 0}
                    >
                      {product.stock <= 0 ? (
                        "Out of Stock"
                      ) : isAdding ? (
                        <span className="inline-flex items-center gap-2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                          Adding...
                        </span>
                      ) : showSuccess ? (
                        <span className="inline-flex items-center gap-2">
                          <Check className="h-5 w-5" />
                          Added to Cart
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2">
                          <ShoppingCart className="h-5 w-5" />
                          Add to Cart
                        </span>
                      )}
                    </Button>
                  </>
                ) : (
                  <Button
                    size="lg"
                    variant="destructive"
                    className="w-full sm:flex-1"
                    onClick={handleRemoveFromCart}
                    disabled={isRemoving}
                  >
                    {isRemoving ? (
                      <span className="inline-flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                        Removing...
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2">
                        <Trash2Icon className="h-5 w-5" />
                        Remove from Cart
                      </span>
                    )}
                  </Button>
                )}
              </div>

              {/* Social Share */}
              <div>
                <h3 className="font-semibold mb-3 dark:text-white">Share</h3>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="hover:text-blue-600 dark:border-gray-600 dark:hover:text-blue-400"
                  >
                    <Facebook className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="hover:text-sky-500 dark:border-gray-600 dark:hover:text-sky-400"
                  >
                    <Twitter className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="hover:text-pink-600 dark:border-gray-600 dark:hover:text-pink-400"
                  >
                    <Instagram className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

