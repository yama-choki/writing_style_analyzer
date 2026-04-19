// 分析結果の履歴レコード
export type AnalysisRecord = {
  id: string
  inputPreview: string // 入力文章の先頭100文字
  result: string       // 分析結果（マークダウン）
  timestamp: number
}

// 分析ステータス
export type AnalysisState =
  | { status: "idle" }
  | { status: "analyzing" }
  | { status: "success"; result: string }
  | { status: "error"; message: string }

// API レスポンス
export type AnalyzeApiResponse =
  | { result: string }
  | { error: string; message?: string }

// 日次使用量レコード
export type DailyUsage = {
  date: string  // YYYY-MM-DD
  count: number
}
