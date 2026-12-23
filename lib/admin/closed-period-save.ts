import { NextRequest, NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/admin/require-admin-request";
import { eDataValida } from "@/lib/closed-period";
import { connectDb } from "@/lib/db";
import { ClosedPeriod } from "@/lib/models";
import { doctors } from "@/lib/site";

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Adaugă o perioadă închisă sau, cu id, o modifică pe cea existentă. */
export async function salveazaPerioada(request: NextRequest, id?: string): Promise<NextResponse> {
  const auth = await requireAdminRequest(request);
  if (auth) return auth;

  const { medic: medicBrut, de, pana, titlu, mesaj } = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  if (!eDataValida(de) || !eDataValida(pana) || pana < de) {
    return NextResponse.json({ error: "perioada_invalida", message: "Alege prima și ultima zi închisă." }, { status: 400 });
  }
  const medic = text(medicBrut, 100);
  if (medic && !doctors.some((d) => d.name === medic)) {
    return NextResponse.json({ error: "medic_invalid", message: "Medicul ales nu există." }, { status: 400 });
  }
  await connectDb();
  if (await ClosedPeriod.exists({ from: { $lte: pana }, to: { $gte: de }, doctor: medic || { $in: ["", null] }, ...(id && { _id: { $ne: id } }) })) {
    return NextResponse.json({ error: "suprapunere", message: "O parte din zile sunt deja închise în altă perioadă." }, { status: 409 });
  }
  const date = { doctor: medic, from: de, to: pana, title: text(titlu, 60), message: medic ? "" : text(mesaj, 160) };
  const doc = id
    ? await ClosedPeriod.findByIdAndUpdate(id, { $set: date }, { returnDocument: "after" })
    : await ClosedPeriod.create(date);
  if (!doc) return NextResponse.json({ error: "negasita", message: "Perioada nu mai există." }, { status: 404 });
  return NextResponse.json({
    ok: true,
    perioada: { id: String(doc._id), medic: doc.doctor, de: doc.from, pana: doc.to, titlu: doc.title, mesaj: doc.message },
  });
}
