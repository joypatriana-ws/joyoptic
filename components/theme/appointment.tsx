"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { rowClasses, sectionClasses } from "@/lib/theme-classes.mjs";
import { absentaMedic, inchisDe, perioadaZilei } from "@/lib/closed-period";
import { doctors, hoursFor, phonePattern } from "@/lib/site";
import { sectionId } from "@/lib/slugs.mjs";
import { Select } from "@/components/custom-select";
import { DateTimePicker } from "@/components/date-time-picker";
import { SectionTitle } from "./section-title";
import {
  appointmentField,
  formError,
  formLoading,
  formSent,
  validated,
} from "./form-classes";

type Status = { kind: "idle" } | { kind: "loading" } | { kind: "sent" } | { kind: "error"; message: string };

const SENT = "Programarea a fost trimisă cu succes! Te vom contacta pentru confirmare.";

const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** <section id={sectionId("appointment")} class="appointment section"> din Elements/home_appointment.ctp */
export function Appointment({ h1 = false }: { h1?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [validatedForm, setValidatedForm] = useState(false);
  const [cand, setCand] = useState({ date: "", hour: "" });
  const [doctor, setDoctor] = useState("");

  // zilele închise din admin (sărbători, concediu); serverul le verifică oricum la trimitere
  const [inchise, setInchise] = useState<{ medic: string; de: string; pana: string; titlu: string; mesaj: string }[]>([]);
  const citesteInchise = useCallback(
    () =>
      fetch("/api/programare/inchis")
        .then((r) => r.json())
        .then((d: { perioade?: { medic: string; de: string; pana: string; titlu: string; mesaj: string }[] }) => setInchise(d.perioade ?? []))
        .catch(() => {}),
    [],
  );
  useEffect(() => {
    void citesteInchise();
  }, [citesteInchise]);
  const closedNote = useCallback(
    (data: string) => {
      const p = perioadaZilei(inchise, data);
      return p ? { text: inchisDe(p.titlu), mesaj: p.mesaj } : null;
    },
    [inchise],
  );

  // cât ziua de azi e într-o perioadă închisă, urarea se vede din prima, deasupra formularului (Marius, 24.12.2026)
  const notaAzi = closedNote(todayIso());

  /** Intervalele de program ale zilei; azi, doar cele care n-au trecut (ora României). */
  const slotsFor = useCallback((date: string) => {
    if (perioadaZilei(inchise, date, doctor)) return [];
    const acum = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Bucharest", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());
    return hoursFor(new Date(`${date}T12:00:00`)).filter((h) => !(date === todayIso() && h <= acum));
  }, [inchise, doctor]);

  /** Intervalele deja ocupate (doar orele, fără date despre pacienți). */
  // fiecare medic are programările lui, deci orele ocupate se cer pentru medicul ales
  const takenFor = useCallback(
    (date: string) =>
      fetch(`/api/programare/ocupate?data=${date}&medic=${encodeURIComponent(doctor)}`)
        .then((r) => r.json())
        .then((d: { ocupate?: string[] }) => d.ocupate ?? []),
    [doctor],
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus({ kind: "loading" });

    const phone = form.elements.namedItem("phone") as HTMLInputElement;
    phone.setCustomValidity(phonePattern.test(phone.value.trim()) ? "" : "Număr de telefon invalid");

    if (!form.checkValidity()) {
      setValidatedForm(true);
      setStatus({ kind: "idle" });
      return;
    }

    try {
      const res = await fetch("/api/programare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({ kind: "error", message: data.message || "A apărut o eroare. Încearcă din nou." });
        // intervalul a fost luat între timp: golim ora, ca pacientul să aleagă alta (pickerul recitește orele ocupate)
        if (res.status === 409) {
          setCand((c) => ({ ...c, hour: "" }));
          void citesteInchise();
        }
        return;
      }
      setStatus({ kind: "sent" });
      form.reset();
      setCand({ date: "", hour: "" });
      setDoctor("");
      setValidatedForm(false);
      setTimeout(() => setStatus((s) => (s.kind === "sent" ? { kind: "idle" } : s)), 5000);
    } catch {
      setStatus({ kind: "error", message: "Eroare de conexiune. Încearcă din nou." });
    }
  }

  const field = `${appointmentField} h-11 ${validated}`;
  // select-urile proprii: același stil ca inputurile, iar eroarea vine de la inputul ascuns (peer)
  const select = `${appointmentField} h-11 group-data-validated/form:peer-invalid:border-[#dc3545] group-data-validated/form:peer-valid:border-[#198754]`;

  return (
    <section id={sectionId("appointment")} className={sectionClasses()}>
      <SectionTitle
        h1={h1}
        title="Programează-te la Joy Optic"
        text="Completează formularul de mai jos și un reprezentant Joy Optic te va contacta pentru confirmare."
      />

      <div className="container-bs" data-aos="fade-up" data-aos-delay="100">
        {notaAzi && (
          <div role="status" className="mb-8 border border-accent/30 bg-accent/5 px-5 py-4 text-center">
            {notaAzi.mesaj && <p className="mb-1 font-heading text-[20px] leading-snug font-semibold text-heading">{notaAzi.mesaj}</p>}
            <p className="mb-0 text-[16px] text-default">{notaAzi.text}</p>
          </div>
        )}
        <form
          id="appointment-form"
          noValidate
          onSubmit={onSubmit}
          data-validated={validatedForm || undefined}
          className="group/form w-full"
        >
          <div className={rowClasses()}>
            <div className="pb-2 md:w-1/3">
              <input name="name" type="text" placeholder="Numele complet" required className={field} />
            </div>
            <div className="mt-4 pb-2 md:mt-0 md:w-1/3">
              <input name="email" type="email" placeholder="Adresa de email" required className={field} />
            </div>
            <div className="mt-4 pb-2 md:mt-0 md:w-1/3">
              <input
                name="phone"
                type="tel"
                placeholder="Numărul de telefon"
                required
                pattern="^(07[1-9]\d{7}|02\d{7}|03\d{7})"
                onInput={(e) => e.currentTarget.setCustomValidity("")}
                className={field}
              />
            </div>
          </div>

          <div className={rowClasses()}>

            <div className="mt-4 pb-2 md:w-1/2">
              <Select
                name="doctor"
                required
                value={doctor}
                onChange={(v) => {
                  setDoctor(v);
                  // ora aleasă era liberă la alt medic: se alege din nou
                  if (v !== doctor) setCand((c) => ({ date: c.date && perioadaZilei(inchise, c.date, v) ? "" : c.date, hour: "" }));
                }}
                placeholder="Selectează medicul"
                options={doctors.map((d) => {
                  // medicul care lipsește azi: scrie când revine; la o absență lungă nu se mai poate alege
                  const absenta = absentaMedic(inchise, d.name, todayIso());
                  return { value: d.name, label: `${d.name} - ${d.specialization}`, note: absenta?.text, disabled: absenta?.dezactivat };
                })}
                buttonClassName={select}
              />
            </div>
            <div className="mt-4 pb-2 md:w-1/2">
              {/* data și ora într-un singur câmp; orele libere depind de medic, deci se aleg după el */}
              <DateTimePicker
                required
                value={cand}
                onChange={setCand}
                slotsFor={slotsFor}
                takenFor={takenFor}
                closedNote={closedNote}
                disabled={!doctor}
                disabledText="Alege întâi medicul"
                buttonClassName={select}
              />
            </div>


            <div className="mt-4 pb-2">
              <textarea name="message" placeholder="Mesaj (Opțional)" rows={5} className={`${appointmentField} ${validated}`} />
            </div>
          </div>

          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

          <div className="mt-4" aria-live="polite">
            {status.kind === "loading" && <div className={formLoading}>Se procesează...</div>}
            {status.kind === "error" && <div className={formError}>{status.message}</div>}
            {status.kind === "sent" && <div className={formSent}>{SENT}</div>}
          </div>

          <div className="text-center">
            <button
              type="submit"
              disabled={status.kind === "loading"}
              className="inline-block rounded-[50px] border-0 bg-accent px-[35px] py-2.5 text-[16px] leading-normal text-white transition duration-400 hover:bg-[color-mix(in_srgb,var(--color-accent)_90%,white_15%)] disabled:opacity-65"
            >
              Programează-te
            </button>
            {/* informare, nu bifă: temeiul e cererea pacientului (programarea), docs/consent/README.md §6 */}
            <p className="mt-3 mb-0 text-[13px] text-default/60">
              Datele le folosim doar pentru programare și pentru a te contacta în legătură cu ea. Detalii în{" "}
              <Link href="/politica-de-confidentialitate" className="underline underline-offset-2">
                Politica de confidențialitate
              </Link>
              .
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
