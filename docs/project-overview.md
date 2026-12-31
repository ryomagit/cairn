# Cairn — プロジェクト概要

この文書は、Cairnの目的、要件、採用方針、ロードマップの正本です。新しいセッションでも、会話履歴に依存せずにプロジェクトの前提を確認できるようにします。

技術スタックやディレクトリ構成は採用方針・構成案を表します。実装済みの範囲は「現在の状態」に記載し、個々の判断理由は[ADR](adr/README.md)に残します。

## 1. コンセプト

Cairn（ケルン）は、学習内容や技術ナレッジを蓄積・整理・振り返るためのWebアプリケーションです。

名称は、登山道で目印として積み上げられる石に由来します。日々の知識を積み重ねることをコンセプトとし、まずは個人向けのナレッジ管理サービスを開発します。将来的にはチームでのナレッジ共有にも対応します。

## 2. 開発目的

実用的なアプリケーションを作るとともに、以下の技術を実践的に習得します。

- モダンなTypeScriptによるフルスタック開発
- TanStack StartによるSSR・ルーティング
- Honoによるバックエンド・REST API開発と型安全なAPI設計
- OAuth 2.0、OpenID Connect、SAML 2.0
- 認証・認可・セッション管理
- データベース設計とマイグレーション
- Cloudflareによるサーバーレスインフラ
- CI/CD、ソフトウェアテスト、セキュリティ診断

動作するものを完成させることに加え、各技術の仕組みと設計上の判断を理解することを重視します。作業単位ごとに背景を説明し、ユーザー自身が実装するかCodexに任せるかを相談します。詳しい進め方は[AGENTS.md](../AGENTS.md)に従います。

## 3. MVPの範囲

### 機能

- GitHubアカウントによるログイン
- ログアウトとセッション管理
- ナレッジの作成・編集・削除
- Markdownによる記事管理
- タグ管理
- キーワード検索
- ナレッジの一覧・詳細表示
- レスポンシブデザイン

### アクセス制御

各ユーザーは、自身が登録したナレッジのみ閲覧・編集できます。アクセス権限は必ずバックエンド側で検証します。

一覧・検索・詳細表示・更新・削除や、タグの紐付けを含めてユーザー単位の制御を設計します。DB・API設計の段階から所有者を考慮し、認証・認可が整う前のナレッジAPIはローカル検証の範囲で扱います。

### MVP後の拡張候補

- Googleログイン
- 学習履歴の可視化、ブックマーク、復習・リマインダー
- 画像・ファイルの添付
- ナレッジ間の関連付け、ナレッジの外部公開
- ワークスペース管理、メンバー招待、チーム内のナレッジ共有
- RBAC、マルチテナント
- 組織単位のSSO設定、監査ログ

これらはMVP完成後に段階的に追加します。

## 4. 技術スタックの採用方針

| 分野 | 技術 |
| --- | --- |
| フロントエンド | TypeScript、React、TanStack Start、TanStack Router、TanStack Query |
| スタイリング・UI | Tailwind CSS、shadcn/ui |
| バックエンド | TypeScript、Hono、Zod、REST API、OpenAPI |
| API通信の追加候補 | Hono RPC（必要に応じて採用） |
| データベース | Cloudflare D1（SQLite）、Drizzle ORM、Drizzle Kit |
| 認証・認可 | Better Auth、GitHub OAuth。Google OIDC・Keycloakは後続段階で追加 |
| インフラ | Cloudflare Workers、Cloudflare D1。Cloudflare R2は必要に応じて採用 |
| Cloudflareの開発・デプロイ | Cloudflare CLI（`cf`）、Cloudflare Vite plugin v2系、`cloudflare.config.ts` |
| 開発環境 | pnpm Workspaces、GitHub、GitHub Actions。DockerはKeycloakなどのローカル検証用 |
| テスト・診断 | Vitest、Playwright、OWASP ZAP |

相互に対応する最新安定版を優先し、導入時に具体的なバージョンと互換性を確認して固定します。ベータ版を採用する必要がある場合は、理由と影響を説明して相談します。

Phase 0でCloudflare CLIとVite plugin v2系を導入し、両Workerのビルドと開発環境へのデプロイを確認しました。

## 5. アーキテクチャの方針

フロントエンドとバックエンドを論理的に分離し、独立した2つのCloudflare Workersとして構成します。Worker間はHTTP Service Bindingで接続します。

```text
Browser
  |
  | HTTPS（同一オリジン）
  v
Web Worker：TanStack Start
  +-- 画面のルーティング・SSR
  |
  | /api/* の転送、SSR時のAPI呼び出し
  | HTTP Service Binding
  v
API Worker：Hono
  +-- 入力検証・認可・ビジネスロジック
  +-- Better Auth
  |     +-- GitHub
  |     +-- 将来：Google / ローカル検証用Keycloak
  +-- Drizzle ORM
        +-- Cloudflare D1
```

- ブラウザからのAPIアクセスは原則として同一オリジンとし、Web Workerの`/api/*`を経由させます。
- API Workerの直接公開は無効化し、Web WorkerからService Bindingで呼び出す構成にします。
- D1へのアクセスと認証・認可・ビジネスロジックはAPI Worker側に集めます。
- StartのServer Functionsを利用する場合も、業務処理やDB操作はHono側のAPIを呼び出す構成にします。
- Honoの採用には、バックエンドフレームワークとREST APIを学ぶ目的があります。
- CookieやOAuthのコールバックURLは外部向けの同一オリジンに揃え、転送時のヘッダーの扱いを検証します。
- SSRで利用するQueryClientなど、ユーザーに依存する状態をリクエスト間で共有しない設計にします。
- 必要以上にサービスを分割せず、初期段階のWorkerはWebとAPIの2つに留めます。

ローカルでもWorkers実行環境とService Bindingによる接続を確認し、ローカル開発は可能な限り単一コマンドで起動できるようにします。

## 6. ディレクトリ構成案

pnpm Workspacesによるモノレポ構成を採用します。以下は完成に向けた配置案であり、現在存在するファイルの一覧ではありません。

```text
cairn/
├── apps/
│   ├── web/                 # TanStack Start
│   └── api/                 # Hono / Better Auth
├── packages/
│   ├── db/                  # DBスキーマ・マイグレーション
│   └── shared/              # 公開APIの共通型・Zodスキーマ
├── infra/
│   └── keycloak/            # 後続段階のローカル認証検証用
├── docs/
│   ├── project-overview.md  # 目的・要件・採用方針の正本
│   ├── architecture.md      # 詳細設計時に追加
│   ├── development.md       # 開発環境構築時に追加
│   ├── git-workflow.md
│   └── adr/
├── .github/
│   └── workflows/           # CI導入時に追加
├── .codex/
│   └── config.toml
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
├── package.json
├── README.md
└── AGENTS.md
```

`packages/shared`には公開APIの入出力に使う型・Zodスキーマを置き、DBスキーマやシークレット、認証のサーバー実装は含めません。内部パッケージは`workspace:*`で参照する方針です。

初期段階ではTurborepoなどを導入せず、必要になった段階で検討します。

## 7. 認証の学習方針

以下の順序は、後述する開発ロードマップとは別の、認証に関する学習の段階です。

| 段階 | 内容 | 学ぶ事項 |
| --- | --- | --- |
| 認証学習1 | GitHub OAuth | OAuth 2.0、Authorization Code Flow、state、アクセストークン、セッションCookie |
| 認証学習2 | Google OIDC | OpenID Connect、IDトークンとアクセストークンの違い、JWT検証、JWKS、PKCE、nonce |
| 認証学習3 | ローカルのKeycloak | Docker上の認証基盤の設定と動作 |
| 認証学習4 | SAML 2.0 | IdP、SP、SAML Assertion、メタデータ、XML署名・証明書、SSO |

- 認証プロトコルや暗号処理は独自実装せず、信頼できるライブラリを利用します。
- KeycloakとSAMLは、まずローカル環境で検証します。
- SAMLを学ぶ段階で、どのコンポーネントをIdP・SPとするかを明示して設計します。
- SAMLライブラリの機能対応と、採用バージョンのWorkers上での動作確認は別に扱います。

## 8. 開発方針

- TypeScriptのstrictモードを有効化します。
- フレームワーク固有の処理とビジネスロジックを分離します。
- APIの入力値をZodで検証し、API仕様をOpenAPIで管理します。
- DBスキーマと変更をマイグレーションで管理し、生成・適用の手順を揃えます。
- シークレットをGitHubにコミットせず、本番のシークレットはCloudflare Secretsで管理します。
- 過剰な抽象化や不要な依存関係を避けます。
- 重要な設計判断はADRに記録します。
- Cloudflareの無料枠で運用できる構成を優先し、実際の利用量と制約を確認します。
- 各作業単位で変更に応じた確認・テストを行い、実行結果と未確認事項を区別します。
- CIの型チェック・テスト・ビルドなどはPhase 0から段階的に整え、自動デプロイは後続段階で扱います。

## 9. 開発ロードマップ

| Phase | 目的 | 主な作業 |
| --- | --- | --- |
| 0 | 基盤構築 | 開発・Git・ADRのルール、初期ADR、モノレポ、Start / Hono、ローカル開発環境、基本CI、Cloudflareへの疎通確認 |
| 1 | データベース・API | D1 / Drizzle、所有者を考慮したナレッジCRUD API、Zod / OpenAPI。ナレッジAPIはローカルで検証 |
| 2 | 認証 | Better Auth、GitHub OAuth、セッション管理、ユーザー単位のアクセス制御 |
| 3 | フロントエンド | ナレッジ管理画面、Markdownエディター、タグ、検索 |
| 4 | 本番公開 | 本番デプロイ、GitHub ActionsによるCI/CD、テスト・セキュリティ診断 |
| 5 | 拡張・技術学習 | Google OIDC、Keycloak、SAML、マルチテナント、RBACなど |

Phase 3の本格的なUI構築に先立ち、必要に応じてAPIや認証の動作確認用の最小画面を各段階で用意します。Phase 0のCloudflare疎通確認と、認証・認可を備えたPhase 4の本番公開は区別します。

## 10. 現在の状態

Phase 0を完了し、[Phase 1の実装計画](plans/phase-1.md)に沿ってデータベースとAPIの開発を進めています。

| 項目 | 状態 |
| --- | --- |
| 学習・コミュニケーション・分担ルール | AGENTS.mdに記載済み |
| Git・ADRの運用ルールとADRテンプレート | 整備済み |
| Git初期化・初回コミット・GitHubへのpush | 完了 |
| GitHubの公開範囲 | Public |
| GitHubのマージ方法 | Squashのみ許可。コミット名には常にPRタイトルを使用 |
| mainのRuleset | Active。PR必須、承認0人、削除・force push禁止、Bypassなし。GitHub Actionsの `Validate pull request` が必須 |
| Codexのプロジェクト設定 | .codex/config.tomlにworkspace-writeを指定。通常のプロジェクトファイルへの書き込みを確認済み |
| プロジェクト概要 | READMEと本文書に記載 |
| 個別の設計ADR | [初期ADR 0001〜0003](adr/README.md)を記録 |
| Phase 0実装計画 | [作業単位と完了条件](plans/phase-0.md)を記録 |
| Node.js・pnpmのバージョン固定 | Node.js 26.15.1・pnpm 12.30.1を指定し、ローカル環境で確認済み |
| pnpm Workspaces | `apps/*`・`packages/*`を登録し、4パッケージの認識と`@cairn/shared`の内部参照を確認済み |
| TypeScript・lint・format | 共通`strict`設定とルートの型チェック実行窓口、Biome 2.6.11の確認・自動修正コマンドを設定。API・Web Workerの型チェックとBiomeチェックを確認済み |
| API Worker | Honoを導入し、`GET /api/health`を実装。ローカル応答を確認済み |
| Web Worker | TanStack Startを導入し、トップページのSSRとローカルビルドを確認済み |
| WebとAPIの接続 | HTTP Service Bindingで接続。Web経由のGET・POST転送と、トップページのSSRからのAPI呼び出しをローカルで確認済み |
| DB接続 | API WorkerにD1 Bindingを追加し、`packages/db` のDrizzle経由でローカルD1への `SELECT 1` を確認済み |
| ローカル開発・テスト | `pnpm dev` でWeb・APIを一括起動。VitestでsharedのZodスキーマ38件とHonoのヘルスチェック、PlaywrightでWeb経由のAPI疎通と初回HTMLのSSRを確認済み |
| CI | `main` 向けPRで依存関係のインストール、Biome、型チェック、Vitest、Playwright、API・Web Workerのビルドを実行し、成功を確認済み |
| DB設計・スキーマ（P1-01〜02） | 所有者を含む6列、タイトルのCHECK制約、一覧用の複合インデックスをDrizzleで定義。取得・登録用の型を公開し、DB単体とワークスペース全体の型チェックを確認済み |
| 初回マイグレーション（P1-03） | ローカルD1でテーブル・制約・索引と再適用時の履歴を確認。クラウドD1には未適用 |
| API設計・共有スキーマ（P1-04 Task 1〜6・8） | REST経路・入出力・RFC 9457・カーソル方式を設計。Zod 4.6.7スキーマと38件のsharedテストを追加し、CIで実行。Hono・OpenAPI連携とナレッジAPIは未実装 |
| Cloudflareの開発環境 | `cairn-web-dev` と `cairn-api-dev` をデプロイ済み。Web経由の `/api/health` とトップページのSSRはHTTP 200、APIの `workers.dev` URLへの直接アクセスはHTTP 404を確認 |
| クラウド上のD1 | API Workerの `DB` Bindingに開発用D1を指定。クラウド上でのSQL実行は未確認 |
| 本番デプロイ | 未実施 |

[アーキテクチャ](architecture.md)と[開発手順](development.md)にPhase 0の構成とコマンドを記録しました。P1-04ではREST経路・入出力・RFC 9457・カーソル方式を設計し、Zod共有スキーマと38件のテストを追加しました。次はHonoとOpenAPI 3.1を連携します。

## 11. 次の段階で具体化する事項

- ナレッジAPIの仕様とクラウドD1へのマイグレーション適用手順
- タグ・キーワード検索・Markdownエディターの具体的な実装
- GitHub OAuthの環境別設定と、Cookie・SSRの扱い
- 本番公開に向けたCloudflareのアカウント・リソース・公開先の設定

これらは対応する作業単位で説明・検証し、重要な判断をADRに記録します。

## 12. 文書の維持

- READMEは入口と要約とし、要件・採用方針の詳細は本文書で管理します。
- 目的・機能範囲・採用方針が変わった場合は本文書を更新し、READMEの要約にも必要な変更を反映します。
- 設計判断を変更する場合は、[ADRの運用ルール](adr/README.md)に従って理由と履歴を残します。
- プロジェクトの進捗は「現在の状態」に記載し、学習上の習熟度評価や個人的な学習履歴は記録しません。
- 実装済みの構成と開発コマンドが変わったら、[アーキテクチャ](architecture.md)と[開発手順](development.md)に反映します。

関連する運用は、[AGENTS.md](../AGENTS.md)と[Gitの運用ルール](git-workflow.md)を参照してください。
