import { Reveal } from "@/components/motion/reveal";
import { SellCta } from "@/components/home/sell-cta";

export function CtaBand() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <Reveal>
        <div className="flex flex-col items-start gap-6 rounded-2xl bg-primary px-6 py-12 text-primary-foreground sm:px-12 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">
              Got something sitting at home?
            </h2>
            <p className="mt-2 max-w-xl text-primary-foreground/85">
              Turn it into cash. Open a seller account, list it for free and
              reach buyers across Bangladesh.
            </p>
          </div>
          {/* Cream button: a terracotta button would not stand out against the green band. */}
          <SellCta variant="secondary">Start Selling</SellCta>
        </div>
      </Reveal>
    </section>
  );
}
