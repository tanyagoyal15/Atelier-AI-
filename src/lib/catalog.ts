import "server-only";
import { products, type Product } from "@/data/products";

export async function getProducts(): Promise<Product[]> {
  return products;
}

export async function getProduct(handle: string): Promise<Product | null> {
  return products.find((p) => p.handle === handle) ?? null;
}
