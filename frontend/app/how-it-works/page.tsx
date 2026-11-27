import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "How it works",
};

const steps = [
  {
    title: "Add your resume",
    description: "Upload the PDF you plan to use for your application.",
  },
  {
    title: "Paste the job description",
    description: "Give the analysis the exact role and requirements you want to target.",
  },
  {
    title: "Review one clear report",
    description: "See your match score, skill gaps, and focused suggestions in one place.",
  },
];

export default function HowItWorksPage() {
  return (
    <main className="content-container py-16 sm:py-24">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-primary">How it works</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
          A useful report in three steps.
        </h1>
        <p className="mt-5 text-lg leading-8 text-muted-foreground">
          The analysis stays focused on one question: how well does this resume match this job?
        </p>
      </div>

      <div className="mt-12 divide-y divide-border border-y border-border">
        {steps.map((step) => (
          <section key={step.title} className="grid gap-3 py-7 sm:grid-cols-[12rem_1fr] sm:gap-8">
            <h2 className="font-semibold">{step.title}</h2>
            <p className="leading-7 text-muted-foreground">{step.description}</p>
          </section>
        ))}
      </div>

      <div className="mt-10">
        <Link href="/analyze" className="button-primary px-5">
          Start an analysis
        </Link>
      </div>
    </main>
  );
}
