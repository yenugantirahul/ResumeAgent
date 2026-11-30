"use client";

import { api, getApiErrorMessage } from "@/lib/axios";
import { useAuth } from "@clerk/nextjs";
import { ArrowUpRight, FileText, Plus, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type Resume = {
  id: number;
  file_name: string;
  status: "PENDING" | "COMPLETED" | "FAILED";
  overall_score: number | null;
  skill_score: number | null;
  created_at: string;
};

function Score({ value }: { value: number | null }) {
  if (value === null) return <span className="text-muted-foreground">Not ready</span>;
  const color = value >= 75 ? "text-success" : value >= 50 ? "text-warning" : "text-danger";
  return <span className={`font-semibold tabular-nums ${color}`}>{value}%</span>;
}

function StatusBadge({ status }: { status: Resume["status"] }) {
  if (status === "COMPLETED") return <Badge variant="success">Ready</Badge>;
  if (status === "FAILED") return <Badge variant="danger">Failed</Badge>;
  return <Badge variant="warning">Analyzing</Badge>;
}

export default function DashboardPage() {
  const { getToken } = useAuth();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadResumes() {
      try {
        const token = await getToken();
        const response = await api.get("/analyze", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!cancelled) setResumes(response.data);
      } catch (error: unknown) {
        if (!cancelled) setErrorMessage(getApiErrorMessage(error, "Could not load your analyses."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadResumes();
    return () => { cancelled = true; };
  }, [getToken]);

  const completed = resumes.filter((resume) => resume.status === "COMPLETED");
  const averageScore = completed.length
    ? Math.round(completed.reduce((total, resume) => total + (resume.overall_score ?? 0), 0) / completed.length)
    : null;
  const bestScore = completed.length
    ? Math.max(...completed.map((resume) => resume.overall_score ?? 0))
    : null;

  return (
    <main className="app-page">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Workspace</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">Resume reports</h1>
          <p className="mt-2 text-sm text-muted-foreground">Review past analyses or compare another resume.</p>
        </div>
        <Button asChild className="w-full sm:w-auto"><Link href="/analyze"><Plus />New analysis</Link></Button>
      </header>

      <Card className="mt-8 grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {[
          ["Total reports", resumes.length.toString()],
          ["Average match", averageScore === null ? "—" : `${averageScore}%`],
          ["Best match", bestScore === null ? "—" : `${bestScore}%`],
        ].map(([label, value]) => (
          <div key={label} className="p-5 sm:p-6">
            <p className="text-sm text-muted-foreground">{label}</p>
            {loading ? <Skeleton className="mt-2 h-8 w-16" /> : <p className="mt-1 text-2xl font-semibold tracking-[-0.03em] tabular-nums">{value}</p>}
          </div>
        ))}
      </Card>

      <section className="mt-10" aria-labelledby="recent-heading">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2 id="recent-heading" className="text-base font-semibold">Recent reports</h2>
            <p className="mt-1 text-sm text-muted-foreground">Your latest resume comparisons.</p>
          </div>
          {!loading && resumes.length > 0 && <span className="text-sm text-muted-foreground">{resumes.length} total</span>}
        </div>

        <Card className="overflow-hidden">
          {loading ? (
            <div className="divide-y divide-border" aria-label="Loading reports">
              {[0, 1, 2].map((item) => (
                <div key={item} className="flex items-center gap-4 p-5 sm:px-6">
                  <Skeleton className="size-9 shrink-0" />
                  <div className="flex-1"><Skeleton className="h-4 w-44 max-w-full" /><Skeleton className="mt-2 h-3 w-24" /></div>
                  <Skeleton className="hidden h-7 w-20 sm:block" />
                </div>
              ))}
            </div>
          ) : errorMessage ? (
            <div className="flex flex-col items-center px-6 py-12 text-center">
              <span className="grid size-10 place-items-center rounded-full bg-danger-soft text-danger"><TriangleAlert className="size-5" /></span>
              <h3 className="mt-4 font-medium">Reports could not be loaded</h3>
              <p className="mt-1 max-w-md text-sm text-danger">{errorMessage}</p>
            </div>
          ) : resumes.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-14 text-center">
              <span className="grid size-11 place-items-center rounded-lg border border-border bg-muted text-muted-foreground"><FileText className="size-5" /></span>
              <h3 className="mt-4 font-medium">No reports yet</h3>
              <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">Your resume analyses will appear here once you compare your first application.</p>
              <Button asChild className="mt-5"><Link href="/analyze">Start your first analysis</Link></Button>
            </div>
          ) : (
            <div>
              <div className="hidden grid-cols-[minmax(0,1fr)_8rem_7rem_2.5rem] gap-4 border-b border-border bg-muted/50 px-6 py-2.5 text-xs font-medium uppercase tracking-[0.06em] text-muted-foreground sm:grid">
                <span>Resume</span><span>Status</span><span>Match</span><span className="sr-only">Open</span>
              </div>
              <div className="divide-y divide-border">
                {resumes.map((resume) => (
                  <Link
                    key={resume.id}
                    href={`/dashboard/${resume.id}`}
                    className="group grid gap-4 p-5 transition-colors hover:bg-muted/60 sm:grid-cols-[minmax(0,1fr)_8rem_7rem_2.5rem] sm:items-center sm:px-6"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-md border border-border bg-card text-muted-foreground"><FileText className="size-4" /></span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{resume.file_name}</span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">
                          {new Date(resume.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between sm:block"><span className="text-xs text-muted-foreground sm:hidden">Status</span><StatusBadge status={resume.status} /></div>
                    <div className="flex items-center justify-between text-sm sm:block"><span className="text-xs text-muted-foreground sm:hidden">Match</span><Score value={resume.overall_score} /></div>
                    <span className="hidden size-8 place-items-center rounded-md text-muted-foreground transition-colors group-hover:bg-card group-hover:text-foreground sm:grid"><ArrowUpRight className="size-4" /></span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </Card>
      </section>
    </main>
  );
}
