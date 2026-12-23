import { antet, pagini, raspunsText } from "@/lib/llms";
import { site } from "@/lib/site";

export const revalidate = 300;

export async function GET() {
  const lista = (await pagini()).map((p) => `- [${p.titlu}](${p.url}): ${p.descriere}`).join("\n");
  return raspunsText(`${antet()}\n## Pagini\n\n${lista}\n\nTot textul paginilor: ${site.url}/llms-full.txt\n`);
}
