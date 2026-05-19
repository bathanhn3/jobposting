"use client";

import { BriefcaseBusiness, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const navLinks = [
  { href: "/#jobs", label: "Jobs" },
  { href: "/#companies", label: "Companies" },
  { href: "/about", label: "About" },
];

const postJobUrl =
  "https://jobposting.infinityfree.me/wp/wp-admin/post-new.php?post_type=jobs";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-5 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-3 text-sm font-semibold text-zinc-950"
          onClick={() => setMenuOpen(false)}
        >
          <span className="flex size-8 items-center justify-center rounded-md bg-blue-100 text-blue-700">
            <BriefcaseBusiness aria-hidden="true" size={17} strokeWidth={2} />
          </span>
          <span>Job Board</span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          <nav className="flex items-center gap-7 text-sm font-medium text-zinc-700">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition hover:text-blue-700"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <a
            href={postJobUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-950 transition hover:border-blue-500 hover:text-blue-700"
          >
            Post a job
          </a>
        </div>

        <button
          type="button"
          className="inline-flex size-9 items-center justify-center rounded-md border border-zinc-200 text-zinc-700 transition hover:border-zinc-300 hover:text-zinc-950 md:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (
            <X aria-hidden="true" size={18} />
          ) : (
            <Menu aria-hidden="true" size={18} />
          )}
        </button>
      </div>

      {menuOpen ? (
        <nav className="border-t border-zinc-200 bg-white px-5 py-3 md:hidden">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-md px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 hover:text-zinc-950"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <a
              href={postJobUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 rounded-md border border-zinc-300 px-3 py-2 text-sm font-semibold text-zinc-950 transition hover:border-blue-500 hover:text-blue-700"
              onClick={() => setMenuOpen(false)}
            >
              Post a job
            </a>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
