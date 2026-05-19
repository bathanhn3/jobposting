"use client";

import Link from "next/link";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <main className="min-h-screen bg-zinc-50">
      <section className="mx-auto flex w-full max-w-3xl flex-col items-start px-6 py-14 sm:py-20">
        <p className="text-sm font-semibold uppercase tracking-wide text-red-700">
          Something went wrong
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-950">
          Unable to load jobs
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-600">
          The job list could not be loaded from WordPress. You can retry the
          request or return to the homepage.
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
      </section>
    </main>
  );
}
