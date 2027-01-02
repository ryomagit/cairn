# ADR-0005: Cloudflare Accessで開発用Web Worker全体を保護する

- ステータス: Accepted
- 作成日: 2027-01-02
- 決定日: 2027-01-02
- 関連ADR: [ADR-0002](0002-use-two-workers.md)
- 置き換えるADR: なし
- 置き換え先のADR: なし

## 背景

開発用Webの通常URLは外部から到達できる。Cairnのログイン実装前から、仕様書を含む開発環境の利用者を限定したい。

## 検討した選択肢

- ローカル限定なら外部から仕様書を閲覧できないが、開発環境で実際の転送経路を試せない。GitHub Pagesは公開用の静的配信に向くが、別オリジンからのAPI実行に追加の検討が必要になる。
- Cloudflare Accessで開発用Webのホスト全体を保護すれば、認証後に同一オリジンで仕様書とAPIを利用できる。

## 決定内容

開発用Webの通常の workers.dev URL全体にAccessを適用する。ログインはOne-time PINに限定し、ポリシーで指定メールアドレスのみ許可する。APIはService Binding経由のままとする。

## 採用理由

Webが唯一の外部入口であり、各ルートに個別の制限を実装せずに保護できる。Better Authの導入を待たずに適用できる。

## 影響・懸念点

未認証のHTTPクライアントはログイン画面へ転送される。Accessは記事の所有者を判定しない。Phase 1のナレッジAPIの検証範囲は引き続きローカルに限る。

## 未確認事項・見直し条件

別の公開経路の追加時、OAuthコールバックやCIからのアクセスが必要になった時に保護範囲を再検討する。本番の公開方針は別途決める。

## 参考資料

[Workersの公開範囲](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)・[Accessポリシー](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/common-policies/)
