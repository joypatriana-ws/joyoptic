"use client";

// „Zile închise": prima și ultima zi se aleg direct în calendar; zilele acelea nu se mai pot rezerva.

import { useState } from "react";
import { CalendarOff, ChevronLeft, ChevronRight, Phone, Plus, Trash2, X } from "lucide-react";
import { Select } from "@/components/custom-select";
import { inchisDe, perioadaText, urarePropusa, type PerioadaInchisa } from "@/lib/closed-period";
import { doctors } from "@/lib/site";
import type { Programare } from "./ProgramariClient";

const CABINET = "cabinet";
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
  // gol = tot cabinetul; altfel medicul care lipsește
  const [medic, setMedic] = useState("");
  const [titlu, setTitlu] = useState("");
  const [mesaj, setMesaj] = useState("");
  // perioada care se modifică; null = una nouă
  const [editata, setEditata] = useState<string | null>(null);
  const [lucreaza, setLucreaza] = useState(false);
  const [eroare, setEroare] = useState<string | null>(null);

  const capat = pana || de;
  const afectate = de
    ? programari
        .filter((p) => !p.anulata && (!medic || p.medic === medic) && p.data >= de && p.data <= capat)
        .sort((a, b) => `${a.data} ${a.ora}`.localeCompare(`${b.data} ${b.ora}`))
    : [];
  const viitoare = perioade.filter((p) => p.pana >= aziCheie);
  const selectata = perioade.find((p) => p.id === editata);
  const celelalte = perioade.filter((p) => p.id !== editata);
  const blocate = celelalte.filter((p) => p.medic === medic);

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

  function schimbaTitlul(t: string) {
    // urarea urmează titlul doar cât timp n-a fost scrisă de mână
    if (mesaj === urarePropusa(titlu)) setMesaj(urarePropusa(t));
    setTitlu(t);
  }

  function goleste() {
    setEditata(null);
    setMedic("");
    setDe("");
    setPana("");
    setTitlu("");
    setMesaj("");
  }

  function modifica(p: PerioadaInchisa) {
    setEroare(null);
    setEditata(p.id);
    setMedic(p.medic);
    setDe(p.de);
    setPana(p.pana);
    setTitlu(p.titlu);
    setMesaj(p.mesaj || urarePropusa(p.titlu));
    const luniDe = new Date(`${p.de < aziCheie ? aziCheie : p.de}T12:00:00`);
    setLuna(new Date(luniDe.getFullYear(), luniDe.getMonth(), 1));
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
    const d = await cere(editata ? `/api/admin/zile-inchise/${editata}` : "/api/admin/zile-inchise", {
      method: editata ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ medic, de, pana: capat, titlu, mesaj }),
    });
    if (!d?.perioada) return;
    onSchimba([...celelalte, d.perioada].sort((a, b) => a.de.localeCompare(b.de)));
    goleste();
  }

  async function redeschide(p: PerioadaInchisa) {
    if (!(await cere(`/api/admin/zile-inchise/${p.id}`, { method: "DELETE" }))) return;
    onSchimba(perioade.filter((x) => x.id !== p.id));
    if (editata === p.id) goleste();
  }

  const sageata = "rounded p-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 disabled:opacity-25";

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 sm:p-8" onClick={onInchide} role="presentation">
      <div className="w-full max-w-3xl rounded-xl bg-white shadow-xl" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Zile închise">
        <div className="flex items-start justify-between gap-4 border-b border-gray-100 p-5">
          <div>
            <h2 className="m-0 text-base font-semibold text-gray-900">Zile închise</h2>
            <div className="mt-0.5 text-sm text-gray-500">În zilele acestea nu se pot face programări.</div>
          </div>
          <button type="button" onClick={onInchide} className="rounded p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700" aria-label="Închide fereastra">
            <X size={18} />
          </button>
        </div>

        <div className="sm:grid sm:grid-cols-[1fr_17rem]">
        <div className="p-5">
          <div className="mb-4">
            <span className="block text-xs font-medium text-gray-600">Cine</span>
            <Select
              name="cine"
              value={medic || CABINET}
              onChange={(v) => setMedic(v === CABINET ? "" : v)}
              placeholder="Tot cabinetul"
              options={[{ value: CABINET, label: "Tot cabinetul" }, ...doctors.map((d) => ({ value: d.name, label: d.name }))]}
              buttonClassName="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 outline-none focus:border-accent"
            />
          </div>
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
              const inchisa = Boolean(blocate.find((p) => p.de <= zi && zi <= p.pana));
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
              medic ? "Alege prima zi în care lipsește." : "Alege prima zi închisă."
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
            <span className="block text-xs font-medium text-gray-600">{medic ? "Motiv (nu apare pe site)" : "Titlu"}</span>
            <input
              value={titlu}
              onChange={(e) => schimbaTitlul(e.target.value)}
              maxLength={60}
              placeholder={medic ? "ex. Concediu" : "ex. Crăciun"}
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 outline-none focus:border-accent"
            />
          </label>

          {!medic && (
          <label className="mt-3 block">
            <span className="block text-xs font-medium text-gray-600">Mesaj pentru pacienți</span>
            <input
              value={mesaj}
              onChange={(e) => setMesaj(e.target.value)}
              maxLength={160}
              placeholder="ex. Joy Optic vă urează Crăciun fericit!"
              className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 outline-none focus:border-accent"
            />
          </label>
          )}

          {de && !medic && (
            <div className="mt-3 rounded-lg border border-dashed border-gray-300 px-3 py-2">
              <div className="text-[11px] font-medium text-gray-400">Pe site</div>
              <div className="mt-0.5 text-[13px] text-gray-600">{inchisDe(titlu)}</div>
              {mesaj.trim() && <div className="text-[13px] font-semibold text-heading">{mesaj}</div>}
            </div>
          )}

          {eroare && <div className="mt-3 rounded bg-red-50 px-3 py-2 text-xs text-red-700">{eroare}</div>}

          <button
            type="button"
            disabled={!de || lucreaza}
            onClick={salveaza}
            className="mt-4 w-full rounded-lg bg-accent px-3.5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#218838] disabled:opacity-40"
          >
            {lucreaza ? "Se salvează…" : editata ? "Salvează" : medic ? "Salvează absența" : pana && pana !== de ? "Închide zilele alese" : "Închide ziua aleasă"}
          </button>
          {selectata && (
            <button
              type="button"
              disabled={lucreaza}
              onClick={() => redeschide(selectata)}
              className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 disabled:opacity-40"
            >
              <Trash2 size={13} /> {selectata.medic ? "Șterge absența" : "Redeschide zilele"}
            </button>
          )}
        </div>

        {/* perioadele puse deja: apeși pe una și se încarcă în stânga */}
        <div className="border-t border-gray-100 bg-gray-50 p-5 sm:rounded-br-xl sm:border-t-0 sm:border-l">
          <button
            type="button"
            aria-pressed={!editata}
            disabled={lucreaza}
            onClick={() => {
              setEroare(null);
              goleste();
            }}
            className={`flex w-full items-center gap-2 rounded-lg border border-dashed px-3 py-2.5 text-left text-sm font-medium transition-colors ${
              editata ? "border-gray-300 text-gray-600 hover:border-accent hover:text-[#1e7e34]" : "border-accent bg-accent/5 text-[#1e7e34]"
            }`}
          >
            <Plus size={15} className="shrink-0" /> Perioadă nouă
          </button>
          <ul className="m-0 mt-2 list-none space-y-2 p-0 sm:max-h-[32rem] sm:overflow-y-auto">
            {viitoare.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={editata === p.id}
                  disabled={lucreaza}
                  onClick={() => modifica(p)}
                  className={`flex w-full items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    editata === p.id ? "border-accent bg-accent/5" : "border-gray-200 bg-white hover:border-gray-400"
                  }`}
                >
                  <CalendarOff size={16} className="shrink-0 text-gray-500" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-gray-900">{p.medic || p.titlu || "Închis"}</span>
                    <span className="block text-xs text-gray-500">{perioadaText(p)}</span>
                    {p.medic && <span className="block truncate text-xs text-gray-500">{p.titlu || "Lipsește"}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        </div>
      </div>
    </div>
  );
}
