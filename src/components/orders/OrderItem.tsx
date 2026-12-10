import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useQuery } from "convex/react";
import { format } from "date-fns";
import { motion } from "motion/react";
import { useState } from "react";
import { PackageIcon, ChevronDownIcon } from "lucide-react";
import { Card, CardContent } from "../ui/card";
import { Skeleton } from "../ui/skeleton";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible";
import { cn } from "@/lib/utils";
import { useConfigStore } from "@/lib/store/config-store";

interface OrderItemProps {
  orderId: Id<"orders">;
  className?: string;
}

const formatCurrency = (amount: number, symbol: string = "$") => {
  return `${symbol}${amount.toFixed(2)}`;
};

const OrderStatus = ({ status }: { status: string }) => {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
        return "text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/20";
      case "shipped":
        return "text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/20";
      case "processing":
        return "text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/20";
      default:
        return "text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-900/20";
    }
  };

  return (
    <span
      className={cn(
        "px-2 py-1 text-xs font-medium rounded-full",
        getStatusColor(status)
      )}
    >
      {status.toUpperCase()}
    </span>
  );
};

export function OrderItem({ orderId, className }: OrderItemProps) {
  const orderDetails = useQuery(api.orders.getOrderDetails, { orderId });
  const [isOpen, setIsOpen] = useState(false);
  const { config } = useConfigStore();

  if (!orderDetails) {
    return (
      <Card className={cn("w-full", className)}>
        <CardContent className="p-6">
          <div className="space-y-3">
            <Skeleton className="h-4 w-[250px]" />
            <Skeleton className="h-4 w-[200px]" />
            <Skeleton className="h-4 w-[150px]" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const { order, items, address } = orderDetails;

  return (
    <Card
      className={cn("mb-4 dark:bg-gray-800 dark:border-gray-700", className)}
    >
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <PackageIcon className="h-8 w-8 text-gray-400 dark:text-gray-500" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Order placed{" "}
                  {format(new Date(order.createdAt), "MMMM d, yyyy")}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  Order ID: {order._id.slice(0, 8)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <OrderStatus status={order.status} />
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="icon">
                  <ChevronDownIcon
                    className={`h-4 w-4 transform transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </Button>
              </CollapsibleTrigger>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="text-pink-600 dark:text-pink-400"
              >
                {items.length} {items.length === 1 ? "item" : "items"}
              </Badge>
              <span className="text-lg font-bold text-pink-600 dark:text-pink-400">
                {formatCurrency(order.totalAmount, config?.currency?.symbol)}
              </span>
            </div>
            <Badge
              variant={
                order.paymentStatus === "paid" ? "secondary" : "destructive"
              }
            >
              {order.paymentStatus.toUpperCase()}
            </Badge>
          </div>
        </div>

        <CollapsibleContent>
          <Separator className="dark:border-gray-700" />
          <div className="p-6">
            <div className="space-y-6">
              {items.map((item) => (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="flex gap-4"
                >
                  <div className="flex-1">
                    <h4 className="font-medium dark:text-white">
                      {item.product?.name}
                    </h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Quantity: {item.quantity}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium dark:text-white">
                      {formatCurrency(
                        item.priceAtTime * item.quantity,
                        config?.currency?.symbol
                      )}
                    </p>
                  </div>
                </motion.div>
              ))}

              <Separator className="dark:border-gray-700" />

              {address && (
                <>
                  <div className="space-y-1">
                    <p className="font-medium dark:text-white">
                      Shipping Address
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {address.name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {address.phone}
                    </p>
                  </div>
                  <Separator className="dark:border-gray-700" />
                </>
              )}

              <div className="flex justify-between font-medium">
                <span className="dark:text-white">Total</span>
                <span className="text-pink-600 dark:text-pink-400">
                  {formatCurrency(order.totalAmount, config?.currency?.symbol)}
                </span>
              </div>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
