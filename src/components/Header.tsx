"use client"

// Glassmorphism ヘッダー
import { PenLine } from "lucide-react"

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/70 backdrop-blur-xl border-b border-white/20 shadow-sm">
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-3 flex items-center gap-3">
        {/* ブランドアイコン */}
        <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg shrink-0">
          <PenLine className="w-5 h-5 text-white" aria-hidden="true" />
        </div>

        <div>
          <h1 className="text-lg font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent leading-tight">
            Writing Style Analyzer
          </h1>
          <p className="text-xs text-gray-500 font-medium leading-tight">
            AI時代の個人らしさを守る文体分析
          </p>
        </div>
      </div>
    </header>
  )
}
