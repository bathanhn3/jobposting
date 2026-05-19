function SkeletonJobCard() {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="animate-pulse">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-1 items-start gap-3">
            <div className="size-10 rounded-lg bg-zinc-200" />
            <div className="flex-1">
              <div className="h-4 w-36 rounded bg-zinc-200" />
              <div className="mt-2 h-3 w-24 rounded bg-zinc-200" />
            </div>
          </div>
          <div className="h-6 w-20 rounded-full bg-zinc-200" />
        </div>

        <div className="mt-4 flex gap-2">
          <div className="h-6 w-16 rounded bg-zinc-200" />
          <div className="h-6 w-20 rounded bg-zinc-200" />
          <div className="h-6 w-16 rounded bg-zinc-200" />
        </div>

        <div className="mt-4 flex justify-between gap-4">
          <div className="h-4 w-28 rounded bg-zinc-200" />
          <div className="h-4 w-24 rounded bg-zinc-200" />
        </div>
      </div>
    </div>
  );
}

function SkeletonCategoryCard() {
  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="flex animate-pulse flex-col items-center">
        <div className="size-6 rounded bg-zinc-200" />
        <div className="mt-3 h-4 w-20 rounded bg-zinc-200" />
        <div className="mt-2 h-3 w-12 rounded bg-zinc-200" />
      </div>
    </div>
  );
}

export default function Loading() {
  return (
    <main className="min-h-screen bg-zinc-50">
      <section className="border-b border-zinc-200 bg-zinc-50">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-5 py-10 text-center sm:px-6 sm:py-12">
          <div className="flex w-full animate-pulse flex-col items-center">
            <div className="h-4 w-24 rounded bg-zinc-200" />
            <div className="mt-4 h-11 w-full max-w-md rounded bg-zinc-200" />
            <div className="mt-4 h-5 w-full max-w-lg rounded bg-zinc-200" />
            <div className="mt-8 flex w-full max-w-3xl flex-col gap-3 sm:flex-row">
              <div className="h-12 flex-1 rounded-lg bg-zinc-200" />
              <div className="h-12 w-full rounded-lg bg-zinc-200 sm:w-28" />
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-zinc-200 bg-zinc-50">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 divide-y divide-zinc-200 px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="py-5 text-center">
              <div className="mx-auto h-8 w-12 animate-pulse rounded bg-zinc-200" />
              <div className="mx-auto mt-2 h-4 w-28 animate-pulse rounded bg-zinc-200" />
            </div>
          ))}
        </div>
      </section>

      <section className="border-b border-zinc-200 bg-zinc-50">
        <div className="mx-auto w-full max-w-6xl px-5 py-7 sm:px-6">
          <div className="h-6 w-40 animate-pulse rounded bg-zinc-200" />
          <div className="mt-5 grid grid-cols-2 gap-3 min-[560px]:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <SkeletonCategoryCard key={index} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-zinc-200 bg-zinc-50">
        <div className="mx-auto w-full max-w-6xl px-5 py-7 sm:px-6">
          <div className="h-6 w-32 animate-pulse rounded bg-zinc-200" />
          <div className="mt-4 flex gap-2">
            <div className="h-9 w-24 animate-pulse rounded-lg bg-zinc-200" />
            <div className="h-9 w-24 animate-pulse rounded-lg bg-zinc-200" />
            <div className="h-9 w-28 animate-pulse rounded-lg bg-zinc-200" />
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <SkeletonJobCard key={index} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
