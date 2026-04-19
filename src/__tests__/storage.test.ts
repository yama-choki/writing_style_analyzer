// storage.ts の単体テスト
import { describe, it, expect, beforeEach } from "vitest"
import {
  getHistory,
  saveToHistory,
  deleteFromHistory,
  getTodayUsageCount,
  incrementUsageCount,
  isOverDailyLimit,
} from "@/lib/storage"
import type { AnalysisRecord } from "@/lib/types"
import { HISTORY_STORAGE_KEY, MAX_HISTORY_ITEMS, DAILY_REQUEST_LIMIT } from "@/lib/constants"

// localStorage のモック
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => {
      store[key] = value
    },
    removeItem: (key: string) => {
      delete store[key]
    },
    clear: () => {
      store = {}
    },
  }
})()

Object.defineProperty(globalThis, "localStorage", {
  value: localStorageMock,
  writable: true,
})

// window オブジェクトを定義（SSR チェック用）
Object.defineProperty(globalThis, "window", {
  value: globalThis,
  writable: true,
})

const makeRecord = (overrides?: Partial<AnalysisRecord>): AnalysisRecord => ({
  id: crypto.randomUUID(),
  inputPreview: "テスト入力",
  result: "テスト分析結果",
  timestamp: Date.now(),
  ...overrides,
})

describe("getHistory", () => {
  beforeEach(() => localStorageMock.clear())

  it("履歴がない場合は空配列を返す", () => {
    expect(getHistory()).toEqual([])
  })

  it("保存された履歴を返す", () => {
    const record = makeRecord()
    localStorageMock.setItem(HISTORY_STORAGE_KEY, JSON.stringify([record]))
    expect(getHistory()).toEqual([record])
  })

  it("不正な JSON の場合は空配列を返す", () => {
    localStorageMock.setItem(HISTORY_STORAGE_KEY, "invalid json")
    expect(getHistory()).toEqual([])
  })
})

describe("saveToHistory", () => {
  beforeEach(() => localStorageMock.clear())

  it("新しいレコードを先頭に追加する", () => {
    const record1 = makeRecord({ inputPreview: "1番目" })
    const record2 = makeRecord({ inputPreview: "2番目" })
    saveToHistory(record1)
    saveToHistory(record2)
    const history = getHistory()
    expect(history[0].inputPreview).toBe("2番目")
    expect(history[1].inputPreview).toBe("1番目")
  })

  it(`最大${MAX_HISTORY_ITEMS}件を超えた場合、古いものを削除する`, () => {
    for (let i = 0; i < MAX_HISTORY_ITEMS + 2; i++) {
      saveToHistory(makeRecord({ inputPreview: `記録${i}` }))
    }
    expect(getHistory().length).toBe(MAX_HISTORY_ITEMS)
  })
})

describe("deleteFromHistory", () => {
  beforeEach(() => localStorageMock.clear())

  it("指定IDのレコードを削除する", () => {
    const record = makeRecord({ id: "test-id" })
    saveToHistory(record)
    deleteFromHistory("test-id")
    expect(getHistory().find((r) => r.id === "test-id")).toBeUndefined()
  })

  it("存在しないIDを削除しても他のレコードは残る", () => {
    const record = makeRecord()
    saveToHistory(record)
    deleteFromHistory("nonexistent-id")
    expect(getHistory().length).toBe(1)
  })
})

describe("getTodayUsageCount / incrementUsageCount", () => {
  beforeEach(() => localStorageMock.clear())

  it("初期値は 0", () => {
    expect(getTodayUsageCount()).toBe(0)
  })

  it("incrementUsageCount で 1 増える", () => {
    incrementUsageCount()
    expect(getTodayUsageCount()).toBe(1)
  })

  it("複数回インクリメントできる", () => {
    incrementUsageCount()
    incrementUsageCount()
    incrementUsageCount()
    expect(getTodayUsageCount()).toBe(3)
  })
})

describe("isOverDailyLimit", () => {
  beforeEach(() => localStorageMock.clear())

  it("上限未満の場合は false", () => {
    expect(isOverDailyLimit()).toBe(false)
  })

  it("上限に達した場合は true", () => {
    // DAILY_REQUEST_LIMIT 回まで直接セット
    const today = new Date().toISOString().slice(0, 10)
    localStorageMock.setItem(
      "wsa_usage",
      JSON.stringify({ date: today, count: DAILY_REQUEST_LIMIT })
    )
    expect(isOverDailyLimit()).toBe(true)
  })
})
