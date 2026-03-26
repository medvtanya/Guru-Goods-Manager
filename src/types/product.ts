export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand?: string;
  sku: string;
  thumbnail: string;
  images: string[];
}

export type SortField = "title" | "brand" | "sku" | "rating" | "price" | "stock";

export type SortOrder = "asc" | "desc";

export interface ProductsListResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}
