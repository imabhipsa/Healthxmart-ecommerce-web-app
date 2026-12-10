import { ConvexProduct } from "./types";

/**
 * Creates a Stripe checkout session for the given items
 * @param items Products to checkout
 * @param orderId Optional order ID to associate with this checkout
 * @returns The Stripe checkout session URL
 */
export async function createCheckoutSession(
  items: (ConvexProduct & { quantity: number })[],
  orderId?: string
) {
  try {
    // Get the current origin for success/cancel URLs
    const origin = typeof window !== "undefined" ? window.location.origin : "";

    const response = await fetch("/api/stripe", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        items,
        order_id: orderId,
        success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/checkout/cancel`,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to create checkout session");
    }

    const { url } = await response.json();
    return url;
  } catch (error) {
    console.error("Error creating checkout session:", error);
    throw error;
  }
}

/**
 * Redirects the user to the Stripe checkout page
 * @param items Products to checkout
 * @param orderId Optional order ID to associate with this checkout
 */
export async function redirectToCheckout(
  items: (ConvexProduct & { quantity: number })[],
  orderId?: string
) {
  try {
    const url = await createCheckoutSession(items, orderId);
    if (url) {
      window.location.href = url;
    }
  } catch (error) {
    console.error("Error redirecting to checkout:", error);
    throw error;
  }
}
