import { withH1Classes } from "@/lib/h1";
import { sectionTitle } from "@/lib/theme-classes.mjs";

/** <div class="container section-title" data-aos="fade-up"> din temă. `h1`: secțiunea e pagina însăși. */
export function SectionTitle({ title, text, h1 = false }: { title: string; text: string; h1?: boolean }) {
  return (
    <div className={`container-bs ${h1 ? withH1Classes(sectionTitle) : sectionTitle}`} data-aos="fade-up">
      {h1 ? <h1>{title}</h1> : <h2>{title}</h2>}
      <p>{text}</p>
    </div>
  );
}
