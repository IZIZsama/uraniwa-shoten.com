# 裏庭書店 ｜ フェーズ1　v1.1

配色は `src/styles/site.css` 冒頭で管理します。メインのグラデーションは紫（#462ba7）からピンク（#f62358）です。ボタンは白い文字を読みやすくするためにピンクを少し暗くしています。バナーは CSS で色を重ねており、元画像と SNS の共有画像、ファビコンには支給素材をそのまま使用しています。

Astro 7 で Markdown と JSON から静的 HTML を生成します。公開先は `https://uraniwa-shoten.com/` を想定しています。管理画面、データベース、サーバー側の処理はありません。

## まず画面を見る

リポジトリを取得したら、Node.js 24.24.0 で `npm ci`、`npm run dev` の順に実行し、ターミナルに表示される URL を開きます。終了は Ctrl+C です。Windows では `npm run build` で `dist/` を生成した後に `preview.cmd` をダブルクリックしても確認できます。

初回は全ページで「18歳以上ですか？」と尋ねます。「はい」で `uraniwa_age=18` を最長365日保存し、「いいえ」で空白ページへ退出します。再テストは新しいシークレットウィンドウか、サイトの Cookie を消して行います。JavaScript が無効な場合は本文を隠します。Cookie を拒否した場合はページ移動時に再確認します。

この仕組みはブラウザでの自己申告です。静的 HTML のソースや画像の URL にはアクセスできるため、本人確認や非公開データの保護には使えません。

## 編集とビルド

ビルドには **Node.js 24.24.0** と npm を推奨します。ターミナルで `package.json` のあるフォルダに移動し、初回は以下を実行します。PowerShell で npm.ps1 がブロックされる場合は `npm.cmd` と入力してください。

```sh
npm ci
npm run dev
```

開発中はターミナルに表示される URL を開きます。編集後は開発サーバーを止めて次を実行します。

```sh
npm run build
npm run preview
```

- `npm run build` は `dist/` を再生成し、年齢ゲート、メタタグ、内部リンク、サンプル画像の参照先、PR 表記、サイトマップ、動画ファイルの混入を検査します。既存の出力の再検査は `npm test` で行えます。
- 変更は `src/` と `public/` に加えます。`dist/` はビルドのたびに更新されます。
- `preview.cmd` と `npm run preview` はどちらか一方を使用します。

## 記事を1本追加する

1. `src/content/articles/` に英小文字・数字・ハイフンでファイルを作ります。例として `night-cafe.md` は `/articles/night-cafe/` になります。公開後のファイル名変更は URL の変更になります。
2. 以下を雛形にして、作品名・日付・税込の表示価格・PR リンク・本文を置き換えます。実データへの変更後に `sample: true` を削除します。サンプルのままなら記事には注意書きと noindex が付き、sitemap.xml には含まれません。一覧や直接の URL からは閲覧できます。
3. `npm run build` で検査し、表示とリンク先を確認します。日付は新しい順で、未来の日付も即掲載されます。

```md
---
title: "夜の喫茶店で出会う短編"
date: "2026-12-20"
category: genre
thumbnail: ""
tags: ["喫茶店", "再会"]
description: "閉店前の喫茶店で再会する二人を描いた短編を紹介します。"
sample: true
products:
  - name: "作品名"
    url: "https://example.com/?work=sample"
    price: 440
---

導入の文章を書きます。

## この短編の見どころ

本文を Markdown で書きます。
```

| 項目 | 入力内容 |
| --- | --- |
| title / date | タイトルと `"YYYY-MM-DD"` 形式の日付 |
| category | `video` 動画紹介、`sale` セール情報、`genre` ジャンル別まとめ、`ranking` ランキング、`news` お知らせ |
| thumbnail | 未設定は `""`。公式サンプルの例は `"/images/samples/night-cafe.webp"` |
| youtube_id | 任意。埋め込み可能な動画の11文字の ID だけを引用符で囲んで指定。動画なしなら項目を省略 |
| products | `name`、`url`（HTTPS）、`price`（円、整数）を繰り返し指定。商品がなければ `[]` |
| tags | タグの配列。空の場合は `[]` |
| description / sample | 任意のメタ説明とサンプル表示フラグ |

画像を使うときは `public/images/samples/` に掲載許可を確認した**露骨な描写のない公式サンプルのみ**を置きます。ファイル名は半角英数字、ハイフン、アンダースコアで、拡張子は webp、png、jpg、jpeg、avif に対応します。表紙・動画ファイルは入れません。画像がない場合は、タグに応じた傘・カップ・電車・本の装飾を表示します。ブランド画像は `public/images/garden.webp` と `mark.webp` です。

本文に広告リンクを直接書かず、すべて `products` または下記の日次 JSON にまとめます。「作品ページへ（PR含む）」と各ボタンの「PR」、`rel="sponsored nofollow noopener noreferrer"` が自動で付きます。動画はボタン操作後に YouTube のプライバシー強化モードで読み込みます。

トップの特集にはジャンル別まとめの最新記事を優先し、該当記事がなければ全体の最新記事を使います。新着は最大6件、関連記事は同じカテゴリから自分を除く最大3件です。検索はタイトル、カテゴリ名、タグが対象です。

## セールとランキングの更新

`src/data/sales.json` と `src/data/ranking.json` は独立しています。初期状態はどちらも掲載なしです。たとえばランキングは次の形で保存します。

```json
{
  "updated": "2026-12-20",
  "note": "例示用　12月13日〜19日の作品ページへのクリック数順",
  "items": [
    { "name": "作品名", "url": "https://example.com/?work=sample", "price": 440 }
  ]
}
```

ランキングは配列の先頭が1位です。`note` には集計期間・基準、セールでは期間・条件を書きます。掲載を終えるには `{ "updated": null, "note": "", "items": [] }` に戻します。更新スクリプトで対象 JSON を置き換えて再ビルド・デプロイすると、カテゴリページに反映されます。自動取得や定時実行はフェーズ2で接続します。表示中の価格や終了日は自動判定しません。

## お問い合わせと GA4

- お問い合わせのメールアドレスは `PUBLIC_CONTACT_EMAIL` に設定します。手元では Git 管理外の `.env.local`、Cloudflare Pages では本番のビルド環境変数に設定し、再ビルドします。未設定時は「準備中」と表示されます。設定したアドレスは生成される公開ページに表示されます。
- GA4 は初期状態では無効です。ローカルでは `.env.example` を `.env` にコピーし、`PUBLIC_GA4_ID=G-XXXXXXXXXX` の右辺を実際の測定 ID に変更します。Cloudflare では同じ変数名をビルド環境に設定して再デプロイします。設定箇所は `src/components/Layout.astro` です。年齢確認後にのみ GA4 を読み込みます。プライバシーポリシーの解析欄も設定に連動します。
- YouTube 概要欄の URL の例は `https://uraniwa-shoten.com/articles/night-cafe/?utm_source=youtube&utm_medium=video&utm_campaign=VIDEO_ID` です。`night-cafe` と `VIDEO_ID` を置き換え、公開後に GA4 側で確認します。入店で URL は変わりません。
- `PUBLIC_` 変数は公開情報用です。秘密鍵やパスワードを入れないでください。

## Cloudflare Pages への公開

1. 本番ではサンプル3本を削除するか実記事に置き換え、PR リンク、画像の利用条件、連絡先、プライバシーポリシーを確認します。必要に応じて GA4 を設定します。
2. Cloudflare の Workers & Pages で Pages の Git 連携を選び、このリポジトリを接続します。本番ブランチは `main`、ルートは `package.json` がある場所です。`node_modules/`、`dist/`、`.env`、`.env.local` はコミットしません。
3. ビルドコマンドに `npm run build`、出力先に `dist` を指定します。Node.js は同梱の `.node-version` で指定しています。必要な場合は環境変数 `NODE_VERSION` を `24.24.0` にします。変数の変更後は再ビルドします。[Pages のビルド設定](https://developers.cloudflare.com/pages/configuration/build-configuration/)・[Node.js の指定方法](https://developers.cloudflare.com/pages/configuration/build-image/)
4. デプロイ後にプレビュー URL で動作を確認し、Pages の Custom domains に `uraniwa-shoten.com` を追加します。ルートドメインの DNS 設定は [Cloudflare の独自ドメイン手順](https://developers.cloudflare.com/pages/configuration/custom-domains/) に従います。公開先を変える場合は `astro.config.mjs` の `site` も変更します。
5. 本番 URL で年齢確認・再訪、記事の直接表示、PR ボタン、メール、`/sitemap.xml`、`/robots.txt` を確認します。ドメインが変わると年齢確認の Cookie も別になります。

手動運用では、[Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) でビルド済みの `dist/` フォルダだけをアップロードすることもできます。ソース一式の ZIP はアップロードしません。
