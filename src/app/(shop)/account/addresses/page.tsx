import { Metadata } from "next";
import AddressContent from "./address-content";

export const metadata: Metadata = {
  title: "Manage Addresses | My Shop",
  description: "Manage your delivery addresses",
};

export default function AddressesPage() {
  return <AddressContent />;
}
