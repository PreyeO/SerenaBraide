"use client";

import { Ref } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGetShippingAreas } from "@/features/profile/hooks/admin/useGetShippingAreas";
import { cn } from "@/lib/utils";

interface ShippingAreaSelectProps {
  value: string;
  onChange: (areaId: string) => void;
  /** Lets a form focus the dropdown when it's left empty. */
  triggerRef?: Ref<HTMLButtonElement>;
  invalid?: boolean;
  className?: string;
}

/**
 * Delivery-area dropdown, used in the cart (logged-in customers) and on the
 * checkout form (new customers). Area names are long, so options wrap.
 */
const ShippingAreaSelect = ({
  value,
  onChange,
  triggerRef,
  invalid = false,
  className,
}: ShippingAreaSelectProps) => {
  const { data } = useGetShippingAreas();
  const areas = data?.results ?? [];

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        ref={triggerRef}
        aria-invalid={invalid || undefined}
        className={cn(
          // Long area names: the chosen one is cut off with "…" in the box
          // rather than stretching the page (the open list still wraps them).
          "w-full min-w-0 max-w-full overflow-hidden h-11 rounded-[50px] border border-[#D1D5DB] px-5 text-sm bg-white *:data-[slot=select-value]:min-w-0 [&_[data-slot=select-value]_span]:min-w-0 [&_[data-slot=select-value]_span:last-child]:truncate",
          invalid && "border-red-500",
          className,
        )}
      >
        <SelectValue placeholder="Select your delivery area" />
      </SelectTrigger>
      <SelectContent
        side="bottom"
        sideOffset={6}
        avoidCollisions={false}
        className="max-w-[95vw] w-(--radix-select-trigger-width)"
      >
        {areas.map((area) => (
          <SelectItem
            key={area.id}
            value={area.id.toString()}
            className="whitespace-normal wrap-break-word border-b border-[#F0F0F0] last:border-b-0 py-2.5"
          >
            <span className="flex items-start gap-2 text-left">
              <span className="mt-1.75 size-1.5 shrink-0 rounded-full bg-[#3B3B3B]" />
              <span>{area.name}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default ShippingAreaSelect;
