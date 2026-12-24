/** O perioadă în care cabinetul e închis (medic gol) sau lipsește un medic. Zile întregi, „YYYY-MM-DD", capetele incluse. */
export type PerioadaInchisa = { id: string; medic: string; de: string; pana: string; titlu: string; mesaj: string };

/** Perioada care închide ziua: a cabinetului și, dacă e dat, a medicului. */
export const perioadaZilei = <T extends { medic: string; de: string; pana: string }>(perioade: T[], data: string, medic = ""): T | undefined =>
  perioade.find((p) => (!p.medic || p.medic === medic) && p.de <= data && data <= p.pana);

/** De la atâtea zile de absență rămase, medicul nu se mai poate alege la programare. */
const ZILE_DEZACTIVAT = 14;

/** Absența de azi a unui medic: când revine și dacă e destul de lungă ca să fie dezactivat în listă. */
export function absentaMedic(perioade: { medic: string; de: string; pana: string }[], medic: string, azi: string) {
  const p = perioade.find((x) => x.medic === medic && x.de <= azi && azi <= x.pana);
  if (!p) return null;
  const revine = new Date(`${p.pana}T12:00:00`);
  revine.setDate(revine.getDate() + 1);
  const ramase = Math.round((revine.getTime() - new Date(`${azi}T12:00:00`).getTime()) / 86_400_000);
  return { text: `revine pe ${revine.toLocaleDateString("ro-RO", { day: "numeric", month: "long" })}`, dezactivat: ramase >= ZILE_DEZACTIVAT };
}

/** „24 decembrie – 2 ianuarie" sau „1 decembrie" */
export function perioadaText({ de, pana }: { de: string; pana: string }): string {
  const zi = (s: string) => new Date(`${s}T12:00:00`).toLocaleDateString("ro-RO", { day: "numeric", month: "long" });
  return de === pana ? zi(de) : `${zi(de)} – ${zi(pana)}`;
}

/** Textul de pe site: „Cabinetul este închis de Crăciun." („ǎ" cu căciulă ascuțită, scris de unele tastaturi, devine „ă") */
export const inchisDe = (titlu: string) => {
  const t = titlu.trim().replace(/ǎ/g, "ă").replace(/Ǎ/g, "Ă");
  return `Cabinetul este închis${t ? ` de ${t}` : ""}.`;
};

/** Urarea propusă după titlu (se poate schimba); la alte titluri rămâne goală. */
export function urarePropusa(titlu: string): string {
  const t = titlu.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (/craciun/.test(t)) return "Joy Optic vă urează Crăciun fericit!";
  if (/pas[th]/.test(t)) return "Joy Optic vă urează Paște fericit!";
  if (/an(ul)? nou|revelion/.test(t)) return "Joy Optic vă urează un An Nou fericit!";
  return "";
}

/** „YYYY-MM-DD" care există în calendar (nu 2026-02-31) */
export function eDataValida(s: unknown): s is string {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}
