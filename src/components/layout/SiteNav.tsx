import Link from "next/link";

const links = [
  { href: "/chat", label: "Stylist chat" },
  { href: "/products", label: "Products" },
  { href: "/studio", label: "Catalog Studio" },
  { href: "/search", label: "Search" },
];

export default function SiteNav() {
  return (
    <nav aria-label="Main" className="h-12 border-b border-neutral-200">
      <div className="mx-auto flex h-full max-w-2xl items-center gap-6 px-6 text-sm">
        <Link href="/" className="font-medium">
          Atelier AI
        </Link>
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="text-neutral-600 hover:text-neutral-900"
          >
            {l.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
