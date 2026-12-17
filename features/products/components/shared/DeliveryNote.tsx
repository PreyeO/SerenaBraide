"use client";

import { Truck } from "lucide-react";
import { useGetShippingAreas } from "@/features/profile/hooks/admin/useGetShippingAreas";
import { formatCurrency } from "@/lib/utils";

const isOutsideLagos = (name: string) => /outside\s+lagos/i.test(name);

/**
 * Delivery promise under Add to Cart, so cost and wait are clear before anyone
 * commits. Prices come from the delivery areas set in the admin, so the note
 * can never promise free delivery the shop isn't giving: today Lagos areas are
 * ₦0 and "Outside Lagos" has its own fee.
 */
const DeliveryNote = () => {
  const { data } = useGetShippingAreas();
  const areas = data?.results ?? [];

  const fee = (value: string) => parseFloat(value) || 0;
  const lagosAreas = areas.filter((area) => !isOutsideLagos(area.name));
  const outside = areas.find((area) => isOutsideLagos(area.name));

  const lagosFree =
    lagosAreas.length > 0 && lagosAreas.every((area) => fee(area.fee) === 0);
  const outsideFee = outside ? fee(outside.fee) : null;

  return (
    <div className="mt-4 flex items-start gap-3 rounded-[10px] bg-[#F6F7F8] px-4 py-3 text-sm text-[#3B3B3B]">
      <Truck className="size-5 shrink-0 mt-0.5" aria-hidden="true" />
      <p className="leading-5.5">
        {lagosFree ? (
          <>
            <span className="font-medium">Free delivery in Lagos</span>, 1–2
            days.
          </>
        ) : (
          "Lagos delivery in 1–2 days."
        )}{" "}
        Outside Lagos
        {outsideFee === null
          ? ""
          : outsideFee === 0
            ? ": free"
            : `: ${formatCurrency(outsideFee)}`}
        , 4–5 days.
      </p>
    </div>
  );
};

export default DeliveryNote;
