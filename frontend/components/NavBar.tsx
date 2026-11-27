"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/analyze", label: "Analyze" },
  { href: "/how-it-works", label: "How it works" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { isSignedIn, user } = useUser();
  const { signOut } = useClerk();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur">
      <div className="page-container flex h-16 items-center justify-between gap-5">
        <Link href="/" className="flex items-center gap-2.5" aria-label="ResumeAgent home">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-sm font-bold text-white">
            R
          </span>
          <span className="font-semibold tracking-tight">ResumeAgent</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {navigation.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {isSignedIn ? (
            <>
              <span className="hidden text-sm text-muted-foreground lg:block">
                {user?.firstName || user?.username || "Account"}
              </span>
              <button
                type="button"
                onClick={() => void signOut({ redirectUrl: "/" })}
                className="button-secondary min-h-10 px-3.5"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <span className="hidden sm:block">
                <Link href="/sign-in" className="button-quiet min-h-10 px-3">
                  Sign in
                </Link>
              </span>
              <Link href="/sign-up" className="button-primary min-h-10 px-3.5">
                Get started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
