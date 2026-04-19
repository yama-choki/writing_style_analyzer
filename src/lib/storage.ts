// localStorage ユーティリティ
// Note: ブラウザ専用。Server Component からは呼ばない。

import type { AnalysisRecord, DailyUsage } from "./types"
import {
  HISTORY_STORAGE_KEY,
  MAX_HISTORY_ITEMS,
  USAGE_STORAGE_KEY,
  DAILY_REQUEST_LIMIT,
} from "./constants"

// ────────────────────────────────────────────────────────────────
// 履歴
// ────────────────────────────────────────────────────────────────

/** 履歴を全件取得（新しい順） */
export function getHistory(): AnalysisRecord[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed as AnalysisRecord[]
  } catch {
    return []
  }
}

/** 新しいレコードを履歴の先頭に追加し、最大件数を超えたものを削除 */
export function saveToHistory(record: AnalysisRecord): void {
  if (typeof window === "undefined") return
  try {
    const current = getHistory()
    const updated = [record, ...current].slice(0, MAX_HISTORY_ITEMS)
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated))
  } catch {
    // quota exceeded 等は無視
  }
}

/** 指定 ID のレコードを削除 */
export function deleteFromHistory(id: string): void {
  if (typeof window === "undefined") return
  try {
    const current = getHistory()
    const updated = current.filter((r) => r.id !== id)
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated))
  } catch {
    // ignore
  }
}

// ────────────────────────────────────────────────────────────────
// 日次使用量トラッキング（無料枠超過防止）
// ────────────────────────────────────────────────────────────────

function getTodayString(): string {
  return new Date().toISOString().slice(0, 10) // YYYY-MM-DD
}

/** 本日の API 利用回数を取得 */
export function getTodayUsageCount(): number {
  if (typeof window === "undefined") return 0
  try {
    const raw = localStorage.getItem(USAGE_STORAGE_KEY)
    if (!raw) return 0
    const usage = JSON.parse(raw) as DailyUsage
    if (usage.date !== getTodayString()) return 0
    return usage.count
  } catch {
    return 0
  }
}

/** 本日の API 利用回数を 1 増やす */
export function incrementUsageCount(): void {
  if (typeof window === "undefined") return
  try {
    const today = getTodayString()
    const current = getTodayUsageCount()
    const updated: DailyUsage = { date: today, count: current + 1 }
    localStorage.setItem(USAGE_STORAGE_KEY, JSON.stringify(updated))
  } catch {
    // ignore
  }
}

/** 無料枠の日次上限に達しているか */
export function isOverDailyLimit(): boolean {
  return getTodayUsageCount() >= DAILY_REQUEST_LIMIT
}
