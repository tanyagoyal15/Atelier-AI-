import {
  PRODUCT_TYPES,
  EMBELLISHMENTS,
  OCCASIONS,
} from "@/lib/studio/taxonomy";
import { number } from "zod";

export type Attributes = {
  productType: (typeof PRODUCT_TYPES)[number];
  colors: string[];
  fabric: string;
  embellishments: (typeof EMBELLISHMENTS)[number][];
  occasions: (typeof OCCASIONS)[number][];
};

export type Review = {
  id: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
  size?: string;
};

export type Product = {
  handle: string;
  title: string;
  price: number; // INR
  description: string;
  attributes?: Attributes;
  reviews: Review[];
};

export const products: Product[] = [
  {
    handle: "ivory-zardozi-lehenga",
    title: "Ivory Zardozi Lehenga",
    price: 58000,
    description: "Hand-embroidered zardozi on raw silk, made to order.",
    attributes: {
      productType: "lehenga",
      colors: ["ivory", "gold"],
      fabric: "raw silk",
      embellishments: ["zardozi"],
      occasions: ["wedding", "sangeet", "reception"],
    },
    reviews: [
      {
        id: "r1",
        rating: 5,
        title: "Sangeet showstopper",
        body: "The zardozi is finer in person than in photos. Compliments all night. Blouse ran small, my tailor let it out by an inch.",
        size: "M",
      },
      {
        id: "r2",
        rating: 4,
        title: "Beautiful but heavy",
        body: "Stunning work, but the skirt is heavy. By the end of the night my waist hurt. Worth it for the photos.",
        size: "S",
      },
      {
        id: "r3",
        rating: 5,
        title: "Worth the wait",
        body: "Made-to-order took 3 weeks as promised. Packaging felt luxurious. Colour is a warm ivory, not stark white.",
        size: "L",
      },
      {
        id: "r4",
        rating: 3,
        title: "Sizing is off",
        body: "Ordered my usual M and the blouse was tight across the bust. Customer care arranged an alteration but it delayed me.",
        size: "M",
      },
      {
        id: "r5",
        rating: 5,
        title: "Dancing was easy",
        body: "Expected it to be stiff, but the can-can is soft and I danced the whole evening.",
        size: "S",
      },
      {
        id: "r6",
        rating: 4,
        title: "Gorgeous, size up",
        body: "Embroidery is heirloom quality. Size up in the blouse if you are between sizes.",
        size: "L",
      },
    ],
  },
  {
    handle: "blush-smocked-coord",
    title: "Blush Smocked Co-ord",
    price: 18500,
    description: "Hand-smocked cotton silk co-ord for day functions.",
    attributes: {
      productType: "co-ord-set",
      colors: ["blush"],
      fabric: "cotton silk",
      embellishments: ["none"],
      occasions: ["mehendi", "haldi", "festive"],
    },

    reviews: [
      {
        id: "r1",
        rating: 5,
        title: "Mehendi perfect",
        body: "Light, breathable, and the smocking stretches so it fits beautifully. Wore it outdoors in Jaipur heat.",
        size: "S",
      },
      {
        id: "r2",
        rating: 5,
        title: "So comfortable",
        body: "Felt like loungewear but looked like couture. True to size.",
        size: "M",
      },
      {
        id: "r3",
        rating: 4,
        title: "Colour slightly different",
        body: "Lovely piece. The blush is a bit more peach than on the website.",
        size: "M",
      },
      {
        id: "r4",
        rating: 2,
        title: "Thread pulled",
        body: "A smocking thread pulled after one wear. Customer care replaced it quickly, but I expected better at this price.",
        size: "L",
      },
      {
        id: "r5",
        rating: 5,
        title: "Packs easily",
        body: "Took it to a destination wedding, came out of the suitcase barely creased.",
        size: "S",
      },
      {
        id: "r6",
        rating: 4,
        title: "Great fit",
        body: "True to size and the waist smocking is very forgiving. Wish it had pockets.",
        size: "M",
      },
    ],
  },
  {
    handle: "midnight-dabka-saree",
    title: "Midnight Dabka Saree",
    price: 42000,
    description: "Navy georgette saree with a hand-worked dabka border.",
    attributes: {
      productType: "saree",
      colors: ["navy"],
      fabric: "georgette",
      embellishments: ["dabka"],
      occasions: ["reception", "cocktail", "festive"],
    },
    reviews: [
      {
        id: "r1",
        rating: 5,
        title: "Glows in photos",
        body: "The dabka border catches the light beautifully in evening photos.",
      },
      {
        id: "r2",
        rating: 4,
        title: "Slippery drape",
        body: "Pre-stitched blouse fit perfectly. The georgette is a little slippery to drape if you are a first-timer.",
        size: "M",
      },
      {
        id: "r3",
        rating: 5,
        title: "Reception look sorted",
        body: "Elegant without being loud. Fall and pico already done, ready to wear out of the box.",
      },
      {
        id: "r4",
        rating: 3,
        title: "Border is scratchy",
        body: "Gorgeous, but the border scratched my arm through the evening. I would line it next time.",
      },
      {
        id: "r5",
        rating: 4,
        title: "Darker than photos",
        body: "The navy is darker than on the website, almost black at night. Still beautiful.",
      },
      {
        id: "r6",
        rating: 5,
        title: "Blouse fits well",
        body: "Blouse was true to size and the finishing inside is very neat.",
        size: "S",
      },
    ],
  },
  {
    handle: "crimson-gota-patti-lehenga",
    title: "Crimson Gota Patti Lehenga",
    price: 62000,
    description:
      "Traditional bridal lehenga in deep red Banarasi silk with heavy gota patti borders and a full flared skirt. Made for the wedding ceremony itself.",
    attributes: {
      productType: "lehenga",
      colors: ["red", "gold"],
      fabric: "banarasi silk",
      embellishments: ["gota-patti"],
      occasions: ["wedding", "sangeet"],
    },
    reviews: [],
  },
  {
    handle: "marigold-mirror-sharara",
    title: "Marigold Mirror Sharara Set",
    price: 24000,
    description:
      "Breezy mustard cotton sharara with hand-set mirror work on the kurta. Light, playful and easy to move in for daytime functions.",
    attributes: {
      productType: "sharara-set",
      colors: ["mustard", "orange"],
      fabric: "cotton",
      embellishments: ["mirror"],
      occasions: ["mehendi", "haldi"],
    },
    reviews: [],
  },
  {
    handle: "sage-resham-skirt-set",
    title: "Sage Green Resham Skirt Set",
    price: 28000,
    description:
      "Halter top with a keyhole neckline and a soft flared skirt in sage banana crepe, with tonal resham embroidery. Modern and understated.",
    attributes: {
      productType: "skirt-set",
      colors: ["sage green"],
      fabric: "banana crepe",
      embellishments: ["resham"],
      occasions: ["sangeet", "festive", "reception"],
    },
    reviews: [],
  },
  {
    handle: "champagne-sequin-gown",
    title: "Champagne Sequin Gown",
    price: 45000,
    description:
      "Floor-length champagne net gown covered in fine sequins with a fitted bodice. Glamorous and Western in silhouette, made for evening parties.",
    attributes: {
      productType: "gown",
      colors: ["champagne"],
      fabric: "net",
      embellishments: ["sequin"],
      occasions: ["cocktail", "reception"],
    },
    reviews: [],
  },
  {
    handle: "powder-blue-pearl-anarkali",
    title: "Powder Blue Pearl Anarkali",
    price: 36000,
    description:
      "Flowing powder blue organza anarkali with pearl-detailed yoke. Pastel, airy and graceful with lots of movement when you twirl.",
    attributes: {
      productType: "anarkali",
      colors: ["powder blue"],
      fabric: "organza",
      embellishments: ["pearl"],
      occasions: ["sangeet", "festive"],
    },
    reviews: [],
  },
  {
    handle: "black-pre-draped-saree",
    title: "Black Pre-draped Saree",
    price: 32000,
    description:
      "Sleek black crepe pre-draped saree with a sequin-edged pallu. Zips on in a minute, no draping skills needed. Minimal and sharp.",
    attributes: {
      productType: "saree",
      colors: ["black"],
      fabric: "crepe",
      embellishments: ["sequin"],
      occasions: ["cocktail", "reception"],
    },
    reviews: [],
  },
  {
    handle: "emerald-velvet-kurta-set",
    title: "Emerald Velvet Kurta Set",
    price: 29000,
    description:
      "Rich emerald velvet kurta with zardozi neckline and straight pants. Warm and plush for winter weddings and December functions.",
    attributes: {
      productType: "kurta-set",
      colors: ["emerald"],
      fabric: "velvet",
      embellishments: ["zardozi"],
      occasions: ["festive", "reception"],
    },
    reviews: [],
  },
  {
    handle: "lilac-organza-dupatta",
    title: "Lilac Organza Dupatta",
    price: 9500,
    description:
      "Sheer lilac organza dupatta with a gota patti scalloped border. Layers over a plain suit to make it festive.",
    attributes: {
      productType: "dupatta",
      colors: ["lilac"],
      fabric: "organza",
      embellishments: ["gota-patti"],
      occasions: ["festive"],
    },
    reviews: [],
  },
  {
    handle: "rust-bandhani-coord",
    title: "Rust Bandhani Co-ord",
    price: 16500,
    description:
      "Relaxed rust co-ord in modal silk with a bandhani tie-dye print. Comfortable, casual-festive and travel friendly.",
    attributes: {
      productType: "co-ord-set",
      colors: ["rust"],
      fabric: "modal silk",
      embellishments: ["print"],
      occasions: ["mehendi", "festive"],
    },
    reviews: [],
  },
  {
    handle: "ivory-chikankari-kurta-set",
    title: "Ivory Chikankari Kurta Set",
    price: 14000,
    description:
      "Hand-embroidered chikankari on soft mul cotton. Breathable and cool for summer day events and haldi mornings.",
    attributes: {
      productType: "kurta-set",
      colors: ["ivory"],
      fabric: "mul cotton",
      embellishments: ["resham"],
      occasions: ["haldi", "festive"],
    },
    reviews: [],
  },
  {
    handle: "wine-zardozi-indo-western",
    title: "Wine Zardozi Indo-Western Set",
    price: 38000,
    description:
      "Structured wine crepe cape with zardozi shoulders over cigarette pants. Fusion look that is bold and contemporary for evening events.",
    attributes: {
      productType: "indo-western-set",
      colors: ["wine"],
      fabric: "crepe",
      embellishments: ["zardozi"],
      occasions: ["cocktail", "reception"],
    },
    reviews: [],
  },
  {
    handle: "peach-sequin-lehenga",
    title: "Peach Sequin Lehenga",
    price: 34000,
    description:
      "Featherlight peach georgette lehenga with scattered sequins. Easy to dance in all night, ideal for a sangeet.",
    attributes: {
      productType: "lehenga",
      colors: ["peach"],
      fabric: "georgette",
      embellishments: ["sequin"],
      occasions: ["sangeet", "cocktail"],
    },
    reviews: [],
  },
  {
    handle: "haldi-yellow-gota-sharara",
    title: "Haldi Yellow Gota Sharara",
    price: 21000,
    description:
      "Sunshine yellow chanderi sharara set with gota patti trims. Bright and cheerful for haldi ceremonies.",
    attributes: {
      productType: "sharara-set",
      colors: ["yellow"],
      fabric: "chanderi",
      embellishments: ["gota-patti"],
      occasions: ["haldi"],
    },
    reviews: [],
  },
  {
    handle: "teal-banarasi-saree",
    title: "Teal Banarasi Saree",
    price: 48000,
    description:
      "Handwoven teal Banarasi silk saree with gold zari buttas. An heirloom piece for weddings and family ceremonies.",
    attributes: {
      productType: "saree",
      colors: ["teal", "gold"],
      fabric: "banarasi silk",
      embellishments: ["none"],
      occasions: ["wedding", "festive"],
    },
    reviews: [],
  },
];
