import { Product } from "@/lib/store/wishlist-store";
import { WishlistItem } from "./WishlistItem";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useRef, useEffect, useState } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

interface VirtualizedWishlistListProps {
  items: Product[];
  className?: string;
}

export function VirtualizedWishlistList({
  items,
  className = "",
}: VirtualizedWishlistListProps) {
  const parentRef = useRef<HTMLDivElement>(null);
  const [itemHeight, setItemHeight] = useState(260);
  const isMobile = useMediaQuery("(max-width: 640px)");
  const isTablet = useMediaQuery("(max-width: 1024px)");

  // Update item height based on screen size
  useEffect(() => {
    const updateItemHeight = () => {
      if (isMobile) {
        setItemHeight(200); // Reduced height for mobile
      } else if (isTablet) {
        setItemHeight(220); // Adjusted for tablet
      } else {
        setItemHeight(180); // Desktop size
      }
    };

    updateItemHeight();
  }, [isMobile, isTablet]);

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => itemHeight,
    overscan: 2,
    paddingStart: 8,
    paddingEnd: 8,
  });

  return (
    <Card className={`${className} dark:bg-gray-800`}>
      <ScrollArea className="h-[600px] rounded-lg" ref={parentRef}>
        {items.length === 0 ? (
          <div className="h-full flex items-center justify-center text-muted-foreground p-4">
            No items in wishlist
          </div>
        ) : (
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: "100%",
              position: "relative",
            }}
          >
            {virtualizer.getVirtualItems().map((virtualItem) => (
              <div
                key={virtualItem.key}
                data-index={virtualItem.index}
                className="absolute top-0 left-0 w-full"
                style={{
                  height: `${virtualItem.size}px`,
                  transform: `translateY(${virtualItem.start}px)`,
                }}
              >
                <div className="p-2">
                  <WishlistItem item={items[virtualItem.index]} />
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </Card>
  );
}
