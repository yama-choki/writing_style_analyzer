"use client"

// 分析履歴コンポーネント（localStorage 読み込み）
import { Clock, ChevronRight, Trash2 } from "lucide-react"
import type { AnalysisRecord } from "@/lib/types"

type HistoryListProps = {
  history: AnalysisRecord[]
  onSelect: (record: AnalysisRecord) => void
  onDelete: (id: string) => void
}

function formatDate(timestamp: number): string {
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMin = Math.floor(diffMs / 60000)
  const diffHour = Math.floor(diffMs / 3600000)
  const diffDay = Math.floor(diffMs / 86400000)

  if (diffMin < 1) return "たった今"
  if (diffMin < 60) return `${diffMin}分前`
  if (diffHour < 24) return `${diffHour}時間前`
  if (diffDay < 7) return `${diffDay}日前`

  return date.toLocaleDateString("ja-JP", {
    month: "short",
    day: "numeric",
  })
}

export function HistoryList({ history, onSelect, onDelete }: HistoryListProps) {
  if (history.length === 0) {
    return (
      <div className="text-center py-6 text-gray-400" data-testid="history-empty">
        <Clock className="w-8 h-8 mx-auto mb-2 opacity-40" aria-hidden="true" />
        <p className="text-xs">分析履歴はまだありません</p>
      </div>
    )
  }

  return (
    <div className="space-y-2" data-testid="history-list">
      {history.map((record) => (
        <div
          key={record.id}
          className="group relative flex items-center gap-3 p-3 rounded-xl bg-white/50 hover:bg-white/70 border border-white/40 hover:border-white/60 transition-all duration-200 hover:shadow-md cursor-pointer"
          onClick={() => onSelect(record)}
          role="button"
          tabIndex={0}
          aria-label={`履歴: ${record.inputPreview}`}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              onSelect(record)
            }
          }}
          data-testid="history-item"
        >
          {/* アイコン */}
          <div className="shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
            <Clock className="w-4 h-4 text-blue-500" aria-hidden="true" />
          </div>

          {/* テキスト */}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-700 truncate leading-snug">
              {record.inputPreview}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              {formatDate(record.timestamp)}
            </p>
          </div>

          {/* 右側アクション */}
          <div className="flex items-center gap-1 shrink-0">
            {/* 削除ボタン（hover 時のみ表示） */}
            <button
              onClick={(e) => {
                e.stopPropagation()
                onDelete(record.id)
              }}
              className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-500 text-gray-400 transition-all duration-200 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
              aria-label="履歴を削除"
              data-testid="history-delete-button"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <ChevronRight
              className="w-4 h-4 text-gray-300 group-hover:text-gray-400 transition-colors"
              aria-hidden="true"
            />
          </div>
        </div>
      ))}
    </div>
  )
}
