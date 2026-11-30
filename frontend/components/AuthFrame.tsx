import { Check, FileText, LockKeyhole } from "lucide-react";
import type { ReactNode } from "react";

export default function AuthFrame({
  children,
  title,
  description,
}: {
  children: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <main className="grid flex-1 lg:grid-cols-[1fr_1.05fr]">
      <section className="hidden border-r border-border bg-muted/50 px-10 py-16 lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div className="max-w-lg">
          <div className="flex items-center gap-2 text-sm font-semibold"><FileText className="size-4" />ResumeAgent</div>
          <h1 className="mt-20 text-4xl font-semibold tracking-[-0.045em]">{title}</h1>
          <p className="mt-4 max-w-md text-base leading-7 text-muted-foreground">{description}</p>
          <div className="mt-10 space-y-4">
            {["Role-specific match analysis", "Clear skills comparison", "Focused improvement recommendations"].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-muted-foreground">
                <span className="grid size-6 place-items-center rounded-full bg-accent text-accent-foreground"><Check className="size-3.5" /></span>
                {item}
              </div>
            ))}
          </div>
        </div>
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><LockKeyhole className="size-4" />Your uploaded resumes stay private to your account.</p>
      </section>
      <section className="grid place-items-center px-4 py-10 sm:px-8 sm:py-14">
        <div className="w-full max-w-md">{children}</div>
      </section>
    </main>
  );
}
