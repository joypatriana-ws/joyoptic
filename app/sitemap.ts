import type { MetadataRoute } from "next";
import { publicPaths } from "@/lib/public-pages";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.map((p) => (p === "/" ? { url: site.url, priority: 1 } : { url: site.url + p }));
}
