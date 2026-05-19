import { BriefcaseBusiness } from "lucide-react";
import Link from "next/link";

const siteLinks = [
  { href: "/#jobs", label: "Jobs" },
  { href: "/#companies", label: "Companies" },
  { href: "/about", label: "About" },
];

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-zinc-50">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-8 text-sm text-zinc-600 sm:px-6 md:grid-cols-[1fr_auto_auto]">
        <div>
          <Link
            href="/"
            className="flex items-center gap-3 text-sm font-semibold text-zinc-950"
          >
            <span className="flex size-7 items-center justify-center rounded bg-blue-100 text-blue-700">
              <BriefcaseBusiness aria-hidden="true" size={15} />
            </span>
            <span>Job Board</span>
          </Link>
          <p className="mt-3">(c) 2026 Job Board. All rights reserved.</p>
        </div>

        <div>
          <h2 className="font-semibold text-zinc-950">Site</h2>
          <nav className="mt-3 flex flex-col gap-2">
            {siteLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition hover:text-blue-700"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div>
          <h2 className="font-semibold text-zinc-950">Contact</h2>
          <div className="mt-3 flex flex-col gap-2">
            <a
              href="mailto:hello@jobboard.io"
              className="transition hover:text-blue-700"
            >
              hello@jobboard.io
            </a>
            <a
              href="https://github.com/bathanhn3/jobposting"
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-blue-700"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
