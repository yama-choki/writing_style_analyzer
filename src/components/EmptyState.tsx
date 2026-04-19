"use client"

// 空状態（ウェルカム画面）
import { Wand2, ClipboardList, Sparkles, Copy } from "lucide-react"

const FEATURES = [
  {
    icon: ClipboardList,
    title: "文章を貼り付ける",
    description: "ブログ・SNS・メールなど、あなたが書いた文章を入力",
    color: "from-blue-100 to-blue-200",
    iconColor: "text-blue-600",
  },
  {
    icon: Sparkles,
    title: "AI が文体を分析",
    description: "Gemini AI があなた特有のライティングルールを抽出",
    color: "from-purple-100 to-purple-200",
    iconColor: "text-purple-600",
  },
  {
    icon: Copy,
    title: "プロンプトに活用",
    description: "分析結果をコピーしてAIツールのプロンプトに貼り付け",
    color: "from-emerald-100 to-emerald-200",
    iconColor: "text-emerald-600",
  },
]

export function EmptyState() {
  return (
    <div className="flex flex-col items-center text-center pt-4 pb-8">
      {/* メインアイコン */}
      <div className="relative mb-6">
        <div className="w-20 h-20 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-3xl flex items-center justify-center backdrop-blur-sm border border-white/40 shadow-xl">
          <Wand2 className="w-10 h-10 text-blue-500" aria-hidden="true" />
        </div>
        {/* 装飾ドット */}
        <div
          className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full animate-pulse"
          aria-hidden="true"
        />
      </div>

      {/* タイトル */}
      <h2 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-transparent mb-2 leading-snug">
        あなたの文体を分析
      </h2>
      <p className="text-sm text-gray-500 mb-8 max-w-sm leading-relaxed">
        上のテキストエリアに文章を貼り付けて「文体を分析」を押してください。
        AIがあなただけのライティングスタイルを抽出します。
      </p>

      {/* 機能紹介グリッド */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full max-w-2xl">
        {FEATURES.map((feature) => (
          <div
            key={feature.title}
            className={`flex flex-col items-center gap-2 p-4 rounded-xl bg-gradient-to-br ${feature.color} border border-white/40 shadow-sm`}
          >
            <div className="w-9 h-9 rounded-xl bg-white/60 flex items-center justify-center shadow-sm">
              <feature.icon
                className={`w-5 h-5 ${feature.iconColor}`}
                aria-hidden="true"
              />
            </div>
            <p className="text-xs font-semibold text-gray-700">{feature.title}</p>
            <p className="text-xs text-gray-500 leading-relaxed">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
