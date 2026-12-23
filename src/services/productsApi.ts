import type { Product } from "../types/product";

export type ProductsPage = {
  products: Product[];
  total: number;
  page: number;
  hasMore: boolean;
};

export type ProductsCatalog = {
  products: Product[];
};

export type HomeProducts = {
  featuredProducts: Product[];
  saleProducts: Product[];
  freshPicks: Product[];
};

export type ProductsParams = {
  category?: string;
  type?: string;
  brand?: string;
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
};

type ProductResponse = {
  product: Product;
};

type ProductsByIdsResponse = {
  products: Product[];
};

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export async function getHomeProducts(
  signal?: AbortSignal,
): Promise<HomeProducts> {
  const response = await fetch(`${API_URL}/api/home-products`, {
    signal,
  });

  if (!response.ok) {
    throw new Error("Failed to fetch home products");
  }

  return response.json();
}

export async function getProductsCatalog(
  params: Pick<ProductsParams, "category" | "type" | "brand"> = {},
  signal?: AbortSignal,
): Promise<ProductsCatalog> {
  const searchParams = new URLSearchParams({
    category: params.category || "all",
  });

  if (params.type) {
    searchParams.set("type", params.type);
  }

  if (params.brand) {
    searchParams.set("brand", params.brand);
  }

  const response = await fetch(
    `${API_URL}/api/products/catalog?${searchParams.toString()}`,
    {
      signal,
    },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch product catalog");
  }

  return response.json();
}

export async function getProductsPage(
  params: ProductsParams = {},
  signal?: AbortSignal,
): Promise<ProductsPage> {
  const searchParams = new URLSearchParams({
    category: params.category || "all",
    page: String(params.page || 1),
    limit: String(params.limit || 8),
    sort: params.sort || "featured",
  });

  if (params.type) {
    searchParams.set("type", params.type);
  }

  if (params.brand) {
    searchParams.set("brand", params.brand);
  }

  if (params.search) {
    searchParams.set("search", params.search);
  }

  if (params.minPrice !== null && params.minPrice !== undefined) {
    searchParams.set("minPrice", String(params.minPrice));
  }

  if (params.maxPrice !== null && params.maxPrice !== undefined) {
    searchParams.set("maxPrice", String(params.maxPrice));
  }

  const response = await fetch(
    `${API_URL}/api/products?${searchParams.toString()}`,
    {
      signal,
    },
  );

  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }

  return response.json();
}

export async function getProductById(
  productId: string,
  category = "all",
  signal?: AbortSignal,
): Promise<Product> {
  const searchParams = new URLSearchParams({
    category,
  });

  const response = await fetch(
    `${API_URL}/api/products/${encodeURIComponent(
      productId,
    )}?${searchParams.toString()}`,
    {
      signal,
    },
  );

  if (response.status === 404) {
    throw new Error("Product not found");
  }

  if (!response.ok) {
    throw new Error("Failed to fetch product");
  }

  const data: ProductResponse = await response.json();

  return data.product;
}

export async function getProductsByIds(
  productIds: string[],
  signal?: AbortSignal,
): Promise<Product[]> {
  if (productIds.length === 0) {
    return [];
  }

  const response = await fetch(`${API_URL}/api/products/by-ids`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ productIds }),
    signal,
  });

  if (!response.ok) {
    throw new Error("Failed to fetch products by IDs");
  }

  const data: ProductsByIdsResponse = await response.json();

  return data.products;
}
