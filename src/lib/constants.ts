// 入力制限
export const MAX_INPUT_LENGTH = 2000

// 履歴保存数
export const MAX_HISTORY_ITEMS = 5

// localStorage キー
export const HISTORY_STORAGE_KEY = "wsa_history"
export const USAGE_STORAGE_KEY = "wsa_usage"

// Gemini モデル（無料枠・最速）
export const GEMINI_MODEL = "gemini-2.5-flash-lite"

// 無料枠 日次リクエスト上限（公式: 1000 RPD のうち 950 で制限）
export const DAILY_REQUEST_LIMIT = 950

// 無料枠 分間リクエスト上限（公式: 15 RPM のうち 12 で制限）
export const RPM_LIMIT = 12
