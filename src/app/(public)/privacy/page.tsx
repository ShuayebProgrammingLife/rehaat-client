import type { Metadata } from "next";
import { LegalPage } from "@/components/shared/legal-page";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="20 December 2026"
      intro="This page explains what personal information ReHaat collects, why we collect it, and the choices you have."
      sections={[
        {
          heading: "Information we collect",
          body: [
            "Account details such as your name, email address, phone number, address and profile photo. Sellers also give business details and a verification document.",
            "Activity on the site, such as listings, orders, reviews and messages you send to us.",
          ],
        },
        {
          heading: "How we use it",
          body: [
            "To run your account, process orders, verify sellers, prevent fraud and send important updates about your orders and listings.",
            "We do not sell your personal information.",
          ],
        },
        {
          heading: "Payments",
          body: [
            "Card and payment details are handled by our payment partner. ReHaat does not store your full card number.",
          ],
        },
        {
          heading: "Who can see your information",
          body: [
            "Buyers and sellers see only what is needed to complete an order, such as a name and delivery details. Administrators can see account and order information to keep the marketplace safe.",
          ],
        },
        {
          heading: "Your choices",
          body: [
            "You can update your profile at any time. To ask for your account to be deleted, contact us using the details on the Contact page.",
          ],
        },
      ]}
    />
  );
}
