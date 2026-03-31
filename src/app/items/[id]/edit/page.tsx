import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ItemForm from "@/components/ItemForm";

export default async function EditItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [item, categories] = await Promise.all([
    prisma.item.findUnique({
      where: { id: Number(id) },
      include: { tags: true },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!item) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">備品を編集</h1>
      <ItemForm
        categories={categories}
        itemId={item.id}
        defaultValues={{
          name: item.name,
          description: item.description || "",
          categoryId: item.categoryId,
          unit: item.unit,
          currentStock: item.currentStock,
          minStock: item.minStock,
          tags: item.tags.map((t: { name: string }) => t.name),
        }}
      />
    </div>
  );
}
