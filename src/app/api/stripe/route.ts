import { NextResponse } from "next/server";
import Stripe from "stripe";

// Define types for the checkout items
interface CheckoutItem {
  name: string;
  price: number;
  quantity?: number;
  image?: string;
  description?: string;
}

interface CheckoutRequest {
  items: CheckoutItem[];
  success_url: string;
  cancel_url: string;
  order_id?: string;
}

// Initialize Stripe with the secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2025-03-31.basil", // Use the latest API version
});

export async function POST(request: Request) {
  try {
    const body: CheckoutRequest = await request.json();
    const { items, success_url, cancel_url } = body;

    // Validate the request
    if (!items || !items.length) {
      return NextResponse.json(
        { error: "Please provide items to checkout" },
        { status: 400 }
      );
    }

    if (!success_url || !cancel_url) {
      return NextResponse.json(
        { error: "Please provide success and cancel URLs" },
        { status: 400 }
      );
    }

    // Create line items for Stripe
    const line_items = items.map((item: CheckoutItem) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: item.name,
          images: item.image ? [item.image] : [],
          description: item.description || "",
        },
        unit_amount: Math.round(item.price * 100), // Stripe requires amount in cents
      },
      quantity: item.quantity || 1,
    }));

    // Create a Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items,
      mode: "payment",
      success_url: success_url,
      cancel_url: cancel_url,
      metadata: {
        order_id: body.order_id || "",
      },
    });

    // Return the session ID and URL
    return NextResponse.json({ sessionId: session.id, url: session.url });
  } catch (error) {
    console.error("Stripe checkout error:", error);
    return NextResponse.json(
      { error: "Error creating checkout session" },
      { status: 500 }
    );
  }
}
