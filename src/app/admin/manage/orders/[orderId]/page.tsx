"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useParams } from "next/navigation";
import { Id } from "@/convex/_generated/dataModel";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDistance } from "date-fns";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useConfigStore } from "@/lib/store/config-store";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";

function ProductImage({ storageId, alt }: { storageId: string; alt: string }) {
  const imageUrl = useQuery(api.products.getImageUrl, { storageId });

  if (!imageUrl) return null;

  return (
    <Image
      src={imageUrl}
      alt={alt}
      fill
      sizes="(max-width: 768px) 100px, 150px"
      className="object-cover"
      onError={(e) => {
        console.error("Failed to load image:", storageId);
        (e.target as HTMLImageElement).style.display = "none";
      }}
    />
  );
}

const ORDER_STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
] as const;

const PAYMENT_STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "refund_pending", label: "Refund Pending" },
] as const;

export default function OrderDetailsPage() {
  const params = useParams();
  const orderId = params.orderId as Id<"orders">;
  const { config } = useConfigStore();
  const currencySymbol = config?.currency?.symbol || "$";
  const [cancelReason, setCancelReason] = useState("");
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const orderDetails = useQuery(api.orders.getOrderDetails, { orderId });
  const updateStatus = useMutation(api.orders.updateOrderStatus);
  const cancelOrder = useMutation(api.orders.cancelOrder);

  if (!orderDetails) {
    return <div>Loading...</div>;
  }

  const { order, items, address, user } = orderDetails;

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "delivered":
        return "default";
      case "cancelled":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const handleStatusUpdate = async (
    newStatus: (typeof ORDER_STATUSES)[number]["value"]
  ) => {
    try {
      await updateStatus({
        orderId,
        status: newStatus,
        paymentStatus: order.paymentStatus,
      });
      toast.success("Order status updated successfully");
    } catch (error) {
      console.error("Error updating order status:", error);
      toast.error("Failed to update order status");
    }
  };

  const handlePaymentStatusUpdate = async (
    newStatus: (typeof PAYMENT_STATUSES)[number]["value"]
  ) => {
    try {
      await updateStatus({
        orderId,
        status: order.status,
        paymentStatus: newStatus,
      });
      toast.success("Payment status updated successfully");
    } catch (error) {
      console.error("Error updating payment status:", error);
      toast.error("Failed to update payment status");
    }
  };

  const handleCancelOrder = async () => {
    if (!cancelReason.trim()) {
      toast.error("Please provide a reason for cancellation");
      return;
    }

    try {
      await cancelOrder({
        orderId,
        reason: cancelReason,
      });
      setShowCancelDialog(false);
      toast.success("Order cancelled successfully");
    } catch (error) {
      console.error("Error cancelling order:", error);
      toast.error("Failed to cancel order");
    }
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <Link href="/admin/manage/orders">
            <Button variant="outline" size="icon" className="shrink-0">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold">Order Details</h1>
        </div>
        {order.status !== "cancelled" && order.status !== "delivered" && (
          <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
            <DialogTrigger asChild>
              <Button variant="destructive" className="w-full sm:w-auto">
                Cancel Order
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Cancel Order</DialogTitle>
                <DialogDescription>
                  Please provide a reason for cancelling this order. This will
                  be recorded and visible to the customer.
                </DialogDescription>
              </DialogHeader>
              <Textarea
                placeholder="Enter cancellation reason..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="min-h-[100px]"
              />
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setShowCancelDialog(false)}
                >
                  Cancel
                </Button>
                <Button variant="destructive" onClick={handleCancelOrder}>
                  Confirm Cancellation
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <div className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader className="space-y-2 px-4 sm:px-6">
              <CardTitle className="text-lg sm:text-xl">
                Order Information
              </CardTitle>
              <CardDescription className="text-sm">
                Created{" "}
                {formatDistance(new Date(order.createdAt), new Date(), {
                  addSuffix: true,
                })}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-4 sm:px-6">
              <div className="space-y-4">
                <div className="grid gap-3">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <span className="font-medium min-w-24">Status</span>
                    <div className="flex-1 flex flex-col sm:flex-row gap-2">
                      <Badge
                        variant={getStatusVariant(order.status)}
                        className="w-full sm:w-auto text-center"
                      >
                        {order.status}
                      </Badge>
                      <Select
                        value={order.status}
                        onValueChange={handleStatusUpdate}
                        disabled={order.status === "cancelled"}
                      >
                        <SelectTrigger className="w-full sm:w-[140px]">
                          <SelectValue placeholder="Change status" />
                        </SelectTrigger>
                        <SelectContent>
                          {ORDER_STATUSES.map((status) => (
                            <SelectItem key={status.value} value={status.value}>
                              {status.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <span className="font-medium min-w-24">Payment Status</span>
                    <div className="flex-1 flex flex-col sm:flex-row gap-2">
                      <Badge
                        variant={
                          order.paymentStatus === "paid"
                            ? "default"
                            : "secondary"
                        }
                        className="w-full sm:w-auto text-center"
                      >
                        {order.paymentStatus}
                      </Badge>
                      <Select
                        value={order.paymentStatus}
                        onValueChange={handlePaymentStatusUpdate}
                        disabled={order.status === "cancelled"}
                      >
                        <SelectTrigger className="w-full sm:w-[140px]">
                          <SelectValue placeholder="Change status" />
                        </SelectTrigger>
                        <SelectContent>
                          {PAYMENT_STATUSES.map((status) => (
                            <SelectItem key={status.value} value={status.value}>
                              {status.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <span className="font-medium min-w-24">Payment Method</span>
                    <span className="flex-1">{order.paymentMethod}</span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <span className="font-medium min-w-24">
                      Shipping Method
                    </span>
                    <span className="flex-1">{order.shippingMethod}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <span className="font-medium">Name</span>
                  <p>{user?.name}</p>
                </div>
                <div>
                  <span className="font-medium">Email</span>
                  <p>{user?.email}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Shipping Address</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="font-medium">{address?.name}</p>
                <p>{address?.addressLine1}</p>
                {address?.addressLine2 && <p>{address.addressLine2}</p>}
                <p>
                  {address?.city}, {address?.state} {address?.postalCode}
                </p>
                <p>{address?.country}</p>
                <p className="text-sm text-muted-foreground">
                  Phone: {address?.phone}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4 sm:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">
                Price Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span>Subtotal</span>
                  <span className="font-medium">
                    {currencySymbol}
                    {(
                      order.totalAmount -
                      order.shippingCost -
                      order.tax +
                      (order.discount || 0)
                    ).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Shipping</span>
                  <span>
                    {currencySymbol}
                    {order.shippingCost.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Tax</span>
                  <span>
                    {currencySymbol}
                    {order.tax.toFixed(2)}
                  </span>
                </div>
                {order.discount && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>
                      -{currencySymbol}
                      {order.discount.toFixed(2)}
                    </span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between font-bold">
                  <span>Total</span>
                  <span>
                    {currencySymbol}
                    {order.totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item._id}
                    className="flex flex-col sm:flex-row items-start sm:items-center gap-4 py-4 border-b last:border-0"
                  >
                    {item.product?.image && (
                      <div className="relative w-20 h-20 sm:w-16 sm:h-16 shrink-0">
                        <ProductImage
                          storageId={item.product.image}
                          alt={item.product?.name || "Product image"}
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium truncate">
                        {item.product?.name}
                      </h3>
                      <p className="text-sm text-gray-500 line-clamp-2">
                        {item.product?.description}
                      </p>
                    </div>
                    <div className="text-right w-full sm:w-auto">
                      <div className="font-medium">
                        {currencySymbol}
                        {item.priceAtTime.toFixed(2)} × {item.quantity}
                      </div>
                      <div className="text-sm text-gray-500">
                        Total: {currencySymbol}
                        {item.totalPrice.toFixed(2)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {order.notes && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg sm:text-xl">Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {order.notes}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
