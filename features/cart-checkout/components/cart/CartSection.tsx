// features/cart-checkout/components/CartSection.tsx
"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import BackNavigation from "@/components/ui/btns/back-navigation";
import { notify } from "@/lib/notify";
import CartHeader from "../../shared/CartHeader";
import CartItem from "../../shared/CartItem";
import Receipt from "../../shared/Receipt";
import EmptyCart from "../empty-screens/EmptyCart";
import { useCart } from "../../hooks/useCart";
import { useUpdateCartItem } from "../../hooks/useUpdateCartItem";
import { useRemoveCartItem } from "../../hooks/useRemoveCartItem";
import { useCreateOrder } from "../../hooks/useCreateOrder";
import { useAuthStore } from "@/features/auth/auth.store";
import LoadingState from "@/components/ui/loaders/loading-state";
import { getOrderItemImage } from "../../utils/checkout.utils";
import { formatCurrency } from "@/lib/utils";
import { getSaleInfo } from "@/lib/sale-price";
import dynamic from "next/dynamic";
import { useGetShippingAreas } from "@/features/profile/hooks/admin/useGetShippingAreas";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CartItem as CartItemType } from "../../type/cart.type";
import { trackInitiateCheckout } from "@/lib/analytics/pixel-events";

const DeleteConfirmationModal = dynamic(
  () => import("@/components/ui/modals/delete-confirmation-modal"),
  { ssr: false },
);

const CartSection = () => {
  const { data, isLoading } = useCart();
  const updateMutation = useUpdateCartItem();
  const removeMutation = useRemoveCartItem();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuthStore();
  const createOrderMutation = useCreateOrder({ redirectToCheckout: true });
  const [itemToDelete, setItemToDelete] = useState<CartItemType | null>(null);
  const [selectedShippingAreaId, setSelectedShippingAreaId] = useState<string>(
    searchParams.get("shippingAreaId") || "",
  );

  const { data: shippingData } = useGetShippingAreas();
  const shippingAreas = shippingData?.results ?? [];

  // Show loading only on initial load (no data yet), not on refetches
  if (isLoading && !data) {
    return <LoadingState />;
  }

  const cartItems = data?.items ?? [];

  if (!cartItems.length) return <EmptyCart />;

  const totalQuantity = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = cartItems.reduce((sum, i) => sum + i.subtotal, 0);

  // Delivery fee shown up front, so nobody leaves wondering what it costs.
  // Uses the chosen area's fee; before one is chosen, it's only shown when
  // every area costs the same (e.g. all free during a sale).
  const fees = shippingAreas.map((area) => parseFloat(area.fee) || 0);
  const selectedArea = shippingAreas.find(
    (area) => area.id.toString() === selectedShippingAreaId,
  );
  const deliveryFee = selectedArea
    ? parseFloat(selectedArea.fee) || 0
    : fees.length && fees.every((fee) => fee === fees[0])
      ? fees[0]
      : undefined;

  const handleDeleteClick = (item: CartItemType) => {
    setItemToDelete(item);
  };

  const handleDeleteConfirm = () => {
    if (itemToDelete) {
      removeMutation.mutate(itemToDelete.id, {
        onSuccess: () => {
          setItemToDelete(null);
        },
      });
    }
  };

  const handleDeleteCancel = () => {
    setItemToDelete(null);
  };

  const getItemImage = (item: CartItemType) => {
    return getOrderItemImage(item.variant.images);
  };

  const handleProceedToCheckout = () => {
    // Validate shipping area
    if (!selectedShippingAreaId) {
      notify.error("Please select a shipping area to proceed");
      return;
    }

    // Meta InitiateCheckout. Fired here rather than on /checkout because the
    // intent is the same whether the customer goes straight through or is sent
    // to register/verify first — and those detours would otherwise drop the
    // event for every new customer, which is exactly who the ads are for.
    trackInitiateCheckout(cartItems, totalPrice);

    // Check if user is authenticated — send them to auth, then straight to /checkout
    if (!user) {
      const returnUrl = `/checkout?shippingAreaId=${selectedShippingAreaId}`;
      router.push(`/auth/register?return_url=${encodeURIComponent(returnUrl)}`);
      return;
    }

    // User is authenticated, create order right now
    createOrderMutation.mutate({
      shipping_area_id: parseInt(selectedShippingAreaId),
    });
  };

  return (
    <section className="lg:pt-38 pt-33 lg:px-16 px-6 lg:pb-25 pb-12.5 ">
      <BackNavigation href="/all-products" text="Continue shopping" />
      <CartHeader totalItems={totalQuantity} />

      <div className="md:flex flex-wrap md:flex-nowrap lg:gap-10 md:gap-5 gap-0 lg:mt-10 mt-4 ">
        <div className="flex flex-col gap-6 lg:w-175 w-full">
          {cartItems.map((item) => {
            const image = getItemImage(item);
            // Show what checkout charges (effective_price), with the "was"
            // price crossed out when this item is on sale.
            const unitPrice = item.variant.effective_price ?? item.variant.price;
            const sale = getSaleInfo(unitPrice, item.variant.effective_compare_at_price);

            return (
              <CartItem
                key={item.id}
                image={image}
                name={item.variant.product_name}
                price={formatCurrency(unitPrice)}
                compareAtPrice={sale ? formatCurrency(sale.compareAt) : undefined}
                metaLabel={
                  item.variant.size ? `Size: ${item.variant.size}` : ""
                }
                quantity={item.quantity}
                showQuantity
                onIncrease={() =>
                  updateMutation.mutate({
                    id: item.id,
                    quantity: item.quantity + 1,
                  })
                }
                onDecrease={() =>
                  item.quantity > 1 &&
                  updateMutation.mutate({
                    id: item.id,
                    quantity: item.quantity - 1,
                  })
                }
                onRemove={() => handleDeleteClick(item)}
                height={150}
                width={150}
                imageClassName="lg:w-37.5 w-full h-full object-cover"
                className="bg-[#F6F7F8]"
              />
            );
          })}
        </div>

        <div className="lg:w-143 w-full md:mt-0 mt-8.5 flex flex-col gap-6">
          <div className="">
            <label className="text-sm font-medium text-[#3B3B3B] mb-2 block">
              Select Your Shipping Area <span className="text-red-500">*</span>
            </label>
            <Select
              value={selectedShippingAreaId}
              onValueChange={setSelectedShippingAreaId}
            >
              <SelectTrigger className="w-full h-11 rounded-[50px] border border-[#D1D5DB] px-5 text-sm bg-white *:data-[slot=select-value]:min-w-0">
                <SelectValue placeholder="Select a shipping area" />
              </SelectTrigger>
              <SelectContent
                side="bottom"
                sideOffset={6}
                avoidCollisions={false}
                className="max-w-[95vw] w-(--radix-select-trigger-width)"
              >
                {shippingAreas.map((area) => (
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
          </div>
          <Receipt
            totalItems={totalQuantity}
            subtotal={totalPrice}
            shippingCost={deliveryFee}
            totalPrice={totalPrice + (deliveryFee ?? 0)}
            showButton
            showTotal={deliveryFee !== undefined}
            onProceedToCheckout={handleProceedToCheckout}
            isCheckoutPending={createOrderMutation.isPending}
          />
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <DeleteConfirmationModal
          open={!!itemToDelete}
          onClose={handleDeleteCancel}
          onConfirm={handleDeleteConfirm}
          productImage={getItemImage(itemToDelete)}
          productName={itemToDelete.variant.product_name}
          productPrice={formatCurrency(itemToDelete.variant.price)}
          productSize={itemToDelete.variant.size || undefined}
          productQuantity={itemToDelete.quantity}
          isLoading={removeMutation.isPending}
        />
      )}
    </section>
  );
};

export default CartSection;
