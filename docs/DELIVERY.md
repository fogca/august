# 納品（ダウンロードページ）— design notes

2026-12-02。購入後、買った分のフォントを自動で渡す。メール添付ではなく、購入者ごとの専用ページ。

## 流れ
1. `scripts/build_deliverables.py <slug>` が、出荷中の VF から**全スタイルの静的フォント（TTF/WOFF2）とVF**を作る（`fulfilment/<slug>/`、git 管理外。リポジトリは公開なので有料ファイルは絶対にコミットしない）。ファイルは全購入者共通。購入時に加工はしない。
2. それを R2 バケットの `fonts/<slug>/` に置く。
3. 決済完了 → Webhook（と成功ページ。どちらが先でも同じ注文）が `ensureOrder` で注文レコードを作る（`orders/<token>.json`）。token は推測不能な乱数。
4. 購入者へメールで `/download/<token>` を送る。成功ページにもリンクを出す。オーナーへの通知にもリンクが載る。
5. `/download/<token>`：ライセンス情報と、**注文に含まれるファイルだけ**のリンク＋ZIP（`LICENSE.txt` 入り）。URLを書き換えても注文外のファイルは出ない。
6. リンクをなくした人は `/download` にメールアドレスを入れると、そのアドレスの全注文のリンクが再送される（注文の有無は答えに出さない）。

## 渡すファイル
- 各スタイル：TTF。**Web トッピングがある注文は WOFF2 も**。
- VF：**Complete Collection（全スタイル）のみ**。Web なら WOFF2 も。
- 書体が `src/lib/server/fulfilment/files.ts` の `FACES` に無ければ、ページに「準備中」と出て、オーナー通知の手動対応に戻る。現在は PARADISE Sans のみ。

## 本番で有効にする手順（コードは先に入れてあり、バケットが無ければ従来どおり手動納品）
1. Cloudflare：R2 バケットを作る（例 `timetokyo-delivery`、公開しない）。
2. Pages プロジェクト `timetokyo` → Settings → Bindings → R2 bucket → 変数名 `DELIVERY` に上のバケットを割り当てる。
3. ファイルを置く：`npx wrangler r2 object put timetokyo-delivery/fonts/paradise-sans/<file> --file fulfilment/paradise-sans/<file>` を全ファイルに。
4. Webhook（`docs/STRIPE.md`）と `RESEND_API_KEY` が設定済みであること（購入者メールもオーナー通知も Resend）。
5. Stripe のテストキーで1件買い、メールのリンクからダウンロードできることを確認。

## ローカルでの確認
バケットが無い開発環境では `fulfilment/` フォルダが代わりを務める（注文は `fulfilment/_data/`）。`npx vite-node` で `ensureOrder` に擬似セッションを渡すと、`/download/<token>` を試せる。

## 未実装・注意
- フォント内への購入者ID埋め込み（流出追跡）。まず LICENSE.txt に license ID を入れる方式。
- OTF は作っていない（TTF のみ）。書体ページには「OTF, TTF, WOFF2」とあるので、OTF を出すなら要対応。
- 書体を更新したら、スクリプトを再実行して R2 の同名ファイルを上書きすれば、既存の購入者も最新を取れる。
- `/download` の再送は回数制限なし（必要ならレート制限を足す）。
