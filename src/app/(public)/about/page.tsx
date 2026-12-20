import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, ListChecks, Lock, Star } from "lucide-react";
import { CtaBand } from "@/components/home/cta-band";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "ReHaat is a verified, moderated community marketplace for pre-owned goods in Bangladesh.",
};

const principles = [
  {
    icon: BadgeCheck,
    title: "Verified sellers",
    text: "Sellers apply with business details and a document. An administrator approves them before they can list anything.",
  },
  {
    icon: ListChecks,
    title: "Moderated listings",
    text: "Every new or edited listing is reviewed first, so spam, scams and misleading ads stay off the marketplace.",
  },
  {
    icon: Lock,
    title: "Secure payments",
    text: "The price always comes from our database, and a payment only counts once our server has verified it.",
  },
  {
    icon: Star,
    title: "Community reviews",
    text: "Buyers can review a seller after a delivered order, one review per order, to build real trust over time.",
  },
];

const facts = [
  { value: "Every seller", label: "approved by an administrator" },
  { value: "Every listing", label: "reviewed before it goes live" },
  { value: "Every payment", label: "verified on the server" },
  { value: "Every order", label: "tracked from payment to delivery" },
];

export default function AboutPage() {
  return (
    <>
      <section className="border-b bg-card">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 sm:py-20">
          <p className="mb-4 inline-flex rounded-full bg-accent px-3 py-1 text-sm font-semibold text-primary">
            About ReHaat
          </p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            A safer way to buy and sell second-hand
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">
            A <em>haat</em> is a traditional local market where neighbours
            trade. ReHaat brings that spirit online, with the trust and safety
            that social media groups cannot offer.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2">
        <Reveal>
          <h2 className="text-3xl font-bold tracking-tight">Why we built it</h2>
          <p className="mt-4 text-muted-foreground">
            Millions of people in Bangladesh buy and sell used phones, furniture
            and bikes in social media groups. It works, until it does not. You
            cannot tell who is real, searching for a price range is nearly
            impossible, and payments are often cash or a manual transfer that
            you simply have to trust.
          </p>
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="text-3xl font-bold tracking-tight">
            What we do differently
          </h2>
          <p className="mt-4 text-muted-foreground">
            ReHaat gives the community one organised place: approved sellers,
            reviewed listings, powerful search and filters, secure online
            payment and honest reviews. And if you are unsure what to buy, our
            assistant can help you find it.
          </p>
        </Reveal>
      </section>

      <section className="border-y bg-card">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight">
            How we keep ReHaat trustworthy
          </h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2">
            {principles.map(({ icon: Icon, title, text }, index) => (
              <li key={title}>
                <Reveal delay={index * 0.05} className="h-full">
                  <div className="flex h-full gap-4 rounded-xl border bg-background p-6">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                      <Icon className="size-6" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="font-semibold">{title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {text}
                      </p>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((fact) => (
            <div
              key={fact.value}
              className="rounded-xl bg-primary p-6 text-primary-foreground"
            >
              <dt className="font-heading text-2xl font-bold">{fact.value}</dt>
              <dd className="mt-1 text-primary-foreground/85">{fact.label}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/listings">Explore listings</Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-primary text-primary hover:bg-accent"
          >
            <Link href="/contact">Contact us</Link>
          </Button>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
