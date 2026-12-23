import { pageSlugs } from "./slugs.mjs";

export const BLOG_SLUG = "importanta-unui-consult-oftalmologic-regulat";

/** Paginile publice ale site-ului: aceeași listă în sitemap și în llms.txt. */
export const publicPaths: string[] = [
  "/",
  "/contact",
  "/politica-de-confidentialitate",
  "/cookies",
  ...Object.entries(pageSlugs)
    .filter(([legacy]) => legacy !== "hero")
    .map(([, slug]) => `/${slug}`),
  `/blog/${BLOG_SLUG}`,
];
