"use client";

import Link from "next/link";

type JobErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function JobError({ error, reset }: JobErrorProps) {
  return (
    <main className="min-h-screen bg-zinc-50">
      <section className="mx-auto w-full max-w-3xl px-6 py-14 sm:py-20">
        <Link
          href="/"
          className="text-sm font-medium text-zinc-600 transition hover:text-zinc-950"
        >
          Back to jobs
        </Link>

        <div className="mt-8 rounded-lg border border-red-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-red-700">
            Something went wrong
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-zinc-950">
            Unable to load this job
          </h1>
          <p className="mt-4 text-base leading-7 text-zinc-600">
            The job detail could not be loaded from WordPress. Retry the request
            or return to the job list.
          </p>

          <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error.message || "Unknown error"}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={reset}
              className="rounded-md bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              Try again
            </button>
            <Link
              href="/"
              className="rounded-md border border-zinc-200 bg-white px-5 py-3 text-sm font-semibold text-zinc-700 transition hover:border-zinc-300 hover:text-zinc-950"
            >
              Back home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
