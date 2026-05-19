import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Code2,
  DollarSign,
  Megaphone,
  Palette,
  Search,
} from "lucide-react";
import Link from "next/link";
import { getJobs, type WordPressJob } from "@/lib/wordpress";

export const dynamic = "force-dynamic";

type Category = {
  label: string;
  Icon: LucideIcon;
  keywords: string[];
};

type HomeProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const JOBS_PER_PAGE = 10;

const categories: Category[] = [
  {
    label: "Engineering",
    Icon: Code2,
    keywords: ["developer", "engineer", "frontend", "backend", "react", "next"],
  },
  {
    label: "Design",
    Icon: Palette,
    keywords: ["design", "designer", "ui", "ux", "product"],
  },
  {
    label: "Marketing",
    Icon: Megaphone,
    keywords: ["marketing", "growth", "content", "brand"],
  },
  {
    label: "Data",
    Icon: BarChart3,
    keywords: ["data", "analytics", "analyst", "business intelligence"],
  },
  {
    label: "Finance",
    Icon: DollarSign,
    keywords: ["finance", "accounting", "financial", "payroll"],
  },
];

const companyColorClasses = [
  "bg-blue-100 text-blue-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-violet-100 text-violet-700",
];

function asFeatured(value: WordPressJob["acf"]["is_featured"]) {
  return value === true || value === "1" || value === 1 || value === "true";
}

function stripHtml(value: string) {
  return value
    .replace(/<[^>]*>/g, "")
    .replaceAll("&amp;", "&")
    .replaceAll("&#8211;", "-")
    .replaceAll("&#8217;", "'");
}

function formatDate(value?: string) {
  if (!value) {
    return "open";
  }

  if (/^\d{8}$/.test(value)) {
    const year = Number(value.slice(0, 4));
    const month = Number(value.slice(4, 6)) - 1;
    const day = Number(value.slice(6, 8));

    return new Intl.DateTimeFormat("en-GB").format(new Date(year, month, day));
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB").format(date);
}

function formatJobType(type?: string) {
  const map: Record<string, string> = {
    full_time: "Full-time",
    part_time: "Part-time",
    remote: "Remote",
    hybrid: "Hybrid",
    internship: "Internship",
    freelance: "Freelance",
  };

  return type ? map[type] || type : "Role";
}

function formatExperience(level?: string) {
  const map: Record<string, string> = {
    intern: "Intern",
    junior: "Junior",
    middle: "Mid-level",
    senior: "Senior",
    manager: "Manager",
  };

  return level ? map[level] || level : "Experience";
}

function categorySlug(label: string) {
  return label.toLowerCase().replace(/\s+/g, "-");
}

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] || "" : value || "";
}

function uniqueSorted(values: Array<string | undefined>) {
  return Array.from(
    new Set(values.map((value) => value?.trim()).filter(Boolean) as string[]),
  ).sort((a, b) => a.localeCompare(b));
}

function pageNumber(value: string, totalPages: number) {
  const page = Number(value);

  if (!Number.isInteger(page) || page < 1) {
    return 1;
  }

  return Math.min(page, totalPages);
}

function companyInitials(companyName?: string) {
  if (!companyName) {
    return "JB";
  }

  const words = companyName.trim().split(/\s+/);
  const initials =
    words.length > 1 ? `${words[0][0]}${words[1][0]}` : companyName.slice(0, 2);

  return initials.toUpperCase();
}

function jobSearchText(job: WordPressJob) {
  const acf = job.acf ?? {};

  return [
    stripHtml(job.title.rendered),
    acf.company_name,
    acf.location,
    acf.job_type,
    acf.experience_level,
    stripHtml(job.excerpt?.rendered ?? ""),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function countCategoryJobs(jobs: WordPressJob[], category: Category) {
  return jobs.filter((job) => {
    const text = jobSearchText(job);
    return category.keywords.some((keyword) => text.includes(keyword));
  }).length;
}

function getCompanies(jobs: WordPressJob[]) {
  const companies = new Map<string, number>();

  jobs.forEach((job) => {
    const companyName = job.acf?.company_name?.trim();

    if (!companyName) {
      return;
    }

    companies.set(companyName, (companies.get(companyName) ?? 0) + 1);
  });

  return Array.from(companies, ([name, count]) => ({ name, count }));
}

function getNewJobsThisWeek(jobs: WordPressJob[]) {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

  return jobs.filter((job) => {
    const date = new Date(job.date || job.modified);
    return !Number.isNaN(date.getTime()) && date.getTime() >= weekAgo;
  }).length;
}

function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

function JobCard({ job }: { job: WordPressJob }) {
  const acf = job.acf ?? {};
  const featured = asFeatured(acf.is_featured);

  return (
    <Link
      href={`/jobs/${job.slug}`}
      className={`block rounded-lg border bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        featured
          ? "border-blue-600 ring-1 ring-blue-600"
          : "border-zinc-200 hover:border-zinc-300"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-700">
            {companyInitials(acf.company_name)}
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-zinc-950">
              {stripHtml(job.title.rendered)}
            </h3>
            <p className="mt-1 truncate text-xs font-medium text-zinc-600">
              {acf.company_name || "Company"}
            </p>
          </div>
        </div>

        {featured ? (
          <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">
            Featured
          </span>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-zinc-700">
        {acf.location ? (
          <span className="rounded bg-zinc-100 px-2 py-1">{acf.location}</span>
        ) : null}
        <span className="rounded bg-zinc-100 px-2 py-1">
          {formatJobType(acf.job_type)}
        </span>
        <span className="rounded bg-zinc-100 px-2 py-1">
          {formatExperience(acf.experience_level)}
        </span>
      </div>

      <div className="mt-4 flex flex-col gap-2 text-xs font-semibold text-zinc-950 sm:flex-row sm:items-center sm:justify-between">
        <span>{acf.salary_range || "Salary not specified"}</span>
        <span className="font-medium text-zinc-500">
          Deadline: {formatDate(acf.deadline)}
        </span>
      </div>
    </Link>
  );
}

export default async function Home({ searchParams }: HomeProps) {
  const jobs = await getJobs();
  const resolvedSearchParams = (await searchParams) ?? {};
  const query = firstParam(resolvedSearchParams.q).trim();
  const selectedJobType = firstParam(resolvedSearchParams.job_type);
  const selectedLocation = firstParam(resolvedSearchParams.location);
  const selectedExperience = firstParam(resolvedSearchParams.experience);
  const selectedCategory = firstParam(resolvedSearchParams.category);
  const activeCategory = categories.find(
    (category) => categorySlug(category.label) === selectedCategory,
  );
  const companies = getCompanies(jobs);
  const featuredJobs = [...jobs].sort((a, b) => {
    return (
      Number(asFeatured(b.acf?.is_featured)) -
      Number(asFeatured(a.acf?.is_featured))
    );
  });
  const filteredJobs = featuredJobs.filter((job) => {
    const acf = job.acf ?? {};
    const searchText = jobSearchText(job);
    const matchesQuery = query
      ? searchText.includes(query.toLowerCase())
      : true;
    const matchesJobType = selectedJobType
      ? acf.job_type === selectedJobType
      : true;
    const matchesLocation = selectedLocation
      ? acf.location === selectedLocation
      : true;
    const matchesExperience = selectedExperience
      ? acf.experience_level === selectedExperience
      : true;
    const matchesCategory = activeCategory
      ? activeCategory.keywords.some((keyword) => searchText.includes(keyword))
      : true;

    return (
      matchesQuery &&
      matchesJobType &&
      matchesLocation &&
      matchesExperience &&
      matchesCategory
    );
  });
  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / JOBS_PER_PAGE));
  const currentPage = pageNumber(firstParam(resolvedSearchParams.page), totalPages);
  const pageStart = (currentPage - 1) * JOBS_PER_PAGE;
  const pageJobs = filteredJobs.slice(pageStart, pageStart + JOBS_PER_PAGE);
  const jobTypeOptions = uniqueSorted(jobs.map((job) => job.acf?.job_type));
  const locationOptions = uniqueSorted(jobs.map((job) => job.acf?.location));
  const experienceOptions = uniqueSorted(
    jobs.map((job) => job.acf?.experience_level),
  );
  const hasActiveFilters =
    query ||
    selectedJobType ||
    selectedLocation ||
    selectedExperience ||
    selectedCategory;
  const jobsHref = (updates: Record<string, string | number | undefined>) => {
    const params = new URLSearchParams();
    const next = {
      q: query,
      job_type: selectedJobType,
      location: selectedLocation,
      experience: selectedExperience,
      category: selectedCategory,
      page: String(currentPage),
      ...updates,
    };

    Object.entries(next).forEach(([key, value]) => {
      if (
        value !== undefined &&
        String(value).trim() !== "" &&
        String(value) !== "1"
      ) {
        params.set(key, String(value));
      }
    });

    const queryString = params.toString();
    return queryString ? `/?${queryString}#jobs` : "/#jobs";
  };
  const newJobsThisWeek = getNewJobsThisWeek(jobs);

  return (
    <main className="min-h-screen bg-zinc-50">
      <section className="border-b border-zinc-200 bg-zinc-50">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-5 py-10 text-center sm:px-6 sm:py-12">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
            Hiring now
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl">
            Find your next role
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-600">
            Browse the latest openings from companies hiring right now
          </p>

          <form
            action="/#jobs"
            className="mt-8 flex w-full max-w-3xl flex-col gap-3 sm:flex-row"
          >
            <label className="relative flex-1">
              <span className="sr-only">Search jobs</span>
              <Search
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
                size={18}
              />
              <input
                name="q"
                type="search"
                placeholder="Job title, keyword..."
                defaultValue={query}
                className="h-12 w-full rounded-lg border border-zinc-300 bg-white pl-11 pr-4 text-sm text-zinc-950 outline-none transition placeholder:text-zinc-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
              {selectedJobType ? (
                <input type="hidden" name="job_type" value={selectedJobType} />
              ) : null}
              {selectedLocation ? (
                <input type="hidden" name="location" value={selectedLocation} />
              ) : null}
              {selectedExperience ? (
                <input
                  type="hidden"
                  name="experience"
                  value={selectedExperience}
                />
              ) : null}
              {selectedCategory ? (
                <input type="hidden" name="category" value={selectedCategory} />
              ) : null}
            </label>
            <button
              type="submit"
              className="h-12 rounded-lg border border-zinc-300 bg-white px-7 text-sm font-semibold text-zinc-950 transition hover:border-blue-600 hover:text-blue-700"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="border-b border-zinc-200 bg-zinc-50">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 divide-y divide-zinc-200 px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6">
          <div className="py-5 text-center">
            <p className="text-3xl font-semibold text-blue-700">{jobs.length}</p>
            <p className="mt-1 text-sm text-zinc-600">Active jobs</p>
          </div>
          <div className="py-5 text-center">
            <p className="text-3xl font-semibold text-blue-700">
              {companies.length}
            </p>
            <p className="mt-1 text-sm text-zinc-600">Companies hiring</p>
          </div>
          <div className="py-5 text-center">
            <p className="text-3xl font-semibold text-blue-700">
              {newJobsThisWeek}
            </p>
            <p className="mt-1 text-sm text-zinc-600">New this week</p>
          </div>
        </div>
      </section>

      <section className="border-b border-zinc-200 bg-zinc-50">
        <div className="mx-auto w-full max-w-6xl px-5 py-7 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-zinc-950">
              Browse by category
            </h2>
            <Link
              href="/#jobs"
              className="text-sm font-semibold text-blue-700 transition hover:text-blue-900"
            >
              View all
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 min-[560px]:grid-cols-5">
            {categories.map(({ label, Icon, keywords }) => {
              const count = countCategoryJobs(jobs, { label, Icon, keywords });

              return (
                <Link
                  key={label}
                  href={jobsHref({ category: categorySlug(label), page: 1 })}
                  className={`rounded-lg border bg-white p-4 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md ${
                    selectedCategory === categorySlug(label)
                      ? "border-blue-600 ring-1 ring-blue-600"
                      : "border-zinc-200"
                  }`}
                >
                  <Icon
                    aria-hidden="true"
                    className="mx-auto text-blue-700"
                    size={22}
                    strokeWidth={2}
                  />
                  <h3 className="mt-3 text-sm font-medium text-zinc-950">
                    {label}
                  </h3>
                  <p className="mt-1 text-xs text-zinc-600">
                    {pluralize(count, "job")}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section id="jobs" className="border-b border-zinc-200 bg-zinc-50">
        <div className="mx-auto w-full max-w-6xl px-5 py-7 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-zinc-950">
              Featured jobs
            </h2>
            <Link
              href="/#jobs"
              className="text-sm font-semibold text-blue-700 transition hover:text-blue-900"
            >
              View all jobs
            </Link>
          </div>

          <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <form action="/#jobs" className="flex flex-wrap gap-2">
              {query ? <input type="hidden" name="q" value={query} /> : null}
              {selectedCategory ? (
                <input type="hidden" name="category" value={selectedCategory} />
              ) : null}
              <select
                name="job_type"
                defaultValue={selectedJobType}
                className="h-9 rounded-lg border border-zinc-300 bg-white px-3 text-sm font-medium text-zinc-700 outline-none"
              >
                <option value="">Job type</option>
                {jobTypeOptions.map((type) => (
                  <option key={type} value={type}>
                    {formatJobType(type)}
                  </option>
                ))}
              </select>
              <select
                name="location"
                defaultValue={selectedLocation}
                className="h-9 rounded-lg border border-zinc-300 bg-white px-3 text-sm font-medium text-zinc-700 outline-none"
              >
                <option value="">Location</option>
                {locationOptions.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
              <select
                name="experience"
                defaultValue={selectedExperience}
                className="h-9 rounded-lg border border-zinc-300 bg-white px-3 text-sm font-medium text-zinc-700 outline-none"
              >
                <option value="">Experience</option>
                {experienceOptions.map((experience) => (
                  <option key={experience} value={experience}>
                    {formatExperience(experience)}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="h-9 rounded-lg border border-blue-600 bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Apply
              </button>
              {hasActiveFilters ? (
                <Link
                  href="/#jobs"
                  className="flex h-9 items-center rounded-lg border border-zinc-300 bg-white px-4 text-sm font-semibold text-zinc-700 transition hover:border-zinc-400"
                >
                  Clear
                </Link>
              ) : null}
            </form>
            <p className="text-sm text-zinc-600">
              {pluralize(filteredJobs.length, "result")}
            </p>
          </div>

          {pageJobs.length > 0 ? (
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {pageJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-lg border border-dashed border-zinc-300 bg-white p-10 text-center text-zinc-600">
              No jobs match the selected filters.
            </div>
          )}

          {totalPages > 1 ? (
            <nav
              aria-label="Jobs pagination"
              className="mt-5 flex justify-center gap-2"
            >
              {currentPage > 1 ? (
                <Link
                  href={jobsHref({ page: currentPage - 1 })}
                  className="flex size-9 items-center justify-center rounded-lg border border-zinc-300 bg-white text-sm text-zinc-700 transition hover:border-blue-600 hover:text-blue-700"
                >
                  &lt;
                </Link>
              ) : (
                <span className="flex size-9 items-center justify-center rounded-lg border border-zinc-300 bg-white text-sm text-zinc-400">
                  &lt;
                </span>
              )}

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (page) =>
                  page === currentPage ? (
                    <span
                      key={page}
                      aria-current="page"
                      className="flex size-9 items-center justify-center rounded-lg border border-blue-600 bg-blue-50 text-sm font-semibold text-blue-700"
                    >
                      {page}
                    </span>
                  ) : (
                    <Link
                      key={page}
                      href={jobsHref({ page })}
                      className="flex size-9 items-center justify-center rounded-lg border border-zinc-300 bg-white text-sm text-zinc-700 transition hover:border-blue-600 hover:text-blue-700"
                    >
                      {page}
                    </Link>
                  ),
              )}

              {currentPage < totalPages ? (
                <Link
                  href={jobsHref({ page: currentPage + 1 })}
                  className="flex size-9 items-center justify-center rounded-lg border border-zinc-300 bg-white text-sm text-zinc-700 transition hover:border-blue-600 hover:text-blue-700"
                >
                  &gt;
                </Link>
              ) : (
                <span className="flex size-9 items-center justify-center rounded-lg border border-zinc-300 bg-white text-sm text-zinc-400">
                  &gt;
                </span>
              )}
            </nav>
          ) : null}
        </div>
      </section>

      <section id="companies" className="bg-zinc-100">
        <div className="mx-auto w-full max-w-6xl px-5 py-7 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-zinc-950">
              Companies hiring now
            </h2>
            <a
              href="#companies"
              className="text-sm font-semibold text-blue-700 transition hover:text-blue-900"
            >
              View all
            </a>
          </div>

          {companies.length > 0 ? (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {companies.map((company, index) => (
                <div
                  key={company.name}
                  className="rounded-lg border border-zinc-200 bg-white p-5 text-center shadow-sm"
                >
                  <span
                    className={`mx-auto flex size-12 items-center justify-center rounded-xl text-sm font-semibold ${
                      companyColorClasses[index % companyColorClasses.length]
                    }`}
                  >
                    {companyInitials(company.name)}
                  </span>
                  <h3 className="mt-4 text-sm font-semibold text-zinc-950">
                    {company.name}
                  </h3>
                  <p className="mt-1 text-sm text-zinc-600">
                    {pluralize(company.count, "open role")}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-lg border border-dashed border-zinc-300 bg-white p-10 text-center text-zinc-600">
              No company data is available right now.
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
