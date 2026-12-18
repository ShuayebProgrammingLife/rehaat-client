import { BadgeCheck, ListChecks, Lock, Sparkles, Star } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeader } from "@/components/shared/section-header";

const benefits = [
  {
    icon: BadgeCheck,
    title: "Verified Sellers",
    text: "Every seller applies and is approved by an admin before listing.",
  },
  {
    icon: ListChecks,
    title: "Moderated Listings",
    text: "Listings go live only after a review, so spam and scams stay out.",
  },
  {
    icon: Lock,
    title: "Secure Payments",
    text: "Prices come from our database and payments are verified server-side.",
  },
  {
    icon: Star,
    title: "Community Reviews",
    text: "Ratings from real buyers build trust in every seller.",
  },
  {
    icon: Sparkles,
    title: "AI Shopping Assistant",
    text: "Describe what you need and get matches from real listings.",
  },
];

export function WhyChoose() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <SectionHeader
        title="Why choose ReHaat?"
        subtitle="A safer, more organised way to buy and sell second-hand."
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {benefits.map(({ icon: Icon, title, text }, i) => (
          <li key={title}>
            <Reveal delay={i * 0.05} className="h-full">
              <div className="flex h-full flex-col gap-3 rounded-xl border bg-card p-5">
                <span className="flex size-11 items-center justify-center rounded-lg bg-accent text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">{text}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}
