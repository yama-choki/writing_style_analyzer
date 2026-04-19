"use client"

// メインページ - Writing Style Analyzer
import { useState, useEffect, useCallback } from "react"
import { Header } from "@/components/Header"
import { TextInputSection } from "@/components/TextInputSection"
import { AnalysisResult } from "@/components/AnalysisResult"
import { HistoryList } from "@/components/HistoryList"
import { LoadingSpinner } from "@/components/LoadingSpinner"
import { EmptyState } from "@/components/EmptyState"
import { AlertCircle, History } from "lucide-react"
import {
  getHistory,
  saveToHistory,
  deleteFromHistory,
  isOverDailyLimit,
  incrementUsageCount,
  getTodayUsageCount,
} from "@/lib/storage"
import type { AnalysisRecord, AnalysisState } from "@/lib/types"
import { DAILY_REQUEST_LIMIT } from "@/lib/constants"

export default function Home() {
  const [inputText, setInputText] = useState("")
  const [analysisState, setAnalysisState] = useState<AnalysisState>({ status: "idle" })
  const [history, setHistory] = useState<AnalysisRecord[]>([])
  const [todayCount, setTodayCount] = useState(0)

  // 履歴を localStorage から読み込み（SSR-safe: client マウント後に実行）
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setHistory(getHistory())
    setTodayCount(getTodayUsageCount())
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [])

  const handleAnalyze = useCallback(async () => {
    if (!inputText.trim()) return

    // 日次制限チェック
    if (isOverDailyLimit()) {
      setAnalysisState({
        status: "error",
        message: `本日の無料利用上限（${DAILY_REQUEST_LIMIT}回）に達しました。明日また利用してください。`,
      })
      return
    }

    setAnalysisState({ status: "analyzing" })

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: inputText }),
      })

      const data = await response.json()

      if (!response.ok) {
        const errData = data as { error?: string; message?: string }
        setAnalysisState({
          status: "error",
          message:
            errData.message ??
            "分析中にエラーが発生しました。しばらくしてから再度お試しください。",
        })
        return
      }

      const resultData = data as { result: string }

      // 使用量インクリメント
      incrementUsageCount()
      setTodayCount((c) => c + 1)

      // 履歴に保存
      const record: AnalysisRecord = {
        id: crypto.randomUUID(),
        inputPreview: inputText.slice(0, 100),
        result: resultData.result,
        timestamp: Date.now(),
      }
      saveToHistory(record)
      setHistory(getHistory())

      setAnalysisState({ status: "success", result: resultData.result })
    } catch {
      setAnalysisState({
        status: "error",
        message: "ネットワークエラーが発生しました。接続を確認してから再度お試しください。",
      })
    }
  }, [inputText])

  const handleSelectHistory = useCallback((record: AnalysisRecord) => {
    setInputText(record.inputPreview + (record.inputPreview.length >= 100 ? "..." : ""))
    setAnalysisState({ status: "success", result: record.result })
    // スクロールを上部へ
    window.scrollTo({ top: 0, behavior: "smooth" })
  }, [])

  const handleDeleteHistory = useCallback((id: string) => {
    deleteFromHistory(id)
    setHistory(getHistory())
  }, [])

  const isAnalyzing = analysisState.status === "analyzing"

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* 装飾レイヤー1 */}
      <div
        className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 pointer-events-none"
        aria-hidden="true"
      />
      {/* 装飾レイヤー2 */}
      <div
        className="absolute top-20 right-20 w-96 h-96 bg-gradient-to-br from-blue-400/10 to-purple-400/10 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      {/* 装飾レイヤー3 */}
      <div
        className="absolute bottom-20 left-20 w-80 h-80 bg-gradient-to-br from-pink-400/10 to-orange-400/10 rounded-full blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      {/* ヘッダー */}
      <Header />

      {/* メインコンテンツ */}
      <main className="relative z-10 max-w-4xl mx-auto px-4 md:px-6 pt-24 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左: 入力 + 結果 */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            {/* テキスト入力 */}
            <TextInputSection
              value={inputText}
              onChange={setInputText}
              onAnalyze={handleAnalyze}
              isAnalyzing={isAnalyzing}
              isDisabled={isOverDailyLimit()}
            />

            {/* 日次使用量表示 */}
            {todayCount > 0 && (
              <p className="text-xs text-gray-400 text-right -mt-2">
                本日の利用回数: {todayCount} / {DAILY_REQUEST_LIMIT} 回
              </p>
            )}

            {/* ローディング */}
            {isAnalyzing && <LoadingSpinner />}

            {/* エラー */}
            {analysisState.status === "error" && (
              <div
                className="flex items-start gap-3 p-4 bg-red-50/80 backdrop-blur-sm rounded-2xl border border-red-200/60 shadow-sm"
                role="alert"
                data-testid="error-message"
              >
                <AlertCircle
                  className="w-5 h-5 text-red-500 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-red-700">エラーが発生しました</p>
                  <p className="text-xs text-red-600 mt-0.5 leading-relaxed">
                    {analysisState.message}
                  </p>
                </div>
              </div>
            )}

            {/* 分析結果 */}
            {analysisState.status === "success" && !isAnalyzing && (
              <AnalysisResult result={analysisState.result} />
            )}

            {/* 空状態 */}
            {analysisState.status === "idle" && !isAnalyzing && (
              <EmptyState />
            )}
          </div>

          {/* 右: 履歴サイドバー */}
          <div className="lg:col-span-1">
            <div className="bg-white/50 backdrop-blur-sm rounded-2xl shadow-lg border border-white/40 p-4 sticky top-20">
              {/* 履歴ヘッダー */}
              <div className="flex items-center gap-2 mb-3">
                <div className="p-1.5 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg">
                  <History className="w-3.5 h-3.5 text-gray-600" aria-hidden="true" />
                </div>
                <h2 className="text-sm font-semibold text-gray-700">分析履歴</h2>
                {history.length > 0 && (
                  <span className="ml-auto text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-medium">
                    {history.length}件
                  </span>
                )}
              </div>

              <HistoryList
                history={history}
                onSelect={handleSelectHistory}
                onDelete={handleDeleteHistory}
              />
            </div>
          </div>
        </div>

        {/* フッター: 無料枠利用通知 */}
        <footer className="mt-12 text-center">
          <div className="inline-flex flex-col items-center gap-1.5 px-5 py-3 bg-white/40 backdrop-blur-sm rounded-2xl border border-white/40 shadow-sm">
            <p className="text-xs text-gray-500 leading-relaxed">
              本サービスは <strong className="text-gray-700">Gemini API 無料枠</strong> を使用しています。
            </p>
            <p className="text-xs text-gray-400 leading-relaxed">
              無料枠でのご利用時、入力データはGoogleのサービス改善に使用される場合があります。
              個人情報・機密情報の入力はお控えください。
            </p>
          </div>
        </footer>
      </main>
    </div>
  )
}
