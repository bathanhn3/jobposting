import { createDecipheriv } from "node:crypto";

const WORDPRESS_API_URL =
  process.env.NEXT_PUBLIC_WORDPRESS_API_URL ??
  "https://jobposting.infinityfree.me/wp/wp-json/wp/v2";
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";

export type JobAcf = {
  company_name?: string;
  location?: string;
  job_type?: string;
  salary_range?: string;
  experience_level?: string;
  application_url?: string;
  deadline?: string;
  is_featured?: boolean | string | number;
};

export type WordPressRendered = {
  rendered: string;
};

export type WordPressJob = {
  id: number;
  date: string;
  modified: string;
  slug: string;
  link: string;
  title: WordPressRendered;
  content: WordPressRendered;
  excerpt?: WordPressRendered;
  acf: JobAcf;
};

type InfinityFreeChallenge = {
  cookie: string;
  redirectUrl: string;
};

function isJsonResponse(response: Response) {
  return (response.headers.get("content-type") ?? "").includes(
    "application/json",
  );
}

function solveInfinityFreeChallenge(html: string): InfinityFreeChallenge | null {
  const keyMatch = html.match(
    /var a=toNumbers\("([0-9a-f]+)"\),b=toNumbers\("([0-9a-f]+)"\),c=toNumbers\("([0-9a-f]+)"\)/i,
  );
  const redirectMatch = html.match(/location\.href="([^"]+)"/i);

  if (!keyMatch || !redirectMatch) {
    return null;
  }

  const [, keyHex, ivHex, cipherHex] = keyMatch;
  const decipher = createDecipheriv(
    "aes-128-cbc",
    Buffer.from(keyHex, "hex"),
    Buffer.from(ivHex, "hex"),
  );
  decipher.setAutoPadding(false);

  const cookie = Buffer.concat([
    decipher.update(Buffer.from(cipherHex, "hex")),
    decipher.final(),
  ]).toString("hex");
  const redirectUrl = redirectMatch[1]
    .replaceAll("\\/", "/")
    .replaceAll("\\u0026", "&")
    .replaceAll("&amp;", "&");

  return { cookie, redirectUrl };
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Unknown error";
}

async function requestWordPress(url: string, cookie?: string) {
  let lastError: unknown;

  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      return await fetch(url, {
        headers: {
          Accept: "application/json",
          "User-Agent": USER_AGENT,
          ...(cookie ? { Cookie: `__test=${cookie}` } : {}),
        },
        cache: "no-store",
        signal: AbortSignal.timeout(20000),
      });
    } catch (error) {
      lastError = error;

      if (attempt < 3) {
        await delay(500 * attempt);
      }
    }
  }

  throw new Error(
    `WordPress fetch failed after 3 attempts: ${getErrorMessage(lastError)}`,
  );
}

async function fetchWordPress<T>(path: string): Promise<T> {
  const url = `${WORDPRESS_API_URL}${path}`;
  let response = await requestWordPress(url);

  if (!response.ok) {
    throw new Error(`WordPress request failed: ${response.status} ${url}`);
  }

  if (!isJsonResponse(response)) {
    const html = await response.text();
    const challenge = solveInfinityFreeChallenge(html);

    if (challenge) {
      response = await requestWordPress(challenge.redirectUrl, challenge.cookie);
    }
  }

  if (!response.ok) {
    throw new Error(`WordPress request failed: ${response.status} ${url}`);
  }

  if (!isJsonResponse(response)) {
    throw new Error(`WordPress returned non-JSON content from ${url}`);
  }

  return response.json() as Promise<T>;
}

export async function getJobs(): Promise<WordPressJob[]> {
  return fetchWordPress<WordPressJob[]>("/jobs?acf_format=standard&per_page=100");
}

export async function getJobBySlug(
  slug: string,
): Promise<WordPressJob | undefined> {
  const jobs = await fetchWordPress<WordPressJob[]>(
    `/jobs?slug=${encodeURIComponent(slug)}&acf_format=standard`,
  );

  return jobs[0];
}
