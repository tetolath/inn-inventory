import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import StockBadge from "@/components/StockBadge";
import MovementForm from "@/components/MovementForm";
import DeleteItemButton from "@/components/DeleteItemButton";

export const dynamic = "force-dynamic";

export default async function ItemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await prisma.item.findUnique({
    where: { id: Number(id) },
    include: {
      category: true,
      tags: true,
      movements: { orderBy: { createdAt: "desc" }, take: 50 },
    },
  });

  if (!item) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/items" className="text-gray-400 hover:text-gray-600 text-sm">
            ← 備品一覧
          </Link>
          {item.category && (
            <span
              className="text-xs px-2 py-0.5 rounded-full text-white font-medium"
              style={{ backgroundColor: item.category.color }}
            >
              {item.category.name}
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <Link
            href={`/items/${item.id}/edit`}
            className="text-sm px-3 py-1.5 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
          >
            編集
          </Link>
          <DeleteItemButton itemId={item.id} itemName={item.name} />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">{item.name}</h1>
        {item.description && (
          <p className="text-gray-500 mb-4">{item.description}</p>
        )}

        <div className="flex items-center gap-4 mb-4">
          <StockBadge
            currentStock={item.currentStock}
            minStock={item.minStock}
            unit={item.unit}
          />
          {item.minStock > 0 && (
            <span className="text-sm text-gray-400">
              最低在庫: {item.minStock} {item.unit}
            </span>
          )}
        </div>

        {item.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {item.tags.map((tag) => (
              <span
                key={tag.id}
                className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full"
              >
                {tag.name}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 bg-white rounded-xl border border-gray-200 p-4">
          <MovementForm itemId={item.id} itemName={item.name} />
        </div>

        <div className="md:col-span-2 bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="font-semibold text-gray-700 mb-3">入出庫履歴</h3>
          {item.movements.length === 0 ? (
            <p className="text-gray-400 text-sm">履歴がありません</p>
          ) : (
            <div className="space-y-2">
              {item.movements.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded ${
                        m.type === "IN"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {m.type === "IN" ? "入庫" : "出庫"}
                    </span>
                    <span className="font-medium text-gray-900">
                      {m.type === "IN" ? "+" : "-"}
                      {m.quantity} {item.unit}
                    </span>
                    {m.note && (
                      <span className="text-sm text-gray-500">{m.note}</span>
                    )}
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(m.createdAt).toLocaleDateString("ja-JP", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
