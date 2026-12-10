"use client";

import { OrderFilters } from "@/components/orders/OrderFilters";
import { VirtualizedOrderList } from "@/components/orders/VirtualizedOrderList";
import { Button } from "@/components/ui/button";
import { useOrders } from "@/lib/hooks/useOrders";
import { ArrowLeftIcon, ShoppingBagIcon } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";

export default function OrderContent() {
  const { orders, isLoading, isEmpty } = useOrders();

  // Show loading state while orders are loading
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            {/* Add skeleton UI here */}
            <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded mb-8" />
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-40 bg-gray-200 dark:bg-gray-700 rounded"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/account">
              <ArrowLeftIcon className="h-4 w-4" />
            </Link>
          </Button>
          <h1 className="text-3xl font-bold dark:text-white">Your Orders</h1>
        </div>

        {!isEmpty ? (
          <div className="max-w-4xl mx-auto">
            <OrderFilters />
            <VirtualizedOrderList orders={orders} className="h-[800px] pr-4" />
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: {
                type: "spring",
                stiffness: 100,
                damping: 15,
              },
            }}
            className="text-center py-16"
          >
            <ShoppingBagIcon className="h-16 w-16 mx-auto text-gray-400 dark:text-gray-500 mb-6" />
            <h2 className="text-2xl font-semibold mb-4 dark:text-white">
              No orders yet
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Looks like you haven&apos;t placed any orders yet.
            </p>
            <Button asChild>
              <Link href="/products">Start Shopping</Link>
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
