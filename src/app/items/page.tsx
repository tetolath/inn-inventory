import Link from "next/link";
import { prisma } from "@/lib/prisma";
import StockBadge from "@/components/StockBadge";

export const dynamic = "force-dynamic";

export default async function ItemsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; categoryId?: string }>;
}) {
  const sp = await searchParams;
  const search = sp.search || "";
  const categoryId = sp.categoryId ? Number(sp.categoryId) : undefined;

  const [items, categories] = await Promise.all([
    prisma.item.findMany({
      where: {
        name: { contains: search },
        ...(categoryId ? { categoryId } : {}),
      },
      include: { category: true, tags: true },
      orderBy: { name: "asc" },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">備品一覧</h1>
        <Link
          href="/items/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          + 備品を登録
        </Link>
      </div>

      {/* フィルター */}
      <form method="get" className="flex flex-wrap gap-3">
        <input
          type="text"
          name="search"
          defaultValue={search}
          placeholder="備品名で検索..."
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          name="categoryId"
          defaultValue={categoryId?.toString() || ""}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">すべてのカテゴリ</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-200 transition-colors"
        >
          検索
        </button>
        {(search || categoryId) && (
          <Link
            href="/items"
            className="text-sm text-gray-500 underline self-center"
          >
            クリア
          </Link>
        )}
      </form>

      {items.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <p>備品が見つかりません</p>
          <Link href="/items/new" className="text-blue-600 underline text-sm mt-2 inline-block">
            新規登録する
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/items/${item.id}`}
              className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h2 className="font-semibold text-gray-900">{item.name}</h2>
                  {item.description && (
                    <p className="text-sm text-gray-500 mt-0.5 line-clamp-1">
                      {item.description}
                    </p>
                  )}
                </div>
                {item.category && (
                  <span
                    className="text-xs px-2 py-0.5 rounded-full text-white font-medium ml-2 shrink-0"
                    style={{ backgroundColor: item.category.color }}
                  >
                    {item.category.name}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between mt-3">
                <StockBadge
                  currentStock={item.currentStock}
                  minStock={item.minStock}
                  unit={item.unit}
                />
                {item.minStock > 0 && (
                  <span className="text-xs text-gray-400">
                    最低: {item.minStock} {item.unit}
                  </span>
                )}
              </div>
              {item.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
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
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
