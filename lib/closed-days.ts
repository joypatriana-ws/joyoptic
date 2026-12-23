import { bucharestParts } from "./admin/bookings";
import type { PerioadaInchisa } from "./closed-period";
import { connectDb } from "./db";
import { ClosedPeriod } from "./models";

/** Perioadele închise care nu s-au terminat încă (sau toate), în ordine. */
export async function perioadeInchise({ toate = false } = {}): Promise<PerioadaInchisa[]> {
  await connectDb();
  const docs = await ClosedPeriod.find(toate ? {} : { to: { $gte: bucharestParts(new Date()).data } })
    .sort({ from: 1 })
    .lean();
  return docs.map((d) => ({ id: String(d._id), medic: d.doctor ?? "", de: d.from, pana: d.to, titlu: d.title ?? "", mesaj: d.message ?? "" }));
}

/** E cabinetul închis sau lipsește medicul în ziua asta? (verificarea de pe server, la orice programare) */
export async function eZiInchisa(data: string, medic: string): Promise<boolean> {
  await connectDb();
  return Boolean(await ClosedPeriod.exists({ from: { $lte: data }, to: { $gte: data }, doctor: { $in: ["", null, medic] } }));
}
