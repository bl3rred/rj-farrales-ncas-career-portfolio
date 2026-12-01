/**
 * GitHub Pages serves project sites from a sub-path, so anything referenced in
 * plain markup has to carry the base path. Next prefixes its own bundles when
 * `basePath` is set; this covers the files in `public/`.
 */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function asset(path: string): string {
  return `${BASE}${path}`;
}
