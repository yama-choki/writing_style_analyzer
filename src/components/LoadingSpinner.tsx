"use client"

// 分析中ローディングアニメーション
export function LoadingSpinner() {
  return (
    <div
      className="flex flex-col items-center gap-4 py-8"
      role="status"
      aria-label="分析中"
    >
      {/* スピナー */}
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-4 border-blue-100" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500 animate-spin" />
      </div>

      {/* テキスト */}
      <div className="text-center">
        <p className="text-sm font-semibold text-gray-700 animate-pulse">
          文体を分析しています
        </p>
        <p className="text-xs text-gray-400 mt-1">
          Gemini AI が処理中です...
        </p>
      </div>
    </div>
  )
}
