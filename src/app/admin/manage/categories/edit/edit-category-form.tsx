"use client";

import { FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";
import { Loader2, ArrowLeft } from "lucide-react";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface EditCategoryFormProps {
  categoryId: Id<"categories">;
}

export function EditCategoryForm({ categoryId }: EditCategoryFormProps) {
  const router = useRouter();
  const generateUploadUrl = useMutation(api.categories.generateUploadUrl);
  const updateCategory = useMutation(api.categories.update);
  const category = useQuery(api.categories.getById, { id: categoryId });
  const imageUrl = useQuery(
    api.categories.getImageUrl,
    category?.image ? { storageId: category.image } : "skip"
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const imageInput = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!category) return;

    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);

    try {
      setIsSubmitting(true);

      let storageId = category.image;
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

      // Step 3: Update the category
      await updateCategory({
        id: categoryId,
        name: formData.get("name") as string,
        description: (formData.get("description") as string) || undefined,
        image: storageId,
      });

      toast.success("Category updated successfully!");
      router.push("/admin/manage/categories/list");
    } catch (error) {
      console.error("Error updating category:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to update category"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!category) {
    return <Loader2 className="h-8 w-8 animate-spin" />;
  }

  return (
    <Card>
      <CardHeader className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push("/admin/manage/categories/list")}
              className="flex-shrink-0"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <CardTitle>Edit Category</CardTitle>
              <CardDescription>Update category details</CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              name="name"
              defaultValue={category.name}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={category.description || ""}
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="image">Category Image</Label>
            {category.image && !selectedImage && imageUrl && (
              <div className="relative h-40 w-40 mb-2">
                <Image
                  src={imageUrl}
                  alt={category.name}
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
              onClick={() => router.push("/admin/manage/categories/list")}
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
                "Update Category"
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
