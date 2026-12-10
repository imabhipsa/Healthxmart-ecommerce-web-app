import { EditProductForm } from "../edit-product-form";
import { Id } from "@/convex/_generated/dataModel";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function EditProductPage({ params }: PageProps) {
  const { id } = await params;

  if (!id) {
    throw new Error("Product ID is required");
  }

  const productId = id as Id<"products">;

  return (
    <div className="max-w-4xl mx-auto p-4">
      <EditProductForm productId={productId} />
    </div>
  );
}
