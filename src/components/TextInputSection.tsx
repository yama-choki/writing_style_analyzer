"use client"

// テキスト入力セクション（入力エリア + 文字数カウンター + 分析ボタン）
import { useRef } from "react"
import { Sparkles } from "lucide-react"
import { MAX_INPUT_LENGTH } from "@/lib/constants"

type TextInputSectionProps = {
  value: string
  onChange: (value: string) => void
  onAnalyze: () => void
  isAnalyzing: boolean
  isDisabled: boolean
}

export function TextInputSection({
  value,
  onChange,
  onAnalyze,
  isAnalyzing,
  isDisabled,
}: TextInputSectionProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const charCount = value.length
  const isOverLimit = charCount > MAX_INPUT_LENGTH
  const isEmpty = value.trim().length === 0
  const canAnalyze = !isAnalyzing && !isDisabled && !isEmpty && !isOverLimit

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Ctrl+Enter または Cmd+Enter で分析実行
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && canAnalyze) {
      e.preventDefault()
      onAnalyze()
    }
  }

  return (
    <div className="relative bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg border border-white/40 hover:border-white/60 transition-all duration-200 hover:shadow-xl">
      {/* テキストエリア */}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="分析したいテキストをここに貼り付けてください...&#10;&#10;（ブログ記事、SNS投稿、メール、小説の一節など、あなたが書いた文章なら何でも OK）"
        className="w-full h-48 md:h-56 resize-none rounded-2xl bg-transparent p-4 pb-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-300/50 focus:ring-offset-0 leading-relaxed"
        maxLength={MAX_INPUT_LENGTH + 100}
        aria-label="分析するテキストを入力"
        aria-describedby="char-count"
        disabled={isAnalyzing}
        data-testid="text-input"
      />

      {/* フッター（文字数 + ボタン） */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100/60">
        {/* 文字数カウンター */}
        <div id="char-count" className="flex items-center gap-1.5">
          <span
            className={`text-xs font-medium tabular-nums transition-colors duration-200 ${
              isOverLimit
                ? "text-red-500"
                : charCount > MAX_INPUT_LENGTH * 0.9
                ? "text-orange-500"
                : "text-gray-400"
            }`}
            aria-live="polite"
          >
            {charCount.toLocaleString()}
          </span>
          <span className="text-xs text-gray-300">/</span>
          <span className="text-xs text-gray-400">
            {MAX_INPUT_LENGTH.toLocaleString()} 文字
          </span>
          {isOverLimit && (
            <span className="text-xs text-red-500 ml-1" role="alert">
              文字数を超えています
            </span>
          )}
        </div>

        {/* ショートカットヒント */}
        <p className="hidden md:block text-xs text-gray-300 mr-2">
          ⌘ Enter で分析
        </p>

        {/* 分析ボタン */}
        <button
          onClick={onAnalyze}
          disabled={!canAnalyze}
          aria-busy={isAnalyzing}
          className="group flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-gray-300 disabled:to-gray-300 text-white text-sm font-semibold rounded-xl shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 disabled:scale-100 disabled:shadow-none transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2"
          data-testid="analyze-button"
        >
          <Sparkles
            className="w-4 h-4 group-hover:rotate-12 transition-transform duration-300"
            aria-hidden="true"
          />
          {isAnalyzing ? "分析中..." : "文体を分析"}
        </button>
      </div>
    </div>
  )
}
