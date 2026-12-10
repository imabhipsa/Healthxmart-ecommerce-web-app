"use client";

import { useEffect, useState, useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ProductCard } from "@/components/products/ProductCard";
import { useConfigStore } from "@/lib/store/config-store";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { useQueryStates } from "nuqs";
import { parseAsArrayOf, parseAsString, parseAsInteger } from "nuqs/server";
import { ProductFilters } from "@/components/products/ProductFilters";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { SlidersHorizontal } from "lucide-react";
import { useCategories } from "@/lib/hooks/useCategories";

const ITEMS_PER_PAGE = 12;

export default function ProductsContent() {
  const [mounted, setMounted] = useState(false);
  const { config } = useConfigStore();
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Use NuQS for query state management
  const [queryState, setQueryState] = useQueryStates(
    {
      category: parseAsArrayOf(parseAsString).withDefault([]),
      price: parseAsArrayOf(parseAsString).withDefault([]),
      page: parseAsInteger.withDefault(1),
      q: parseAsString.withDefault(""),
    },
    {
      history: "push", // Use push to maintain browser history
    }
  );

  const { category, price, page, q } = queryState;

  // Get currency symbol from config, fallback to $ if not set
  const currencySymbol = useMemo(() => {
    return config?.currency?.symbol || "$";
  }, [config]);

  // Fetch categories
  const { categories, isLoading: isLoadingCategories } = useCategories();

  // Add category name mapping
  const categoryMap = categories.reduce(
    (acc: Record<string, string>, category) => {
      acc[category._id] = category.name;
      return acc;
    },
    {}
  );

  // Parse price range
  const priceRange = price[0]?.split("-").map(Number) || [];

  // Fetch products with filters
  const products = useQuery(api.products.getAll, {
    categoryIds: category,
    minPrice: priceRange[0],
    maxPrice: priceRange[1],
    page,
    itemsPerPage: ITEMS_PER_PAGE,
  });

  // Filter products by search query if present
  const filteredProducts = useMemo(() => {
    if (!products) return undefined;
    if (!q) return products;

    const searchLower = q.toLowerCase();
    return products.filter((product) =>
      product.name.toLowerCase().includes(searchLower)
    );
  }, [products, q]);

  // Get total count from Convex
  const totalCount = useQuery(api.products.getTotalCount, {
    categoryIds: category,
    minPrice: priceRange[0],
    maxPrice: priceRange[1],
  });

  // Calculate total pages
  const totalPages = useMemo(() => {
    if (!totalCount) return 1;
    const filteredCount = q ? filteredProducts?.length || 0 : totalCount;
    return Math.ceil(filteredCount / ITEMS_PER_PAGE);
  }, [totalCount, q, filteredProducts]);

  // Handle page change
  const handlePageChange = (newPage: number) => {
    setQueryState({ page: newPage });
    // Smooth scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Mount effect
  useEffect(() => {
    setMounted(true);
  }, []);

  // Check if any filters are active
  const hasActiveFilters =
    category.length > 0 || price.length > 0 || q !== "";

  if (!mounted || isLoadingCategories) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Mobile Filter Button */}
      <div className="lg:hidden mb-4">
        <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" className="w-full">
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              Filters
              {hasActiveFilters && (
                <span className="ml-2 rounded-full bg-primary w-2 h-2" />
              )}
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="w-full sm:w-[300px] p-0 flex flex-col"
          >
            <SheetTitle className="sr-only">Product Filters</SheetTitle>
            <div className="flex-1 overflow-auto">
              <ProductFilters
                categories={categories}
                currencySymbol={currencySymbol}
              />
            </div>
            <div className="p-4 border-t mt-auto">
              <SheetClose asChild>
                <Button className="w-full">Apply Filters</Button>
              </SheetClose>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="flex gap-6">
        {/* Desktop Filters Sidebar */}
        <div className="hidden lg:block">
          <ProductFilters
            categories={categories}
            currencySymbol={currencySymbol}
          />
        </div>

        {/* Products Grid */}
        <div className="flex-1 min-w-0">
          {/* Products count */}
          <div className="flex justify-between items-center mb-6">
            <p className="text-muted-foreground text-sm">
              {hasActiveFilters ? (
                <span>
                  Filtered results: {filteredProducts?.length ?? 0} items
                  {filteredProducts?.length
                    ? ` (Page ${page} of ${totalPages})`
                    : ""}
                </span>
              ) : (
                <span>
                  Showing all {totalCount ?? 0} products
                  {totalCount ? ` (Page ${page} of ${totalPages})` : ""}
                </span>
              )}
            </p>
          </div>

          {/* Products grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredProducts === undefined ? (
              // Loading state
              <div className="col-span-full flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            ) : filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  product={{
                    ...product,
                    category:
                      categoryMap[product.category] || "Unknown Category",
                  }}
                  currencySymbol={currencySymbol}
                />
              ))
            ) : (
              // No results
              <div className="col-span-full text-center py-12">
                <h2 className="text-2xl font-semibold mb-2">
                  No products found
                </h2>
                <p className="text-muted-foreground mb-4">
                  Try adjusting your search or filter criteria
                </p>
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalCount !== undefined && totalPages > 1 && (
            <div className="mt-8 overflow-x-auto">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (page > 1) handlePageChange(page - 1);
                      }}
                      className={
                        page <= 1 ? "pointer-events-none opacity-50" : ""
                      }
                    />
                  </PaginationItem>

                  {[...Array(totalPages)].map((_, index) => {
                    const pageNum = index + 1;
                    if (
                      pageNum === 1 ||
                      pageNum === totalPages ||
                      (pageNum >= page - 1 && pageNum <= page + 1)
                    ) {
                      return (
                        <PaginationItem key={pageNum}>
                          <PaginationLink
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              handlePageChange(pageNum);
                            }}
                            isActive={pageNum === page}
                          >
                            {pageNum}
                          </PaginationLink>
                        </PaginationItem>
                      );
                    } else if (pageNum === page - 2 || pageNum === page + 2) {
                      return (
                        <PaginationItem key={pageNum}>
                          <PaginationEllipsis />
                        </PaginationItem>
                      );
                    }
                    return null;
                  })}

                  <PaginationItem>
                    <PaginationNext
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (page < totalPages) handlePageChange(page + 1);
                      }}
                      className={
                        page >= totalPages
                          ? "pointer-events-none opacity-50"
                          : ""
                      }
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
