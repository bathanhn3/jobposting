export default function JobLoading() {
  return (
    <main className="min-h-screen bg-zinc-50">
      <article className="mx-auto w-full max-w-4xl px-6 py-10 sm:py-14">
        <div className="h-5 w-24 animate-pulse rounded bg-zinc-200" />

        <header className="mt-8 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex animate-pulse flex-col gap-6">
            <div className="flex flex-wrap gap-3">
              <div className="h-7 w-28 rounded-full bg-zinc-200" />
              <div className="h-7 w-20 rounded-full bg-zinc-200" />
            </div>

            <div className="h-10 w-full max-w-xl rounded bg-zinc-200" />

            <div className="flex flex-wrap gap-2">
              <div className="h-7 w-20 rounded-full bg-zinc-200" />
              <div className="h-7 w-24 rounded-full bg-zinc-200" />
              <div className="h-7 w-20 rounded-full bg-zinc-200" />
            </div>

            <div className="grid gap-4 border-t border-zinc-100 pt-6 sm:grid-cols-2">
              <div>
                <div className="h-4 w-16 rounded bg-zinc-200" />
                <div className="mt-3 h-5 w-36 rounded bg-zinc-200" />
              </div>
              <div>
                <div className="h-4 w-20 rounded bg-zinc-200" />
                <div className="mt-3 h-5 w-28 rounded bg-zinc-200" />
              </div>
            </div>

            <div className="h-11 w-24 rounded-md bg-zinc-200" />
          </div>
        </header>

        <section className="mt-8 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="animate-pulse">
            <div className="h-7 w-44 rounded bg-zinc-200" />
            <div className="mt-6 space-y-3">
              <div className="h-4 w-full rounded bg-zinc-200" />
              <div className="h-4 w-11/12 rounded bg-zinc-200" />
              <div className="h-4 w-10/12 rounded bg-zinc-200" />
              <div className="h-4 w-3/4 rounded bg-zinc-200" />
            </div>
          </div>
        </section>
      </article>
    </main>
  );
}
