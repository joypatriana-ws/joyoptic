import { promoteFirstHeading } from "@/lib/h1";

/**
 * Corpul unei pagini din DB (HTML-ul temei, convertit la Tailwind la import), randat ca atare.
 * `h1`: primul titlu e titlul paginii.
 */
export function NodeBody({ html, h1 = false }: { html: string; h1?: boolean }) {
  if (!html) return null;
  return <div className="contents" dangerouslySetInnerHTML={{ __html: h1 ? promoteFirstHeading(html) : html }} />;
}
