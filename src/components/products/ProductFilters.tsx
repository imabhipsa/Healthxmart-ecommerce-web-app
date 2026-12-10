import { useQueryStates } from "nuqs";
import { parseAsArrayOf, parseAsString } from "nuqs/server";
import { useMemo, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

type FilterCategory = "category" | "price";

interface ProductFiltersProps {
  categories: Array<{
    _id: string;
    name: string;
  }>;
  currencySymbol: string;
}

export function ProductFilters({
  categories,
  currencySymbol,
}: ProductFiltersProps) {
  // Use NuQS for query state management
  const [queryState, setQueryState] = useQueryStates({
    category: parseAsArrayOf(parseAsString).withDefault([]),
    price: parseAsArrayOf(parseAsString).withDefault([]),
  });

  const { category, price } = queryState;

  // Add state for accordion
  const [openAccordion, setOpenAccordion] = useState<string>("category");

  // Price range options
  const priceRanges = useMemo(
    () => ({
      min: 0,
      max: 5000,
      step: 100,
      defaultValue: [0, 5000],
    }),
    []
  );

  // Parse price range from query
  const currentPriceRange = useMemo(() => {
    if (!price.length) return priceRanges.defaultValue;
    const [min, max] = price[0].split("-").map(Number);
    return [min || 0, max || priceRanges.max];
  }, [price, priceRanges.max, priceRanges.defaultValue]);

  // Handle filter changes
  const handleFilterChange = (filterType: FilterCategory, value: string) => {
    if (filterType === "category") {
      // Toggle category selection
      setQueryState({
        category: category.includes(value) ? [] : [value],
      });
    } else {
      // Handle other filters
      const currentValues = queryState[filterType];
      setQueryState({
        [filterType]: currentValues.includes(value)
          ? currentValues.filter((val: string) => val !== value)
          : [...currentValues, value],
      });
    }
  };

  // Handle price range change
  const handlePriceChange = (value: number[]) => {
    const [min, max] = value;
    setQueryState({
      price: [`${min}-${max}`],
    });
  };

  // Handle manual price input
  const handlePriceInput = (type: "min" | "max", value: string) => {
    const numValue = Number(value);
    if (isNaN(numValue)) return;

    const [currentMin, currentMax] = currentPriceRange;
    const newRange =
      type === "min" ? [numValue, currentMax] : [currentMin, numValue];

    // Ensure min <= max
    if (newRange[0] > newRange[1]) {
      if (type === "min") newRange[0] = newRange[1];
      else newRange[1] = newRange[0];
    }

    handlePriceChange(newRange);
  };

  // Format price with currency
  const formatPrice = (value: number) => {
    return `${currencySymbol}${value.toLocaleString()}`;
  };

  // Clear all filters
  const handleClearFilters = () => {
    setQueryState({
      category: [],
      price: [],
    });
    setOpenAccordion("category");
  };

  // Check if any filters are active
  const hasActiveFilters = category.length > 0 || price.length > 0;

  return (
    <div className="w-full lg:w-64 flex-shrink-0">
      <div className="bg-background border rounded-lg shadow-sm h-full">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">Filters</h2>
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearFilters}
              className="text-muted-foreground hover:text-primary"
            >
              Reset All
            </Button>
          )}
        </div>

        <div className="p-4">
          <Accordion
            type="single"
            collapsible
            className="w-full space-y-4"
            value={openAccordion}
            onValueChange={setOpenAccordion}
            defaultValue="category"
          >
            {/* Categories */}
            <AccordionItem value="category" className="border-b px-1">
              <AccordionTrigger className="hover:no-underline">
                <span className="text-sm font-medium">Categories</span>
              </AccordionTrigger>
              <AccordionContent className="space-y-2">
                {categories.map((cat) => (
                  <div
                    key={cat._id}
                    className="flex items-center space-x-2 py-1"
                  >
                    <Checkbox
                      id={cat._id}
                      checked={category.includes(cat._id)}
                      onCheckedChange={() =>
                        handleFilterChange("category", cat._id)
                      }
                      className="data-[state=checked]:bg-primary"
                    />
                    <Label
                      htmlFor={cat._id}
                      className="text-sm cursor-pointer hover:text-primary"
                    >
                      {cat.name}
                    </Label>
                  </div>
                ))}
              </AccordionContent>
            </AccordionItem>

            {/* Price Range */}
            <AccordionItem value="price" className="border-b px-1">
              <AccordionTrigger className="hover:no-underline">
                <span className="text-sm font-medium">Price Range</span>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                <div className="space-y-4">
                  <Slider
                    min={priceRanges.min}
                    max={priceRanges.max}
                    step={priceRanges.step}
                    value={currentPriceRange}
                    onValueChange={handlePriceChange}
                    className="[&_[role=slider]]:h-4 [&_[role=slider]]:w-4"
                  />
                  <div className="flex items-center space-x-4">
                    <div className="grid gap-2 flex-1">
                      <Label htmlFor="minPrice">Min Price</Label>
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground">
                          {currencySymbol}
                        </span>
                        <Input
                          id="minPrice"
                          type="number"
                          min={priceRanges.min}
                          max={currentPriceRange[1]}
                          value={currentPriceRange[0]}
                          onChange={(e) =>
                            handlePriceInput("min", e.target.value)
                          }
                          className={cn(
                            "pl-6",
                            currentPriceRange[0] === priceRanges.min &&
                              "text-muted-foreground"
                          )}
                        />
                      </div>
                    </div>
                    <div className="grid gap-2 flex-1">
                      <Label htmlFor="maxPrice">Max Price</Label>
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground">
                          {currencySymbol}
                        </span>
                        <Input
                          id="maxPrice"
                          type="number"
                          min={currentPriceRange[0]}
                          max={priceRanges.max}
                          value={currentPriceRange[1]}
                          onChange={(e) =>
                            handlePriceInput("max", e.target.value)
                          }
                          className={cn(
                            "pl-6",
                            currentPriceRange[1] === priceRanges.max &&
                              "text-muted-foreground"
                          )}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>
                      Range: {formatPrice(currentPriceRange[0])} -{" "}
                      {formatPrice(currentPriceRange[1])}
                    </span>
                    {(currentPriceRange[0] !== priceRanges.min ||
                      currentPriceRange[1] !== priceRanges.max) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          handlePriceChange(priceRanges.defaultValue)
                        }
                        className="h-auto px-2 text-xs"
                      >
                        Reset
                      </Button>
                    )}
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </div>
  );
}
