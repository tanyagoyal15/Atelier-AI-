import type { Product } from "@/data/products";

export function productToText(p: Product): string {
  const a = p.attributes;
  return [
    `${p.title}.`,
    p.description,
    a && `Type: ${a.productType.replace(/-/g, " ")}.`,
    a && `Colours: ${a.colors.join(", ")}.`,
    a && `Fabric: ${a.fabric}.`,
    a &&
      !a.embellishments.includes("none") &&
      `Craft: ${a.embellishments.join(", ").replace(/-/g, " ")}.`,
    a && `Occasions: ${a.occasions.join(", ")}.`,
  ]
    .filter(Boolean)
    .join("");
}
