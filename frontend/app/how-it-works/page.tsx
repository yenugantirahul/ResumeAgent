import type { Metadata } from "next";
import { Check, FileSearch, LockKeyhole, ScanSearch, Upload } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "How it works",
};

const steps = [
  {
    title: "Upload the resume you plan to send",
    description: "Choose a PDF from your device. Files are limited to 5 MB and stay private to your account.",
    icon: Upload,
  },
  {
    title: "Paste the exact job description",
    description: "The role gives the analysis context, so your score and recommendations are specific instead of generic.",
    icon: FileSearch,
  },
  {
    title: "Review one structured report",
    description: "See your overall match, skills alignment, missing skills, and focused improvements in one place.",
    icon: ScanSearch,
  },
];

export default function HowItWorksPage() {
  return (
    <main>
      <section className="page-container py-16 sm:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow text-brand-strong">How ResumeAgent works</p>
          <h1 className="mt-5 text-balance text-4xl font-semibold tracking-[-0.05em] sm:text-5xl lg:text-6xl">
            A clearer way to prepare for the role.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
            ResumeAgent compares one resume with one job description, then turns the differences into practical next steps.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href="/analyze">Start an analysis</Link>
          </Button>
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="page-container py-16 sm:py-20">
          <div className="mx-auto max-w-4xl divide-y divide-border border-y border-border">
            {steps.map((step) => (
              <article key={step.title} className="grid gap-5 py-8 sm:grid-cols-[3rem_15rem_1fr] sm:gap-7 sm:py-10">
                <span className="grid size-10 place-items-center rounded-md border border-border bg-muted text-muted-foreground">
                  <step.icon className="size-4.5" strokeWidth={1.8} />
                </span>
                <h2 className="pt-2 text-base font-semibold leading-6">{step.title}</h2>
                <p className="text-base leading-7 text-muted-foreground">{step.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="page-container py-16 sm:py-24">
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-20">
          <div>
            <p className="eyebrow">What you get</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">A report built for decisions, not decoration.</h2>
            <p className="mt-5 leading-7 text-muted-foreground">
              Results are organized around the questions that matter before you apply: how close the match is, what the role expects, and where your resume can be stronger.
            </p>
            <div className="mt-7 flex items-center gap-2 text-sm text-muted-foreground">
              <LockKeyhole className="size-4" />Your uploaded resume remains private to your account.
            </div>
          </div>

          <Card className="overflow-hidden shadow-sm">
            <div className="grid divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <div className="p-6">
                <p className="text-sm text-muted-foreground">Overall match</p>
                <p className="mt-2 text-4xl font-semibold tracking-[-0.04em]">Score</p>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">A simple view of how closely the resume aligns with the role.</p>
              </div>
              <div className="p-6">
                <p className="text-sm text-muted-foreground">Skills alignment</p>
                <p className="mt-2 text-4xl font-semibold tracking-[-0.04em]">Gaps</p>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">Matched strengths and important skills that need more evidence.</p>
              </div>
            </div>
            <Separator />
            <div className="p-6">
              <p className="text-sm font-medium">Focused recommendations</p>
              <div className="mt-4 space-y-3">
                {["Prioritized improvements", "Role-specific summary", "Clear next action"].map((item) => (
                  <div key={item} className="flex items-center gap-3 text-sm text-muted-foreground">
                    <span className="grid size-5 place-items-center rounded-full bg-accent text-accent-foreground"><Check className="size-3" /></span>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </section>

      <section className="border-t border-border bg-card">
        <div className="page-container py-14">
          <div className="mx-auto flex max-w-4xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-[-0.03em]">Ready to review your resume?</h2>
              <p className="mt-2 text-muted-foreground">Upload the PDF and add the role you want.</p>
            </div>
            <Button asChild size="lg" className="shrink-0"><Link href="/analyze">Analyze resume</Link></Button>
          </div>
        </div>
      </section>
    </main>
  );
}
