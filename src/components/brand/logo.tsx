import Link from "next/link";

type Tone = "default" | "light";

export function LogoMark({
  className = "size-8",
  tone = "default",
}: {
  className?: string;
  tone?: Tone;
}) {
  const body = tone === "light" ? "#FFFFFF" : "#0B5D4B";
  const dot = tone === "light" ? "#F4B183" : "#C2410C";

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.5 5L4 10.5V27H8V17H12.2L16.5 23.5V27H20.5V18H24V27H28V5H24V14H20.5V5H16.5V7.8C15.7 6.1 14 5 11.8 5H9.5ZM8 8.8H12.2C13.6 8.8 14.6 9.8 14.6 11.1C14.6 12.4 13.6 13.4 12.2 13.4H8V8.8Z"
        fill={body}
      />
      <circle cx="11.3" cy="11.1" r="1.7" fill={dot} />
    </svg>
  );
}

export function Logo({
  className = "",
  tone = "default",
}: {
  className?: string;
  tone?: Tone;
}) {
  return (
    <Link
      href="/"
      aria-label="ReHaat home"
      className={`flex w-fit items-center gap-2.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      <LogoMark tone={tone} />
      <span className="font-heading text-2xl font-bold tracking-tight">
        <span className={tone === "light" ? "text-white" : "text-foreground"}>
          Re
        </span>
        <span className={tone === "light" ? "text-[#f4b183]" : "text-cta"}>
          Haat
        </span>
      </span>
    </Link>
  );
}
