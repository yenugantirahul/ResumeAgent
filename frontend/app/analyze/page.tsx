"use client";

import { createSupabaseClient } from "@/config/supabase";
import { api, getApiErrorMessage } from "@/lib/axios";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAuth, useUser } from "@clerk/nextjs";
import { Check, FileText, LoaderCircle, LockKeyhole, UploadCloud, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { cn } from "@/lib/utils";

type Status = "idle" | "uploading" | "submitting" | "submitted" | "error";

export default function AnalyzePage() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useUser();
  const { getToken, userId } = useAuth();
  const [jobDescription, setJobDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [submittedResumeId, setSubmittedResumeId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isLoaded && !isSignedIn) router.replace("/sign-in");
  }, [isLoaded, isSignedIn, router]);

  async function handleSubmit() {
    if (!file || !userId) {
      setErrorMessage("Choose a PDF resume to continue.");
      return;
    }

    if (!jobDescription.trim()) {
      setErrorMessage("Add the job description you want to target.");
      return;
    }

    setErrorMessage(null);
    setStatus("uploading");

    const storagePath = `${userId}/${crypto.randomUUID()}-${file.name}`;
    const supabase = createSupabaseClient(getToken);
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("resumes")
      .upload(storagePath, file, { contentType: file.type, upsert: false });

    if (uploadError) {
      setStatus("error");
      setErrorMessage(`Upload failed: ${uploadError.message}`);
      return;
    }

    setStatus("submitting");

    try {
      const token = await getToken();
      const response = await api.post(
        "/analyze",
        { filePath: uploadData.path, fileName: file.name, jobDescription },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setSubmittedResumeId(response.data.resumeId);
      setStatus("submitted");
    } catch (error: unknown) {
      setStatus("error");
      setErrorMessage(getApiErrorMessage(error, "Could not start the analysis."));
    }
  }

  function selectFile(selectedFile: File | null) {
    if (!selectedFile) return;

    if (selectedFile.type !== "application/pdf" && !selectedFile.name.toLowerCase().endsWith(".pdf")) {
      setFile(null);
      setErrorMessage("Use a PDF file.");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setFile(null);
      setErrorMessage("File must be 5 MB or smaller.");
      return;
    }

    setFile(selectedFile);
    setErrorMessage(null);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    selectFile(event.dataTransfer.files?.[0] ?? null);
  }

  function resetForm() {
    setStatus("idle");
    setFile(null);
    setJobDescription("");
    setSubmittedResumeId(null);
    setErrorMessage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  const isLoading = status === "uploading" || status === "submitting";

  if (!isLoaded || !isSignedIn) {
    return (
      <main className="app-page max-w-5xl">
        <Skeleton className="h-8 w-52" />
        <Skeleton className="mt-3 h-5 w-96 max-w-full" />
        <Skeleton className="mt-8 h-[30rem] w-full" />
      </main>
    );
  }

  return (
    <main className="app-page max-w-5xl">
      <header>
        <p className="eyebrow">New analysis</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">Compare your resume to a role</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Add the resume you plan to submit and the job description you want to target.
        </p>
      </header>

      {status === "submitted" ? (
        <Card className="mt-8 px-6 py-14 text-center sm:px-10" aria-live="polite">
          <span className="mx-auto grid size-11 place-items-center rounded-full bg-success-soft text-success">
            <Check className="size-5" strokeWidth={2} />
          </span>
          <Badge variant="success" className="mx-auto mt-5">Analysis queued</Badge>
          <h2 className="mt-4 text-2xl font-semibold tracking-[-0.03em]">Your report is being prepared</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
            We&apos;re reviewing <span className="font-medium text-foreground">{file?.name}</span>. You can leave this page while the analysis runs.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
            {submittedResumeId && <Button asChild><Link href={`/dashboard/${submittedResumeId}`}>Open report</Link></Button>}
            <Button asChild variant="outline"><Link href="/dashboard">Go to reports</Link></Button>
          </div>
          <Button type="button" onClick={resetForm} variant="ghost" className="mt-4">Analyze another resume</Button>
        </Card>
      ) : (
        <Card className="mt-8 overflow-hidden">
          <div className="grid lg:grid-cols-[0.85fr_1.15fr] lg:divide-x lg:divide-border">
            <section className="p-5 sm:p-7" aria-labelledby="resume-label">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 id="resume-label" className="text-sm font-semibold">Resume</h2>
                  <p className="mt-1 text-sm text-muted-foreground">PDF, up to 5 MB</p>
                </div>
                {file && (
                  <Button type="button" onClick={() => { setFile(null); setErrorMessage(null); }} variant="ghost" size="sm">
                    <X />Remove
                  </Button>
                )}
              </div>

              <input
                ref={fileInputRef}
                id="resume-file"
                type="file"
                accept="application/pdf,.pdf"
                className="sr-only"
                onChange={(event) => {
                  selectFile(event.target.files?.[0] ?? null);
                  event.target.value = "";
                }}
              />

              <label
                htmlFor="resume-file"
                onDragEnter={(event) => { event.preventDefault(); setIsDragging(true); }}
                onDragOver={(event) => event.preventDefault()}
                onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setIsDragging(false); }}
                onDrop={handleDrop}
                className={cn(
                  "mt-5 flex min-h-72 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-5 text-center transition-colors",
                  isDragging
                    ? "border-brand bg-accent"
                    : errorMessage && !file
                      ? "border-danger/60 bg-danger-soft"
                      : "border-input bg-muted/40 hover:border-muted-foreground hover:bg-muted",
                )}
              >
                {file ? (
                  <div className="w-full rounded-lg border border-border bg-card p-4 text-left shadow-xs">
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-md bg-secondary text-muted-foreground"><FileText className="size-5" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-foreground">{file.name}</span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB · PDF</span>
                      </span>
                      <Check className="size-4 text-success" />
                    </div>
                  </div>
                ) : (
                  <>
                    <span className="grid size-11 place-items-center rounded-lg border border-border bg-card text-muted-foreground shadow-xs">
                      <UploadCloud className="size-5" />
                    </span>
                    <span className="mt-4 text-sm font-medium">Drop your resume here</span>
                    <span className="mt-1 text-sm text-muted-foreground">or click to browse your files</span>
                  </>
                )}
              </label>
            </section>

            <section className="border-t border-border p-5 sm:p-7 lg:border-t-0" aria-labelledby="job-label">
              <h2 id="job-label" className="text-sm font-semibold">Job description</h2>
              <p className="mt-1 text-sm text-muted-foreground">Paste the full description for the most relevant comparison.</p>
              <Textarea
                id="job-description"
                value={jobDescription}
                onChange={(event) => {
                  setJobDescription(event.target.value);
                  setErrorMessage(null);
                }}
                placeholder="Paste the job title, responsibilities, requirements, and preferred skills..."
                className="mt-5 min-h-72 resize-y leading-6"
              />
              <p className="mt-2 text-right text-xs text-muted-foreground">{jobDescription.length.toLocaleString()} characters</p>
            </section>
          </div>

          <div className="flex flex-col gap-4 border-t border-border bg-muted/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div aria-live="polite" className="min-w-0 text-sm">
              {errorMessage ? (
                <p className="text-danger">{errorMessage}</p>
              ) : (
                <p className="flex items-center gap-2 text-muted-foreground"><LockKeyhole className="size-3.5" />Your file stays private to your account.</p>
              )}
            </div>
            <Button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={isLoading || !file || !jobDescription.trim()}
              className="w-full sm:w-auto"
            >
              {isLoading && <LoaderCircle className="animate-spin" />}
              {status === "uploading" ? "Uploading resume" : status === "submitting" ? "Starting analysis" : "Analyze resume"}
            </Button>
          </div>
        </Card>
      )}
    </main>
  );
}
