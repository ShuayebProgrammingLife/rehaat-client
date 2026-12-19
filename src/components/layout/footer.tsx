import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { NewsletterForm } from "@/components/layout/newsletter-form";

const socialClass =
  "flex size-10 items-center justify-center rounded-full bg-muted text-foreground transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function FacebookIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.7v3h2.6v8h3.2z" />
    </svg>
  );
}

// The new X logo (not the old Twitter bird).
function XIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

const marketplace = [
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/register", label: "Start Selling" },
];

const company = [
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/credits", label: "Image Credits" },
];

export function Footer() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 pb-8 pt-14 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          <div className="flex flex-col gap-4 md:col-span-4">
            <Logo />
            <p className="max-w-xs text-sm text-muted-foreground">
              Bangladesh&apos;s trusted community marketplace for buying and
              selling pre-owned goods safely.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ReHaat on Facebook"
                className={socialClass}
              >
                <FacebookIcon />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ReHaat on X"
                className={socialClass}
              >
                <XIcon />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ReHaat on Instagram"
                className={socialClass}
              >
                <InstagramIcon />
              </a>
            </div>
          </div>

          <nav
            aria-label="Marketplace links"
            className="flex flex-col gap-3 md:col-span-2"
          >
            <h3 className="text-base font-semibold">Marketplace</h3>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              {marketplace.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav
            aria-label="Company links"
            className="flex flex-col gap-3 md:col-span-2"
          >
            <h3 className="text-base font-semibold">Company</h3>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              {company.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col gap-3 md:col-span-4">
            <h3 className="text-base font-semibold">Stay Updated</h3>
            <address className="text-sm not-italic text-muted-foreground">
              Dhaka, Bangladesh
              <br />
              <a href="mailto:hello@rehaat.com" className="hover:text-primary">
                hello@rehaat.com
              </a>
            </address>
            <NewsletterForm />
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 border-t pt-6 text-sm text-muted-foreground sm:flex-row">
          <p>&copy; 2026 ReHaat. All rights reserved.</p>
          <p>Serving Dhaka, Chattogram, Sylhet and Rajshahi</p>
        </div>
      </div>
    </footer>
  );
}
