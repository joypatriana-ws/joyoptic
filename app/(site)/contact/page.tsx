import type { Metadata } from "next";
import { Contact } from "@/components/theme/contact";
import { seoFor } from "@/lib/seo";

export const metadata: Metadata = { ...seoFor("/contact", { title: "Contact" }), alternates: { canonical: "/contact" } };

/** Contacts/view.ctp */
export default function ContactPage() {
  return <Contact h1 />;
}
