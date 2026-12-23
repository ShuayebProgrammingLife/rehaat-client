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

function GitHubIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function GmailIcon() {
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
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

// Replace these placeholder URLs with your own profile links.
const SOCIAL_LINKS = {
  facebook: "https://www.facebook.com/shuayeb.hossain.2024",
  x: "https://x.com/ShuayebHossain1",
  github: "https://github.com/ShuayebProgrammingLife",
  linkedin: "https://www.linkedin.com/in/shuayeb-hossain-dev",
  gmail: "mailto:shuayebhossaineng@gmail.com",
};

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
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ReHaat on Facebook"
                className={socialClass}
              >
                <FacebookIcon />
              </a>
              <a
                href={SOCIAL_LINKS.x}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ReHaat on X"
                className={socialClass}
              >
                <XIcon />
              </a>
              <a
                href={SOCIAL_LINKS.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ReHaat on GitHub"
                className={socialClass}
              >
                <GitHubIcon />
              </a>
              <a
                href={SOCIAL_LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="ReHaat on LinkedIn"
                className={socialClass}
              >
                <LinkedInIcon />
              </a>
              <a
                href={SOCIAL_LINKS.gmail}
                aria-label="Email ReHaat via Gmail"
                className={socialClass}
              >
                <GmailIcon />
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
              <a href="mailto:shuayebhossaineng@gmail.com" className="hover:text-primary">
                shuayebhossaineng@gmail.com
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
