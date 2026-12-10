"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/lib/cart-context-convex";
import { CheckoutButton } from "@/components/checkout/CheckoutButton";
import {
  MinusIcon,
  PlusIcon,
  Trash2Icon,
  ArrowLeftIcon,
  ShoppingBagIcon,
} from "lucide-react";
import { toast } from "sonner";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { Id } from "@/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useConfigStore } from "@/lib/store/config-store";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useConvexAuth } from "convex/react";
import { SignInButton } from "@clerk/nextjs";
import {
  DialogDescription,
} from "@/components/ui/dialog";

const DEFAULT_TAX_RATE = 0.1; // 10% tax
const FREE_SHIPPING_THRESHOLD = 5000;

interface Address {
  _id: Id<"addresses">;
  name: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  phone: string;
}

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

export default function CartContent() {
  const { items, removeItem, updateQuantity, clearCart } = useCart();
  const { config } = useConfigStore();
  const { isAuthenticated } = useConvexAuth();
  const router = useRouter();

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedAddressId, setSelectedAddressId] =
    useState<Id<"addresses"> | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const addresses = useQuery(api.addresses.list) || [];
  const createOrder = useMutation(api.orders.createOrder);

  const shipping = items.length > 0 ? 10 : 0;
  const subtotal = items.reduce((sum, item) => {
    return sum + (item.product?.price || 0) * item.quantity;
  }, 0);
  const orderTotal = subtotal + shipping;

  const handleQuantityUpdate = (
    productId: Id<"products">,
    newQuantity: number
  ) => {
    if (newQuantity < 1) {
      toast.error("Quantity cannot be less than 1");
      return;
    }
    if (newQuantity > 10) {
      toast.error("Maximum quantity allowed is 10");
      return;
    }
    updateQuantity(productId, newQuantity);
    toast.success("Cart updated successfully");
  };

  const handleRemoveItem = (productId: Id<"products">) => {
    removeItem(productId);
    toast.success("Item removed from cart");
  };

  const handleCheckout = async () => {
    if (!isAuthenticated) {
      // Show login dialog instead of proceeding
      return;
    }

    if (!selectedAddressId) {
      toast.error("Please select a shipping address");
      return;
    }

    setIsProcessing(true);
    try {
      const orderItems = items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.product?.price || 0,
      }));

      const tax = subtotal * DEFAULT_TAX_RATE;

      await createOrder({
        addressId: selectedAddressId as Id<"addresses">,
        items: orderItems,
        shippingMethod: "Standard Shipping",
        paymentMethod: "Credit Card",
        shippingCost: shipping,
        tax,
        notes: "",
      });

      clearCart();
      toast.success("Order placed successfully!");
      router.push("/account/orders");
    } catch (error) {
      console.error("Error creating order:", error);
      toast.error("Failed to place order. Please try again.");
    } finally {
      setIsProcessing(false);
      setIsCheckoutOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/products">
              <ArrowLeftIcon className="h-4 w-4" />
            </Link>
          </Button>
          <h1 className="text-3xl font-bold dark:text-white">Shopping Cart</h1>
          <Badge variant="secondary" className="ml-2">
            {items.length} {items.length === 1 ? "item" : "items"}
          </Badge>
        </div>

        {items.length > 0 ? (
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Cart Items */}
            <div className="lg:col-span-8">
              <Card className="dark:bg-gray-800">
                <ScrollArea className="h-[600px] rounded-lg">
                  {items.map((item) => (
                    <motion.div
                      key={item.productId}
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
                      exit={{
                        opacity: 0,
                        x: -100,
                        transition: {
                          type: "spring",
                          stiffness: 200,
                          damping: 20,
                        },
                      }}
                      whileHover={{
                        scale: 1.02,
                        transition: { duration: 0.2 },
                      }}
                      className="flex gap-6 p-6 border-b last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors dark:border-gray-700"
                    >
                      <div className="relative aspect-square w-24 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-700">
                        {item.product?.image ? (
                          <ProductImage
                            storageId={item.product.image}
                            alt={item.product.name}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-gray-400 dark:text-gray-500">
                              No image
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="flex-grow space-y-2">
                        <Link
                          href={`/products/${item.productId}`}
                          className="hover:text-pink-600 transition-colors dark:text-gray-100"
                        >
                          <h3 className="font-semibold text-lg">
                            {item.product?.name}
                          </h3>
                        </Link>
                        <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2">
                          {item.product?.description}
                        </p>
                        <p className="text-2xl font-bold text-pink-600 dark:text-pink-400">
                          {config?.currency?.symbol || "$"}
                          {item.product?.price}
                        </p>

                        <div className="flex items-center gap-4 mt-4">
                          <div className="flex items-center gap-2 bg-white dark:bg-gray-700 rounded-lg border dark:border-gray-600 p-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                handleQuantityUpdate(
                                  item.productId,
                                  item.quantity - 1
                                )
                              }
                              className="hover:text-pink-600 dark:hover:text-pink-400"
                            >
                              <MinusIcon className="h-4 w-4" />
                            </Button>
                            <span className="w-8 text-center font-medium dark:text-gray-200">
                              {item.quantity}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() =>
                                handleQuantityUpdate(
                                  item.productId,
                                  item.quantity + 1
                                )
                              }
                              className="hover:text-pink-600 dark:hover:text-pink-400"
                            >
                              <PlusIcon className="h-4 w-4" />
                            </Button>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveItem(item.productId)}
                            className="hover:text-red-600 dark:hover:text-red-400"
                          >
                            <Trash2Icon className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </ScrollArea>
              </Card>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4">
              <Card className="p-6 sticky top-4 dark:bg-gray-800">
                <h2 className="text-xl font-semibold mb-6 dark:text-white">
                  Order Summary
                </h2>

                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      Subtotal
                    </span>
                    <span className="font-medium dark:text-gray-200">
                      {config?.currency?.symbol || "$"}
                      {subtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      Shipping
                    </span>
                    <span className="font-medium dark:text-gray-200">
                      {config?.currency?.symbol || "$"}
                      {shipping.toFixed(2)}
                    </span>
                  </div>
                  <Separator className="dark:bg-gray-700" />
                  <div className="flex justify-between">
                    <span className="font-semibold dark:text-white">Total</span>
                    <span className="font-bold text-xl text-pink-600 dark:text-pink-400">
                      {config?.currency?.symbol || "$"}
                      {orderTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                <Button
                  className="w-full mt-6 bg-pink-600 hover:bg-pink-700 dark:bg-pink-500 dark:hover:bg-pink-600"
                  onClick={() => {
                    if (isAuthenticated) {
                      setIsCheckoutOpen(true);
                    } else {
                      // For guest users, show sign in prompt
                      toast.error("Please sign in to proceed to checkout");
                    }
                  }}
                >
                  {isAuthenticated ? "Proceed to Checkout" : "Sign In to Checkout"}
                </Button>

                <div className="mt-2">
                  <CheckoutButton
                    products={items.map((item) => ({
                      _id: item.productId,
                      _creationTime: Date.now(),
                      name: item.product?.name || "",
                      description: item.product?.description || "",
                      price: item.product?.price || 0,
                      category: "",
                      image: item.product?.image || "",
                      stock: 0,
                      quantity: item.quantity,
                    }))}
                    className="w-full bg-gray-800 hover:bg-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600"
                  />
                </div>

                <p className="text-xs text-gray-500 dark:text-gray-400 mt-4 text-center">
                  Free shipping on orders over {config?.currency?.symbol || "$"}
                  {FREE_SHIPPING_THRESHOLD}
                </p>
              </Card>
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: { type: "spring", stiffness: 100, damping: 15 },
            }}
            className="text-center py-16"
          >
            <ShoppingBagIcon className="h-16 w-16 mx-auto text-gray-400 dark:text-gray-500 mb-6" />
            <h2 className="text-2xl font-semibold mb-4 dark:text-white">
              Your cart is empty
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Looks like you haven&apos;t added any items to your cart yet.
            </p>
            <Button asChild>
              <Link href="/products">Start Shopping</Link>
            </Button>
          </motion.div>
        )}
      </div>

      <Dialog open={isCheckoutOpen} onOpenChange={setIsCheckoutOpen}>
        <DialogContent className="sm:max-w-[600px] dark:bg-gray-800">
          <DialogHeader>
            <DialogTitle className="dark:text-white">
              {!isAuthenticated ? "Sign In Required" : "Select Shipping Address"}
            </DialogTitle>
          </DialogHeader>

          {!isAuthenticated ? (
            <div className="text-center py-6">
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Please sign in to complete your purchase and manage your orders.
              </p>
              <SignInButton mode="modal">
                <Button className="bg-pink-600 hover:bg-pink-700 dark:bg-pink-500 dark:hover:bg-pink-600">
                  Sign In to Continue
                </Button>
              </SignInButton>
            </div>
          ) : (
            <>
              <div className="mt-4">
                <RadioGroup
                  value={selectedAddressId || ""}
                  onValueChange={(value) =>
                    setSelectedAddressId(value as Id<"addresses">)
                  }
                >
                  {addresses.length > 0 ? (
                    addresses.map((address: Address) => (
                      <div
                        key={address._id}
                        className="flex items-center space-x-2 border dark:border-gray-700 p-4 rounded-lg mb-2 hover:border-pink-500 dark:hover:border-pink-400 cursor-pointer dark:bg-gray-700/50"
                      >
                        <RadioGroupItem value={address._id} id={address._id} />
                        <Label
                          htmlFor={address._id}
                          className="flex-1 cursor-pointer"
                        >
                          <div className="font-medium dark:text-white">
                            {address.name}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {address.addressLine1}
                            {address.addressLine2 && `, ${address.addressLine2}`}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {address.city}, {address.state} {address.postalCode}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-gray-400">
                            {address.phone}
                          </div>
                        </Label>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-gray-500 dark:text-gray-400 mb-4">
                        No addresses found
                      </p>
                      <Button asChild>
                        <Link href="/account/addresses">Add New Address</Link>
                      </Button>
                    </div>
                  )}
                </RadioGroup>
              </div>

              <div className="mt-6 space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="dark:text-gray-300">Subtotal:</span>
                  <span className="dark:text-gray-200">
                    {config?.currency?.symbol || "$"}
                    {subtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="dark:text-gray-300">Shipping:</span>
                  <span className="dark:text-gray-200">
                    {config?.currency?.symbol || "$"}
                    {shipping.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="dark:text-gray-300">Tax (10%):</span>
                  <span className="dark:text-gray-200">
                    {config?.currency?.symbol || "$"}
                    {(subtotal * DEFAULT_TAX_RATE).toFixed(2)}
                  </span>
                </div>
                <Separator className="dark:bg-gray-700" />
                <div className="flex justify-between font-bold">
                  <span className="dark:text-white">Total:</span>
                  <span className="text-pink-600 dark:text-pink-400">
                    {config?.currency?.symbol || "$"}
                    {(subtotal + shipping + subtotal * DEFAULT_TAX_RATE).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex gap-4">
                <Button
                  variant="outline"
                  className="flex-1 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                  onClick={() => setIsCheckoutOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 bg-pink-600 hover:bg-pink-700 dark:bg-pink-500 dark:hover:bg-pink-600"
                  onClick={handleCheckout}
                  disabled={!selectedAddressId || isProcessing}
                >
                  {isProcessing ? "Processing..." : "Confirm Order"}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
