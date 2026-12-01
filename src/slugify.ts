/**
 * Convert text to a URL-friendly slug.
 *
 * @param text     The source string (heading text, title, etc.)
 * @param maxLen   Optional maximum character length for the slug (default: unlimited).
 *                 When truncating the slug is trimmed on a hyphen boundary.
 */
export function slugify(text: string, maxLen?: number): string {
  let slug = text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")       // collapse whitespace to hyphens
    .replace(/[^\w\-]+/g, "")   // strip non-word chars (keeps hyphens)
    .replace(/\-\-+/g, "-")     // collapse multiple hyphens
    .replace(/^-+/, "")         // trim leading hyphens
    .replace(/-+$/, "")         // trim trailing hyphens

  if (maxLen && slug.length > maxLen) {
    slug = slug.slice(0, maxLen).replace(/-+$/, "")
  }

  return slug || "section"
}
