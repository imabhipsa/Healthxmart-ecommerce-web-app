"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";

export default function CheckoutSuccessPage() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    // Here you would typically verify the payment with your backend
    // and update the order status in your database
    if (sessionId) {
      // This is where you would make an API call to verify the payment
      // For example: fetch('/api/verify-payment', { method: 'POST', body: JSON.stringify({ sessionId }) })

      // For demo purposes, we'll just log the session ID
      console.log('Payment verified for session:', sessionId);
    }
  }, [sessionId]);

  return (
    <div className="container max-w-md mx-auto py-10">
      <Card>
        <CardHeader>
          <CardTitle className="text-center text-2xl">
            Payment Successful!
          </CardTitle>
          <CardDescription className="text-center">
            Thank you for your purchase
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-center">
            <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8 text-green-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
          </div>
          <p className="text-center text-gray-600">
            Your order has been successfully processed. You will receive a
            confirmation email shortly.
          </p>
          {sessionId && (
            <p className="text-xs text-gray-500 text-center">
              Session ID: {sessionId}
            </p>
          )}
        </CardContent>
        <CardFooter className="flex justify-center space-x-4">
          <Button asChild>
            <Link href="/">Return to Home</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/account/orders">View Orders</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
