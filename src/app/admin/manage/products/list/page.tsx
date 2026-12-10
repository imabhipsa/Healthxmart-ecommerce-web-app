import { Metadata } from "next";
import { ProductsList } from "./products-list";

export const metadata: Metadata = {
  title: "Products List",
  description: "View and manage your store's product inventory",
};

export default function ProductsListPage() {
  return (
    <>
      <h2 className="text-3xl font-bold tracking-tight mb-6">Products List</h2>
      <ProductsList />
    </>
  );
}
