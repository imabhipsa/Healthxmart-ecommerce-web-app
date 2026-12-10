"use client";

import { useState } from "react";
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
import { toast } from "sonner";
import { Loader2, Search, Pencil, Trash, Plus } from "lucide-react";
import Image from "next/image";
import { Id } from "@/convex/_generated/dataModel";
import Link from "next/link";
import { useCategories } from "@/lib/hooks/useCategories";

function CategoryImage({ storageId, alt }: { storageId: string; alt: string }) {
  const imageUrl = useQuery(api.categories.getImageUrl, { storageId });
  if (!imageUrl) return null;

  return (
    <Image
      src={imageUrl}
      alt={alt}
      fill
      sizes="(max-width: 768px) 64px, 64px"
      className="object-cover rounded-md"
      onError={(e) => {
        console.error("Failed to load image:", storageId);
        (e.target as HTMLImageElement).style.display = "none";
      }}
    />
  );
}

export function CategoriesList() {
  const removeCategory = useMutation(api.categories.remove);
  const { categories, isLoading } = useCategories();
  const [searchQuery, setSearchQuery] = useState("");

  // Filter categories
  const filteredCategories = categories?.filter((category) =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = async (categoryId: Id<"categories">) => {
    try {
      await removeCategory({ id: categoryId });
      toast.success("Category deleted successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete category");
    }
  };

  if (isLoading) return <Loader2 className="h-8 w-8 animate-spin" />;

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <CardTitle>Categories Management</CardTitle>
            <CardDescription>
              Manage your categories and their details
            </CardDescription>
          </div>
          <Link
            href="/admin/manage/categories/add"
            className="w-full sm:w-auto"
          >
            <Button className="w-full sm:w-auto">
              <Plus className="h-4 w-4 mr-2" />
              Add New Category
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4">
          {/* Search */}
          <div className="flex gap-2 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Search categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Categories Display */}
          <div className="space-y-4">
            {filteredCategories?.map((category) => (
              <div
                key={category._id}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 border rounded-lg"
              >
                {category.image && (
                  <div className="relative h-24 w-24 sm:h-16 sm:w-16 flex-shrink-0">
                    <CategoryImage
                      storageId={category.image}
                      alt={category.name}
                    />
                  </div>
                )}
                <div className="flex-grow space-y-1 min-w-0">
                  <h3 className="font-semibold truncate">{category.name}</h3>
                  {category.description && (
                    <p className="text-sm text-gray-500 line-clamp-2">
                      {category.description}
                    </p>
                  )}
                </div>
                <div className="flex gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                  <Link
                    href={`/admin/manage/categories/edit/${category._id}`}
                    className="flex-1 sm:flex-initial"
                  >
                    <Button variant="outline" className="w-full">
                      <Pencil className="h-4 w-4 sm:mr-0 mr-2" />
                      <span className="sm:hidden">Edit</span>
                    </Button>
                  </Link>
                  <Button
                    variant="destructive"
                    onClick={() => handleDelete(category._id)}
                    className="flex-1 sm:flex-initial"
                  >
                    <Trash className="h-4 w-4 sm:mr-0 mr-2" />
                    <span className="sm:hidden">Delete</span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
