// Perioadă în care cabinetul e închis (sărbători, concediu): în zilele acelea nu se mai pot face programări.
import { NextRequest, NextResponse } from "next/server";
import { requireAdminRequest } from "@/lib/admin/require-admin-request";
import { eDataValida } from "@/lib/closed-period";
import { connectDb } from "@/lib/db";
import { ClosedPeriod } from "@/lib/models";

export async function POST(request: NextRequest) {
  const auth = await requireAdminRequest(request);
  if (auth) return auth;

  const { de, pana, motiv } = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  if (!eDataValida(de) || !eDataValida(pana) || pana < de) {
    return NextResponse.json({ error: "perioada_invalida", message: "Alege prima și ultima zi închisă." }, { status: 400 });
  }
  await connectDb();
  if (await ClosedPeriod.exists({ from: { $lte: pana }, to: { $gte: de } })) {
    return NextResponse.json(
      { error: "suprapunere", message: "O parte din zile sunt deja închise. Șterge întâi perioada veche." },
      { status: 409 },
    );
  }
  const doc = await ClosedPeriod.create({ from: de, to: pana, reason: typeof motiv === "string" ? motiv.trim().slice(0, 100) : "" });
  return NextResponse.json({ ok: true, perioada: { id: String(doc._id), de: doc.from, pana: doc.to, motiv: doc.reason } });
}
