"use client";

import { api, getApiErrorMessage, isApiNotFound } from "@/lib/axios";
import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type ResumeDetail = {
  id: number;
  file_name: string;
  status: "PENDING" | "COMPLETED" | "FAILED";
  overall_score?: number;
  overallScore?: number;
  skill_score?: number;
  skillScore?: number;
  matched_skills?: string[];
  matchedSkills?: string[];
  missing_skills?: string[];
  missingSkills?: string[];
  match_summary?: string;
  matchSummary?: string;
  suggestions?: string[];
  summary?: string;
  improvementSummary?: string;
  created_at: string;
};

export default function ResumeDetailPage() {
  const { resumeid } = useParams<{ resumeid: string }>();
  const { getToken } = useAuth();
  const [resume, setResume] = useState<ResumeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;

    async function loadReport() {
      try {
        const token = await getToken();
        const response = await api.get(`/analyze/${resumeid}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (cancelled) return;
        setResume(response.data);
        setNotFound(false);
        setErrorMessage(null);

        if (response.data.status === "PENDING") {
          timer = setTimeout(loadReport, 3000);
        }
      } catch (error: unknown) {
        if (cancelled) return;
        if (isApiNotFound(error)) setNotFound(true);
        else setErrorMessage(getApiErrorMessage(error, "Could not load this report."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (resumeid) void loadReport();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [getToken, resumeid]);

  if (loading) {
    return (
      <main className="content-container grid flex-1 place-items-center py-16">
        <div className="text-center" aria-live="polite">
          <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="mt-4 text-muted-foreground">Loading report...</p>
        </div>
      </main>
    );
  }

  if (notFound || !resume) {
    return (
      <main className="content-container grid flex-1 place-items-center py-16">
        <section className="surface w-full p-8 text-center">
          <h1 className="text-xl font-semibold">Report unavailable</h1>
          <p className="mt-2 text-muted-foreground">
            {notFound ? "We could not find this resume report." : errorMessage}
          </p>
          <Link href="/dashboard" className="button-secondary mt-6">Back to dashboard</Link>
        </section>
      </main>
    );
  }

  if (resume.status === "PENDING") {
    return (
      <main className="content-container grid flex-1 place-items-center py-16">
        <section className="surface w-full px-6 py-10 text-center sm:px-10" aria-live="polite">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <h1 className="mt-5 text-2xl font-semibold">Your report is being prepared</h1>
          <p className="mx-auto mt-2 max-w-md leading-7 text-muted-foreground">
            This page refreshes automatically. You can also return to the dashboard and check later.
          </p>
          <Link href="/dashboard" className="button-secondary mt-6">Back to dashboard</Link>
        </section>
      </main>
    );
  }

  if (resume.status === "FAILED") {
    return (
      <main className="content-container grid flex-1 place-items-center py-16">
        <section className="surface w-full px-6 py-10 text-center">
          <h1 className="text-2xl font-semibold">Analysis could not be completed</h1>
          <p className="mt-2 text-muted-foreground">Try starting a new analysis with the same resume.</p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/analyze" className="button-primary">Try again</Link>
            <Link href="/dashboard" className="button-secondary">Back to dashboard</Link>
          </div>
        </section>
      </main>
    );
  }

  const overallScore = resume.overallScore ?? resume.overall_score ?? 0;
  const skillScore = resume.skillScore ?? resume.skill_score ?? 0;
  const matchedSkills = resume.matchedSkills ?? resume.matched_skills ?? [];
  const missingSkills = resume.missingSkills ?? resume.missing_skills ?? [];
  const matchSummary = resume.matchSummary ?? resume.match_summary ?? "";
  const suggestions = resume.suggestions ?? [];
  const improvementSummary = resume.improvementSummary ?? resume.summary ?? "";

  return (
    <main className="content-container py-10 sm:py-14">
      <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-foreground">
        Back to dashboard
      </Link>

      <header className="mt-6">
        <p className="text-sm font-semibold text-primary">Resume report</p>
        <h1 className="mt-2 truncate text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
          {resume.file_name}
        </h1>
        <p className="mt-3 text-muted-foreground">
          Analyzed {new Date(resume.created_at).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      </header>

      <section className="surface mt-8 overflow-hidden" aria-labelledby="summary-heading">
        <div className="grid divide-y divide-border sm:grid-cols-[9rem_9rem_1fr] sm:divide-x sm:divide-y-0">
          <div className="p-6">
            <p className="text-sm text-muted-foreground">Overall</p>
            <p className="mt-1 text-3xl font-semibold">{overallScore}%</p>
          </div>
          <div className="p-6">
            <p className="text-sm text-muted-foreground">Skills</p>
            <p className="mt-1 text-3xl font-semibold">{skillScore}%</p>
          </div>
          <div className="p-6">
            <h2 id="summary-heading" className="font-semibold">Summary</h2>
            <p className="mt-2 leading-7 text-muted-foreground">
              {matchSummary || "Your resume report is ready."}
            </p>
          </div>
        </div>
      </section>

      <section className="mt-10 grid gap-8 sm:grid-cols-2" aria-label="Skill comparison">
        <div>
          <h2 className="font-semibold">Matched skills</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {matchedSkills.length ? (
              matchedSkills.map((skill) => (
                <span key={skill} className="rounded-lg bg-success-soft px-3 py-1.5 text-sm font-medium text-success">
                  {skill}
                </span>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No matched skills were identified.</p>
            )}
          </div>
        </div>

        <div>
          <h2 className="font-semibold">Skills to strengthen</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {missingSkills.length ? (
              missingSkills.map((skill) => (
                <span key={skill} className="rounded-lg bg-danger-soft px-3 py-1.5 text-sm font-medium text-danger">
                  {skill}
                </span>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No important skill gaps were identified.</p>
            )}
          </div>
        </div>
      </section>

      {suggestions.length > 0 && (
        <section className="mt-10 border-t border-border pt-8" aria-labelledby="suggestions-heading">
          <h2 id="suggestions-heading" className="text-lg font-semibold">Recommended improvements</h2>
          <ul className="mt-4 space-y-4">
            {suggestions.map((suggestion) => (
              <li key={suggestion} className="flex gap-3 leading-7 text-muted-foreground">
                <span aria-hidden="true" className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <span>{suggestion}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {improvementSummary && (
        <section className="mt-8 rounded-xl bg-primary-soft p-5">
          <h2 className="font-semibold">Focus first</h2>
          <p className="mt-2 leading-7 text-muted-foreground">{improvementSummary}</p>
        </section>
      )}

      <div className="mt-10 flex flex-col gap-3 border-t border-border pt-8 sm:flex-row">
        <Link href="/analyze" className="button-primary">Analyze another resume</Link>
        <Link href="/dashboard" className="button-secondary">Back to dashboard</Link>
      </div>
    </main>
  );
}
