import { useVirtualizer } from "@tanstack/react-virtual";
import { useRef } from "react";
import { Order } from "@/lib/types/order";
import { OrderItem } from "./OrderItem";
import { ScrollArea } from "@/components/ui/scroll-area";

interface VirtualizedOrderListProps {
  orders: Order[];
  className?: string;
}

export function VirtualizedOrderList({
  orders,
  className,
}: VirtualizedOrderListProps) {
  const parentRef = useRef<HTMLDivElement>(null);

  // Ensure orders is an array
  const safeOrders = Array.isArray(orders) ? orders : [];

  const virtualizer = useVirtualizer({
    count: safeOrders.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 200, // Estimated height of each order item
    overscan: 5, // Number of items to render outside of the visible area
  });

  // If no orders, show a message
  if (safeOrders.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        No orders found
      </div>
    );
  }

  return (
    <ScrollArea className={className}>
      <div
        ref={parentRef}
        className="relative w-full"
        style={{ height: `${virtualizer.getTotalSize()}px` }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            transform: `translateY(${virtualizer.getVirtualItems()[0]?.start ?? 0}px)`,
          }}
        >
          {virtualizer.getVirtualItems().map((virtualItem) => (
            <div
              key={virtualItem.key}
              data-index={virtualItem.index}
              ref={virtualizer.measureElement}
            >
              <OrderItem orderId={safeOrders[virtualItem.index]._id} />
            </div>
          ))}
        </div>
      </div>
    </ScrollArea>
  );
}
