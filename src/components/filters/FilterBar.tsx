"use client";

import { Button } from "@/components/ui/button";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

interface FilterBarProps {
  className?: string;
}

const chipBase = "h-9 px-3 rounded-full border border-gray-200 bg-white text-gray-800 hover:bg-gray-50 flex items-center gap-2";

const FilterBar = ({ className }: FilterBarProps) => {
  return (
    <div
      id="filter-bar"
      className={cn(
        "w-full bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/80 border-b border-gray-200",
        className
      )}
    >
      <div className="mx-auto max-w-7xl px-4 py-2">
        <div className="flex items-center gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:[-ms-overflow-style:auto] lg:[scrollbar-width:auto] lg:[&::-webkit-scrollbar]:block">
          <Button variant="ghost" className={chipBase}>
            <span className="text-sm">Daily price</span>
            <ChevronDown className="w-4 h-4" />
          </Button>
          <Button variant="ghost" className={chipBase}>
            <span className="text-sm">Vehicle type</span>
            <ChevronDown className="w-4 h-4" />
          </Button>
          <Button variant="ghost" className={chipBase}>
            <span className="text-sm">Make & model</span>
            <ChevronDown className="w-4 h-4" />
          </Button>
          <Button variant="ghost" className={chipBase}>
            <span className="text-sm">Years</span>
            <ChevronDown className="w-4 h-4" />
          </Button>
          <Button variant="ghost" className={chipBase}>
            <span className="text-sm">Seats</span>
            <ChevronDown className="w-4 h-4" />
          </Button>
          <Button variant="ghost" className={chipBase}>
            <span className="text-sm">Electric</span>
            <ChevronDown className="w-4 h-4" />
          </Button>
          <Button variant="ghost" className={chipBase}>
            <span className="text-sm">Deliver to me</span>
            <ChevronDown className="w-4 h-4" />
          </Button>
          <Button variant="ghost" className={chipBase}>
            <SlidersHorizontal className="w-4 h-4" />
            <span className="text-sm">All filters</span>
            <ChevronDown className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FilterBar;


