// Un singur h1 pe pagină: titlul ei. HTML-ul din DB vine din tema veche, cu h2 / h3 ca prim titlu.

const HEADING = /<(h[1-6])((?:\s(?:"[^"]*"|'[^']*'|[^'">])*)?)>([\s\S]*?)<\/\1>/i;

/** Clasele `[&_h2]:x` primesc și perechea `[&_h1]:x`, ca titlul să arate la fel după ce devine h1. */
export function withH1Classes(classes: string, tag = "h2"): string {
  return classes.replace(new RegExp(`[^\\s"]*\\[&(?:amp;)?_${tag}\\][^\\s"]*`, "g"), (c) => `${c} ${c.replace(`_${tag}]`, "_h1]")}`);
}

export const hasHeading = (html: string) => HEADING.test(html);

/** Primul titlu din HTML devine h1, cu același aspect. */
export function promoteFirstHeading(html: string): string {
  const m = HEADING.exec(html);
  if (!m || m[1].toLowerCase() === "h1") return html;
  const [all, tag, attrs, inner] = m;
  return withH1Classes(html.slice(0, m.index), tag.toLowerCase()) + `<h1${attrs}>${inner}</h1>` + html.slice(m.index + all.length);
}

/**
 * Hero-ul primei pagini: h1 = ce caută lumea (`title`), iar sloganul din DB (primul titlu) rămâne vizibil, sub el.
 * Sloganul se schimbă mai departe din admin.
 */
export function heroWithTitle(html: string, title: string): string {
  const m = HEADING.exec(html);
  if (!m) return html;
  const [all, tag, attrs, inner] = m;
  const slogan = `<p class="mt-3! mb-2! text-[32px]! leading-tight font-medium text-white max-md:text-[24px]!">${inner}</p>`;
  return (
    withH1Classes(html.slice(0, m.index), tag.toLowerCase()) +
    `<h1${attrs}>${title}</h1>${slogan}` +
    html.slice(m.index + all.length)
  );
}
