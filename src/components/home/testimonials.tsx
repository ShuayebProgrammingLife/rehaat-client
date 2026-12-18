import { Star } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeader } from "@/components/shared/section-header";

// Sample stories for the demo. Part 8 replaces these with real reviews from the database.
const stories = [
  {
    name: "Rafiq Ahmed",
    city: "Dhaka",
    rating: 5,
    quote:
      "I sold my old laptop in two days. The buyer paid online and the money was safe the whole time.",
  },
  {
    name: "Nusrat Jahan",
    city: "Chattogram",
    rating: 5,
    quote:
      "Everything on the site is reviewed, so I felt safe buying a second-hand fridge for my new flat.",
  },
  {
    name: "Tanvir Hasan",
    city: "Sylhet",
    rating: 4,
    quote:
      "Listing a bike was simple, and the seller dashboard shows my orders clearly.",
  },
];

export function Testimonials() {
  return (
    <section className="border-y bg-card">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeader
          title="What our community says"
          subtitle="Real people, real deals."
        />
        <div className="grid gap-5 md:grid-cols-3">
          {stories.map((story, i) => (
            <Reveal key={story.name} delay={i * 0.06} className="h-full">
              <figure className="flex h-full flex-col gap-4 rounded-xl border bg-background p-6">
                <div
                  className="flex gap-0.5"
                  role="img"
                  aria-label={`${story.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star
                      key={s}
                      className={`size-4 ${s < story.rating ? "fill-amber-500 text-amber-500" : "text-border"}`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <blockquote className="text-base">
                  &ldquo;{story.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-auto flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    {story.name[0]}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">
                      {story.name}
                    </span>
                    <span className="block text-sm text-muted-foreground">
                      {story.city}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
