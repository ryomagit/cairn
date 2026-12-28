# Cairnの開発手順

コマンドはリポジトリルートから実行します。Workerの役割やリクエストの流れは[アーキテクチャ](architecture.md)を参照してください。

## 1. 実行環境を準備する

Node.jsは [`.nvmrc`](../.nvmrc)、pnpmは [`package.json`](../package.json) の `packageManager` に従います。現在は Node.js `26.15.1` と pnpm `12.30.1` です。

nvmを使う場合、Node.jsが未導入なら `nvm install`、導入済みなら `nvm use` で切り替えます。新しいシェルでnvmが見つからない場合は `source "$HOME/.nvm/nvm.sh" --no-use` で初期化します。Node.jsを切り替えた後にpnpmが見つからない場合は、そのNode.js環境に `npm install --global pnpm@12.30.1` で導入します。

```sh
node --version
pnpm --version
pnpm install --frozen-lockfile
```

`--frozen-lockfile` は依存関係の宣言とlockfileが一致していることを要求します。依存を変更する場合はpnpmで追加・更新し、lockfileもコミットに含めます。

## 2. ローカルで起動する

```sh
pnpm dev
```

Web WorkerとAPI Workerが一括で起動します。ポートは空き状況と起動順で変わるため、`apps/web dev` のログに表示されたURLをブラウザで開きます。トップページに `API Health Status: ok` が表示され、同じURLの `/api/health` がHTTP 200と `{"status":"ok"}` を返せば、WebからAPIに届いています。終了は起動したターミナルで `Ctrl+C` を押します。

個別に起動する場合は `pnpm --filter @cairn/api dev` と `pnpm --filter @cairn/web dev` を使います。WebからAPIを利用するときは両方を起動します。Codexに起動やブラウザでの共同確認を任せる場合は [`run-cairn`](../.agents/skills/run-cairn/SKILL.md) を使えます。

### ローカルD1にマイグレーションを適用する

初回セットアップ時や新しいマイグレーションを取り込んだときは、まず未適用のファイルを確認します。

```sh
pnpm db:migrations:list:local
```

表示された[SQL](../packages/db/migrations/)を確認してから、次の順で適用し、未適用分が残っていないことを確認します。

```sh
pnpm db:migrations:apply:local
pnpm db:migrations:list:local
```

両スクリプトはAPIパッケージから `cf` を `--local` 付きで実行します。適用履歴はローカルD1の `d1_migrations` に記録され、再実行時には適用済みのファイルがスキップされます。

### スキーマを変更したときにSQLを生成する

[スキーマ](../packages/db/src/schema.ts)を変更したら、変更内容に合わせて名前を付けます。次は初回生成時の例です。既存のSQLを適用するだけなら生成は不要です。

```sh
pnpm db:generate --name=create_knowledge_entries
```

Drizzle Kitは前回のスナップショットとの差分からSQLを生成します。この時点ではD1に変更はありません。生成されたSQLをレビューし、上記の手順でローカル適用を確認します。`packages/db/migrations/` のSQLと `meta/` 内のJSONは一緒にGitで管理します。

### Local ExplorerでローカルD1を確認する

1. API Workerを起動します。`pnpm dev` で起動済みならそのまま使えます。
2. D1の `DB` BindingはAPI Workerにあるため、`apps/api dev` のログに表示されたURLの末尾に `/cdn-cgi/local/explorer` を付けてブラウザで開きます。APIがポート5173で起動した場合は [http://localhost:5173/cdn-cgi/local/explorer](http://localhost:5173/cdn-cgi/local/explorer) です。
3. [Local Explorer](https://developers.cloudflare.com/workers/local-development/local-explorer/) でD1の対象データベースを選び、SQL Studioでテーブルを確認します。初回マイグレーションの適用後は `knowledge_entries` と `d1_migrations` が表示されます。

SQLエディターで次のクエリを実行すると、適用済みのマイグレーションを確認できます。

```sql
SELECT id, name, applied_at FROM d1_migrations ORDER BY id;
```

初回の適用後は `0000_create_knowledge_entries.sql` が履歴に含まれます。未適用のファイルはリポジトリルートで `pnpm db:migrations:list:local` を実行して確認できます。

ローカルD1のデータと適用履歴はクラウド側と独立しています。Cairnで使用中の `cf` v1.2.0では `cf d1 query --local` が404を返すため、ローカルのSQL実行にはSQL Studioを使います。`--local` を外すとクラウド側が対象になります。

## 3. チェック・テスト・ビルドを実行する

```sh
pnpm run check
pnpm run typecheck
pnpm --filter @cairn/api run test
pnpm --filter @cairn/api run build
pnpm --filter @cairn/web run build
```

`check` はBiome、`typecheck` はWeb・API・DB・sharedの型チェックです。VitestはsharedのZodスキーマとAPIのHonoヘルスチェックを個別にテストします。sharedのテストだけ実行するには `pnpm --filter @cairn/shared run test` を使います。ビルド成果物は各Workerの `.cloudflare/output/` に生成されます。

PlaywrightでWeb経由のAPI疎通とSSRを確認するには、Chromiumを用意して次を実行します。テストはWorkerをポート5173と5174で起動するため、それらのポートを使っているローカル開発サーバーは先に停止してください。

```sh
pnpm exec playwright install chromium
pnpm run test:e2e
```

`main` 向けPRでは [GitHub Actions](../.github/workflows/ci.yml) が依存関係のインストールからテスト・ビルドまで実行します。`Validate pull request` の成功がマージ条件です。

## 4. Cloudflare開発環境へデプロイする

デプロイ先は、開発用D1を用意したCloudflareアカウントです。[APIの設定](../apps/api/cloudflare.config.ts)で `DB` がそのアカウントの開発用D1を参照し、[Webの設定](../apps/web/cloudflare.config.ts)で `API` が開発用API Workerを参照していることを確認します。別アカウントで再現する場合は、そのアカウントに開発用D1を用意し、API設定のD1 IDを合わせてから進めます。

はじめに `--dry-run` でローカルの成果物を検証できます。実際に公開するときは、必要に応じて `cf auth login` で認証し、API → Webの順にデプロイします。

```sh
pnpm --filter @cairn/api exec cf deploy --dry-run
pnpm --filter @cairn/api exec cf auth login
pnpm --filter @cairn/api exec cf deploy
pnpm --filter @cairn/web exec cf deploy
```

Webのデプロイ出力に表示された公開URLを使い、`/api/health` がHTTP 200と `{"status":"ok"}` を返すこと、`/` の初回HTMLに `API Health Status: ok` が含まれることを確認します。APIの通常の `workers.dev` URLは無効です。ヘルスチェックはAPIへの疎通確認で、クラウド上のD1でのSQL実行は未確認です。
