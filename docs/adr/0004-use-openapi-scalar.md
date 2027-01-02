# ADR-0004: Honoのルート定義からOpenAPI仕様書を生成しScalarで表示する

- ステータス: Accepted
- 作成日: 2027-01-02
- 決定日: 2027-01-02
- 関連ADR: [ADR-0002](0002-use-two-workers.md)
- 置き換えるADR: なし
- 置き換え先のADR: なし

## 背景

Honoで入力・応答と仕様書を別々に更新すると、変更時に記述がずれる恐れがある。画面を実装する前にもAPIの動作を確認したい。

## 検討した選択肢

- Swagger UIも既存のOpenAPI文書を読み込み、ブラウザからAPIを試せる。
- Scalarは同じ文書から仕様とリクエスト例を表示し、画面上でAPIを実行できる。

## 決定内容

Honoのルートを @hono/zod-openapi で登録し、`/api/openapi.json` でOpenAPI 3.1の仕様を返す。`/api/docs` でScalarからこのJSONを参照する。

## 採用理由

両案ともHonoとの連携は小規模で済む。仕様とリクエスト例を読みながら実行できるScalarの操作性を優先した。

## 影響・懸念点

Scalarの表示には外部CDNへの通信が必要になる。仕様書の生成と実際のレスポンスの検証は別であり、APIの動作もテストする。

## 未確認事項・見直し条件

開発環境での表示とAPI実行はデプロイ後に確認する。外部スクリプトの利用を制限する場合は配信方法を見直す。

## 参考資料

[HonoのZod OpenAPI連携](https://hono.dev/examples/zod-openapi)・[ScalarのHono連携](https://scalar.com/products/api-references/integrations/hono)
