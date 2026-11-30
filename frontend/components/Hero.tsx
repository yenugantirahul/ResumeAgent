import {
  Check,
  FileSearch,
  FileText,
  LockKeyhole,
  ScanSearch,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { Separator } from "./ui/separator";

const steps = [
  {
    title: "Add your resume",
    description: "Upload the PDF you plan to use for the application.",
    icon: Upload,
  },
  {
    title: "Add the role",
    description: "Paste the job description so every insight stays relevant.",
    icon: FileSearch,
  },
  {
    title: "Act on the report",
    description: "Review match, skill gaps, and the changes worth making first.",
    icon: Check,
  },
];

function ProductPreview() {
  return (
    <div className="relative mx-auto max-w-5xl" aria-label="Example ResumeAgent analysis report">
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-[0_24px_70px_rgb(0_0_0/0.08)]">
        <div className="flex h-11 items-center justify-between border-b border-border px-4">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
          </div>
          <Badge variant="outline">Example analysis</Badge>
        </div>

        <div className="grid min-h-[30rem] md:grid-cols-[12rem_1fr]">
          <aside className="hidden border-r border-border bg-muted/60 p-3 md:block">
            <div className="flex items-center gap-2 px-2 py-2 text-sm font-semibold">
              <span className="grid size-7 place-items-center rounded-md border border-border bg-card">
                <FileText className="size-3.5" />
              </span>
              ResumeAgent
            </div>
            <div className="mt-5 space-y-1 text-sm">
              <div className="flex items-center gap-2 rounded-md bg-card px-2.5 py-2 font-medium shadow-xs">
                <ScanSearch className="size-4" />Report
              </div>
              <div className="flex items-center gap-2 rounded-md px-2.5 py-2 text-muted-foreground">
                <FileText className="size-4" />Resume
              </div>
            </div>
          </aside>

          <div className="p-5 sm:p-7 lg:p-9">
            <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">Resume report</p>
                <h3 className="mt-2 text-xl font-semibold tracking-[-0.025em] sm:text-2xl">Product Designer Resume.pdf</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">Matched against Senior Product Designer</p>
              </div>
              <Badge variant="success"><span className="size-1.5 rounded-full bg-success" />Ready</Badge>
            </div>

            <div className="grid gap-7 py-7 lg:grid-cols-[10rem_1fr]">
              <div className="flex items-center gap-4 lg:block">
                <div className="grid size-24 place-items-center rounded-full bg-[conic-gradient(var(--brand)_302deg,var(--score-track)_0)] p-2 lg:mx-auto lg:size-28">
                  <div className="grid size-full place-items-center rounded-full bg-card">
                    <span className="text-2xl font-semibold">84<span className="text-sm text-muted-foreground">/100</span></span>
                  </div>
                </div>
                <div className="lg:mt-3 lg:text-center">
                  <p className="text-sm font-medium">Strong match</p>
                  <p className="mt-1 text-xs text-muted-foreground">A focused set of changes can improve it.</p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Skills match</span>
                  <span className="text-muted-foreground">79%</span>
                </div>
                <Progress value={79} className="mt-2" />
                <p className="mt-5 text-sm leading-6 text-muted-foreground">
                  Your experience aligns well with the role. Strengthen the portfolio impact statements and add two missing collaboration keywords.
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-border p-3.5">
                    <p className="text-xs font-medium uppercase tracking-[0.07em] text-muted-foreground">Matched</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Badge variant="success">Figma</Badge>
                      <Badge variant="success">Research</Badge>
                      <Badge variant="success">Systems</Badge>
                    </div>
                  </div>
                  <div className="rounded-lg border border-border p-3.5">
                    <p className="text-xs font-medium uppercase tracking-[0.07em] text-muted-foreground">Strengthen</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Badge variant="warning">Roadmapping</Badge>
                      <Badge variant="warning">Mentorship</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <main className="overflow-hidden">
      <section className="page-container pb-16 pt-20 sm:pb-24 sm:pt-28 lg:pt-32">
        <div className="mx-auto max-w-4xl text-center">
          <p className="eyebrow text-brand-strong">Resume intelligence for your next application</p>
          <h1 className="mt-5 text-balance text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
            Your next career move, intelligently.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground">
            Compare your resume with the role, understand the gaps, and make focused improvements before you apply.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/analyze"><ScanSearch />Analyze your resume</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/how-it-works">See how it works</Link>
            </Button>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><LockKeyhole className="size-3.5" />Private uploads</span>
            <span className="inline-flex items-center gap-1.5"><Check className="size-3.5" />Role-specific feedback</span>
          </div>
        </div>

        <div className="mt-16 sm:mt-20">
          <ProductPreview />
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="page-container py-20 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div>
              <p className="eyebrow">One clear workflow</p>
              <h2 className="mt-4 max-w-md text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                From application draft to confident submission.
              </h2>
              <p className="mt-5 max-w-md leading-7 text-muted-foreground">
                ResumeAgent keeps the process focused on the exact role you want—no generic checklist, no clutter.
              </p>
            </div>
            <div className="divide-y divide-border border-y border-border">
              {steps.map((step) => (
                <div key={step.title} className="grid gap-4 py-6 sm:grid-cols-[2.5rem_10rem_1fr] sm:items-start sm:gap-5">
                  <span className="grid size-9 place-items-center rounded-md border border-border bg-muted text-muted-foreground">
                    <step.icon className="size-4" strokeWidth={1.8} />
                  </span>
                  <h3 className="pt-1.5 text-sm font-semibold">{step.title}</h3>
                  <p className="text-sm leading-6 text-muted-foreground">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="page-container py-20 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-24">
          <div className="order-2 rounded-xl border border-border bg-card p-5 shadow-sm sm:p-7 lg:order-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Recommended improvements</p>
                <p className="mt-1 text-xs text-muted-foreground">Ordered by impact</p>
              </div>
              <Badge variant="secondary">3 suggestions</Badge>
            </div>
            <Separator className="my-5" />
            <div className="space-y-5">
              {[
                ["Lead with measurable outcomes", "Replace task-focused bullets with the result your work produced."],
                ["Close the collaboration gap", "Show how you partnered with product and engineering teams."],
                ["Mirror the role language", "Use the exact terms the hiring team uses where they fit naturally."],
              ].map(([title, copy]) => (
                <div key={title} className="flex gap-3.5">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground"><Check className="size-3.5" /></span>
                  <div>
                    <h3 className="text-sm font-medium">{title}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{copy}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <p className="eyebrow">Useful, not overwhelming</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              Know what to change—and what to keep.
            </h2>
            <p className="mt-5 max-w-lg leading-7 text-muted-foreground">
              See the skills already working in your favor, identify what the role expects, and focus on improvements that make the application more relevant.
            </p>
            <Button asChild variant="outline" className="mt-7">
              <Link href="/how-it-works">Explore the workflow</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="page-container py-16 sm:py-20">
          <div className="flex flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">Make the next application your strongest one.</h2>
              <p className="mt-2 text-muted-foreground">One resume, one role, one focused report.</p>
            </div>
            <Button asChild size="lg" className="shrink-0">
              <Link href="/analyze">Analyze your resume</Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="page-container py-8">
        <div className="flex flex-col gap-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-foreground"><FileText className="size-4" /><span className="font-medium">ResumeAgent</span></div>
          <p>© {new Date().getFullYear()} ResumeAgent</p>
          <Link href="/how-it-works" className="hover:text-foreground">How it works</Link>
        </div>
      </footer>
    </main>
  );
}
