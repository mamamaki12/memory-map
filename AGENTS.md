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
- Anthropic 公式の `commit-commands` プラグインの `/commit-push-pr`（コミット・push・PR 作成を一度に行う）で作る。使うには `gh` の認証済みと、`git remote origin` の設定が必要。
- ブランチ名は「種類/短い説明」（`feat/` `fix/` `docs/` `chore/`）。AI が作る `claude/` と `codex/` もそのまま使ってよい。
- コミット文は日本語で、先頭に種類を付ける（例：`feat: ○○を追加`、`fix: ○○を直す`）。種類のあとのコロンは半角 `:`。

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
