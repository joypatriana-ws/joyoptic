import type { Metadata } from "next";
import { Appointment } from "@/components/theme/appointment";
import { Contact } from "@/components/theme/contact";
import { Gallery } from "@/components/theme/gallery";
import { NodeBody } from "@/components/theme/node-body";
import { SpecialOffers } from "@/components/theme/special-offers";
import { getOffers, isBlockActive, listPromotedPages } from "@/lib/content";
import { heroWithTitle } from "@/lib/h1";
import { businessJsonLd, HOME_H1 } from "@/lib/seo";

export const revalidate = 300;

// titlul și descrierea: cele implicite din app/layout.tsx
export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Nodes/promoted.ctp: hero, paginile promovate în ordine, blocurile din region1 (oferte), apoi contactul. */
export default async function Home() {
  const [pages, offersActive] = await Promise.all([listPromotedPages(), isBlockActive("special-offers")]);
  const offers = offersActive ? await getOffers() : [];
  const hero = pages.find((p) => p.legacySlug === "hero");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: businessJsonLd() }} />
      {hero && <NodeBody html={heroWithTitle(hero.bodyHtml, HOME_H1)} />}
      {pages
        .filter((p) => p.legacySlug !== "hero")
        .map((p) =>
          p.legacySlug === "gallery" ? (
            <Gallery key={p.slug} />
          ) : p.legacySlug === "appointment" ? (
            <Appointment key={p.slug} />
          ) : (
            <NodeBody key={p.slug} html={p.bodyHtml} />
          ),
        )}
      {offersActive && <SpecialOffers offers={offers} />}
      <Contact />
    </>
  );
}
