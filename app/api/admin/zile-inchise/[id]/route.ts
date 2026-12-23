import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { salveazaPerioada } from "@/lib/admin/closed-period-save";
import { requireAdminRequest } from "@/lib/admin/require-admin-request";
import { connectDb } from "@/lib/db";
import { ClosedPeriod } from "@/lib/models";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "negasita" }, { status: 404 });
  return salveazaPerioada(request, id);
}

/** Redeschide zilele: șterge perioada închisă. */
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminRequest(request);
  if (auth) return auth;

  const { id } = await params;
  if (!isValidObjectId(id)) return NextResponse.json({ error: "negasita" }, { status: 404 });
  await connectDb();
  await ClosedPeriod.deleteOne({ _id: id });
  return NextResponse.json({ ok: true });
}
