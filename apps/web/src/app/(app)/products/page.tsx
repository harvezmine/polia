import type { Metadata } from "next";
import { ProductsClient } from "@/components/products/ProductsClient";

export const metadata: Metadata = { title: "Produk & Brand" };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ p?: string }> }) {
  const sp = await searchParams;
  return <ProductsClient openId={sp.p ?? null} />;
}
