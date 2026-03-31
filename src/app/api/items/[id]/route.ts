import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const item = await prisma.item.findUnique({
    where: { id: Number(id) },
    include: {
      category: true,
      tags: true,
      movements: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(item);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const { name, description, categoryId, unit, currentStock, minStock, tags } =
    body;

  await prisma.tag.deleteMany({ where: { itemId: Number(id) } });

  const item = await prisma.item.update({
    where: { id: Number(id) },
    data: {
      name,
      description,
      categoryId: categoryId || null,
      unit,
      currentStock: Number(currentStock),
      minStock: Number(minStock),
      tags: {
        create: (tags || []).map((t: string) => ({ name: t })),
      },
    },
    include: { category: true, tags: true },
  });

  return NextResponse.json(item);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.item.delete({ where: { id: Number(id) } });
  return NextResponse.json({ success: true });
}
