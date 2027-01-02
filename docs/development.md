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

### VS CodeでTypeScript 7を使う

CLIとエディターで診断が異なる場合は、まず `pnpm exec tsc --version` と `pnpm --filter @cairn/api typecheck` でプロジェクト側を確認します。VS Code 1.151.1で内蔵の6.0.3しか選べなかった環境では、以下の手順で解消しました。

1. リポジトリルートを開き、Microsoftの [TypeScript (Native Preview)](https://marketplace.visualstudio.com/items?itemName=TypeScriptTeam.native-preview) をインストールします。
2. TypeScriptファイルを開き、コマンドパレットで `TypeScript (Native Preview): Enable (Experimental)` を実行します。必要に応じてウィンドウを再読み込みします。
3. エディターとCLIで診断を比較します。ネイティブ言語サービスがすでに有効な場合は追加設定は不要です。

## 2. ローカルで起動する

```sh
pnpm dev
```

Web WorkerとAPI Workerが一括で起動します。ポートは空き状況と起動順で変わるため、`apps/web dev` のログに表示されたURLをブラウザで開きます。トップページに `API Health Status: ok` が表示され、同じURLの `/api/health` がHTTP 200と `{"status":"ok"}` を返せば、WebからAPIに届いています。終了は起動したターミナルで `Ctrl+C` を押します。

個別に起動する場合は `pnpm --filter @cairn/api dev` と `pnpm --filter @cairn/web dev` を使います。WebからAPIを利用するときは両方を起動します。Codexに起動やブラウザでの共同確認を任せる場合は [`run-cairn`](../.agents/skills/run-cairn/SKILL.md) を使えます。

### API仕様を確認する

1. Web側の起動URLで `/api/openapi.json` を開き、`openapi` が `3.1.0`、`paths` に `/api/health` の `get` があることを確認します。
2. 同じWeb側の `/api/docs` を開き、Scalarで `GET /api/health` の「Test Request」から「Send」を押します。HTTP 200と `{"status":"ok"}` が期待値です。
3. HTMLは返るのに画面が表示されない場合は、開発者ツールのNetworkで仕様書JSONと外部CDN（jsDelivr）のJavaScriptを取得できたか確認します。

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

`check` はBiome、`typecheck` はWeb・API・DB・sharedの型チェックです。VitestはsharedのZodスキーマとAPIのヘルスチェック・仕様書JSON・ScalarのHTML（仕様書の参照先を含む）を個別にテストします。sharedのテストだけ実行するには `pnpm --filter @cairn/shared run test` を使います。ビルド成果物は各Workerの `.cloudflare/output/` に生成されます。

PlaywrightでWeb経由のAPI疎通とSSRを確認するには、Chromiumを用意して次を実行します。テストはWorkerをポート5173と5174で起動するため、それらのポートを使っているローカル開発サーバーは先に停止してください。

```sh
pnpm exec playwright install chromium
pnpm run test:e2e
```

`main` 向けPRでは [GitHub Actions](../.github/workflows/ci.yml) が依存関係のインストールからテスト・ビルドまで実行します。`Validate pull request` の成功がマージ条件です。

## 4. Cloudflare開発環境へデプロイする

デプロイ先は、開発用D1を用意したCloudflareアカウントです。[APIの設定](../apps/api/cloudflare.config.ts)で `DB` がそのアカウントの開発用D1を参照し、[Webの設定](../apps/web/cloudflare.config.ts)で `API` が開発用API Workerを参照していることを確認します。別アカウントで再現する場合は、そのアカウントに開発用D1を用意し、API設定のD1 IDを合わせてから進めます。

### 開発用Web WorkerをCloudflare Accessで保護する

既存環境では設定済みです。別環境で再現するときは、仕様書を含む版の公開前に次を確認します。Accessの設定はCloudflare側で管理し、リポジトリのWorker設定だけでは再現されません。

1. Zero Trustの初期設定後、Integrations → Identity providersで [One-time PIN](https://developers.cloudflare.com/cloudflare-one/integrations/identity-providers/one-time-pin/) を追加します。登録済みなら再利用します。
2. Access controls → Policiesで `allow-personal-account` を作成します。ActionはAllow、セッションは24時間、IncludeのEmailsには許可する本人のアドレスだけを指定します。IncludeはOR条件なので、ログイン方法を別のInclude条件に追加しません。
3. Workers & Pages → `cairn-web-dev` → Settings → Domains & Routesで通常の `workers.dev` URLのAccess設定を開きます。「すべての Traffic」に上記ポリシーだけを適用します。
4. Zero Trust → Access controls → Applicationsで対象ホストとポリシーを照合します。Login methodsで全プロバイダーの許可をオフにし、One-time PINだけを選択して保存します。
5. 下記の未認証チェックを実施します。認証なしで内容を取得できる場合はデプロイを止め、対象ホスト・スコープ・ポリシーを確認します。

### デプロイ

はじめに `--dry-run` でローカルの成果物を検証できます。実際に公開するときは、必要に応じて `cf auth login` で認証し、API → Webの順にデプロイします。

```sh
pnpm --filter @cairn/api exec cf deploy --dry-run
pnpm --filter @cairn/api exec cf auth login
pnpm --filter @cairn/api exec cf deploy
pnpm --filter @cairn/web exec cf deploy
```

### 未認証・認証後の動作を確認する

Webの通常URLを指定して、CookieなしでGETします。転送先へ追従せず、認証情報を含み得るクエリは表示しません。

```sh
base_url='https://cairn-web-dev.short-wolverine.workers.dev'
for endpoint in / /api/health /api/openapi.json /api/docs; do
  echo "$endpoint"
  curl -sS -A 'Cairn-Access-Check/1.0' -D - -o /dev/null "$base_url$endpoint" |
    grep -Ei '^(HTTP/|location:)' | cut -d '?' -f1
done
```

- 未認証時は4経路ともHTTP 302で、Locationが自分のチームのCloudflare AccessログインURLを指すことを確認します。転送はWorkerの手前で起きるため、これだけでは各ルートの存在は確認できません。
- シークレットウィンドウでWebを開き、許可したアドレスとメールで届いたPINで認証します。トップページの初回HTMLに `API Health Status: ok` があり、`/api/health` がHTTP 200と `{"status":"ok"}` を返すことを確認します。仕様書のデプロイ後は同じウィンドウでローカルと同じ手順でJSONとScalarを確認します。
- PINや `CF_Authorization` Cookieの値をログ、スクリーンショット、PRに残さないでください。ヘルスチェックはD1へSQLを送信しません。
