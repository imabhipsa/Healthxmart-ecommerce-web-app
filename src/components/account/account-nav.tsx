import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { MapPin } from "lucide-react";

export function AccountNav() {
  const pathname = usePathname();

  const items = [
    {
      href: "/account",
      label: "Account",
    },
    {
      href: "/account/orders",
      label: "Orders",
    },
    {
      href: "/account/addresses",
      label: "Addresses",
      icon: MapPin,
    },
  ];

  return (
    <nav className="flex space-x-2">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            buttonVariants({ variant: "ghost" }),
            pathname === item.href
              ? "bg-muted hover:bg-muted"
              : "hover:bg-transparent hover:underline",
            "justify-start"
          )}
        >
          {item.icon && <item.icon className="mr-2 h-4 w-4" />}
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
