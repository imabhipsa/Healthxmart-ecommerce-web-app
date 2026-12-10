import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CategoryFiltersProps {
  sortBy: "name-asc" | "name-desc";
  onSortChange: (sort: "name-asc" | "name-desc") => void;
}

export function CategoryFilters({
  sortBy,
  onSortChange,
}: CategoryFiltersProps) {
  return (
    <div className="mb-4">
      <Select value={sortBy} onValueChange={onSortChange}>
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="name-asc">Name (A-Z)</SelectItem>
          <SelectItem value="name-desc">Name (Z-A)</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
