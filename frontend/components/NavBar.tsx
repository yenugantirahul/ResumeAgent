"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import {
  ChevronDown,
  CircleHelp,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  ScanSearch,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import ThemeToggle from "./ThemeToggle";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";
import { cn } from "@/lib/utils";

const workspaceNavigation = [
  { href: "/dashboard", label: "Reports", icon: LayoutDashboard },
  { href: "/analyze", label: "New analysis", icon: ScanSearch },
  { href: "/how-it-works", label: "How it works", icon: CircleHelp },
];

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label="ResumeAgent home">
      <span className="relative grid size-8 shrink-0 place-items-center rounded-md border border-border bg-card text-foreground shadow-xs">
        <FileText className="size-4" strokeWidth={1.8} />
        <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full border-2 border-card bg-brand" />
      </span>
      {!compact && <span className="truncate text-sm font-semibold tracking-[-0.01em]">ResumeAgent</span>}
    </Link>
  );
}

function UserAvatar() {
  const { user } = useUser();
  const fallback = (user?.firstName?.[0] ?? user?.username?.[0] ?? "U").toUpperCase();

  return (
    <Avatar>
      <AvatarImage src={user?.imageUrl} alt="" />
      <AvatarFallback>{fallback}</AvatarFallback>
    </Avatar>
  );
}

function WorkspaceLinks({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Workspace navigation" className="space-y-1">
      {workspaceNavigation.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const link = (
          <Link
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors",
              active
                ? "bg-secondary text-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground",
            )}
          >
            <item.icon className="size-4" strokeWidth={1.8} />
            {item.label}
          </Link>
        );

        return mobile ? <SheetClose asChild key={item.href}>{link}</SheetClose> : <div key={item.href}>{link}</div>;
      })}
    </nav>
  );
}

function WorkspaceAccount() {
  const { user } = useUser();
  const { signOut } = useClerk();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/30">
          <UserAvatar />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{user?.fullName || user?.username || "Your account"}</span>
            <span className="block truncate text-xs text-muted-foreground">{user?.primaryEmailAddress?.emailAddress}</span>
          </span>
          <ChevronDown className="size-4 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side="top" className="w-56">
        <DropdownMenuLabel>Appearance</DropdownMenuLabel>
        <DropdownMenuItem asChild>
          <ThemeToggle showLabel />
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void signOut({ redirectUrl: "/" })} className="text-danger focus:text-danger">
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function WorkspaceShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background lg:flex">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border bg-card lg:flex">
        <div className="flex h-16 items-center border-b border-border px-5">
          <Brand />
        </div>
        <div className="flex-1 px-3 py-4">
          <WorkspaceLinks />
        </div>
        <div className="border-t border-border p-3">
          <WorkspaceAccount />
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur lg:hidden">
          <Brand />
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open navigation">
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="p-0">
                <SheetHeader className="border-b border-border text-left">
                  <SheetTitle>Workspace</SheetTitle>
                </SheetHeader>
                <div className="flex flex-1 flex-col p-3">
                  <WorkspaceLinks mobile />
                  <div className="mt-auto border-t border-border pt-3">
                    <WorkspaceAccount />
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </header>
        <div className="flex min-h-[calc(100vh-3.5rem)] flex-col lg:min-h-screen">{children}</div>
      </div>
    </div>
  );
}

function MarketingHeader() {
  const { isSignedIn } = useUser();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-lg">
      <div className="page-container flex h-16 items-center justify-between gap-5">
        <Brand />
        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          <Link href="/how-it-works" className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
            How it works
          </Link>
          {isSignedIn && (
            <Link href="/dashboard" className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
              Reports
            </Link>
          )}
        </nav>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <div className="hidden items-center gap-1 sm:flex">
            {!isSignedIn && (
              <Button asChild variant="ghost">
                <Link href="/sign-in">Sign in</Link>
              </Button>
            )}
            <Button asChild>
              <Link href={isSignedIn ? "/dashboard" : "/sign-up"}>{isSignedIn ? "Open workspace" : "Analyze resume"}</Link>
            </Button>
          </div>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="sm:hidden" aria-label="Open navigation">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="p-0">
              <SheetHeader className="border-b border-border text-left">
                <SheetTitle>ResumeAgent</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Mobile navigation">
                <SheetClose asChild>
                  <Link href="/how-it-works" className="rounded-md px-3 py-3 text-sm font-medium hover:bg-secondary">How it works</Link>
                </SheetClose>
                {isSignedIn ? (
                  <>
                    <SheetClose asChild>
                      <Link href="/dashboard" className="rounded-md px-3 py-3 text-sm font-medium hover:bg-secondary">Reports</Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Button asChild className="mt-auto">
                        <Link href="/analyze"><Plus />New analysis</Link>
                      </Button>
                    </SheetClose>
                  </>
                ) : (
                  <div className="mt-auto grid gap-2">
                    <SheetClose asChild><Button asChild variant="outline"><Link href="/sign-in">Sign in</Link></Button></SheetClose>
                    <SheetClose asChild><Button asChild><Link href="/sign-up">Analyze resume</Link></Button></SheetClose>
                  </div>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export default function Navbar({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const workspaceRoute = pathname.startsWith("/dashboard") || pathname.startsWith("/analyze");

  if (workspaceRoute) return <WorkspaceShell>{children}</WorkspaceShell>;

  return (
    <div className="flex min-h-screen flex-col">
      <MarketingHeader />
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
