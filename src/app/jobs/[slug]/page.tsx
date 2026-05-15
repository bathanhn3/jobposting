import Link from "next/link";
import { notFound } from "next/navigation";
import { getJobBySlug, type WordPressJob } from "@/lib/wordpress";

type JobPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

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
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(new Date(year, month, day));
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export default async function JobPage({ params }: JobPageProps) {
  const { slug } = await params;
  let job: WordPressJob | undefined;
  let errorMessage: string | undefined;

  try {
    job = await getJobBySlug(slug);
  } catch (error) {
    errorMessage =
      error instanceof Error ? error.message : "Unable to load this job.";
  }

  if (errorMessage) {
    return (
      <main className="min-h-screen bg-zinc-50">
        <section className="mx-auto w-full max-w-3xl px-6 py-14">
          <Link
            href="/"
            className="text-sm font-medium text-zinc-600 transition hover:text-zinc-950"
          >
            Back to jobs
          </Link>
          <div className="mt-8 rounded-lg border border-red-200 bg-red-50 p-6 text-red-800">
            <h1 className="text-xl font-semibold">Unable to load job</h1>
            <p className="mt-2 text-sm leading-6">{errorMessage}</p>
          </div>
        </section>
      </main>
    );
  }

  if (!job) {
    notFound();
  }

  const acf = job.acf ?? {};
  const featured = asFeatured(acf.is_featured);

  return (
    <main className="min-h-screen bg-zinc-50">
      <article className="mx-auto w-full max-w-4xl px-6 py-10 sm:py-14">
        <Link
          href="/"
          className="text-sm font-medium text-zinc-600 transition hover:text-zinc-950"
        >
          Back to jobs
        </Link>

        <header className="mt-8 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center gap-3">
            {acf.company_name ? (
              <span className="rounded-full bg-zinc-100 px-3 py-1 text-sm font-medium text-zinc-700">
                {acf.company_name}
              </span>
            ) : null}
            {featured ? (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">
                Featured
              </span>
            ) : null}
          </div>

          <h1
            className="mt-5 text-4xl font-semibold tracking-tight text-zinc-950"
            dangerouslySetInnerHTML={{ __html: job.title.rendered }}
          />

          <div className="mt-6 flex flex-wrap gap-2 text-sm">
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

          <dl className="mt-8 grid gap-4 border-t border-zinc-100 pt-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-zinc-500">Salary</dt>
              <dd className="mt-1 text-base font-semibold text-zinc-950">
                {acf.salary_range || "Not specified"}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-zinc-500">Deadline</dt>
              <dd className="mt-1 text-base font-semibold text-zinc-950">
                {formatDate(acf.deadline)}
              </dd>
            </div>
          </dl>

          {acf.application_url ? (
            <a
              href={acf.application_url}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex rounded-md bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              Apply now
            </a>
          ) : null}
        </header>

        <section className="mt-8 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-semibold text-zinc-950">
            Job description
          </h2>
          <div
            className="mt-5 max-w-none text-zinc-700 [&_a]:font-medium [&_a]:text-emerald-700 [&_h2]:mb-3 [&_h2]:mt-7 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-zinc-950 [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-zinc-950 [&_li]:mb-2 [&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-4 [&_p]:leading-7 [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:pl-6"
            dangerouslySetInnerHTML={{ __html: job.content.rendered }}
          />
        </section>
      </article>
    </main>
  );
}
