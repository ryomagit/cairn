# Cairnのアーキテクチャ

Phase 0で実装した構成を説明します。機能要件と今後の方針は[プロジェクト概要](project-overview.md)、Workerを分けた理由は[ADR-0002](adr/0002-use-two-workers.md)を参照してください。

## 全体構成

```mermaid
flowchart LR
  Client["ブラウザ・HTTPクライアント"] -->|"HTTPS"| Web["Web Worker / TanStack Start"]
  Web -->|"HTTP Service Binding: env.API"| API["API Worker / Hono"]
  API -.->|"D1 Binding: env.DB"| DB[("D1")]
```

D1への点線は、Bindingは設定済みで、現在のヘルスチェックはD1にクエリを送らないことを表します。

| 場所 | 役割 |
| --- | --- |
| [`apps/web`](../apps/web) | 外部からの入口。TanStack Startで画面をSSRし、`/api/` 配下のGET・POSTをAPI Workerへ渡す |
| [`apps/api`](../apps/api) | HonoでAPIを処理する。現在の公開Web経由で利用できるAPIは `GET /api/health` |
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

## Cloudflare開発環境

- [Web Workerの設定](../apps/web/cloudflare.config.ts)では `cairn-web-dev` の `workers.dev` URLを有効にし、`API` Bindingで `cairn-api-dev` を参照します。
- [API Workerの設定](../apps/api/cloudflare.config.ts)では通常の `workers.dev` URLとプレビューURLを無効にし、`DB` Bindingに開発用D1を指定します。
- 開発環境ではWeb経由のヘルスチェックとSSRがHTTP 200、APIの通常の `workers.dev` URLへの直接アクセスがHTTP 404になることを確認しました。
- Drizzle経由の `SELECT 1` はローカルD1で確認済みです。クラウド上でのSQL実行は未確認です。
