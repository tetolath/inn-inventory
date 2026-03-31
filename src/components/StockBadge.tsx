type Props = {
  currentStock: number;
  minStock: number;
  unit: string;
};

export default function StockBadge({ currentStock, minStock, unit }: Props) {
  const isOut = currentStock <= 0;
  const isLow = !isOut && currentStock < minStock;
  const isWarn = !isLow && minStock > 0 && currentStock < minStock * 1.5;

  const statusClass = isOut
    ? "bg-red-100 text-red-800 border-red-300"
    : isLow
    ? "bg-orange-100 text-orange-800 border-orange-300"
    : isWarn
    ? "bg-yellow-100 text-yellow-800 border-yellow-300"
    : "bg-green-100 text-green-800 border-green-300";

  const label = isOut ? "在庫切れ" : isLow ? "不足" : isWarn ? "警告" : "正常";

  return (
    <div className="flex items-center gap-2">
      <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${statusClass}`}>
        {label}
      </span>
      <span className="font-bold text-gray-900">
        {currentStock} {unit}
      </span>
    </div>
  );
}
