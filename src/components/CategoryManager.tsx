"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Category = {
  id: number;
  name: string;
  color: string;
  _count: { items: number };
};

const PRESET_COLORS = [
  "#ef4444", "#f97316", "#eab308", "#22c55e",
  "#3b82f6", "#8b5cf6", "#ec4899", "#6b7280",
];

export default function CategoryManager({
  initialCategories,
}: {
  initialCategories: Category[];
}) {
  const router = useRouter();
  const [categories, setCategories] = useState(initialCategories);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#3b82f6");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, color }),
      });
      if (!res.ok) throw new Error("追加に失敗しました");
      const newCat = await res.json();
      setCategories([...categories, { ...newCat, _count: { items: 0 } }]);
      setName("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number, itemCount: number) => {
    if (itemCount > 0) {
      if (!confirm(`このカテゴリには${itemCount}件の備品があります。削除するとカテゴリが未分類になります。続けますか？`)) return;
    }
    await fetch(`/api/categories?id=${id}`, { method: "DELETE" });
    setCategories(categories.filter((c) => c.id !== id));
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
        <h2 className="font-semibold text-gray-700">カテゴリを追加</h2>
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <div className="flex gap-3">
          <input
            required
            type="text"
            placeholder="カテゴリ名"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={loading || !name}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? "追加中..." : "追加"}
          </button>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-2">カラー</p>
          <div className="flex gap-2 flex-wrap">
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-7 h-7 rounded-full border-2 transition-transform ${
                  color === c ? "border-gray-800 scale-110" : "border-transparent"
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-7 h-7 rounded-full border border-gray-300 cursor-pointer"
            />
          </div>
        </div>
      </form>

      <div className="space-y-2">
        {categories.length === 0 ? (
          <p className="text-gray-400 text-sm">カテゴリがありません</p>
        ) : (
          categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between bg-white rounded-lg border border-gray-200 px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
                <span className="font-medium text-gray-900">{cat.name}</span>
                <span className="text-sm text-gray-400">{cat._count.items} 件</span>
              </div>
              <button
                onClick={() => handleDelete(cat.id, cat._count.items)}
                className="text-xs text-red-500 hover:text-red-700 transition-colors"
              >
                削除
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
