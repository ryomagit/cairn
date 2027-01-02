# Cairnのアーキテクチャ

現在の構成を説明します。機能要件は[プロジェクト概要](project-overview.md)、Workerの分割理由は[ADR-0002](adr/0002-use-two-workers.md)を参照してください。

## 全体構成

```mermaid
flowchart LR
  Client["ブラウザ・HTTPクライアント"] -->|"開発用 workers.dev"| Access["Cloudflare Access"]
  Access -->|"許可"| Web["Web Worker / TanStack Start"]
  Client -->|"ローカル"| Web
  Web -->|"HTTP Service Binding: env.API"| API["API Worker / Hono"]
  API -.->|"D1 Binding: env.DB"| DB[("D1")]
```

D1への点線は、Bindingは設定済みで、現在のヘルスチェックはD1にクエリを送らないことを表します。

| 場所 | 役割 |
| --- | --- |
| [`apps/web`](../apps/web) | 外部からの入口。TanStack Startで画面をSSRし、`/api/` 配下のGET・POSTをAPI Workerへ渡す |
| [`apps/api`](../apps/api) | HonoでAPIを処理する。ヘルスチェック、OpenAPI仕様書、ScalarのHTMLを返す |
| [`packages/db`](../packages/db) | D1 Bindingを受け取ってDrizzleでクエリを実行するための入口を提供する |

## リクエストの流れ

### WebのURLでAPIを呼ぶ

1. クライアントがWeb Workerの `GET /api/health` を呼びます。
2. [WebのAPIルート](../apps/web/src/routes/api/%24.ts)が、受け取った `Request` を `env.API.fetch(request)` に渡します。
3. [Hono](../apps/api/src/index.ts)はパスとメソッドに対応する処理を実行し、`{"status":"ok"}` を返します。Web WorkerはAPIの `Response` を返します。

Webと同じオリジンにAPIの入口があるため、ブラウザはWebのURLから呼び出せます。

### トップページをSSRする

1. クライアントが `/` を開くと、[トップページ](../apps/web/src/routes/index.tsx)の `loader` がサーバー関数を呼びます。
2. サーバー関数は受信リクエストのURLを基に `/api/health` のURLを組み立て、`env.API.fetch` でHonoへ送ります。送信先のWorkerはBindingが決めます。
3. TanStack Startが取得した状態を初回HTMLに組み込み、クライアントへ返します。

## API仕様書

[Honoのルート定義](../apps/api/src/index.ts)を `app.openapi()` で登録し、`app.doc31()` がOpenAPI 3.1のJSONを返します。ブラウザが `/api/docs` のHTMLを開くと、Scalarが同じオリジンの `/api/openapi.json` を取得します。Webの既存のAPI転送を使うため、画面専用のWebルートは不要です。現在の仕様書にはヘルスチェックだけが載ります。

## Cloudflare開発環境

- [Web Workerの設定](../apps/web/cloudflare.config.ts)では `cairn-web-dev` の `workers.dev` URLを有効にし、`API` Bindingで `cairn-api-dev` を参照します。
- [API Workerの設定](../apps/api/cloudflare.config.ts)では通常の `workers.dev` URLとプレビューURLを無効にし、`DB` Bindingに開発用D1を指定します。
- [Access](adr/0005-protect-dev-worker.md)はWebの通常URL全体に適用しています。未認証時はログイン画面へ転送されます。認証後のトップページと、適用前のWeb経由のヘルスチェック・SSR、APIの通常URLへの直接アクセス時の404を確認済みです。
- Accessは開発環境への入場を制御します。記事の所有者確認は引き続きAPIの責務です。
- Drizzle経由の `SELECT 1` はローカルD1で確認済みです。クラウド上でのSQL実行は未確認です。
