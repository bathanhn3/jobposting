import Link from "next/link";
import { getJobs, type WordPressJob } from "@/lib/wordpress";

function asFeatured(value: WordPressJob["acf"]["is_featured"]) {
  return value === true || value === "1" || value === 1 || value === "true";
}

function formatDate(value?: string) {
  if (!value) {
    return "Open";
  }

  if (/^\d{8}$/.test(value)) {
    const year = Number(value.slice(0, 4));
    const month = Number(value.slice(4, 6)) - 1;
    const day = Number(value.slice(6, 8));

    return new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(year, month, day));
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function JobCard({ job }: { job: WordPressJob }) {
  const acf = job.acf ?? {};
  const featured = asFeatured(acf.is_featured);

  return (
    <Link
      href={`/jobs/${job.slug}`}
      className="group block rounded-lg border border-zinc-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md"
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            {acf.company_name ? (
              <p className="text-sm font-medium text-zinc-500">
                {acf.company_name}
              </p>
            ) : null}
            <h2
              className="mt-2 text-xl font-semibold text-zinc-950 group-hover:text-emerald-700"
              dangerouslySetInnerHTML={{ __html: job.title.rendered }}
            />
          </div>
          {featured ? (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-800">
              Featured
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2 text-sm">
          {acf.location ? (
            <span className="rounded-full bg-zinc-100 px-3 py-1 text-zinc-700">
              {acf.location}
            </span>
          ) : null}
          {acf.job_type ? (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">
              {acf.job_type}
            </span>
          ) : null}
          {acf.experience_level ? (
            <span className="rounded-full bg-sky-50 px-3 py-1 text-sky-700">
              {acf.experience_level}
            </span>
          ) : null}
        </div>

        <div className="grid gap-3 border-t border-zinc-100 pt-5 text-sm text-zinc-600 sm:grid-cols-2">
          <p>
            <span className="font-medium text-zinc-950">Salary:</span>{" "}
            {acf.salary_range || "Not specified"}
          </p>
          <p>
            <span className="font-medium text-zinc-950">Deadline:</span>{" "}
            {formatDate(acf.deadline)}
          </p>
        </div>
      </div>
    </Link>
  );
}

export default async function Home() {
  let jobs: WordPressJob[] = [];
  let errorMessage: string | undefined;

  try {
    jobs = await getJobs();
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Unable to load jobs.";
  }

  return (
    <main className="min-h-screen bg-zinc-50">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12 sm:py-16">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
            Job Board
          </p>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-4xl font-semibold tracking-tight text-zinc-950">
                Latest Jobs
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
                Browse current roles from the WordPress jobs API.
              </p>
            </div>
            <span className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700">
              {jobs.length} {jobs.length === 1 ? "opening" : "openings"}
            </span>
          </div>
        </div>

        {errorMessage ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-800">
            <h2 className="text-lg font-semibold">Unable to load jobs</h2>
            <p className="mt-2 text-sm leading-6">{errorMessage}</p>
          </div>
        ) : jobs.length > 0 ? (
          <div className="grid gap-5 lg:grid-cols-2">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-zinc-300 bg-white p-10 text-center text-zinc-600">
            No jobs are available right now.
          </div>
        )}
      </section>
    </main>
  );
}
