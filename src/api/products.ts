import type { Product, ProductsListResponse, SortField, SortOrder } from "../types/product";
import { apiFetch } from "./client";

export interface FetchProductsParams {
  skip: number;
  limit: number;
  sortBy: SortField;
  order: SortOrder;
  token?: string | null;
}

export async function fetchProducts(
  params: FetchProductsParams
): Promise<ProductsListResponse> {
  const q = new URLSearchParams({
    limit: String(params.limit),
    skip: String(params.skip),
    sortBy: params.sortBy,
    order: params.order,
  });
  return apiFetch<ProductsListResponse>(`/products?${q.toString()}`, {
    token: params.token,
  });
}

export interface SearchProductsParams {
  q: string;
  skip: number;
  limit: number;
  sortBy: SortField;
  order: SortOrder;
  token?: string | null;
}

export async function searchProducts(
  params: SearchProductsParams
): Promise<ProductsListResponse> {
  const q = new URLSearchParams({
    q: params.q,
    limit: String(params.limit),
    skip: String(params.skip),
    sortBy: params.sortBy,
    order: params.order,
  });
  return apiFetch<ProductsListResponse>(`/products/search?${q.toString()}`, {
    token: params.token,
  });
}

export async function updateProductRemote(
  id: number,
  partial: Partial<Pick<Product, "title" | "price" | "brand" | "sku">>,
  token: string | null
): Promise<Product> {
  return apiFetch<Product>(`/products/${id}`, {
    method: "PATCH",
    body: JSON.stringify(partial),
    token,
  });
}
