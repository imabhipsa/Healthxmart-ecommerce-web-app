"use client";

import { useState, useRef, FormEvent, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Id } from "@/convex/_generated/dataModel";
import Image from "next/image";
import { useCategories } from "@/lib/hooks/useCategories";

interface EditProductFormProps {
  productId: Id<"products">;
}

export function EditProductForm({ productId }: EditProductFormProps) {
  const router = useRouter();
  const generateUploadUrl = useMutation(api.products.generateUploadUrl);
  const updateProduct = useMutation(api.products.update);
  const { categories, isLoading } = useCategories();
  const product = useQuery(api.products.getById, { id: productId });
  const imageUrl = useQuery(api.products.getImageUrl, {
    storageId: product?.image ?? "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
    undefined
  );
  const imageInput = useRef<HTMLInputElement>(null);

  // Set initial category when product loads
  useEffect(() => {
    if (product && categories) {
      // Verify the category exists in our list
      const categoryExists = categories.some((c) => c._id === product.category);
      setSelectedCategory(categoryExists ? product.category : undefined);
    }
  }, [product, categories]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!product) return;

    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);

    if (!selectedCategory) {
      toast.error("Please select a category");
      return;
    }

    try {
      setIsSubmitting(true);

      let storageId = product.image;
      if (selectedImage) {
        // Step 1: Get upload URL
        const postUrl = await generateUploadUrl();
        if (!postUrl) {
          throw new Error("Failed to generate upload URL");
        }

        // Step 2: Upload the file to the URL
        const result = await fetch(postUrl, {
          method: "POST",
          headers: { "Content-Type": selectedImage.type },
          body: selectedImage,
        });

        if (!result.ok) {
          throw new Error("Failed to upload image");
        }

        const { storageId: newStorageId } = await result.json();
        if (!newStorageId) {
          throw new Error("Failed to get storage ID");
        }
        storageId = newStorageId;
      }

      // Step 3: Update the product
      await updateProduct({
        id: productId,
        name: formData.get("name") as string,
        description: formData.get("description") as string,
        price: Number(formData.get("price")),
        stock: Number(formData.get("stock")),
        category: selectedCategory,
        image: storageId,
      });

      toast.success("Product updated successfully!");
      router.push("/admin/manage/products/list");
    } catch (error) {
      console.error("Error updating product:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to update product"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!product || isLoading) {
    return <Loader2 className="h-8 w-8 animate-spin" />;
  }

  const selectedCategoryName =
    categories.find((c) => c._id === selectedCategory)?.name ||
    "Select category";

  return (
    <Card>
      <CardHeader className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push("/admin/manage/products/list")}
              className="flex-shrink-0"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <CardTitle>Edit Product</CardTitle>
              <CardDescription>Update product information</CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" defaultValue={product.name} required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={product.description}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                name="price"
                type="number"
                step="0.01"
                defaultValue={product.price}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stock">Stock</Label>
              <Input
                id="stock"
                name="stock"
                type="number"
                defaultValue={product.stock}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
              defaultValue={product.category}
            >
              <SelectTrigger>
                <SelectValue>{selectedCategoryName}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category._id} value={category._id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="image">Product Image</Label>
            {product.image && !selectedImage && imageUrl && (
              <div className="relative h-40 w-40 mb-2">
                <Image
                  src={imageUrl}
                  alt={product.name}
                  fill
                  className="object-cover rounded-md"
                />
              </div>
            )}
            <Input
              id="image"
              name="image"
              type="file"
              accept="image/*"
              ref={imageInput}
              onChange={(e) => setSelectedImage(e.target.files?.[0] || null)}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto order-2 sm:order-1"
              onClick={() => router.push("/admin/manage/products/list")}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="w-full sm:w-auto order-1 sm:order-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Product"
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
