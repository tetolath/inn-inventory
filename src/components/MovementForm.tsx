"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  itemId: number;
  itemName: string;
};

export default function MovementForm({ itemId, itemName }: Props) {
  const router = useRouter();
  const [type, setType] = useState<"IN" | "OUT">("IN");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/items/${itemId}/movements`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, quantity: Number(quantity), note }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "エラーが発生しました");
      }
      setQuantity("");
      setNote("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "エラーが発生しました");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <h3 className="font-semibold text-gray-700">入出庫を記録</h3>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setType("IN")}
          className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
            type === "IN"
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
          }`}
        >
          入庫
        </button>
        <button
          type="button"
          onClick={() => setType("OUT")}
          className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
            type === "OUT"
              ? "bg-red-600 text-white border-red-600"
              : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
          }`}
        >
          出庫
        </button>
      </div>
      <input
        type="number"
        min="1"
        required
        placeholder="数量"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <input
        type="text"
        placeholder="メモ（任意）"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <button
        type="submit"
        disabled={loading || !quantity}
        className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {loading ? "処理中..." : `${itemName}を${type === "IN" ? "入庫" : "出庫"}`}
      </button>
    </form>
  );
}
