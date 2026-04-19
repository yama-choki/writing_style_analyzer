# Writing Style Analyzer

AI時代の個人らしさを守る文体分析アプリ。入力した文章から特有の文体・ライティングルール・特徴・雰囲気を抽出し、AIツールで活用しやすいマークダウン形式で出力します。

## 機能

- **文体分析**: 最大2000文字のテキストをGemini AIで分析
- **マークダウン出力**: 文体特徴・語彙傾向・構成パターン・AIプロンプト用ルールを構造化出力
- **ワンクリックコピー**: 分析結果を即座にクリップボードへ
- **分析履歴**: localStorageに最大5件を自動保存・再閲覧
- **無料枠保護**: Gemini API無料枠の日次上限（950回）を超える前にクライアント側でガード

## 技術スタック

| 項目 | 採用技術 |
|------|---------|
| フレームワーク | Next.js 16.2.3 (App Router, Turbopack) |
| UI | React 19, Tailwind CSS 4.x, shadcn/ui |
| AI | Google Gemini API (`gemini-2.5-flash-lite`) |
| 言語 | TypeScript (strict) |
| テスト | Vitest 4.x + React Testing Library |
| フォント | Geist Sans / Geist Mono |

## デザインシステム

Apple Human Interface Guidelines に準拠した Glassmorphism UI。

### カラーシステム

8色グラデーションパレット（サンシャイン・ブロッサム・オーシャン・フォレスト・ラベンダー・サンセット・ミスト・ミント）で統一感を確保。

### 背景アーキテクチャ（3層構造）

```
Layer 1: bg-gradient-to-br from-slate-50 via-white to-blue-50  （ベース）
Layer 2: from-blue-500/5 via-purple-500/5 to-pink-500/5        （装飾オーバーレイ）
Layer 3: blur-3xl 円形グラデーション × 2                       （奥行き演出）
```

### Glassmorphism 仕様

| 要素 | クラス |
|------|-------|
| ヘッダー | `bg-white/70 backdrop-blur-xl border-white/20` |
| カード | `bg-white/60 backdrop-blur-sm border-white/40` |
| ボタン | `bg-white/40 backdrop-blur-sm border-white/30` |

### アニメーション

- 基本トランジション: `transition-all duration-200 ease-out`
- アイコン回転: `transition-transform duration-300`
- スケール: `hover:scale-105 active:scale-95`

## セットアップ

```bash
# 依存関係インストール
npm install

# .env.local に Gemini API キーを設定
echo "GEMINI_API_KEY=your_api_key_here" > .env.local

# 開発サーバー起動
npm run dev
```

## コマンド

```bash
npm run dev      # 開発サーバー起動 (Turbopack)
npm run build    # 本番ビルド (Turbopack)
npm run start    # 本番サーバー起動
npm run lint     # ESLint 実行
npm run test     # Vitest テスト実行
```

## ディレクトリ構成

```
src/
├── app/
│   ├── api/analyze/route.ts   # Gemini API エンドポイント
│   ├── globals.css            # Tailwind CSS 4.x + カスタムスクロールバー
│   ├── layout.tsx             # ルートレイアウト（メタデータ・フォント）
│   └── page.tsx               # メインページ（状態管理・オーケストレーション）
├── components/
│   ├── Header.tsx             # Glassmorphism 固定ヘッダー
│   ├── TextInputSection.tsx   # テキスト入力 + 文字数カウンター + 分析ボタン
│   ├── AnalysisResult.tsx     # マークダウンレンダリング + コピーボタン
│   ├── HistoryList.tsx        # 分析履歴リスト（選択・削除）
│   ├── LoadingSpinner.tsx     # 分析中アニメーション
│   ├── EmptyState.tsx         # ウェルカム画面（機能紹介グリッド）
│   └── ui/                    # shadcn/ui コンポーネント
├── lib/
│   ├── constants.ts           # 定数（上限値・モデル名・ストレージキー）
│   ├── types.ts               # 型定義
│   ├── storage.ts             # localStorage ユーティリティ
│   └── utils.ts               # cn() ヘルパー
└── __tests__/                 # Vitest テスト（32件）
```

## セキュリティ

- `GEMINI_API_KEY` はサーバーサイドのみ参照（`NEXT_PUBLIC_` プレフィックスなし）
- 全AI処理は `/api/analyze` ルートで実行
- 入力値は2000文字でバリデーション

## 無料枠について

本サービスは **Gemini API 無料枠** を使用しています。無料枠でのご利用時、入力データはGoogleのサービス改善に使用される場合があります。個人情報・機密情報の入力はお控えください。

- 使用モデル: `gemini-2.5-flash-lite`（無料枠内で最速）
- 日次上限: 950リクエスト/日（公式上限1,000の95%でガード）
- レート制限: 分間12リクエスト（公式上限15の80%でガード）
- 上限超過時: APIエラーをキャッチしてUI上にメッセージ表示
