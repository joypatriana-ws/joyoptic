// Titlurile și descrierile pentru Google. Doar ce scrie deja pe site (servicii, medici, adresă, program).
import { program, site } from "./site";

export const HOME_TITLE = "Oftalmologie și optică medicală în Câmpina | Joy Optic";
/** H1-ul primei pagini: „oftalmolog campina” e căutarea locală cu cel mai mare volum (Mangools, 23.12.2026). */
export const HOME_H1 = "Oftalmolog și optică medicală în Câmpina";
export const HOME_DESCRIPTION =
  "Consultații oftalmologice, ochelari de vedere și lentile de contact la Joy Optic, Str. Republicii nr. 19, Câmpina. Programare online, luni–vineri, 09:00–17:00.";

const SEO: Record<string, { title?: string; description: string }> = {
  "/contact": {
    title: "Contact și program",
    description: "Joy Optic, Str. Republicii nr. 19, Câmpina. Telefon 0787 698 398 și 0729 698 398, luni–vineri, 09:00–17:00. Vezi harta sau scrie-ne din formular.",
  },
  "/despre-noi": {
    description: "Joy Optic este un cabinet de optică medicală și oftalmologie din Câmpina: consultații cu medici cu experiență, ochelari și lentile de contact personalizate.",
  },
  "/servicii": {
    title: "Servicii de oftalmologie și optică",
    description: "Consultații oftalmologice, prescripție de ochelari, lentile de contact, monitorizare oculară, rame, ochelari de soare și montaj, la Joy Optic în Câmpina.",
  },
  "/echipa": {
    title: "Echipa: medici oftalmologi și optometrist",
    description: "Cunoaște echipa Joy Optic din Câmpina: medicii oftalmologi, optometristul și consultantul care te ajută să alegi ramele și lentilele potrivite.",
  },
  "/intrebari-frecvente": {
    description: "Cum faci o programare la Joy Optic, în cât timp sunt gata ochelarii, cum alegi ramele și dacă găsești lentile de contact: răspunsuri la întrebările frecvente.",
  },
  "/programare": {
    title: "Programare online la oftalmolog",
    description: "Programează-te online la oftalmolog în Câmpina: alegi medicul, ziua și ora libere, iar cabinetul Joy Optic te contactează pentru confirmare.",
  },
  "/galerie": {
    description: "Imagini din cabinetul Joy Optic din Câmpina: aparatura pentru examenul oftalmologic, echipa și ramele de ochelari din magazin.",
  },
  "/examen-oftalmologic-pentru-permis-auto": {
    title: "Examen oftalmologic pentru permis auto",
    description: "Examen oftalmologic pentru permisul auto la Joy Optic, Câmpina: acuitate vizuală, percepția culorilor, câmp vizual și rezultatul pe fișa tip. 200 de lei.",
  },
  "/consultatii-oftalmologice": {
    title: "Consultații oftalmologice în Câmpina",
    description: "Consultații oftalmologice la Joy Optic, Câmpina: examinare detaliată, recomandări de ochelari sau lentile de contact și control periodic. Programare online.",
  },
  "/prescriere-ochelari": {
    title: "Prescriere ochelari de vedere",
    description: "Ochelari de vedere pe măsura ta la Joy Optic, Câmpina: determinarea dioptriilor, alegerea ramelor și a lentilelor, apoi verificare și ajustare.",
  },
  "/lentile-de-contact": {
    description: "Lentile de contact la Joy Optic, Câmpina: vedere clară fără ochelari, potrivite și pentru sport. Programează-te online la consultul oftalmologic.",
  },
  "/blog/importanta-unui-consult-oftalmologic-regulat": {
    description: "De ce contează controlul oftalmologic regulat, cât de des mergi la oftalmolog în funcție de vârstă și ce presupune un consult complet.",
  },
};

/** Titlul și descrierea unei pagini. Un rezumat scris în baza de date are prioritate. */
export function seoFor(path: string, page: { title: string; excerpt?: string }) {
  const s = SEO[path];
  return { title: s?.title ?? page.title, description: page.excerpt || s?.description };
}

/** Datele cabinetului pentru Google (schema.org), din aceleași surse ca pagina. */
export function businessJsonLd(): string {
  const [opens, closes] = program[0].ore.split(" - ");
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Optician",
    "@id": `${site.url}/#cabinet`,
    name: site.name,
    legalName: site.company,
    description: HOME_DESCRIPTION,
    url: site.url,
    image: `${site.url}/img/gallery/gallery-5.jpg`,
    logo: `${site.url}/img/android-chrome-512x512.png`,
    telephone: [site.phoneHref, site.phone2Href].map((t) => t.replace("tel:", "")),
    email: site.email,
    address: { "@type": "PostalAddress", streetAddress: site.address, addressLocality: site.city, addressRegion: "Prahova", addressCountry: "RO" },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens,
      closes,
    },
    sameAs: [site.facebook],
  }).replace(/</g, "\\u003c");
}
