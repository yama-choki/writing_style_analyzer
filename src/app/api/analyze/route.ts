// 文体分析 API ルート
// Gemini AI を使ってテキストの文体・ライティングルールを分析する

import { GoogleGenAI } from "@google/genai"
import { NextRequest, NextResponse } from "next/server"
import { MAX_INPUT_LENGTH, GEMINI_MODEL } from "@/lib/constants"

const ANALYSIS_PROMPT = (text: string) => `
あなたは文体分析の専門家です。以下のテキストを分析し、書き手特有の文体・ライティングルール・特徴・雰囲気を抽出してください。

分析テキスト:
"""
${text}
"""

以下の観点で分析し、マークダウン形式で出力してください。AIツールへのプロンプトとしてそのまま使えるよう、具体的・実用的に記述してください。

## 文体の特徴
- 文末表現のパターン（〜です/〜だ/〜ます など）
- 文の長さの傾向（短文/長文/混在）
- 句読点・改行の使い方

## 語彙・表現の傾向
- よく使う語句・表現
- 文体の硬さ（硬い/柔らかい/カジュアル/フォーマル）
- 独自の言い回しや特徴的なフレーズ

## 構成・論理展開
- 論理展開のパターン
- 段落構成の特徴
- 強調・引用・箇条書きの使い方

## 雰囲気・トーン
- 全体的な雰囲気（親しみやすい/専門的/感情的/論理的 など）
- 読み手への語りかけ方
- 感情表現の程度

## AIプロンプト用ライティングルール
このライティングスタイルを再現するための具体的なルールを箇条書きで記載してください。
`.trim()

export async function POST(request: NextRequest) {
  // APIキーの確認
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      { error: "SERVER_ERROR", message: "APIキーが設定されていません。" },
      { status: 500 }
    )
  }

  // リクエストボディの解析
  let body: { text?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: "INVALID_REQUEST", message: "リクエスト形式が不正です。" },
      { status: 400 }
    )
  }

  const { text } = body

  // バリデーション
  if (!text || typeof text !== "string" || text.trim().length === 0) {
    return NextResponse.json(
      { error: "INVALID_INPUT", message: "テキストを入力してください。" },
      { status: 400 }
    )
  }

  if (text.length > MAX_INPUT_LENGTH) {
    return NextResponse.json(
      {
        error: "INPUT_TOO_LONG",
        message: `テキストは${MAX_INPUT_LENGTH}文字以内で入力してください。`,
      },
      { status: 400 }
    )
  }

  // Gemini API 呼び出し
  try {
    const ai = new GoogleGenAI({ apiKey })
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: ANALYSIS_PROMPT(text),
    })

    const result = response.text
    if (!result) {
      return NextResponse.json(
        { error: "EMPTY_RESPONSE", message: "分析結果を取得できませんでした。" },
        { status: 500 }
      )
    }

    return NextResponse.json({ result })
  } catch (err) {
    const error = err as { status?: number; message?: string }

    // レート制限エラー（無料枠超過）
    if (error.status === 429) {
      return NextResponse.json(
        {
          error: "RATE_LIMIT_EXCEEDED",
          message:
            "Gemini APIの無料枠の利用制限に達しました。しばらく時間をおいてから再度お試しください。（無料枠: 1日1,000リクエストまで）",
        },
        { status: 429 }
      )
    }

    // 認証エラー
    if (error.status === 403 || error.status === 401) {
      return NextResponse.json(
        {
          error: "AUTH_ERROR",
          message: "APIキーが無効です。管理者にお問い合わせください。",
        },
        { status: 500 }
      )
    }

    console.error("Gemini API error:", error)
    return NextResponse.json(
      {
        error: "API_ERROR",
        message: "分析中にエラーが発生しました。しばらくしてから再度お試しください。",
      },
      { status: 500 }
    )
  }
}
