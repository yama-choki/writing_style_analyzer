"use client"

// 分析結果表示コンポーネント（マークダウン + コピーボタン）
import { useState } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { Copy, Check, FileText } from "lucide-react"

type AnalysisResultProps = {
  result: string
}

export function AnalysisResult({ result }: AnalysisResultProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // フォールバック: 古いブラウザ対応
      const textarea = document.createElement("textarea")
      textarea.value = result
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand("copy")
      document.body.removeChild(textarea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div
      className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-lg border border-white/40 overflow-hidden"
      data-testid="analysis-result"
    >
      {/* ヘッダー */}
      <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-blue-50/80 to-purple-50/80 border-b border-white/40">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg">
            <FileText className="w-3.5 h-3.5 text-white" aria-hidden="true" />
          </div>
          <span className="text-sm font-semibold text-gray-700">分析結果</span>
          <span className="text-xs text-gray-400 bg-white/60 px-2 py-0.5 rounded-full">
            Markdown
          </span>
        </div>

        {/* ワンクリックコピーボタン */}
        <button
          onClick={handleCopy}
          className={`group flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-1 ${
            copied
              ? "bg-green-100 text-green-700 border border-green-200"
              : "bg-white/60 hover:bg-white/80 text-gray-600 hover:text-gray-800 border border-gray-200/60 hover:border-gray-300 hover:scale-105 active:scale-95 shadow-sm hover:shadow-md"
          }`}
          aria-label={copied ? "コピーしました" : "マークダウンをコピー"}
          data-testid="copy-button"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              コピーしました
            </>
          ) : (
            <>
              <Copy
                className="w-3.5 h-3.5 group-hover:rotate-6 transition-transform duration-200"
                aria-hidden="true"
              />
              コピー
            </>
          )}
        </button>
      </div>

      {/* マークダウンレンダリング */}
      <div className="p-5 overflow-auto max-h-[500px]" data-testid="result-content">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h2: ({ children }) => (
              <h2 className="text-base font-bold text-gray-800 mt-5 mb-2 first:mt-0 flex items-center gap-2 before:content-[''] before:w-1 before:h-4 before:bg-gradient-to-b before:from-blue-500 before:to-purple-600 before:rounded-full">
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3 className="text-sm font-semibold text-gray-700 mt-3 mb-1.5">
                {children}
              </h3>
            ),
            p: ({ children }) => (
              <p className="text-sm text-gray-600 leading-relaxed mb-2">
                {children}
              </p>
            ),
            ul: ({ children }) => (
              <ul className="space-y-1 mb-3">{children}</ul>
            ),
            li: ({ children }) => (
              <li className="flex items-start gap-2 text-sm text-gray-600 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0 mt-1.5" aria-hidden="true" />
                <span>{children}</span>
              </li>
            ),
            strong: ({ children }) => (
              <strong className="font-semibold text-gray-800">{children}</strong>
            ),
            code: ({ children }) => (
              <code className="text-xs bg-gray-100 text-blue-700 px-1.5 py-0.5 rounded font-mono">
                {children}
              </code>
            ),
            hr: () => <hr className="my-3 border-gray-100" />,
          }}
        >
          {result}
        </ReactMarkdown>
      </div>
    </div>
  )
}
