# claude-code-project

プリコレッタ（コーデ帳アプリ）の「わかりやすいホーム・保存と復元」の変更。

- `orig.html` … 変更前のアプリ（v3.0）
- `tools/patch.py` … `orig.html` に変更を当てて `new.html` を作る
- `tools/home.js` / `open.js` / `style.css` … ホーム、保存・復元の画面、見た目
- `tools/cloud-*.js` … クラウドの保存と復元（文字が先、画像は続きから）
- `tests/` … Playwright での確認

## 作り方

```sh
python3 tools/patch.py orig.html new.html "アプリのURL"
```

URLは「アプリのURLをコピー」で使います。空（`""`）にすると、そのボタンは出ません。
`new.html` は生成物なので、リポジトリには入れていません。

## 確認

```sh
mkdir -p /tmp/out
node tests/home-backup.js "$PWD/new.html" /tmp/out   # 先にこちら（bk.zip を作る）
node tests/split-embed.js "$PWD/new.html" /tmp/out
node tests/autosave.js new.html 写真.png   # 自動保存とクラウド（模擬）
```

`split-embed.js` の「空の端末へ復元」は、ファイルを直接開くとブラウザが保存領域を失い、失敗することがあります（元の版でも同じ）。
