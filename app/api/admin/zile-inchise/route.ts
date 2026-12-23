// Perioadă în care cabinetul e închis (sărbători, concediu): în zilele acelea nu se mai pot face programări.
import { NextRequest } from "next/server";
import { salveazaPerioada } from "@/lib/admin/closed-period-save";

export async function POST(request: NextRequest) {
  return salveazaPerioada(request);
}
