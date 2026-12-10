import { Metadata } from "next";
import { AddProductForm } from "./add-product-form";

export const metadata: Metadata = {
  title: "Add New Product",
  description: "Add a new product to your store's inventory",
};

export default function AddProductPage() {
  return (
    <>
      <h2 className="text-3xl font-bold tracking-tight mb-6">
        Add New Product
      </h2>
      <AddProductForm />
    </>
  );
}
