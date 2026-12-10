"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  MapPin,
  Plus,
  ArrowLeftIcon,
  Trash2Icon,
  PencilIcon,
  Star,
} from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Doc, Id } from "@/convex/_generated/dataModel";
import { AddressForm } from "@/components/address/address-form";
import { Separator } from "@/components/ui/separator";

export default function AddressContent() {
  const addresses = useQuery(api.addresses.list) || [];
  const remove = useMutation(api.addresses.remove);
  const setDefault = useMutation(api.addresses.setDefault);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Doc<"addresses"> | null>(
    null
  );

  const handleDelete = async (id: Id<"addresses">) => {
    try {
      await remove({ id });
      toast.success("Address deleted successfully");
    } catch (error) {
      console.error("Failed to delete address:", error);
      toast.error("Failed to delete address");
    }
  };

  const handleSetDefault = async (id: Id<"addresses">) => {
    try {
      await setDefault({ id });
      toast.success("Address set as default");
    } catch (error) {
      console.error("Failed to set default address:", error);
      toast.error("Failed to set default address");
    }
  };

  const handleAddSuccess = () => {
    setIsAddOpen(false);
  };

  const handleEditSuccess = () => {
    setEditingAddress(null);
  };

  if (!addresses) {
    return (
      <div className="container mx-auto px-4 py-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    );
  }

  if (addresses.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="container mx-auto px-4 py-8 flex flex-col items-center justify-center min-h-[400px] gap-4"
      >
        <MapPin className="h-16 w-16 text-gray-400" />
        <h2 className="text-2xl font-semibold">No addresses found</h2>
        <p className="text-muted-foreground">
          Add your first delivery address to get started
        </p>
        <Sheet open={isAddOpen} onOpenChange={setIsAddOpen}>
          <SheetTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add New Address
            </Button>
          </SheetTrigger>
          <SheetContent className="sm:max-w-[540px] overflow-y-auto p-0">
            <div className="p-6">
              <SheetHeader className="space-y-1">
                <SheetTitle className="text-xl font-semibold">
                  Add New Address
                </SheetTitle>
              </SheetHeader>
            </div>
            <Separator />
            <div className="p-6 pt-4">
              <AddressForm
                onSuccess={handleAddSuccess}
                onCancel={() => setIsAddOpen(false)}
              />
            </div>
          </SheetContent>
        </Sheet>
      </motion.div>
    );
  }

  return (
    <>
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/account">
              <ArrowLeftIcon className="h-4 w-4" />
            </Link>
          </Button>
          <h1 className="text-3xl font-bold">My Addresses</h1>
          <Badge variant="secondary" className="ml-2">
            {addresses.length}{" "}
            {addresses.length === 1 ? "address" : "addresses"}
          </Badge>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Card>
              <ScrollArea className="h-[600px] rounded-lg">
                {addresses.map((address) => (
                  <motion.div
                    key={address._id}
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
                    className="flex gap-6 p-6 border-b last:border-b-0 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-shrink-0">
                      <MapPin className="h-6 w-6 text-gray-400" />
                    </div>
                    <div className="flex-grow space-y-2">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-lg">
                          {address.name}
                        </h3>
                        {address.isDefault && (
                          <Badge variant="secondary">Default</Badge>
                        )}
                      </div>
                      <p className="text-gray-600">
                        {address.addressLine1}
                        {address.addressLine2 && <>, {address.addressLine2}</>}
                        <br />
                        {address.city}, {address.state} {address.postalCode}
                        <br />
                        {address.country}
                        <br />
                        Phone: {address.phone}
                      </p>
                      <div className="flex items-center gap-2 mt-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingAddress(address)}
                        >
                          <PencilIcon className="h-4 w-4 mr-2" />
                          Edit
                        </Button>
                        {!address.isDefault && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleSetDefault(address._id)}
                          >
                            <Star className="h-4 w-4 mr-2" />
                            Set as Default
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(address._id)}
                          className="hover:text-red-600 ml-auto"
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

          <div className="lg:col-span-4">
            <Card className="p-6 sticky top-4">
              <h2 className="text-xl font-semibold mb-6">Address Actions</h2>
              <Sheet open={isAddOpen} onOpenChange={setIsAddOpen}>
                <SheetTrigger asChild>
                  <Button className="w-full" disabled={addresses.length >= 5}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add New Address
                  </Button>
                </SheetTrigger>
                <SheetContent className="sm:max-w-[540px] overflow-y-auto p-0">
                  <div className="p-6">
                    <SheetHeader className="space-y-1">
                      <SheetTitle className="text-xl font-semibold">
                        Add New Address
                      </SheetTitle>
                    </SheetHeader>
                  </div>
                  <Separator />
                  <div className="p-6 pt-4">
                    <AddressForm
                      onSuccess={handleAddSuccess}
                      onCancel={() => setIsAddOpen(false)}
                    />
                  </div>
                </SheetContent>
              </Sheet>
              <p className="text-xs text-gray-500 mt-4 text-center">
                {addresses.length}/5 addresses used
              </p>
            </Card>
          </div>
        </div>
      </div>

      <Sheet
        open={editingAddress !== null}
        onOpenChange={(open) => !open && setEditingAddress(null)}
      >
        <SheetContent className="sm:max-w-[540px] overflow-y-auto p-0">
          <div className="p-6">
            <SheetHeader className="space-y-1">
              <SheetTitle className="text-xl font-semibold">
                Edit Address
              </SheetTitle>
            </SheetHeader>
          </div>
          <Separator />
          <div className="p-6 pt-4">
            <AddressForm
              address={editingAddress || undefined}
              onSuccess={handleEditSuccess}
              onCancel={() => setEditingAddress(null)}
            />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
