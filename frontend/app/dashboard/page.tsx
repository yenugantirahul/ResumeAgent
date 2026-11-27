"use client";

import { api, getApiErrorMessage } from "@/lib/axios";
import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { useEffect, useState } from "react";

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

  const color =
    value >= 75 ? "text-success" : value >= 50 ? "text-warning" : "text-danger";

  return <span className={`font-semibold ${color}`}>{value}%</span>;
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
        if (!cancelled) {
          setErrorMessage(getApiErrorMessage(error, "Could not load your analyses."));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadResumes();
    return () => {
      cancelled = true;
    };
  }, [getToken]);

  const completed = resumes.filter((resume) => resume.status === "COMPLETED");
  const averageScore = completed.length
    ? Math.round(
        completed.reduce((total, resume) => total + (resume.overall_score ?? 0), 0) /
          completed.length,
      )
    : null;
  const bestScore = completed.length
    ? Math.max(...completed.map((resume) => resume.overall_score ?? 0))
    : null;

  return (
    <main className="page-container py-12 sm:py-16">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">Dashboard</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
            Your resume reports
          </h1>
          <p className="mt-3 text-muted-foreground">Review past analyses or start a new one.</p>
        </div>
        <Link href="/analyze" className="button-primary w-full sm:w-auto">
          New analysis
        </Link>
      </div>

      <section className="surface mt-8 grid divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0" aria-label="Analysis summary">
        <div className="p-5 sm:p-6">
          <p className="text-sm text-muted-foreground">Total reports</p>
          <p className="mt-1 text-2xl font-semibold">{resumes.length}</p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-sm text-muted-foreground">Average match</p>
          <p className="mt-1 text-2xl font-semibold">{averageScore === null ? "—" : `${averageScore}%`}</p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-sm text-muted-foreground">Best match</p>
          <p className="mt-1 text-2xl font-semibold">{bestScore === null ? "—" : `${bestScore}%`}</p>
        </div>
      </section>

      <section className="mt-10" aria-labelledby="recent-heading">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="recent-heading" className="text-lg font-semibold">Recent reports</h2>
          {!loading && resumes.length > 0 && (
            <span className="text-sm text-muted-foreground">{resumes.length} total</span>
          )}
        </div>

        <div className="surface overflow-hidden">
          {loading ? (
            <div className="space-y-4 p-6" aria-label="Loading reports">
              {[0, 1, 2].map((item) => (
                <div key={item} className="h-12 animate-pulse rounded-lg bg-muted" />
              ))}
            </div>
          ) : errorMessage ? (
            <div className="p-8 text-center">
              <p className="text-danger">{errorMessage}</p>
            </div>
          ) : resumes.length === 0 ? (
            <div className="p-10 text-center">
              <h3 className="font-semibold">No reports yet</h3>
              <p className="mt-2 text-muted-foreground">Your completed analyses will appear here.</p>
              <Link href="/analyze" className="button-primary mt-5">
                Start your first analysis
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {resumes.map((resume) => (
                <article key={resume.id} className="grid gap-4 p-5 sm:grid-cols-[minmax(0,1fr)_8rem_8rem_auto] sm:items-center sm:px-6">
                  <div className="min-w-0">
                    <h3 className="truncate font-medium">{resume.file_name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {new Date(resume.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Status</p>
                    <p className={`mt-1 text-sm font-medium ${
                      resume.status === "COMPLETED"
                        ? "text-success"
                        : resume.status === "FAILED"
                          ? "text-danger"
                          : "text-warning"
                    }`}>
                      {resume.status === "COMPLETED"
                        ? "Ready"
                        : resume.status === "FAILED"
                          ? "Failed"
                          : "Analyzing"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Match</p>
                    <p className="mt-1 text-sm"><Score value={resume.overall_score} /></p>
                  </div>

                  <Link href={`/dashboard/${resume.id}`} className="button-secondary w-full sm:w-auto">
                    View report
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
