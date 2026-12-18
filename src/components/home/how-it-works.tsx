import { CreditCard, PackageCheck, Search, UserPlus } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeader } from "@/components/shared/section-header";

const steps = [
  {
    icon: UserPlus,
    title: "Create your account",
    text: "Sign up as a buyer or a seller. Sellers are approved by our team before they can list.",
  },
  {
    icon: Search,
    title: "List or browse",
    text: "Post what you no longer need, or search by category, price, condition and location.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    text: "Complete the purchase through our payment gateway. We verify every payment on the server.",
  },
  {
    icon: PackageCheck,
    title: "Receive and review",
    text: "Get your item, confirm delivery and leave a review to help the community.",
  },
];

export function HowItWorks() {
  return (
    <section className="border-y bg-card">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeader
          title="How ReHaat works"
          subtitle="Four simple steps from sign-up to a happy deal."
        />
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <Reveal delay={i * 0.06} className="h-full">
                <div className="flex h-full flex-col gap-3 rounded-xl border bg-background p-6">
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-heading text-2xl font-bold text-muted-foreground">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="text-sm text-muted-foreground">{text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
