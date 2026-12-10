import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useWishlistStore,
  type WishlistFilters as WishlistFiltersType,
} from "@/lib/store/wishlist-store";

export function WishlistFilters() {
  const { filters, setFilter, resetFilters } = useWishlistStore();

  return (
    <div className="rounded-lg border bg-card p-4 text-card-foreground shadow-sm">
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0 md:space-x-4">
        <div className="flex flex-col space-y-2">
          <h3 className="font-medium">Sort By</h3>
          <Select
            value={filters.sortBy}
            onValueChange={(value) =>
              setFilter("sortBy", value as WishlistFiltersType["sortBy"])
            }
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date-added">Date Added</SelectItem>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="price-asc">Price: Low to High</SelectItem>
              <SelectItem value="price-desc">Price: High to Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex justify-end">
          <Button
            variant="outline"
            onClick={() => resetFilters()}
            className="w-full md:w-auto"
          >
            Reset Filters
          </Button>
        </div>
      </div>
    </div>
  );
}
