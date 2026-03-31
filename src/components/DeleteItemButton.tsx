"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  itemId: number;
  itemName: string;
};

export default function DeleteItemButton({ itemId, itemName }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!confirm(`「${itemName}」を削除しますか？この操作は取り消せません。`)) return;
    setLoading(true);
    await fetch(`/api/items/${itemId}`, { method: "DELETE" });
    router.push("/items");
    router.refresh();
  };

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="text-sm px-3 py-1.5 border border-red-300 rounded-lg text-red-600 hover:bg-red-50 disabled:opacity-50 transition-colors"
    >
      {loading ? "削除中..." : "削除"}
    </button>
  );
}
