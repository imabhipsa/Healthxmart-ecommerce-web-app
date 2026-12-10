import { EditCategoryForm } from "../edit-category-form";
import { Id } from "@/convex/_generated/dataModel";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function EditCategoryPage({ params }: PageProps) {
  const { id } = await params;

  if (!id) {
    throw new Error("Category ID is required");
  }

  const categoryId = id as Id<"categories">;

  return (
    <div className="space-y-4 p-8 pt-6">
      <h2 className="text-3xl font-bold tracking-tight">Edit Category</h2>
      <EditCategoryForm categoryId={categoryId} />
    </div>
  );
}
