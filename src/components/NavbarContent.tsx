"use client";

import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useCart } from "@/lib/cart-context-convex";
import { useConfigStore } from "@/lib/store/config-store";
import { useWishlistStore } from "@/lib/store/wishlist-store";
import { cn } from "@/lib/utils";
import { SignInButton, UserButton } from "@clerk/nextjs";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import {
  Heart,
  KeyRoundIcon,
  LayoutDashboard,
  LayoutGrid,
  Loader2,
  MapPin,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingBag,
  ShoppingCart,
  UserCircle,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryState } from "nuqs";
import { parseAsString } from "nuqs/server";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { api } from "../../convex/_generated/api";

export function NavbarContent() {
  const { itemCount } = useCart();
  const wishlistCount = useWishlistStore((state) => state.itemCount);
  const configStore = useConfigStore();
  const router = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useQueryState(
    "q",
    parseAsString.withDefault("")
  );
  const [isPending, startTransition] = useTransition();
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { isLoading, isAuthenticated } = useConvexAuth();
  const user = useQuery(api.users.get);
  const isAdmin = user?.role === "admin";

  // Add Convex store user mutation
  const storeUser = useMutation(api.users.store);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Add effect to store user data when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      storeUser().catch((error: Error) => {
        console.error("Failed to store user:", error);
        toast.error("Failed to sync user data");
      });
    }
  }, [isAuthenticated, storeUser]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      toast.error("Please enter a search term");
      return;
    }
    startTransition(() => {
      if (pathname !== "/products") {
        router.push(`/products?q=${encodeURIComponent(searchQuery)}`);
      } else {
        setSearchQuery(searchQuery);
      }
      setIsOpen(false);
    });
  };

  const handleNavigation = (path: string) => {
    router.push(path);
    setIsOpen(false);
  };

  const NavLink = ({
    href,
    icon: Icon,
    children,
  }: {
    href: string;
    icon: React.ElementType;
    children: React.ReactNode;
  }) => (
    <button
      onClick={() => handleNavigation(href)}
      className="flex items-center gap-3 px-4 py-2 w-full text-sm hover:bg-accent rounded-md transition-colors"
    >
      <Icon className="h-4 w-4" />
      {children}
    </button>
  );

  if (!mounted || !configStore?.config) {
    return (
      <nav className="border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="h-8 w-32 bg-gray-200 animate-pulse rounded" />
          <div className="hidden md:flex space-x-8">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-4 w-20 bg-gray-200 animate-pulse rounded"
              />
            ))}
          </div>
          <div className="hidden md:block h-10 w-64 bg-gray-200 animate-pulse rounded" />
          <div className="flex items-center space-x-4">
            <div className="h-6 w-6 bg-gray-200 animate-pulse rounded" />
            <div className="h-6 w-6 bg-gray-200 animate-pulse rounded" />
          </div>
        </div>
      </nav>
    );
  }

  const config = configStore.config;

  return (
    <nav className="border-b">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          href="/"
          className="text-2xl font-bold"
          style={{ color: config.themeColors.primary }}
        >
          {config.companyName}
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-8">
          <Link
            href="/products"
            className={cn(
              "text-sm font-medium transition-colors",
              "hover:text-[var(--primary-color)]"
            )}
            style={
              {
                "--primary-color": config.themeColors.primary,
              } as React.CSSProperties
            }
          >
            Products
          </Link>
          <Link
            href="/categories"
            className={cn(
              "text-sm font-medium transition-colors",
              "hover:text-[var(--primary-color)]"
            )}
            style={
              {
                "--primary-color": config.themeColors.primary,
              } as React.CSSProperties
            }
          >
            Categories
          </Link>
        </div>

        {/* Search Bar (Desktop) */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex items-center space-x-2"
        >
          <Input
            type="search"
            placeholder="Search products..."
            className="w-64"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Button
            type="submit"
            size="icon"
            variant="ghost"
            className="shrink-0"
            disabled={isPending}
          >
            {isPending ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Search className="h-5 w-5" />
            )}
          </Button>
        </form>

        {/* Cart and User Actions */}
        <div className="flex items-center space-x-4">
          {/* Cart - Always visible for all users */}
          <Link
            href="/cart"
            className="relative hover:opacity-80 transition-opacity hidden md:block"
          >
            <ShoppingCart className="h-6 w-6" />
            {itemCount > 0 && (
              <span
                className="absolute -top-2 -right-2 h-5 w-5 rounded-full text-[11px] font-medium flex items-center justify-center text-white"
                style={{ backgroundColor: config.themeColors.primary }}
              >
                {itemCount}
              </span>
            )}
          </Link>

          {/* Authenticated user features */}
          {isAuthenticated && (
            <>
              {isAdmin && (
                <Link
                  href="/admin"
                  className={cn(
                    "text-sm font-medium transition-colors",
                    "hover:text-[var(--primary-color)]"
                  )}
                  style={
                    {
                      "--primary-color": config.themeColors.primary,
                    } as React.CSSProperties
                  }
                >
                  <KeyRoundIcon className="h-6 w-6" />
                </Link>
              )}
              {config.features.enableWishlist && (
                <Link
                  href="/account/wishlist"
                  className="relative hover:opacity-80 transition-opacity hidden md:block"
                >
                  <Heart className="h-6 w-6" />
                  {wishlistCount > 0 && (
                    <span
                      className="absolute -top-2 -right-2 h-5 w-5 rounded-full text-[11px] font-medium flex items-center justify-center text-white"
                      style={{ backgroundColor: config.themeColors.primary }}
                    >
                      {wishlistCount}
                    </span>
                  )}
                </Link>
              )}
            </>
          )}

          {/* Theme Toggle */}
          {config.features.enableDarkMode && (
            <div className="hidden md:block">
              <ModeToggle />
            </div>
          )}

          {/* Mobile Menu */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden shrink-0"
              >
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <div className="py-6">
                <div className="space-y-2">
                  <NavLink href="/products" icon={LayoutGrid}>
                    Products
                  </NavLink>
                  <NavLink href="/categories" icon={Package}>
                    Categories
                  </NavLink>
                  <NavLink href="/cart" icon={ShoppingCart}>
                    Cart {itemCount > 0 && `(${itemCount})`}
                  </NavLink>
                  {isAuthenticated && isAdmin && (
                    <NavLink href="/admin" icon={LayoutDashboard}>
                      Admin Dashboard
                    </NavLink>
                  )}
                </div>
                {isAuthenticated && (
                  <>
                    <Separator className="my-4" />
                    <div className="space-y-2">
                      <NavLink href="/account/addresses" icon={MapPin}>
                        Manage Addresses
                      </NavLink>
                      <NavLink href="/account/orders" icon={ShoppingBag}>
                        My Orders
                      </NavLink>
                      {config.features.enableWishlist && (
                        <NavLink href="/account/wishlist" icon={Heart}>
                          Wishlist
                        </NavLink>
                      )}
                      <NavLink href="/settings" icon={Settings}>
                        Settings
                      </NavLink>
                    </div>
                  </>
                )}
                {/* Add Theme Toggle to mobile menu */}
                {config.features.enableDarkMode && (
                  <>
                    <Separator className="my-4" />
                    <div className="px-4 py-2">
                      <ModeToggle />
                    </div>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>

          {/* User Menu (Mobile) */}
          <div className="md:hidden">
            {!isLoading ? (
              isAuthenticated ? (
                <UserButton afterSignOutUrl="/">
                  <UserButton.MenuItems>
                    <UserButton.Link
                      label="Manage Addresses"
                      labelIcon={<MapPin className="h-4 w-4" />}
                      href="/account/addresses"
                    />
                    <UserButton.Link
                      label="My Orders"
                      labelIcon={<ShoppingBag className="h-4 w-4" />}
                      href="/account/orders"
                    />
                  </UserButton.MenuItems>
                </UserButton>
              ) : (
                <SignInButton mode="modal">
                  <Button variant="ghost" size="icon" className="shrink-0">
                    <UserCircle className="h-6 w-6" />
                  </Button>
                </SignInButton>
              )
            ) : (
              <Button variant="ghost" size="icon" className="shrink-0" disabled>
                <Loader2 className="h-6 w-6 animate-spin" />
              </Button>
            )}
          </div>

          {/* User Menu (Desktop) */}
          <div className="hidden md:block">
            {!isLoading ? (
              isAuthenticated ? (
                <UserButton afterSignOutUrl="/">
                  <UserButton.MenuItems>
                    <UserButton.Link
                      label="Manage Addresses"
                      labelIcon={<MapPin className="h-4 w-4" />}
                      href="/account/addresses"
                    />
                    <UserButton.Link
                      label="My Orders"
                      labelIcon={<ShoppingBag className="h-4 w-4" />}
                      href="/account/orders"
                    />
                  </UserButton.MenuItems>
                </UserButton>
              ) : (
                <SignInButton mode="modal">
                  <Button variant="ghost" size="icon" className="shrink-0">
                    <UserCircle className="h-6 w-6" />
                  </Button>
                </SignInButton>
              )
            ) : (
              <Button variant="ghost" size="icon" className="shrink-0" disabled>
                <Loader2 className="h-6 w-6 animate-spin" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
