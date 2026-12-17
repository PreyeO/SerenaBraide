import { Product } from "@/types/product";
import { ProductListItem } from "../product.type";
import { listSaleFields } from "../components/shared/ConvertToProduct";
import { formatPrice } from "@/lib/utils";

export const mapProductListItemToProduct = (item: ProductListItem): Product => {
    return {
        id: item.id,
        name: item.name,
        slug: item.slug,
        // Formatted like every other product list ("₦8,100", not "8100.00").
        price: formatPrice(item.price_range || item.base_price),
        ...listSaleFields(item),
        src: item.primary_image || "", // Handle null image
        inStock: item.in_stock,
        reviews: item.total_ratings,
        categorySlug: item.category_slug,
        productId: item.id,
    };
};
