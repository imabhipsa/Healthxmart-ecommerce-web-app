import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useConfigStore } from "@/lib/store/config-store";
import { useWishlistStore, Product } from "@/lib/store/wishlist-store";
import { Check, Trash2, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { ProductImage } from "./ProductImage";
import { Badge } from "@/components/ui/badge";
import { useState, useRef, useEffect } from "react";
import { useCart } from "@/lib/cart-context-convex";
import { useConvexAuth } from "convex/react";
import { SignInButton } from "@clerk/nextjs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";

interface WishlistItemProps {
  item: Product;
}

export function WishlistItem({ item }: WishlistItemProps) {
  const { removeItem } = useWishlistStore();
  const { config } = useConfigStore();
  const { addItem } = useCart();
  const [isAdding, setIsAdding] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const { isAuthenticated } = useConvexAuth();

  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (cardRef.current) {
      cardRef.current.style.opacity = "0";
      cardRef.current.style.transform = "translateY(20px) scale(0.95)";
      requestAnimationFrame(() => {
        cardRef.current!.style.transition =
          "opacity 0.5s ease-out, transform 0.5s cubic-bezier(0.4,0,0.2,1)";
        cardRef.current!.style.opacity = "1";
        cardRef.current!.style.transform = "translateY(0) scale(1)";
      });
      // Hover animation (optional, can use Tailwind for this)
      cardRef.current.addEventListener("mouseenter", () => {
        cardRef.current!.style.transform = "scale(1.02)";
      });
      cardRef.current.addEventListener("mouseleave", () => {
        cardRef.current!.style.transform = "scale(1)";
      });
    }
  }, []);

  const handleAddToCart = async () => {
    try {
      setIsAdding(true);
      await addItem(item._id, 1);
      setShowSuccess(true);

      setTimeout(() => {
        removeItem(item._id);
        toast.success("Item moved to cart");
      }, 1000);
    } catch (error) {
      console.error("Failed to add item to cart:", error);
      toast.error("Failed to add item to cart");
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div ref={cardRef} className="transform transition-all duration-200">
      <Card className="overflow-hidden">
        <div className="flex gap-6 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
          {/* Image Section */}
          <div className="relative aspect-square w-24 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-700">
            {item.image ? (
              <ProductImage
                storageId={item.image}
                alt={item.name}
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-gray-400 dark:text-gray-500">
                  No image
                </span>
              </div>
            )}
          </div>

          {/* Content Section */}
          <div className="flex-grow space-y-2">
            <Link
              href={`/products/${item._id}`}
              className="hover:text-pink-600 transition-colors dark:text-gray-100"
            >
              <h3 className="font-semibold text-lg line-clamp-1">
                {item.name}
              </h3>
            </Link>

            <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2 hidden sm:block">
              {item.description}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                {item.category}
              </Badge>
              {item.stock > 0 ? (
                <Badge variant="success" className="text-xs">
                  In Stock
                </Badge>
              ) : (
                <Badge variant="destructive" className="text-xs">
                  Out of Stock
                </Badge>
              )}
            </div>

            <div className="flex items-center justify-between pt-2">
              <p
                className="text-sm sm:text-2xl font-bold text-pink-600 dark:text-pink-400"
                style={{ color: config?.themeColors.primary }}
              >
                {config?.currency?.symbol}
                {item.price.toFixed(2)}
              </p>

              <div className="flex items-center gap-2">
                {item.stock > 0 && (
                  <Button
                    size="sm"
                    className="h-9"
                    onClick={handleAddToCart}
                    disabled={isAdding || showSuccess}
                  >
                    {isAdding ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-white" />
                    ) : showSuccess ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <>
                        <ShoppingCart className="h-4 w-4 sm:mr-2" />
                        <span className="hidden sm:inline">Add to Cart</span>
                      </>
                    )}
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeItem(item._id)}
                  className="h-9 w-9 hover:text-red-600 dark:hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
