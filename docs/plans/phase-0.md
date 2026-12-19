# Phase 0：基盤構築計画

Phase 0では、Cairnの開発・実行・検証の土台を整える。各作業単位で目的、設定の意味、担当、確認方法を共有する。学習の進め方は[AGENTS.md](../../AGENTS.md)に従う。

## 前提

- [プロジェクト概要](../project-overview.md)と[採用済みADR](../adr/README.md)に沿って進める。
- 文書整備はCodexが担当できる。実装・設定変更・依存関係の導入は作業単位ごとに分担を決める。
- Node.jsとpnpm、ライブラリの具体的なバージョンは導入時の公式資料と互換性を確認して固定する。

## 作業順序

| 単位 | 内容・対象ファイルの目安 | 完了条件 |
| --- | --- | --- |
| P0-01 | 開発ルール、Git・ADR運用、初期ADR、概要、計画 | 文書を参照でき、GitHub flowの設定を確認済み |
| P0-02 | Node.jsとpnpmの役割、バージョン選定と導入。ルートの`package.json`の実行環境指定 | 採用バージョンでコマンドが動き、環境の再現手順を説明できる |
| P0-03 | モノレポの設定。`pnpm-workspace.yaml`、ルートと必要な内部パッケージの`package.json` | pnpmが各パッケージを認識し、内部依存を解決できる |
| P0-04 | TypeScript strict、共通型チェック、lint・formatを整える | ルートからチェックを実行できる |
| P0-05 | `apps/api`にHonoとWorkers設定を導入し、`GET /api/health`を実装 | ローカルのWorkers実行環境でJSON応答とHTTPステータスを確認できる |
| P0-06 | `apps/web`にTanStack StartとWorkers設定を導入する | トップページのSSRとビルドを確認できる |
| P0-07 | WebからAPIへHTTP Service Bindingを設定する。ブラウザ用通信とSSR用通信を整える | Webの同一オリジンからAPIへ接続でき、メソッド・本文・Cookie・レスポンスヘッダーを検証できる |
| P0-08 | `packages/db`のDrizzle接続とAPI側のローカルD1 Bindingを用意する | ローカルのWorkersから最小クエリを実行できる |
| P0-09 | ルートの開発スクリプトとVitest・Playwrightの最小構成を用意する | 単一コマンドで開発環境を起動でき、SSRとAPI接続のテストを実行できる |
| P0-10 | GitHub Actionsでinstall、型チェック、lint、テスト、buildを実行する | CIが成功し、必要なチェックをmainのRulesetに追加できる |
| P0-11 | 開発用CloudflareリソースとWorkerの疎通を確認する | 公開Webから非公開APIへ接続できる。開発用リソースと本番用の区別が分かる |
| P0-12 | `docs/architecture.md`と`docs/development.md`を実際の構成・コマンドに合わせて整備する | 初めての開発環境でも手順を再現できる |

各行は学習の区切りの目安とし、必要に応じてさらに小さく分ける。Tailwind CSS・shadcn/ui・TanStack QueryはWebの導入状況に合わせて、役割と必要性を説明して段階的に追加する。OpenAPIの最小仕様はAPIの導入に続けて扱う。

## 確認の方針

- HonoのHTTPレスポンス、SSRのHTML出力、Worker間通信を実行結果で確認する。
- Cookie転送は検証用のリクエスト・レスポンスで確認する。実際のOAuthログインはPhase 2で扱う。
- ローカルD1を利用し、マイグレーションや認証テーブルを含む本格的なDB設計は後続Phaseで扱う。
- CIは固定したlockfileに基づき、クリーンな環境で再現できることを確認する。
- Cloudflare上の疎通確認は開発用の最小機能を対象とする。本番公開はPhase 4で扱う。

## 完了条件

開発環境のバージョンと起動方法が記録され、Web・API・D1の最小接続、型チェック、必要なテストとビルド、CI、Cloudflare疎通確認が成功していること。各検証の結果と未解決事項を記録したうえでPhase 1へ進む。

現在の実装状況は[プロジェクト概要](../project-overview.md#10-現在の状態)で管理する。
