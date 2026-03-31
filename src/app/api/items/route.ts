import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") || "";
  const categoryId = searchParams.get("categoryId");

  const items = await prisma.item.findMany({
    where: {
      name: { contains: search },
      ...(categoryId ? { categoryId: Number(categoryId) } : {}),
    },
    include: { category: true, tags: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(items);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { name, description, categoryId, unit, currentStock, minStock, tags } =
    body;

  const item = await prisma.item.create({
    data: {
      name,
      description,
      categoryId: categoryId || null,
      unit: unit || "個",
      currentStock: Number(currentStock) || 0,
      minStock: Number(minStock) || 0,
      tags: {
        create: (tags || []).map((t: string) => ({ name: t })),
      },
    },
    include: { category: true, tags: true },
  });

  return NextResponse.json(item, { status: 201 });
}
