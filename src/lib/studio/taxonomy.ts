// Plain constants with no imports, so both server and client can use them at zero bundle cost
export const PRODUCT_TYPES = [
  "lehenga",
  "saree",
  "anarkali",
  "kurta-set",
  "sharara-set",
  "gown",
  "co-ord-set",
  "indo-western-set",
  "skirt-set",
  "dupatta",
  "other",
] as const;
export const EMBELLISHMENTS = [
  "zardozi",
  "dabka",
  "gota-patti",
  "sequin",
  "mirror",
  "resham",
  "pearl",
  "beads",
  "print",
  "none",
] as const;
export const OCCASIONS = [
  "wedding",
  "sangeet",
  "mehendi",
  "haldi",
  "reception",
  "festive",
  "cocktail",
] as const;
export const REVIEWABLE_FIELDS = [
  "productType",
  "colors",
  "fabric",
  "embellishments",
  "occasions",
  "silhouette",
  "neckline",
  "sleeves",
] as const;

export const FIELD_LABELS: Record<string, string> = {
  productType: "Product type",
  colors: "Colours",
  fabric: "Fabric",
  embellishments: "Embellishments",
  occasions: "Occasions",
  silhouette: "Silhouette",
  neckline: "Neckline",
  sleeves: "Sleeves",
};

// "co-ord-set" → "Co ord set"
export const pretty = (v: string) => {
  const s = v.replace(/-/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
};
