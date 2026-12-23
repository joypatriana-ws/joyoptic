import { NextResponse } from "next/server";
import { perioadeInchise } from "@/lib/closed-days";

export const dynamic = "force-dynamic";

/** Perioadele în care cabinetul e închis sau lipsește un medic (fără motivul absenței), ca formularul să nu ofere zilele acelea. */
export async function GET() {
  const perioade = (await perioadeInchise()).map(({ medic, de, pana, titlu, mesaj }) =>
    medic ? { medic, de, pana, titlu: "", mesaj: "" } : { medic, de, pana, titlu, mesaj },
  );
  return NextResponse.json({ perioade }, { headers: { "Cache-Control": "no-store" } });
}
