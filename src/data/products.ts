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
  reviews: Review[];
};

export const products: Product[] = [
  {
    handle: "ivory-zardozi-lehenga",
    title: "Ivory Zardozi Lehenga",
    price: 58000,
    description: "Hand-embroidered zardozi on raw silk, made to order.",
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
];
