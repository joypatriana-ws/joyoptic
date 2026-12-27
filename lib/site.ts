// Date fixe ale site-ului, preluate din tema JoyOptic și din meniurile Croogo (tabela links).

import { BLOG_SLUG } from "./public-pages";
import { pagePath, sectionId } from "./slugs.mjs";

export const site = {
  name: "Joy Optic",
  url: "https://joyoptic.ro",
  email: "contact@joyoptic.ro",
  phone: "0787 698 398",
  phoneTopbar: "078 769 8398",
  phoneHref: "tel:+40787698398",
  // al doilea număr, cel de pe Facebook (confirmat de cabinet, 23.12.2026)
  phone2: "0729 698 398",
  phone2Href: "tel:+40729698398",
  address: "Str. Republicii nr. 19",
  city: "Câmpina",
  // din certificatul de înregistrare ONRC
  company: "JOY PATRIANA OPTIC S.R.L.",
  cui: "46933024",
  regCom: "J29/2858/2022",
  registeredOffice: "Mun. Câmpina, Str. Republicii nr. 19, bl. 15C, sc. A, parter, jud. Prahova",
  facebook: "https://www.facebook.com/joyoptic08/",
  mapsEmbed:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2830.212136933364!2d25.733491!3d45.1256073!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40b3007850198c7f%3A0x7608a986b0854d92!2sJOY%20OPTIC!5e0!3m2!1sen!2sro!4v1708600000000",
};

/**
 * Adresa publică a site-ului, pentru linkurile din emailuri (ex. confirmarea programării).
 * SITE_URL dacă e setat; altfel adresa de producție dată de Vercel (`.vercel.app` până se leagă domeniul,
 * apoi joyoptic.ro, automat); altfel joyoptic.ro.
 */
export function publicUrl(): string {
  if (process.env.SITE_URL) return process.env.SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return site.url;
}

/** Meniul de pe prima pagină (Layouts/promoted.ctp), cu ancore. */
export const homeMenu = [
  { title: "Acasă", href: `#${sectionId("hero")}` },
  { title: "Despre noi", href: `#${sectionId("about")}` },
  { title: "Servicii", href: `#${sectionId("services")}` },
  { title: "Oferte", href: `#${sectionId("special-offers")}` },
  { title: "Echipa", href: `#${sectionId("doctors")}` },
  { title: "Contact", href: `#${sectionId("contact")}` },
];

/** Meniul „main" din Croogo, pe celelalte pagini (Layouts/default.ctp). */
export const mainMenu = [
  { title: "Acasă", href: "/" },
  { title: "Despre noi", href: pagePath("about-us") },
  { title: "Servicii", href: pagePath("services") },
  { title: "Echipa", href: pagePath("doctors") },
  { title: "Întrebări frecvente", href: pagePath("faq") },
  { title: "Contact", href: "/contact" },
];

/** Meniul „footer" din Croogo („Linkuri Utile"). */
export const footerMenu = [
  { title: "Acasă", href: "/" },
  { title: "Despre Noi", href: pagePath("about-us") },
  { title: "Servicii", href: pagePath("services") },
  { title: "Galerie", href: pagePath("gallery") },
  { title: "Consultul oftalmologic regulat", href: `/blog/${BLOG_SLUG}` },
  { title: "Contact", href: "/contact" },
];

/** Meniul „services" din Croogo („Serviciile Noastre"). */
export const servicesMenu = [
  { title: "Examen Permis Auto", href: pagePath("examen-oftalmologic-pentru-permis-auto") },
  { title: "Consultații oftalmologice", href: pagePath("consultatii-oftalmologice") },
  { title: "Prescriere ochelari", href: pagePath("prescriere-ochelari") },
  { title: "Lentile de contact", href: pagePath("lentile-de-contact") },
];

/**
 * Un singur tip de consultație (confirmat de cabinet). Tipurile din Croogo (booking_types, „departamentele")
 * rămân doar în istoricul programărilor vechi.
 */
export const CONSULTATIE = "Consult oftalmologic";

/**
 * Medicii (Elements/home_appointment.ctp + Dr. Labib, adăugat de cabinet). Programările se fac pe medic:
 * fiecare are calendarul lui, cu intervale de 15 minute. `name` e și valoarea salvată în programare.
 */
export const doctors = [
  { name: "Dr. ANGHELACHE Daniela", specialization: "Oftalmologie" },
  { name: "Dr. BARBUCEANU Sorin", specialization: "Oftalmologie" },
  { name: "Dr. Popteanu Ioana Claudia", specialization: "Oftalmopediatrie" },
  { name: "Dr. Mahdi Labib", specialization: "Medic primar" },
];

/** Subiectele din formularul de contact (Nodes/promoted.ctp). */
export const contactSubjects = [
  { value: "Consultatie oftalmologica", label: "Consultație oftalmologică" },
  { value: "Prescriptie ochelari", label: "Prescripție ochelari" },
  { value: "Examen oftalmologic permis auto", label: "Examen oftalmologic permis auto" },
  { value: "Prescriptie lentile de contact", label: "Prescripție lentile de contact" },
  { value: "Tratamente oftalmologice", label: "Tratamente oftalmologice" },
  { value: "Afectiuni oculare", label: "Afecțiuni oculare" },
  { value: "Comenzi si livrari", label: "Comenzi și livrări" },
  { value: "Programare", label: "Programare" },
  { value: "Intrebari generale", label: "Întrebări generale" },
];

export const gallery = [
  { src: "/img/gallery/gallery-2.webp", alt: "Aparatură pentru examen oftalmologic în cabinetul Joy Optic" },
  { src: "/img/gallery/gallery-4.webp", alt: "Două colege din echipa Joy Optic, la birou" },
  { src: "/img/gallery/gallery-5.webp", alt: "Rame de ochelari expuse în magazinul Joy Optic din Câmpina" },
  { src: "/img/gallery/gallery-6.webp", alt: "Rame de ochelari de vedere Pulsar" },
];

/** Telefon românesc, ca în validarea formularelor vechi. */
export const phonePattern = /^(07[1-9]\d{7}|02\d{7}|03\d{7})$/;

/** Programul afișat (subsol, pagina de eroare, llms.txt); intervalele de programare: hoursFor, mai jos. */
export const program = [
  { zile: "Luni - Vineri:", ore: "09:00 - 17:00" },
  { zile: "Sâmbătă - Duminică:", ore: "Închis" },
];
export const WEEKEND_INCHIS = "Sâmbăta și duminica cabinetul este închis.";

/** O consultație durează 15 minute (confirmat de cabinet). */
export const SLOT_MINUTES = 15;

function slots(from: string, to: string): string[] {
  const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const out: string[] = [];
  for (let m = toMin(from); m + SLOT_MINUTES <= toMin(to); m += SLOT_MINUTES) {
    out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  }
  return out;
}

/**
 * Intervalele de programare ale zilei, din 15 în 15 minute, în programul cabinetului:
 * luni–vineri 09:00–17:00, sâmbătă și duminică închis (sâmbăta din 23.12.2026, cerut de cabinet).
 */
export function hoursFor(date: Date): string[] {
  const day = date.getDay();
  if (day === 0 || day === 6) return [];
  return slots("09:00", "17:00");
}
