---
name: run-cairn
description: Cairnのローカル開発Workerを起動する。WebやAPIの起動、起動ログ、アクセス先URLの確認を頼まれたときに使う。
---

# Cairnのローカル起動

1. Cairnのルートで `AGENTS.md`、ルートと対象アプリの `package.json` を確認する。pnpmを使うシェルでは必要に応じて `source "$HOME/.nvm/nvm.sh" --no-use && nvm use` を同じルートで実行し、Node.jsとpnpmのバージョンを確認する。
2. 起動済みのWorkerは再利用する。両方を起動する場合は、ルートの `package.json` に一括起動スクリプトがあれば `pnpm dev` を使う。個別起動は `pnpm --filter @cairn/api dev` と `pnpm --filter @cairn/web dev`。別々に両方を起動する場合はAPIを先にする。一括起動を終了するときは起動したターミナルで Ctrl+C を送り、両Workerの待ち受けが終了したことを確認する。
3. ユーザーがRexで作業している場合、開発サーバーを新たに起動するなら、ユーザーが見ているRexセッションの専用ペインを既定とする。rexスキルに従い、セッションと分割元ペインを明示して、Cairnルートで起動する。対象を特定できない場合は既存ペインに入力せず、ユーザーに確認する。ペイン名とURLを共有し、検証のためだけに起動した場合は確認後にそのプロセスを停止する。
4. 各Workerの起動ログから実際のURLを取得する。ポートは起動順や空き状況で変わる。ログが取れなければリスナーとプロセスの作業ディレクトリでWebとAPIを区別する。IPv6のみで待ち受けている場合は `http://[::1]:<port>` を使う。
5. WorkerごとのURLと起動状態を報告する。起動を頼まれた場合は起動状態を維持する。

## 確認先

- APIの基本応答はAPI側の `GET /api/health` で 200 と `{"status":"ok"}` を確認する。Service Bindingの確認では同じパスをWeb側に送る。
- SSRはWeb側の `GET /` の初回HTMLをcurlで取得する。API状態の表示を確認する際は、Reactが文字列の間に挿入するHTMLコメントも考慮する。
- ローカルD1の確認にはAPI Workerの起動URLに `/cdn-cgi/local/explorer` を付け、下記の実ブラウザ確認手順でLocal Explorerを開く。D1のSQL Studioで `knowledge_entries` の存在と `SELECT name, applied_at FROM d1_migrations ORDER BY id;` の結果を確認する。初回適用後は `0000_create_knowledge_entries.sql` が履歴にある。
- 未適用分はルートの `pnpm db:migrations:list:local` で確認する。確認のみの依頼では適用やデータ変更を行わない。cf v1.2.0の `cf d1 query --local` は404になるため、リモートを対象にする `--local` なしのコマンドに切り替えない。詳細は `docs/development.md` を参照する。
- 静的な確認が必要ならルートの `pnpm run check`、`pnpm run typecheck`、対象Workerの `pnpm --filter @cairn/<app> run build` を使う。

## 実ブラウザでの画面確認

- UIの変更は、JavaScriptを有効にしたブラウザで、対象画面の表示と変更に関係する操作を確認する。Cairnルートから既存依存の `pnpm exec playwright cli` を使う。
- 確認専用のセッション名を選び、`pnpm exec playwright cli -s=<名前> open <WebのURL> --headed` で開く。ユーザーと一緒に確認できるよう、画面を表示するのを既定とする。開始時に開くURLと確認する操作を共有し、重要な操作の前後では画面の変化を追える間隔を取る。ユーザーが非表示での実行を希望した場合だけ、この手順の `--headed` を外す。`snapshot` で要素を読み、見つかった要素を `click` や `fill` で操作し、もう一度 `snapshot` で表示や遷移を確かめる。各コマンドで同じセッション名を使い、確認後はそのセッションを `close` する。
- 見た目の変更は必要に応じて `screenshot` で確認する。起動やループバック接続がサンドボックスで拒否された場合は、実行環境の承認手順に従う。
- `pnpm run test:e2e` はAPI疎通とSSRの回帰確認に使う。JavaScript無効のSSRテストに加え、UI差分では上記のブラウザ操作で確認する。
