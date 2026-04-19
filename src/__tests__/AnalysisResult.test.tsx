// AnalysisResult コンポーネントのテスト
import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { AnalysisResult } from "@/components/AnalysisResult"

const SAMPLE_RESULT = `## 文体の特徴
- 文末は「〜です/〜ます」調
- 短文が多い`

describe("AnalysisResult", () => {
  it("分析結果が描画される", () => {
    render(<AnalysisResult result={SAMPLE_RESULT} />)
    expect(screen.getByTestId("analysis-result")).toBeDefined()
  })

  it("「分析結果」ヘッダーが表示される", () => {
    render(<AnalysisResult result={SAMPLE_RESULT} />)
    expect(screen.getByText("分析結果")).toBeDefined()
  })

  it("コピーボタンが表示される", () => {
    render(<AnalysisResult result={SAMPLE_RESULT} />)
    expect(screen.getByTestId("copy-button")).toBeDefined()
  })

  it("マークダウンコンテンツが描画される", () => {
    render(<AnalysisResult result={SAMPLE_RESULT} />)
    expect(screen.getByTestId("result-content")).toBeDefined()
  })

  it("コピーボタンクリック後、「コピーしました」に変わる", async () => {
    // clipboard API をモック
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      writable: true,
    })

    render(<AnalysisResult result={SAMPLE_RESULT} />)
    fireEvent.click(screen.getByTestId("copy-button"))

    await waitFor(() => {
      expect(screen.getByText("コピーしました")).toBeDefined()
    })
    expect(writeText).toHaveBeenCalledWith(SAMPLE_RESULT)
  })
})
