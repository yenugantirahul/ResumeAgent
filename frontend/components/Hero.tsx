import Link from "next/link";

const benefits = [
  {
    title: "Clear match score",
    description: "See how closely your resume fits the role.",
  },
  {
    title: "Skill gaps",
    description: "Know what is present and what is missing.",
  },
  {
    title: "Practical next steps",
    description: "Get focused suggestions you can act on.",
  },
];

export default function Hero() {
  return (
    <main>
      <section className="page-container flex min-h-[calc(100vh-4rem)] flex-col justify-center py-16 sm:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-5 text-sm font-semibold text-primary">
            Resume feedback for a specific job
          </p>
          <h1 className="text-balance text-4xl font-semibold tracking-[-0.04em] text-foreground sm:text-6xl">
            Know what your resume needs before you apply.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground">
            Upload your resume, add the job description, and get a clear report on fit, skills, and improvements.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/analyze" className="button-primary px-5">
              Analyze my resume
            </Link>
            <Link href="/how-it-works" className="button-secondary px-5">
              See how it works
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-16 grid w-full max-w-4xl border-y border-border sm:grid-cols-3">
          {benefits.map((benefit) => (
            <div
              key={benefit.title}
              className="px-5 py-6 text-center sm:border-r sm:last:border-r-0"
            >
              <h2 className="font-semibold">{benefit.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
