import Link from "next/link";
import {
  Armchair,
  BadgeCheck,
  Bike,
  BookOpen,
  Lock,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { SellCta } from "@/components/home/sell-cta";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

const trust = [
  { icon: BadgeCheck, label: "Verified sellers" },
  { icon: Lock, label: "Secure payment" },
  { icon: ShieldCheck, label: "Moderated listings" },
];

// Decorative sample tiles. They are illustrations, not real listings.
const tiles = [
  {
    icon: Smartphone,
    name: "iPhone 12",
    price: "৳ 42,000",
    tone: "bg-primary text-primary-foreground",
  },
  {
    icon: Armchair,
    name: "Wooden desk",
    price: "৳ 4,500",
    tone: "bg-secondary text-foreground",
  },
  {
    icon: Bike,
    name: "Yamaha FZ-S",
    price: "৳ 1,85,000",
    tone: "bg-accent text-foreground",
  },
  {
    icon: BookOpen,
    name: "HSC guide set",
    price: "৳ 1,800",
    tone: "bg-[#f4dccd] text-foreground",
  },
];

export function Hero() {
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
      <Reveal>
        <p className="mb-4 inline-flex items-center rounded-full bg-accent px-3 py-1 text-sm font-semibold text-primary">
          Bangladesh&apos;s community marketplace
        </p>
        <h1 className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
          Sell what you don&apos;t need. Find what you do.
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted-foreground">
          ReHaat is a verified, moderated marketplace for pre-owned goods. Every
          seller is approved, every listing is reviewed, and every payment is
          secured, so buying second-hand feels safe.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <SellCta>Start Selling</SellCta>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-primary text-primary hover:bg-accent"
          >
            <Link href="/listings">Explore Listings</Link>
          </Button>
        </div>

        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-muted-foreground">
          {trust.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2">
              <Icon className="size-5 text-primary" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal delay={0.1} className="relative">
        <div className="grid grid-cols-2 gap-4" aria-hidden="true">
          {tiles.map(({ icon: Icon, name, price, tone }, i) => (
            <div
              key={name}
              className={`flex min-h-44 flex-col justify-between rounded-2xl p-5 ${tone} ${
                i % 2 === 1 ? "sm:mt-8" : ""
              }`}
            >
              <Icon className="size-12 opacity-90" strokeWidth={1.5} />
              <div>
                <p className="font-heading text-lg font-semibold">{name}</p>
                <p className="mt-1 text-sm font-medium tabular-nums opacity-90">
                  {price}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
