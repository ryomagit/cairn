# Cairn

Cairn（ケルン）は、学習内容や技術ナレッジを蓄積・整理・振り返るためのWebアプリケーションです。名称は、登山道で目印として積み上げられる石に由来します。

まずは個人向けのナレッジ管理サービスとして開発し、MVP完成後にチームでの共有などへ段階的に拡張します。実用的なアプリの開発と、技術や設計判断の背景を理解することを目的としています。

## MVPでできること

- GitHubアカウントによるログイン、ログアウト、セッション管理
- Markdownによるナレッジの作成・編集・削除
- タグ管理、キーワード検索、一覧・詳細表示
- 自分が登録したナレッジのみ閲覧・編集できるアクセス制御
- スマートフォンでも利用できるレスポンシブな画面

## 採用方針

フロントエンドはTypeScript・React・TanStack Start、バックエンドはHono・Better Auth、データベースはCloudflare D1・Drizzle ORMを採用する方針です。

pnpm Workspacesによるモノレポとし、WebとAPIを独立したCloudflare Workersとして構成します。ブラウザからは同一オリジンでアクセスし、Worker間はHTTP Service Bindingで接続します。Cloudflareの開発・デプロイにはCloudflare CLI（`cf`）とCloudflare Vite plugin v2系を採用する方針です。

詳細な要件・技術スタック・構成・ロードマップの正本は、[プロジェクト概要](docs/project-overview.md)です。重要な設計判断の理由は[ADR](docs/adr/README.md)に記録します。

## 現在の開発状況

Phase 0（基盤構築）を完了し、[Phase 1（データベース・API）](docs/plans/phase-1.md)を進めています。

- 整備済み：学習を重視した作業ルール、Git・ADRの運用ルール、ADRテンプレート
- 整備済み：Gitの初回コミットとGitHubへのpush、GitHubのmain保護とSquashマージの設定
- 完了：Node.js 26.15.1・pnpm 12.30.1のバージョン固定
- 完了：pnpm Workspacesの基本設定と内部パッケージ参照の確認
- 完了：TypeScript strictの共通設定、ルートの型チェック実行窓口、Biomeの確認・自動修正コマンド
- 完了：Hono API Workerの基盤と`GET /api/health`を実装し、Biome・型チェック・ビルド・ローカル応答を確認
- 完了：TanStack StartのWeb Workerを構築し、トップページのSSRとビルドを確認
- 完了（P0-07）：Web WorkerとAPI WorkerをService Bindingで接続し、HTTP転送とSSRからのAPI呼び出しをローカルで確認
- 完了（P0-08）：API WorkerからDrizzle経由でローカルD1に接続し、`SELECT 1` の応答を確認
- 完了（P0-09）：開発環境の一括起動と、Vitest・PlaywrightによるヘルスチェックとSSRの確認を整備
- 完了（P0-10）：GitHub Actionsで依存関係のインストール、Biome、型チェック、Vitest、Playwright、両Workerのビルドを実行し、`Validate pull request` を `main` の必須チェックに設定
- Webはトップページ、APIはヘルスチェックと仕様書まで実装。ナレッジAPIとCairnのユーザー認証は未実装
- 整備済み：[ADR-0001：pnpm Workspacesによるモノレポの採用](docs/adr/0001-use-pnpm-workspaces.md)
- 整備済み：初期ADR 0002・0003と[Phase 0実装計画](docs/plans/phase-0.md)
- 完了（P0-11）：Cloudflareの開発環境で、公開Web Workerから非公開API WorkerへのService BindingとトップページのSSRを確認
- 完了（P0-12）：実際の構成とコマンドに合わせて、アーキテクチャと開発手順を文書化
- 完了（P1-01〜02）：ナレッジのデータモデルを決め、Drizzleスキーマと取得・登録用の型を定義。DBパッケージの型チェックを追加
- 完了（P1-03）：初回マイグレーションをローカルD1に適用し、テーブル・制約・索引と再適用時の履歴を確認（[開発手順](docs/development.md)）
- 完了（P1-04）：ナレッジAPIの設計とZod共有スキーマを整備。ヘルスチェックでOpenAPI 3.1とScalarの連携をローカル確認済み
- 開発用Web WorkerはCloudflare Accessで保護済み。仕様書のクラウド反映・確認は未実施

リポジトリルートで `pnpm dev` を実行し、Web側の起動URLで `/api/docs` を開くと、Scalarから `GET /api/health` を試せます。

- APIのテストは `pnpm --filter @cairn/api run test` で実行します。
- E2Eテストは `pnpm exec playwright install chromium` でChromiumを用意し、`pnpm run test:e2e` で実行します。Playwrightがポート5173と5174でWorkerを起動するため、一括起動中なら先に停止してください。

## 文書の読み方

| 文書 | 内容 |
| --- | --- |
| [プロジェクト概要](docs/project-overview.md) | 目的、要件、技術スタック、構成、ロードマップの正本 |
| [アーキテクチャ](docs/architecture.md) | 実装済みのWorker構成、リクエストの流れ、開発環境での公開範囲 |
| [開発手順](docs/development.md) | 環境準備、ローカル起動、テスト、ビルド、開発環境へのデプロイ |
| [AGENTS.md](AGENTS.md) | 学習を重視した進め方、作業単位ごとの分担、エージェントへの指示 |
| [Gitの運用ルール](docs/git-workflow.md) | ブランチ、コミット、PR、マージの運用 |
| [ADRの運用ルールと一覧](docs/adr/README.md) | 設計判断の記録方法と履歴 |
| [ADRテンプレート](docs/adr/template.md) | 設計判断を記録するためのひな形 |
| [Phase 0実装計画](docs/plans/phase-0.md) | 基盤構築の作業単位と完了条件 |
| [Phase 1実装計画](docs/plans/phase-1.md) | ナレッジのデータモデル、APIの作業単位と確認方法 |

新しいセッションでは、READMEとプロジェクト概要を読んだうえで、対象ファイルとGitの状態を確認してから作業を始めてください。
