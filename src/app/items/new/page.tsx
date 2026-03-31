import { prisma } from "@/lib/prisma";
import ItemForm from "@/components/ItemForm";

export default async function NewItemPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">備品を登録</h1>
      <ItemForm categories={categories} />
    </div>
  );
}
