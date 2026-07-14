# Shibuya Samurai CMS

このZIPは、現在のCloudflare Pagesサイトを画像投稿CMSに置き換える完成一式です。

## 入っているもの

- 公開TOP：D1から公開作品を20件ずつ表示
- 作品ページ：`/post.html?id=投稿ID`
- CMS：`/admin/`
- 画像アップロード：Cloudflare R2
- 投稿データ：Cloudflare D1
- 新規投稿、下書き、編集、削除
- タグ検索、人気タグ表示
- 管理APIを `ADMIN_TOKEN` で保護

## 1. GitHubへアップロード

ZIPを解凍し、中身をリポジトリのルートへすべてアップロードしてください。
既存の `index.html` と `post.html` は上書きします。

重要：`functions` フォルダも必ずアップロードしてください。

Cloudflare PagesのBuild設定は以下のままです。

- Framework preset：None
- Build command：空欄
- Build output directory：`/` または `.`

## 2. D1を作成

Cloudflare → Storage & databases → D1 → Create database

名前：

`shibuya-samurai-db`

作成後、D1のConsoleで `schema.sql` の内容を実行してください。

## 3. R2を作成

R2の利用開始画面で無料枠を有効化し、バケットを作ります。

名前：

`shibuya-samurai-images`

R2は10GBなどの無料枠がありますが、無料枠超過分は従量課金です。Cloudflare画面の料金表示を確認してから有効化してください。

## 4. Pagesにバインド

Cloudflare Pages → shibuya-samurai → Settings → Functions / Bindings

ProductionとPreviewの両方に追加します。

### D1 database binding

- Variable name：`DB`
- Database：`shibuya-samurai-db`

### R2 bucket binding

- Variable name：`IMAGES`
- Bucket：`shibuya-samurai-images`

## 5. 管理トークンを設定

Pages → Settings → Environment variables / Secrets でSecretを追加します。

- Name：`ADMIN_TOKEN`
- Value：推測されにくい長い文字列（32文字以上推奨）

例：

`6f0d...` のようなランダム文字列

この値は `/admin/` を開く際に入力します。GitHubへ書かないでください。

## 6. 再デプロイ

BindingsやSecretを追加した後、Deploymentsから最新デプロイをRetryするか、GitHubへ小さな変更をCommitしてください。

## 7. CMSへアクセス

`https://shibuya-samurai.com/admin/`

まだ独自ドメイン接続前なら：

`https://shibuya-samurai.pages.dev/admin/`

ADMIN_TOKENを入力し、画像・タイトル・タグを投稿します。

## 8. 追加の防御（推奨）

Cloudflare Accessで次のパスを保護すると、ADMIN_TOKENに加えてメール認証も掛けられます。

- `shibuya-samurai.com/admin/*`
- `shibuya-samurai.com/api/admin/*`

Allowするメールを自分のメールだけに設定してください。

## 注意

- 画像は1枚15MBまでに制限しています。
- JPEG / PNG / WebP / GIFに対応しています。
- R2やD1のバインド前は公開画面に設定不足のメッセージが出ます。
- `pages.dev` 側の管理画面も残るため、ADMIN_TOKENは必須です。
