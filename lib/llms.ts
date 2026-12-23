// /llms.txt și /llms-full.txt: generate din aceleași surse ca paginile (textul din admin + lib/site.ts),
// deci programul, telefonul și medicii se schimbă singure și aici. Paginile = cele din sitemap.
import { getPage, getPost, listPromotedPages, plainText } from "./content";
import { BLOG_SLUG, publicPaths } from "./public-pages";
import { doctors, program, site } from "./site";

const ENTITATI: Record<string, string> = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', ndash: "–", mdash: "—", rsquo: "’", bdquo: "„", rdquo: "”", hellip: "…" };
const entitati = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&(\w+);/g, (tot, n) => ENTITATI[n] ?? tot);

/** HTML-ul unei pagini → text simplu, cu titlurile și listele păstrate */
export function htmlLaText(html: string): string {
  return entitati(
    html
      .replace(/<!--[\s\S]*?-->|<(script|style)[\s\S]*?<\/\1>/gi, "")
      .replace(/\s+/g, " ")
      .replace(/<([a-z][\w-]*)(?:"[^"]*"|'[^']*'|[^'">])*>/gi, "<$1>") // fără atribute (clasele Tailwind conțin „>”)
      .replace(/<h[1-6][^>]*>/gi, "\n\n### ")
      .replace(/<li[^>]*>/gi, "\n- ")
      .replace(/<br\s*\/?>|<\/(p|div|h[1-6]|ul|ol|section|span)>/gi, "\n")
      .replace(/<[^>]+>/g, ""),
  )
    .split("\n")
    .map((r) => r.replace(/\s+/g, " ").trim())
    .filter((r, i, t) => (r && r !== "-" && r !== "###") || (i > 0 && t[i - 1] !== ""))
    .join("\n")
    .replace(/^(-|###)\s*$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const contact = [
  `Telefon: ${site.phone}, ${site.phone2}`,
  `Email: ${site.email}`,
  `Adresă: ${site.address}, ${site.city}, jud. Prahova`,
  `Program: ${program.map((p) => `${p.zile} ${p.ore}`).join("; ")}`,
  `Programări online: ${site.url}/programare`,
].join("\n");

export const antet = () => `# ${site.name}

> Cabinet de oftalmologie și optică medicală în ${site.city}, Prahova.

${contact}

## Medici (programări)

${doctors.map((d) => `- ${d.name}: ${d.specialization}`).join("\n")}
`;

/** Paginile fără conținut în admin: titlu și descriere scrise aici. */
const FIXE: Record<string, { titlu: string; descriere: string }> = {
  "/contact": { titlu: "Contact", descriere: "Telefon, email, adresă și formular de contact." },
  "/politica-de-confidentialitate": { titlu: "Politica de confidențialitate", descriere: "Cum sunt folosite datele personale." },
  "/cookies": { titlu: "Politica de cookie-uri", descriere: "Ce cookie-uri folosește site-ul." },
  "/galerie": { titlu: "Galerie", descriere: "Fotografii din cabinet." },
  "/programare": { titlu: "Programare", descriere: "Formularul de programare online, pe medic, zi și oră." },
};

export async function pagini(): Promise<{ url: string; titlu: string; descriere: string; text: string }[]> {
  const toate = await Promise.all(
    publicPaths.map(async (cale) => {
      const url = cale === "/" ? site.url : site.url + cale;
      const fixa = FIXE[cale];
      if (fixa) return { url, ...fixa, text: cale === "/contact" ? contact : fixa.descriere };
      if (cale === "/") {
        const sectiuni = (await listPromotedPages()).filter((s) => s.legacySlug === "hero");
        const text = sectiuni.map((s) => htmlLaText(s.bodyHtml)).join("\n\n");
        return { url, titlu: "Acasă", descriere: `Optică medicală și oftalmologie în ${site.city}.`, text };
      }
      const p = cale === `/blog/${BLOG_SLUG}` ? await getPost(BLOG_SLUG) : await getPage(cale.slice(1));
      if (!p) return null;
      return { url, titlu: p.title, descriere: entitati(p.excerpt || plainText(p.bodyHtml)), text: htmlLaText(p.bodyHtml) };
    }),
  );
  return toate.filter((p) => p !== null);
}

export const raspunsText = (s: string) => new Response(s, { headers: { "content-type": "text/plain; charset=utf-8" } });
