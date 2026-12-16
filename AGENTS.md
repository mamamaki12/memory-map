# AGENTS.md

## アプリの概要
写真を地図に残す Web アプリ（記憶地図）。サーバー処理・ログインは無い（README）。

## 技術構成と Node のバージョン
- React 19（`^19.2.0`）／Vite 8（`^8.0.0`）／Leaflet／`@supabase/supabase-js`。公開は GitHub Pages（https://mamamaki12.github.io/memory-map/ 。Vite の `base` は `/memory-map/`）
- Node は 22.12 以上（`package.json` の `engines`）、推奨 24（README。CI は 24）。

## セットアップ・テスト・ビルド
```sh
npm install
npm run dev
npm test        # node --test
npm run build   # アイコンと市の準備をしてから vite build
npm run preview # ビルドの確認
```

## PRの作り方
- 手順は ①作業ブランチを作る ②変更をコミットする ③`git push -u origin <ブランチ名>` ④GitHub で PR を作る（`gh` を使うなら認証済みが必要。ブラウザで作ってもよい）。どのAIエージェントでも、人でも同じ手順で行う。コミット・push・PR作成を一度に行う道具は、使ってもよいが必須ではない。
- ブランチ名は「種類/短い説明」（`feat/` `fix/` `docs/` `chore/` のみ）。`claude/` や `codex/` のようなAIツール名の接頭辞は使わない（AIが作るときも同じ）。
- コミット文は日本語で、先頭に種類を付ける（例：`feat: ○○を追加`、`fix: ○○を直す`）。種類のあとのコロンは半角 `:`。
- コミット文と PR のタイトル・本文は、出す前に yomiyasu で推敲する（ https://github.com/nanaism/yomiyasu ・MIT）。スキルが無ければ `npx skills add nanaism/yomiyasu` で入れる。入れられない環境は https://github.com/nanaism/yomiyasu-pocket の短い指示文を使う。直すのは文章だけで、コマンド・数値・エラー文・見出しは変えない。

## ローカルで確かめてから push する
- 変更は、まず上の手順でローカルで動かして確かめてから push する。ローカルで確かめられないときは、push の前にユーザーに伝えて、どうするか聞く。
- 本番のデータベース・本番の設定（環境変数など）・本番へのデプロイを、確かめる目的で直接さわらない。
- ローカル開発では `.env` 系のファイルを使ってよい。値は commit しない（`.env.example` にはキー名だけを書く）。本番の値は各サービスの管理画面に置く。
- 作業の終わりに、ローカルで何を確かめたか（動かしたコマンドと結果）を伝える。

## My海馬（作業の記録）

このアプリの記録は、GitHub の `mamamaki12/my-kaiba-ai`（Obsidian の保管庫）の `20_開発/進行中/memory-map/` にある（アーカイブに移したら `20_開発/アーカイブ/memory-map/`）。

- 作業を始める前に、そのフォルダーの `概要.md` を読む。
- 作業が一区切りしたら（push した・プルリクエストを作った）、記録を更新して my-kaiba-ai の main に push する。ユーザーに毎回頼まれなくてよい。
- 細かい手順は my-kaiba-ai の `AGENTS.md` の「アプリのリポジトリから使うとき」に従う。

## コードを書くとき
- コードの作業（書く・直す・レビューする・依存関係を選ぶ）では、ponytail スキルを使う（既定は full レベル。「normal mode」と言われたら解除する）。
