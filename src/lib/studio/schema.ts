import { title } from "process";
import { z } from "zod";

// Fixed vocabulary: search and filters depend on these exact values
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

// Zod: enforces the rules (lengths, counts) that Gemini's schema can't
export const Enrichment = z.object({
  isApparel: z.boolean(),
  productType: z.enum(PRODUCT_TYPES),
  colors: z.array(z.string().min(2).max(30)).min(1).max(3),
  fabric: z.string().min(2).max(40),
  embellishments: z.array(z.enum(EMBELLISHMENTS)).min(1).max(4),
  occasions: z.array(z.enum(OCCASIONS)).min(1).max(3),
  silhouette: z.string().max(40),
  neckline: z.string().max(40),
  sleeves: z.string().max(40),
  title: z.string().min(10).max(70),
  description: z.string().min(120).max(900),
  altText: z.string().min(15).max(125),
  seoTitle: z.string().min(10).max(60),
  metaDescription: z.string().min(40).max(160),
  tags: z.array(z.string().min(2).max(30)).min(1).max(10),
  uncertain: z.array(z.enum(REVIEWABLE_FIELDS)),
});

export type Enrichment = z.infer<typeof Enrichment>;

// Gemini responseSchema: controls the shape of the reply. Keep it in sync with Zod above.
// Key order here = the order Gemini fills them: attributes first, then copy written from them.
const properties = {
  isApparel: { type: "BOOLEAN" },
  productType: { type: "STRING", enum: [...PRODUCT_TYPES] },
  colors: { type: "ARRAY", items: { type: "STRING" }, maxItems: 3 },
  fabric: { type: "STRING" },
  embellishments: {
    type: "ARRAY",
    items: { type: "STRING", enum: [...EMBELLISHMENTS] },
    maxItems: 4,
  },
  occasions: {
    type: "ARRAY",
    items: { type: "STRING", enum: [...OCCASIONS] },
    maxItems: 3,
  },
  silhouette: { type: "STRING" },
  neckline: { type: "STRING" },
  sleeves: { type: "STRING" },
  uncertain: {
    type: "ARRAY",
    items: { type: "STRING", enum: [...REVIEWABLE_FIELDS] },
  },
  title: { type: "STRING" },
  description: { type: "STRING" },
  altText: { type: "STRING" },
  seoTitle: { type: "STRING" },
  metaDescription: { type: "STRING" },
  tags: { type: "ARRAY", items: { type: "STRING" }, maxItems: 10 },
};

const keys = Object.keys(properties);

export const geminiSchema = {
  type: "OBJECT",
  properties,
  required: keys, // built from properties, so they can't drift apart
  propertyOrdering: keys,
};
