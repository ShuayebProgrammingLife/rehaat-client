import type { Metadata } from "next";
import { LegalPage } from "@/components/shared/legal-page";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="20 December 2026"
      intro="These terms explain how ReHaat works and what we expect from buyers and sellers. By using the site you agree to them."
      sections={[
        {
          heading: "Using ReHaat",
          body: [
            "ReHaat is a marketplace where members list and buy pre-owned goods. We provide the platform; the sale itself is between the buyer and the seller.",
            "You must provide accurate information when you register and keep your login details private.",
          ],
        },
        {
          heading: "Seller accounts and listings",
          body: [
            "Sellers must be approved by an administrator before they can create listings. Every new or edited listing is reviewed before it appears publicly.",
            "Listings must describe the item honestly, use real photos and a fair price. Stolen, counterfeit, illegal or unsafe items are not allowed and will be removed.",
          ],
        },
        {
          heading: "Payments and orders",
          body: [
            "Payments are made through our payment partner and are confirmed on our servers before an order is marked as paid. The price charged is always the price stored for the listing.",
            "A seller ships the item and the buyer confirms delivery. Buyers can then leave one review per order. Refund requests are reviewed by an administrator.",
          ],
        },
        {
          heading: "Reviews",
          body: [
            "Reviews must be honest and respectful. We may remove reviews that are abusive, fraudulent or unrelated to the order.",
          ],
        },
        {
          heading: "Account suspension",
          body: [
            "We may suspend or ban accounts that break these terms, attempt fraud or put other members at risk.",
          ],
        },
        {
          heading: "Changes to these terms",
          body: [
            "We may update these terms from time to time. The date at the top shows the latest version.",
          ],
        },
      ]}
    />
  );
}
