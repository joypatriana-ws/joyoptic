import { antet, pagini, raspunsText } from "@/lib/llms";

export const revalidate = 300;

export async function GET() {
  const texte = (await pagini()).map((p) => `---\n\n## ${p.titlu}\n\nSursa: ${p.url}\n\n${p.text}`).join("\n\n");
  return raspunsText(`${antet()}\n${texte}\n`);
}
