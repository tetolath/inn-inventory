import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { type, quantity, note } = body;

  if (!["IN", "OUT"].includes(type)) {
    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  }

  const qty = Number(quantity);
  if (!qty || qty <= 0) {
    return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });
  }

  const item = await prisma.item.findUnique({ where: { id: Number(id) } });
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const delta = type === "IN" ? qty : -qty;
  const newStock = item.currentStock + delta;

  const [movement, updatedItem] = await prisma.$transaction([
    prisma.stockMovement.create({
      data: { itemId: Number(id), type, quantity: qty, note },
    }),
    prisma.item.update({
      where: { id: Number(id) },
      data: { currentStock: newStock },
    }),
  ]);

  return NextResponse.json({ movement, item: updatedItem }, { status: 201 });
}
