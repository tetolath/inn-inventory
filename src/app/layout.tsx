import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "宿の備品在庫管理",
  description: "宿泊施設の備品在庫を管理するアプリ",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className="bg-gray-50 min-h-screen">
        <nav className="bg-white border-b border-gray-200 px-6 py-3">
          <div className="max-w-5xl mx-auto flex items-center gap-6">
            <Link href="/" className="text-lg font-bold text-blue-700">
              宿の備品管理
            </Link>
            <div className="flex gap-4 text-sm">
              <Link href="/" className="text-gray-600 hover:text-blue-600 transition-colors">
                ダッシュボード
              </Link>
              <Link href="/items" className="text-gray-600 hover:text-blue-600 transition-colors">
                備品一覧
              </Link>
              <Link href="/categories" className="text-gray-600 hover:text-blue-600 transition-colors">
                カテゴリ
              </Link>
            </div>
          </div>
        </nav>
        <main className="max-w-5xl mx-auto px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
