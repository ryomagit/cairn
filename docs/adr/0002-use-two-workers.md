# ADR-0002: WebとAPIを独立したWorkersとして構成する

- ステータス: Accepted
- 作成日: 2026-12-19
- 決定日: 2026-12-19
- 関連ADR: [ADR-0001](0001-use-pnpm-workspaces.md)
- 置き換えるADR: なし
- 置き換え先のADR: なし

## 背景

SSRとバックエンドのREST API開発を学ぶため、TanStack StartとHonoの責務を明確にする。ブラウザとAPIの通信ではCookieによるセッション管理を利用し、CORSやOAuthのコールバック設定の複雑さを抑えたい。

## 検討した選択肢

- 1 WorkerにStartとHonoを同居させる。開発・デプロイは簡単になるが、独立したバックエンドの運用を学ぶ機会が少なくなる。
- 2 WorkersをHTTP Service Bindingで接続する。責務を分割しながら、ブラウザ向けの公開オリジンを統一できる。Worker間の接続設定が必要になる。
- WebとAPIを別オリジンで公開する。APIを独立して公開しやすいが、CORS、Cookie、認証設定の調整が増える。

## 決定内容

2 Workersを採用する。Web Workerを外部向けの入口とし、`/api/*`をHTTP Service Bindingの`fetch`でAPI Workerに転送する。SSR時もサーバー専用の経路からAPIを呼び出す。

Web Workerは画面、SSR、通信の転送を担当する。API WorkerはHono、認証・認可、業務処理、D1へのアクセスを担当する。API Workerは直接公開しない。

## 採用理由

- SSRとREST APIの実装・運用をそれぞれ学べる。
- ブラウザ向けURLを同一オリジンに統一でき、CookieやOAuthコールバックの設計を簡潔にできる。
- HTTPのリクエストとレスポンスを通じて、APIの境界を明示できる。
- 2つのWorkerに留めることで、必要な責務の分離を保ちながら運用の複雑化を抑える。

## 影響・懸念点

- API Workerへの転送はメソッド、本文、必要なリクエストヘッダー、ステータス、レスポンスヘッダーを維持する。Cookieと複数のSet-Cookie、Locationを検証する。
- 認証時の公開URL、信頼するOrigin、コールバックURLを環境ごとに揃える。
- ユーザーのアクセス権限はAPI Worker自身で検証する。ユーザーに依存するSSR状態をリクエスト間で共有しない。
- ローカルでのWorker間接続、デプロイ手順、無料枠の制約について検証が必要になる。

## 未確認事項・見直し条件

Phase 0で両Workerのローカル起動、Service Binding、SSRからの呼び出し、HTTP転送、開発用デプロイを検証する。実際のOAuthと認可はPhase 2で確認する。運用負荷や実行環境の制約で構成が成立しない場合は、代替構成を再検討する。

## 参考資料

- [Cloudflare Service Bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/)
- [HTTP Service Bindings](https://developers.cloudflare.com/workers/runtime-apis/bindings/service-bindings/http/)（2026-12-19確認）
- [プロジェクト概要](../project-overview.md)
