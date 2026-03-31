import Link from "next/link";
import { prisma } from "@/lib/prisma";
import StockBadge from "@/components/StockBadge";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const allItems = await prisma.item.findMany({
    include: { category: true, tags: true },
    orderBy: { name: "asc" },
  });

  const outItems = allItems.filter((i) => i.currentStock <= 0);
  const lowItems = allItems.filter(
    (i) => i.currentStock > 0 && i.currentStock < i.minStock
  );
  const warnItems = allItems.filter(
    (i) =>
      i.currentStock >= i.minStock &&
      i.minStock > 0 &&
      i.currentStock < i.minStock * 1.5
  );

  const categoryStats = await prisma.category.findMany({
    include: { _count: { select: { items: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">ダッシュボード</h1>
        <Link
          href="/items/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          + 備品を登録
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="総備品数" value={allItems.length} color="blue" />
        <StatCard label="在庫切れ" value={outItems.length} color="red" />
        <StatCard label="在庫不足" value={lowItems.length} color="orange" />
        <StatCard label="在庫警告" value={warnItems.length} color="yellow" />
      </div>

      {(outItems.length > 0 || lowItems.length > 0) && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-800">要対応</h2>
          <div className="space-y-2">
            {outItems.map((item) => (
              <AlertRow key={item.id} item={item} level="out" />
            ))}
            {lowItems.map((item) => (
              <AlertRow key={item.id} item={item} level="low" />
            ))}
          </div>
        </section>
      )}

      {warnItems.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-800">在庫警告</h2>
          <div className="space-y-2">
            {warnItems.map((item) => (
              <AlertRow key={item.id} item={item} level="warn" />
            ))}
          </div>
        </section>
      )}

      {categoryStats.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-gray-800 mb-3">カテゴリ別</h2>
          <div className="flex flex-wrap gap-2">
            {categoryStats.map((cat) => (
              <span
                key={cat.id}
                className="px-3 py-1.5 rounded-full text-sm font-medium text-white"
                style={{ backgroundColor: cat.color }}
              >
                {cat.name} ({cat._count.items})
              </span>
            ))}
          </div>
        </section>
      )}

      {outItems.length === 0 && lowItems.length === 0 && warnItems.length === 0 && allItems.length > 0 && (
        <div className="text-center py-12 text-green-600 font-medium">
          すべての備品の在庫は良好です
        </div>
      )}

      {allItems.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <p className="text-lg mb-4">まだ備品が登録されていません</p>
          <Link
            href="/items/new"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            最初の備品を登録する
          </Link>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: "blue" | "red" | "orange" | "yellow";
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-700",
    red: "bg-red-50 text-red-700",
    orange: "bg-orange-50 text-orange-700",
    yellow: "bg-yellow-50 text-yellow-700",
  };
  return (
    <div className={`rounded-xl p-4 ${colors[color]}`}>
      <div className="text-3xl font-bold">{value}</div>
      <div className="text-sm mt-1">{label}</div>
    </div>
  );
}

function AlertRow({
  item,
  level,
}: {
  item: {
    id: number;
    name: string;
    currentStock: number;
    minStock: number;
    unit: string;
    category: { name: string; color: string } | null;
  };
  level: "out" | "low" | "warn";
}) {
  const bg =
    level === "out"
      ? "bg-red-50 border-red-200"
      : level === "low"
      ? "bg-orange-50 border-orange-200"
      : "bg-yellow-50 border-yellow-200";
  return (
    <Link
      href={`/items/${item.id}`}
      className={`flex items-center justify-between p-3 rounded-lg border ${bg} hover:opacity-80 transition-opacity`}
    >
      <div className="flex items-center gap-3">
        {item.category && (
          <span
            className="text-xs px-2 py-0.5 rounded-full text-white font-medium"
            style={{ backgroundColor: item.category.color }}
          >
            {item.category.name}
          </span>
        )}
        <span className="font-medium text-gray-900">{item.name}</span>
      </div>
      <StockBadge
        currentStock={item.currentStock}
        minStock={item.minStock}
        unit={item.unit}
      />
    </Link>
  );
}
