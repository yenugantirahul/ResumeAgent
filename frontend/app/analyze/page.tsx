"use client";

import { createSupabaseClient } from "@/config/supabase";
import { api, getApiErrorMessage } from "@/lib/axios";
import { useAuth, useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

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
      .from("Resumes")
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
        {
          filePath: uploadData.path,
          fileName: file.name,
          jobDescription,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setSubmittedResumeId(response.data.resumeId);
      setStatus("submitted");
    } catch (error: unknown) {
      setStatus("error");
      setErrorMessage(getApiErrorMessage(error, "Could not start the analysis."));
    }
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
      <main className="content-container grid flex-1 place-items-center py-16">
        <p className="text-muted-foreground">Preparing your workspace...</p>
      </main>
    );
  }

  return (
    <main className="content-container py-12 sm:py-16">
      <div className="mb-8">
        <p className="text-sm font-semibold text-primary">New analysis</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
          Compare your resume to a job.
        </h1>
        <p className="mt-3 leading-7 text-muted-foreground">
          Add two things below. Your report will appear in the dashboard when it is ready.
        </p>
      </div>

      {status === "submitted" ? (
        <section className="surface px-6 py-10 text-center sm:px-10" aria-live="polite">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-success-soft text-success">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6">
              <path d="m5 12 4 4L19 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h2 className="mt-5 text-2xl font-semibold tracking-tight">Analysis started</h2>
          <p className="mx-auto mt-2 max-w-md leading-7 text-muted-foreground">
            We are reviewing <span className="font-medium text-foreground">{file?.name}</span>. You can leave this page while the report is prepared.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            {submittedResumeId && (
              <Link href={`/dashboard/${submittedResumeId}`} className="button-primary">
                Open report
              </Link>
            )}
            <Link href="/dashboard" className="button-secondary">
              Go to dashboard
            </Link>
          </div>
          <button type="button" onClick={resetForm} className="mt-5 text-sm font-medium text-muted-foreground hover:text-foreground">
            Analyze another resume
          </button>
        </section>
      ) : (
        <section className="surface overflow-hidden">
          <div className="border-b border-border p-6 sm:p-8">
            <div className="flex items-start justify-between gap-6">
              <div>
                <label htmlFor="resume-file" className="font-semibold">Resume</label>
                <p className="mt-1 text-sm text-muted-foreground">PDF format</p>
              </div>
              {file && (
                <button type="button" onClick={() => setFile(null)} className="text-sm font-medium text-muted-foreground hover:text-foreground">
                  Remove
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              id="resume-file"
              type="file"
              accept="application/pdf,.pdf"
              className="sr-only"
              onChange={(event) => {
                const selectedFile = event.target.files?.[0] ?? null;
                setFile(selectedFile);
                setErrorMessage(null);
              }}
            />

            <label
              htmlFor="resume-file"
              className="mt-4 flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 text-center transition-colors hover:border-blue-300 hover:bg-primary-soft"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-7 w-7 text-muted-foreground">
                <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="mt-3 font-medium">{file ? file.name : "Choose your resume"}</span>
              <span className="mt-1 text-sm text-muted-foreground">
                {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "Select a PDF from your device"}
              </span>
            </label>
          </div>

          <div className="p-6 sm:p-8">
            <label htmlFor="job-description" className="font-semibold">Job description</label>
            <p className="mt-1 text-sm text-muted-foreground">Paste the full description for the role.</p>
            <textarea
              id="job-description"
              value={jobDescription}
              onChange={(event) => {
                setJobDescription(event.target.value);
                setErrorMessage(null);
              }}
              placeholder="Paste the job description here..."
              className="field mt-4 min-h-64 resize-y p-4 leading-7"
            />
          </div>

          <div className="flex flex-col gap-4 border-t border-border bg-slate-50 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div aria-live="polite" className="text-sm">
              {errorMessage ? (
                <p className="text-danger">{errorMessage}</p>
              ) : (
                <p className="text-muted-foreground">Your files stay private to your account.</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={isLoading}
              className="button-primary w-full sm:w-auto"
            >
              {status === "uploading"
                ? "Uploading..."
                : status === "submitting"
                  ? "Starting analysis..."
                  : "Analyze resume"}
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
