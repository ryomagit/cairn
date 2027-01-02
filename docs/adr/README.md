# ADRの運用ルール

ADR（Architecture Decision Record）は、重要な設計判断の背景と理由を残す文書である。後から「なぜこの技術や構成を選んだのか」を確認できるようにする。

## 記録する内容

- 技術・ライブラリの選定と、その採用理由
- アプリの分割、責務、依存関係、データの流れ
- 認証・認可、データの所有権など、システムの前提となる判断
- 採用済みの設計方針を変更する判断

変数名、小さな画面調整、日常的なコマンド手順まではADRにしない。現在の全体構成はarchitecture.md、作業手順や約束事は対応する運用文書にまとめ、ADRには判断の理由と履歴を残す。

## 配置と命名

- 保存先はdocs/adr/とし、1つの判断につき1ファイルを作る。
- ファイル名は「4桁の連番-短い英語名.md」とする。英語部分は小文字とハイフンを使う。
- 最初の番号は0001とし、以降は既存の最大番号の次を使う。番号は再利用しない。
- README.mdとtemplate.mdは採番対象に含めない。
- 本文は日本語で書く。

例：0001-use-pnpm-workspaces.md

## 書き方と確認

[テンプレート](template.md)をコピーし、背景、選択肢、決定内容、採用理由、影響・懸念点を記載する。採用しなかった案とその理由も簡潔に残す。

初期状態はProposedとする。ユーザーと内容を確認して採用が決まった時点でAcceptedにし、決定日を記載する。事前の会話で合意済みの判断を記録する場合は、その内容に沿ってAcceptedとしてよい。文書を作成しただけで未合意の判断をAcceptedにしない。

Acceptedは設計判断の採用を表し、実装完了や検証済みを意味しない。確認が必要な事項は文書に明示する。

## ステータス

| ステータス | 意味 |
| --- | --- |
| Proposed | 検討中・提案中 |
| Accepted | 採用済み |
| Rejected | 検討したが採用しなかった |
| Superseded | 新しいADRによって置き換えられた |

基本の遷移はProposedからAcceptedまたはRejected、AcceptedからSupersededとする。

## 採用後の変更

- 誤字修正や意味を変えない補足は、既存のADRを修正してよい。
- 判断を覆す場合は新しいADRを作り、背景と変更理由を書く。過去の採用理由を新しい理由で上書きしない。
- 新しいADRがAcceptedになった時点で、置き換えられるADRをSupersededにする。
- 新旧のADRに相互リンクを追加し、どの判断を置き換えたか分かるようにする。
- 却下・置き換え済みのADRも、判断の履歴として残す。

## ADR一覧

ADRを作成した際に、以下の表へ追加し、タイトルから文書へリンクする。ステータスを変更した際は一覧も更新する。

| 番号 | タイトル | ステータス |
| --- | --- | --- |
| 0001 | [pnpm Workspacesによるモノレポの採用](0001-use-pnpm-workspaces.md) | Accepted |
| 0002 | [WebとAPIを独立したWorkersとして構成する](0002-use-two-workers.md) | Accepted |
| 0003 | [Cloudflare CLIとVite plugin v2系の採用](0003-use-cloudflare-cli.md) | Accepted |
| 0004 | [Honoのルート定義からOpenAPI仕様書を生成しScalarで表示する](0004-use-openapi-scalar.md) | Accepted |
| 0005 | [Cloudflare Accessで開発用Web Worker全体を保護する](0005-protect-dev-worker.md) | Accepted |

Gitでの記録方法は[Gitの運用ルール](../git-workflow.md)に従う。
