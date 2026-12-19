# ADR-0003: Cloudflare CLIとVite plugin v2系の採用

- ステータス: Accepted
- 作成日: 2026-12-19
- 決定日: 2026-12-19
- 関連ADR: [ADR-0002](0002-use-two-workers.md)
- 置き換えるADR: なし
- 置き換え先のADR: なし

## 背景

Workersのローカル開発、ビルド、デプロイとリソース管理に使うツールを決める。Cairnでは新しい技術を優先しつつ、フレームワークと実行環境の互換性を確認して採用する。

## 検討した選択肢

- WranglerとCloudflare Vite plugin v1系。`wrangler.jsonc`を利用する従来の構成であり、既存の導入例を参照しやすい。
- Cloudflare CLI（`cf`）とCloudflare Vite plugin v2系。`cloudflare.config.ts`と新しいビルド・デプロイ方式を利用する構成。移行期のため、資料や依存関係の世代を確認する必要がある。

## 決定内容

`cf`とCloudflare Vite plugin v2系を採用する方針とする。Workersの設定は`cloudflare.config.ts`を使い、`cf`に対応した開発・ビルド・デプロイ手順を整備する。

Node.js、pnpm、Vite、TanStack Start、Hono、Cloudflare関連ツールの具体的なバージョンは、依存条件と安定性を確認したうえで決める。ベータ版が必要な場合は理由と影響を説明して相談する。

## 採用理由

- 新しいCloudflareの開発手順を実践的に学べる。
- TypeScriptによるWorkers設定とBindingsの型生成を利用できる。
- WorkersおよびCloudflareリソースの管理を共通のCLIで行える。

## 影響・懸念点

- Vite plugin v2系はWrangler形式の設定を読み込まず、v2のビルド成果物はWranglerからデプロイできない。設定とデプロイ方法の世代を揃える。
- フレームワークのテンプレートや資料に旧構成が含まれる場合がある。採用するバージョンの公式資料を確認する。
- 外部ライブラリのWorkers実行環境での動作、複数Workerのローカル接続、D1マイグレーション、テスト統合を確認する。

## 未確認事項・見直し条件

採用バージョン一式でのインストール、ビルド、型生成、ローカル起動、デプロイは未検証。Phase 0で順に確認し、採用方針の変更が必要になれば新しいADRに記録する。

## 参考資料

- [Cloudflare CLI](https://developers.cloudflare.com/cf/)
- [Cloudflare Vite plugin v1からv2への移行](https://developers.cloudflare.com/workers/vite-plugin/v2-beta/)（2026-12-19確認）
- [プロジェクト概要](../project-overview.md)
