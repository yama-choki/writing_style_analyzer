// TextInputSection コンポーネントのテスト
import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { TextInputSection } from "@/components/TextInputSection"
import { MAX_INPUT_LENGTH } from "@/lib/constants"

const defaultProps = {
  value: "",
  onChange: vi.fn(),
  onAnalyze: vi.fn(),
  isAnalyzing: false,
  isDisabled: false,
}

describe("TextInputSection", () => {
  it("テキストエリアが描画される", () => {
    render(<TextInputSection {...defaultProps} />)
    expect(screen.getByTestId("text-input")).toBeDefined()
  })

  it("文字数カウンターが表示される", () => {
    render(<TextInputSection {...defaultProps} value="テスト" />)
    expect(screen.getByText("3")).toBeDefined()
  })

  it("空の場合、分析ボタンが無効", () => {
    render(<TextInputSection {...defaultProps} value="" />)
    const button = screen.getByTestId("analyze-button") as HTMLButtonElement
    expect(button.disabled).toBe(true)
  })

  it("テキストがある場合、分析ボタンが有効", () => {
    render(<TextInputSection {...defaultProps} value="テスト文章" />)
    const button = screen.getByTestId("analyze-button") as HTMLButtonElement
    expect(button.disabled).toBe(false)
  })

  it("分析中の場合、ボタンテキストが「分析中...」になる", () => {
    render(<TextInputSection {...defaultProps} value="テスト" isAnalyzing={true} />)
    expect(screen.getByText("分析中...")).toBeDefined()
  })

  it("分析ボタンをクリックすると onAnalyze が呼ばれる", async () => {
    const onAnalyze = vi.fn()
    render(<TextInputSection {...defaultProps} value="テスト文章" onAnalyze={onAnalyze} />)
    await userEvent.click(screen.getByTestId("analyze-button"))
    expect(onAnalyze).toHaveBeenCalledOnce()
  })

  it(`${MAX_INPUT_LENGTH}文字超過時に警告が表示される`, () => {
    const longText = "a".repeat(MAX_INPUT_LENGTH + 1)
    render(<TextInputSection {...defaultProps} value={longText} />)
    expect(screen.getByText("文字数を超えています")).toBeDefined()
  })

  it("isDisabled=true の場合、ボタンが無効", () => {
    render(<TextInputSection {...defaultProps} value="テスト" isDisabled={true} />)
    const button = screen.getByTestId("analyze-button") as HTMLButtonElement
    expect(button.disabled).toBe(true)
  })

  it("テキスト変更時に onChange が呼ばれる", async () => {
    const onChange = vi.fn()
    render(<TextInputSection {...defaultProps} onChange={onChange} />)
    const textarea = screen.getByTestId("text-input")
    await userEvent.type(textarea, "あ")
    expect(onChange).toHaveBeenCalled()
  })
})
