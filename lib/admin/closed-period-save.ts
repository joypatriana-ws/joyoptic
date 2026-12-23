import { NextRequest, NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/admin/require-admin-request";
import { eDataValida } from "@/lib/closed-period";
import { connectDb } from "@/lib/db";
import { ClosedPeriod } from "@/lib/models";

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Adaugă o perioadă închisă sau, cu id, o modifică pe cea existentă. */
export async function salveazaPerioada(request: NextRequest, id?: string): Promise<NextResponse> {
  const auth = await requireAdminRequest(request);
  if (auth) return auth;

  const { de, pana, titlu, mesaj } = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  if (!eDataValida(de) || !eDataValida(pana) || pana < de) {
    return NextResponse.json({ error: "perioada_invalida", message: "Alege prima și ultima zi închisă." }, { status: 400 });
  }
  await connectDb();
  if (await ClosedPeriod.exists({ from: { $lte: pana }, to: { $gte: de }, ...(id && { _id: { $ne: id } }) })) {
    return NextResponse.json({ error: "suprapunere", message: "O parte din zile sunt deja închise în altă perioadă." }, { status: 409 });
  }
  const date = { from: de, to: pana, title: text(titlu, 60), message: text(mesaj, 160) };
  const doc = id
    ? await ClosedPeriod.findByIdAndUpdate(id, { $set: date }, { returnDocument: "after" })
    : await ClosedPeriod.create(date);
  if (!doc) return NextResponse.json({ error: "negasita", message: "Perioada nu mai există." }, { status: 404 });
  return NextResponse.json({
    ok: true,
    perioada: { id: String(doc._id), de: doc.from, pana: doc.to, titlu: doc.title, mesaj: doc.message },
  });
}
