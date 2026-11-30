"use client";

import { api, getApiErrorMessage, isApiNotFound } from "@/lib/axios";
import { useAuth } from "@clerk/nextjs";
import { ArrowLeft, Check, CircleAlert, FileText, LoaderCircle, Plus, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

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

        if (response.data.status === "PENDING") timer = setTimeout(loadReport, 3000);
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
      <main className="app-page">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="mt-7 h-9 w-80 max-w-full" />
        <Skeleton className="mt-3 h-4 w-52" />
        <Skeleton className="mt-8 h-64 w-full" />
        <div className="mt-6 grid gap-6 md:grid-cols-2"><Skeleton className="h-52" /><Skeleton className="h-52" /></div>
      </main>
    );
  }

  if (notFound || !resume) {
    return (
      <main className="app-page grid flex-1 place-items-center">
        <Card className="w-full max-w-xl px-6 py-12 text-center">
          <span className="mx-auto grid size-11 place-items-center rounded-full bg-danger-soft text-danger"><CircleAlert className="size-5" /></span>
          <h1 className="mt-5 text-xl font-semibold">Report unavailable</h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            {notFound ? "We could not find this resume report." : errorMessage}
          </p>
          <Button asChild variant="outline" className="mt-6"><Link href="/dashboard"><ArrowLeft />Back to reports</Link></Button>
        </Card>
      </main>
    );
  }

  if (resume.status === "PENDING") {
    return (
      <main className="app-page grid flex-1 place-items-center">
        <Card className="w-full max-w-xl px-6 py-12 text-center" aria-live="polite">
          <span className="mx-auto grid size-11 place-items-center rounded-full bg-accent text-accent-foreground"><LoaderCircle className="size-5 animate-spin" /></span>
          <Badge variant="warning" className="mx-auto mt-5">Analysis in progress</Badge>
          <h1 className="mt-4 text-2xl font-semibold tracking-[-0.03em]">Your report is being prepared</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            This page refreshes automatically. You can return to your reports and check again later.
          </p>
          <Button asChild variant="outline" className="mt-6"><Link href="/dashboard">Back to reports</Link></Button>
        </Card>
      </main>
    );
  }

  if (resume.status === "FAILED") {
    return (
      <main className="app-page grid flex-1 place-items-center">
        <Card className="w-full max-w-xl px-6 py-12 text-center">
          <span className="mx-auto grid size-11 place-items-center rounded-full bg-danger-soft text-danger"><TriangleAlert className="size-5" /></span>
          <Badge variant="danger" className="mx-auto mt-5">Analysis failed</Badge>
          <h1 className="mt-4 text-2xl font-semibold tracking-[-0.03em]">This report could not be completed</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">Try starting a new analysis with the same resume.</p>
          <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
            <Button asChild><Link href="/analyze">Try again</Link></Button>
            <Button asChild variant="outline"><Link href="/dashboard">Back to reports</Link></Button>
          </div>
        </Card>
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
    <main className="app-page">
      <Button asChild variant="ghost" size="sm" className="-ml-3 text-muted-foreground"><Link href="/dashboard"><ArrowLeft />Back to reports</Link></Button>

      <header className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="eyebrow">Resume report</p>
            <Badge variant="success">Ready</Badge>
          </div>
          <h1 className="mt-2 truncate text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">{resume.file_name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Analyzed {new Date(resume.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <Button asChild variant="outline" className="w-full shrink-0 sm:w-auto"><Link href="/analyze"><Plus />New analysis</Link></Button>
      </header>

      <Card className="mt-8 overflow-hidden" aria-labelledby="summary-heading">
        <div className="grid divide-y divide-border lg:grid-cols-[14rem_15rem_1fr] lg:divide-x lg:divide-y-0">
          <div className="flex items-center gap-5 p-6 lg:flex-col lg:justify-center lg:text-center">
            <div
              className="grid size-24 shrink-0 place-items-center rounded-full p-2 lg:size-28"
              style={{ background: `conic-gradient(var(--brand) ${overallScore * 3.6}deg, var(--score-track) 0deg)` }}
              role="img"
              aria-label={`Overall score ${overallScore} percent`}
            >
              <div className="grid size-full place-items-center rounded-full bg-card">
                <span className="text-2xl font-semibold tabular-nums">{overallScore}<span className="text-sm text-muted-foreground">/100</span></span>
              </div>
            </div>
            <div><p className="text-sm font-medium">Overall match</p><p className="mt-1 text-xs text-muted-foreground">Resume to role alignment</p></div>
          </div>

          <div className="flex flex-col justify-center p-6">
            <div className="flex items-center justify-between text-sm"><span className="font-medium">Skills match</span><span className="font-semibold tabular-nums">{skillScore}%</span></div>
            <Progress value={skillScore} className="mt-3" aria-label={`Skills match ${skillScore} percent`} />
            <p className="mt-3 text-xs leading-5 text-muted-foreground">How closely your demonstrated skills match the role.</p>
          </div>

          <div className="flex flex-col justify-center p-6 sm:p-7">
            <h2 id="summary-heading" className="text-sm font-semibold">Match summary</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{matchSummary || "Your resume report is ready."}</p>
          </div>
        </div>
      </Card>

      <section className="mt-6 grid gap-6 md:grid-cols-2" aria-label="Skill comparison">
        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-2"><span className="grid size-7 place-items-center rounded-md bg-success-soft text-success"><Check className="size-3.5" /></span><h2 className="text-sm font-semibold">Matched skills</h2></div>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">Skills from your resume that support this application.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {matchedSkills.length ? matchedSkills.map((skill) => <Badge key={skill} variant="success" className="py-1">{skill}</Badge>) : <p className="text-sm text-muted-foreground">No matched skills were identified.</p>}
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-2"><span className="grid size-7 place-items-center rounded-md bg-warning-soft text-warning"><CircleAlert className="size-3.5" /></span><h2 className="text-sm font-semibold">Skills to strengthen</h2></div>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">Important role requirements that need clearer evidence.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {missingSkills.length ? missingSkills.map((skill) => <Badge key={skill} variant="warning" className="py-1">{skill}</Badge>) : <p className="text-sm text-muted-foreground">No important skill gaps were identified.</p>}
          </div>
        </Card>
      </section>

      {suggestions.length > 0 && (
        <Card className="mt-6 p-5 sm:p-7" aria-labelledby="suggestions-heading">
          <div className="flex items-start justify-between gap-4">
            <div><h2 id="suggestions-heading" className="text-base font-semibold">Recommended improvements</h2><p className="mt-1 text-sm text-muted-foreground">Focused changes to make before you apply.</p></div>
            <Badge variant="secondary">{suggestions.length} suggestions</Badge>
          </div>
          <ul className="mt-6 divide-y divide-border border-y border-border">
            {suggestions.map((suggestion) => (
              <li key={suggestion} className="flex gap-3 py-4 text-sm leading-6 text-muted-foreground">
                <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground"><Check className="size-3" /></span>
                <span>{suggestion}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {improvementSummary && (
        <section className="mt-6 rounded-lg border border-brand/20 bg-accent p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-md bg-card text-accent-foreground shadow-xs"><FileText className="size-4" /></span>
            <div><h2 className="text-sm font-semibold text-accent-foreground">Focus first</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{improvementSummary}</p></div>
          </div>
        </section>
      )}

      <div className="mt-8 flex flex-col gap-2 border-t border-border pt-6 sm:flex-row">
        <Button asChild><Link href="/analyze">Analyze another resume</Link></Button>
        <Button asChild variant="outline"><Link href="/dashboard">Back to reports</Link></Button>
      </div>
    </main>
  );
}
