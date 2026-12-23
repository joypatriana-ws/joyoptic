/** O perioadă în care cabinetul e închis (sărbători, concediu). Zile întregi, „YYYY-MM-DD", capetele incluse. */
export type PerioadaInchisa = { id: string; de: string; pana: string; motiv: string };

export const perioadaZilei = <T extends { de: string; pana: string }>(perioade: T[], data: string): T | undefined =>
  perioade.find((p) => p.de <= data && data <= p.pana);

/** „24 decembrie – 2 ianuarie" sau „1 decembrie" */
export function perioadaText({ de, pana }: { de: string; pana: string }): string {
  const zi = (s: string) => new Date(`${s}T12:00:00`).toLocaleDateString("ro-RO", { day: "numeric", month: "long" });
  return de === pana ? zi(de) : `${zi(de)} – ${zi(pana)}`;
}

/** „YYYY-MM-DD" care există în calendar (nu 2026-02-31) */
export function eDataValida(s: unknown): s is string {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}
