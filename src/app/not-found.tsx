import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-zinc-50">
      <section className="mx-auto flex w-full max-w-3xl flex-col items-start px-6 py-14 sm:py-20">
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
          404
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-950">
          Page not found
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-600">
          The job or page you are looking for does not exist, may have moved, or
          is no longer available.
        </p>
        <Link
          href="/"
          className="mt-8 rounded-md bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
        >
          Back to homepage
        </Link>
      </section>
    </main>
  );
}
