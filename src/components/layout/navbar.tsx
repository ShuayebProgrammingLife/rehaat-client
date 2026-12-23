"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, Search } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { authClient } from "@/lib/auth-client";
import { accountLinks, NAV_LINKS } from "@/lib/nav";

type Session = ReturnType<typeof authClient.useSession>["data"];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function SearchForm({
  className = "",
  onDone,
}: {
  className?: string;
  onDone?: () => void;
}) {
  const router = useRouter();
  return (
    <form
      role="search"
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
        router.push(q ? `/listings?q=${encodeURIComponent(q)}` : "/listings");
        onDone?.();
      }}
    >
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          name="q"
          aria-label="Search listings"
          placeholder="Search phones, furniture, bikes..."
          className="h-11 bg-background pl-9"
        />
      </div>
    </form>
  );
}

function userInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function AccountMenu({ session }: { session: NonNullable<Session> }) {
  const router = useRouter();
  const { user } = session;
  const pending = user.role === "seller" && user.sellerStatus !== "approved";

  async function logout() {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Open account menu"
          className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Avatar className="size-10">
            <AvatarImage src={user.image ?? undefined} alt="" />
            <AvatarFallback className="bg-primary text-primary-foreground">
              {userInitials(user.name)}
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="space-y-0.5">
          <div className="truncate font-medium">{user.name}</div>
          <div className="truncate text-xs font-normal text-muted-foreground">
            {user.email}
          </div>
          {pending && (
            <div className="pt-1 text-xs font-medium text-warning">
              Seller application pending
            </div>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {accountLinks(user.role).map((link) => (
          <DropdownMenuItem key={link.href} asChild>
            <Link href={link.href}>{link.label}</Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={logout}
          className="text-destructive focus:text-destructive"
        >
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function AuthButtons() {
  return (
    <div className="flex items-center gap-2">
      <Button asChild variant="ghost">
        <Link href="/login">Login</Link>
      </Button>
      <Button asChild>
        <Link href="/register">Register</Link>
      </Button>
    </div>
  );
}

function MobileMenu({
  session,
  isPending,
}: {
  session: Session;
  isPending: boolean;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const close = () => setOpen(false);

  async function logout() {
    await authClient.signOut();
    close();
    router.push("/");
    router.refresh();
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-11 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="size-6" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="flex w-80 flex-col gap-6 overflow-y-auto"
      >
        <SheetHeader>
          <SheetTitle>
            <Logo />
          </SheetTitle>
        </SheetHeader>

        <div className="px-4">
          <SearchForm onDone={close} />
        </div>

        <nav aria-label="Mobile navigation" className="flex flex-col px-2">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={close}
              className={`rounded-lg px-3 py-3 text-base font-medium ${
                isActive(pathname, link.href)
                  ? "bg-accent text-primary"
                  : "text-foreground hover:bg-muted"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-2 border-t px-4 pt-4 pb-4">
          {isPending ? null : session ? (
            <>
              <div className="pb-1 text-sm">
                <div className="font-medium">{session.user.name}</div>
                <div className="text-muted-foreground">
                  {session.user.email}
                </div>
              </div>
              {accountLinks(session.user.role).map((link) => (
                <Button
                  key={link.href}
                  asChild
                  variant="outline"
                  onClick={close}
                >
                  <Link href={link.href}>{link.label}</Link>
                </Button>
              ))}
              <Button
                variant="ghost"
                onClick={logout}
                className="text-destructive"
              >
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="outline" onClick={close}>
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild onClick={close}>
                <Link href="/register">Register</Link>
              </Button>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();

  return (
    <header className="sticky top-0 z-40 border-b bg-card">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
        <Logo className="shrink-0" />

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(pathname, link.href) ? "page" : undefined}
              className={`border-b-2 py-1 text-sm font-medium transition-colors ${
                isActive(pathname, link.href)
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-primary"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <SearchForm className="hidden w-64 xl:block" />

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="size-11 xl:hidden"
          >
            <Link href="/listings" aria-label="Search listings">
              <Search className="size-5" />
            </Link>
          </Button>

          <div className="hidden lg:block">
            {isPending ? (
              <div
                className="size-10 animate-pulse rounded-full bg-muted"
                aria-hidden="true"
              />
            ) : session ? (
              <AccountMenu session={session} />
            ) : (
              <AuthButtons />
            )}
          </div>

          <MobileMenu session={session} isPending={isPending} />
        </div>
      </div>
    </header>
  );
}
