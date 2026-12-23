import { NextResponse } from "next/server";
import { perioadeInchise } from "@/lib/closed-days";

export const dynamic = "force-dynamic";

/** Perioadele în care cabinetul e închis, ca formularul să nu ofere zilele acelea. */
export async function GET() {
  const perioade = (await perioadeInchise()).map(({ de, pana, titlu, mesaj }) => ({ de, pana, titlu, mesaj }));
  return NextResponse.json({ perioade }, { headers: { "Cache-Control": "no-store" } });
}
