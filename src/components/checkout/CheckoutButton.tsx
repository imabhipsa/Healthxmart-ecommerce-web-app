"use client";

import { Button } from "@/components/ui/button";
import { redirectToCheckout } from "@/lib/stripe";
import { ConvexProduct } from "@/lib/types";
import { useState } from "react";

interface CheckoutButtonProps {
  products: (ConvexProduct & { quantity: number })[];
  orderId?: string;
  className?: string;
}

/**
 * A button component that redirects to Stripe checkout
 */
export function CheckoutButton({
  products,
  orderId,
  className,
}: CheckoutButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleCheckout = async () => {
    if (products.length === 0) return;

    try {
      setIsLoading(true);
      await redirectToCheckout(products, orderId);
    } catch (error) {
      console.error("Checkout error:", error);
      alert("Failed to proceed to checkout. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      onClick={handleCheckout}
      disabled={isLoading || products.length === 0}
      className={className}
    >
      {isLoading ? "Processing..." : "Checkout with Stripe"}
    </Button>
  );
}
