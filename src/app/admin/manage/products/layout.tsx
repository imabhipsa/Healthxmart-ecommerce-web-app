import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Products Management",
  description: "Manage your store's products - add, edit, and remove products",
};

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4 p-8 pt-6">
      <div className="flex-1">{children}</div>
    </div>
  );
}
