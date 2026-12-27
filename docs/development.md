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

## 3. チェック・テスト・ビルドを実行する

```sh
pnpm run check
pnpm run typecheck
pnpm --filter @cairn/api run test
pnpm --filter @cairn/api run build
pnpm --filter @cairn/web run build
```

`check` はBiome、`typecheck` はWebとAPIの型チェックです。APIのVitestはHonoのヘルスチェックを直接呼びます。ビルド成果物は各Workerの `.cloudflare/output/` に生成されます。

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
