import Link from "next/link";
import { getProducts } from "@/lib/catalog";

export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-medium">Collection</h1>
      <ul className="mt-4 space-y-2">
        {products.map((p) => (
          <li key={p.handle}>
            <Link
              href={`/products/${p.handle}`}
              className="underline underline-offset-4"
            >
              {p.title}
            </Link>{" "}
            <span className="text-neutral-500">
              ₹{p.price.toLocaleString("en-IN")}
            </span>
          </li>
        ))}
      </ul>
    </main>
  );
}
