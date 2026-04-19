// HistoryList コンポーネントのテスト
import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { HistoryList } from "@/components/HistoryList"
import type { AnalysisRecord } from "@/lib/types"

const makeRecord = (overrides?: Partial<AnalysisRecord>): AnalysisRecord => ({
  id: "test-id-1",
  inputPreview: "テスト入力のプレビュー",
  result: "テスト分析結果",
  timestamp: Date.now(),
  ...overrides,
})

const defaultProps = {
  history: [],
  onSelect: vi.fn(),
  onDelete: vi.fn(),
}

describe("HistoryList", () => {
  it("履歴が空のとき「分析履歴はまだありません」が表示される", () => {
    render(<HistoryList {...defaultProps} />)
    expect(screen.getByTestId("history-empty")).toBeDefined()
    expect(screen.getByText("分析履歴はまだありません")).toBeDefined()
  })

  it("履歴がある場合にアイテムが表示される", () => {
    const history = [makeRecord({ inputPreview: "サンプル文章" })]
    render(<HistoryList {...defaultProps} history={history} />)
    expect(screen.getByTestId("history-list")).toBeDefined()
    expect(screen.getByText("サンプル文章")).toBeDefined()
  })

  it("複数の履歴が表示される", () => {
    const history = [
      makeRecord({ id: "1", inputPreview: "文章1" }),
      makeRecord({ id: "2", inputPreview: "文章2" }),
      makeRecord({ id: "3", inputPreview: "文章3" }),
    ]
    render(<HistoryList {...defaultProps} history={history} />)
    const items = screen.getAllByTestId("history-item")
    expect(items.length).toBe(3)
  })

  it("履歴アイテムクリックで onSelect が呼ばれる", () => {
    const onSelect = vi.fn()
    const record = makeRecord()
    render(<HistoryList {...defaultProps} history={[record]} onSelect={onSelect} />)
    fireEvent.click(screen.getByTestId("history-item"))
    expect(onSelect).toHaveBeenCalledWith(record)
  })

  it("削除ボタンクリックで onDelete が呼ばれる", () => {
    const onDelete = vi.fn()
    const record = makeRecord({ id: "del-id" })
    render(<HistoryList {...defaultProps} history={[record]} onDelete={onDelete} />)
    fireEvent.click(screen.getByTestId("history-delete-button"))
    expect(onDelete).toHaveBeenCalledWith("del-id")
  })

  it("削除ボタンクリックはアイテム選択をトリガーしない", () => {
    const onSelect = vi.fn()
    const onDelete = vi.fn()
    const record = makeRecord()
    render(
      <HistoryList
        history={[record]}
        onSelect={onSelect}
        onDelete={onDelete}
      />
    )
    fireEvent.click(screen.getByTestId("history-delete-button"))
    expect(onSelect).not.toHaveBeenCalled()
  })
})
