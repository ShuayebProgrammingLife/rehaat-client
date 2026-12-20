import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Questions about buying, selling or payments on ReHaat? Send us a message.",
};

const faqs = [
  {
    question: "How do I become a seller?",
    answer:
      "Register as a seller or apply from your dashboard. An administrator reviews every application.",
  },
  {
    question: "When is my payment released?",
    answer:
      "Payments are verified on our servers. Your order moves to confirmed as soon as the payment succeeds.",
  },
  {
    question: "Can I get a refund?",
    answer:
      "Open the order and request a refund. An administrator reviews the request.",
  },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Contact us
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">
          Questions about buying, selling or payments? Send us a message and we
          will get back to you.
        </p>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <ContactForm />

        <aside className="space-y-8">
          <div className="space-y-4 rounded-xl border bg-card p-6">
            <h2 className="text-lg font-semibold">Get in touch</h2>
            <ul className="space-y-4 text-sm">
              <li className="flex gap-3">
                <Mail
                  className="mt-0.5 size-5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>
                  <span className="block font-medium">Email</span>
                  <a
                    href="mailto:hello@rehaat.com"
                    className="text-muted-foreground hover:text-primary"
                  >
                    hello@rehaat.com
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <MapPin
                  className="mt-0.5 size-5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>
                  <span className="block font-medium">Location</span>
                  <span className="text-muted-foreground">
                    Dhaka, Bangladesh
                  </span>
                </span>
              </li>
              <li className="flex gap-3">
                <Clock
                  className="mt-0.5 size-5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>
                  <span className="block font-medium">Reply time</span>
                  <span className="text-muted-foreground">
                    Usually within one working day
                  </span>
                </span>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-semibold">Quick answers</h2>
            <dl className="mt-4 space-y-4">
              {faqs.map((faq) => (
                <div key={faq.question}>
                  <dt className="font-medium">{faq.question}</dt>
                  <dd className="mt-1 text-sm text-muted-foreground">
                    {faq.answer}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-sm text-muted-foreground">
              More in our{" "}
              <Link href="/terms" className="text-primary underline">
                Terms of Service
              </Link>
              .
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
