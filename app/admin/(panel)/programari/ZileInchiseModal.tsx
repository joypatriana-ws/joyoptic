"use client";

// „Zile închise": prima și ultima zi se aleg direct în calendar; zilele acelea nu se mai pot rezerva.

import { useState } from "react";
import { CalendarOff, ChevronLeft, ChevronRight, Phone, Trash2, X } from "lucide-react";
import { perioadaText, perioadaZilei, type PerioadaInchisa } from "@/lib/closed-period";
import type { Programare } from "./ProgramariClient";

const ZILE = ["Lu", "Ma", "Mi", "Jo", "Vi", "Sâ", "Du"];
const cheie = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function ZileInchiseModal({
  perioade,
  programari,
  onSchimba,
  onInchide,
}: {
  perioade: PerioadaInchisa[];
  programari: Programare[];
  onSchimba: (p: PerioadaInchisa[]) => void;
  onInchide: () => void;
}) {
  const azi = new Date();
  const aziCheie = cheie(azi);
  const [luna, setLuna] = useState(() => new Date(azi.getFullYear(), azi.getMonth(), 1));
  const [de, setDe] = useState("");
  const [pana, setPana] = useState("");
  const [motiv, setMotiv] = useState("");
  const [lucreaza, setLucreaza] = useState(false);
  const [eroare, setEroare] = useState<string | null>(null);

  const capat = pana || de;
  const afectate = de
    ? programari
        .filter((p) => !p.anulata && p.data >= de && p.data <= capat)
        .sort((a, b) => `${a.data} ${a.ora}`.localeCompare(`${b.data} ${b.ora}`))
    : [];
  const viitoare = perioade.filter((p) => p.pana >= aziCheie);

  const offset = (luna.getDay() + 6) % 7;
  const nrZile = new Date(luna.getFullYear(), luna.getMonth() + 1, 0).getDate();

  function alege(zi: string) {
    setEroare(null);
    // primul click = prima zi, al doilea = ultima; al treilea o ia de la capăt
    if (!de || pana || zi < de) {
      setDe(zi);
      setPana("");
    } else {
      setPana(zi);
    }
  }

  async function cere(url: string, init: RequestInit): Promise<{ perioada?: PerioadaInchisa } | null> {
    setLucreaza(true);
    setEroare(null);
    try {
      const r = await fetch(url, init);
      const d = (await r.json()) as { message?: string; perioada?: PerioadaInchisa };
      if (r.ok) return d;
      setEroare(d.message ?? "Nu s-a putut salva.");
    } catch {
      setEroare("Nu s-a putut salva. Încearcă din nou.");
    } finally {
      setLucreaza(false);
    }
    return null;
  }

  async function salveaza() {
    const d = await cere("/api/admin/zile-inchise", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ de, pana: capat, motiv }),
    });
    if (!d?.perioada) return;
    onSchimba([...perioade, d.perioada].sort((a, b) => a.de.localeCompare(b.de)));
    setDe("");
    setPana("");
    setMotiv("");
  }

  async function redeschide(p: PerioadaInchisa) {
    if (await cere(`/api/admin/zile-inchise/${p.id}`, { method: "DELETE" })) onSchimba(perioade.filter((x) => x.id !== p.id));
  }

  const sageata = "rounded p-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 disabled:opacity-25";

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 sm:p-8" onClick={onInchide} role="presentation">
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Zile închise">
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 p-5">
          <div>
            <h2 className="m-0 text-base font-semibold text-gray-900">Zile închise</h2>
            <div className="mt-0.5 text-sm text-gray-500">În zilele acestea nu se pot face programări.</div>
          </div>
          <button type="button" onClick={onInchide} className="rounded p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700" aria-label="Închide fereastra">
            <X size={18} />
          </button>
        </div>

        {viitoare.length > 0 && (
          <ul className="m-0 list-none space-y-2 border-b border-gray-100 p-5">
            {viitoare.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-lg bg-gray-100 px-3 py-2">
                <CalendarOff size={16} className="shrink-0 text-gray-500" />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-gray-900">{perioadaText(p)}</div>
                  {p.motiv && <div className="truncate text-xs text-gray-500">{p.motiv}</div>}
                </div>
                <button
                  type="button"
                  disabled={lucreaza}
                  onClick={() => redeschide(p)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 disabled:opacity-40"
                >
                  <Trash2 size={13} /> Redeschide
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <button type="button" className={sageata} disabled={luna <= azi} onClick={() => setLuna(new Date(luna.getFullYear(), luna.getMonth() - 1, 1))} aria-label="Luna anterioară">
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm font-semibold text-gray-900 first-letter:uppercase">
              {luna.toLocaleDateString("ro-RO", { month: "long", year: "numeric" })}
            </span>
            <button type="button" className={sageata} onClick={() => setLuna(new Date(luna.getFullYear(), luna.getMonth() + 1, 1))} aria-label="Luna următoare">
              <ChevronRight size={16} />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-y-1 text-center">
            {ZILE.map((z) => (
              <span key={z} className="py-1 text-[11px] font-semibold text-gray-400">
                {z}
              </span>
            ))}
            {Array.from({ length: offset }, (_, i) => (
              <span key={`gol-${i}`} />
            ))}
            {Array.from({ length: nrZile }, (_, i) => {
              const zi = cheie(new Date(luna.getFullYear(), luna.getMonth(), i + 1));
              const inchisa = Boolean(perioadaZilei(perioade, zi));
              const margine = zi === de || zi === capat;
              const intre = Boolean(de) && zi > de && zi < capat;
              return (
                <button
                  key={zi}
                  type="button"
                  disabled={zi < aziCheie || inchisa}
                  aria-pressed={margine || intre}
                  onClick={() => alege(zi)}
                  title={inchisa ? "Deja închisă" : undefined}
                  className={`h-10 text-sm transition-colors ${
                    margine
                      ? "rounded-md bg-heading font-semibold text-white"
                      : intre
                        ? "bg-gray-200 text-gray-900"
                        : inchisa
                          ? "cursor-not-allowed bg-gray-100 text-gray-400 line-through"
                          : zi < aziCheie
                            ? "cursor-not-allowed text-gray-300"
                            : "rounded-md text-gray-800 hover:bg-gray-100"
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-3 text-sm text-gray-600" aria-live="polite">
            {!de ? (
              "Alege prima zi închisă."
            ) : (
              <>
                <strong className="font-semibold text-gray-900">{perioadaText({ de, pana: capat })}</strong>
                {!pana && " · alege și ultima zi, dacă sunt mai multe."}
              </>
            )}
          </div>

          {afectate.length > 0 && (
            <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <strong className="font-semibold">
                {afectate.length === 1 ? "Ai deja o programare" : `Ai deja ${afectate.length} programări`} în zilele astea.
              </strong>{" "}
              {afectate.length === 1 ? "Nu se anulează singură" : "Nu se anulează singure"}; sună pacienții:
              <ul className="m-0 mt-2 max-h-32 list-none space-y-1 overflow-y-auto p-0">
                {afectate.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center gap-x-2">
                    <span>
                      {perioadaText({ de: p.data, pana: p.data })}, {p.ora} · {p.nume}
                    </span>
                    {p.telefon && (
                      <a href={`tel:${p.telefon}`} className="inline-flex items-center gap-1 font-medium underline">
                        <Phone size={11} /> {p.telefon}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <label className="mt-3 block">
            <span className="block text-xs font-medium text-gray-600">Motiv (îl vezi doar tu)</span>
            <input
              value={motiv}
              onChange={(e) => setMotiv(e.target.value)}
              maxLength={100}
              placeholder="ex. Sărbători"
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 outline-none focus:border-accent"
            />
          </label>

          {eroare && <div className="mt-3 rounded bg-red-50 px-3 py-2 text-xs text-red-700">{eroare}</div>}

          <button
            type="button"
            disabled={!de || lucreaza}
            onClick={salveaza}
            className="mt-4 w-full rounded-lg bg-accent px-3.5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#218838] disabled:opacity-40"
          >
            {lucreaza ? "Se salvează…" : pana && pana !== de ? "Închide zilele alese" : "Închide ziua aleasă"}
          </button>
        </div>
      </div>
    </div>
  );
}
