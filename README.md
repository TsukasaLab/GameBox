# GameBox v0.1.0
ゲーム未実装の先行公開版。広告、課金、外部ライブラリ、分析タグ、アカウント、DBなし。設定・お気に入りは端末内の localStorage。一般公開向けの静的サイト。

## 公開
GitHub の TsukasaLab に GameBox という Public リポジトリを作り、ZIPを展開した中身（index.html が直下）を main にアップロード。Settings > Pages > Deploy from a branch > main / (root) > Save。公開予定 https://tsukasalab.github.io/GameBox/ 。案内所の tools.html#gamebox は同URLにリンク済み。公開確認後、案内所側のステータスを「先行公開・ゲーム追加予定」に変更する。

## ローカル確認
index.html を開くとシェルは確認可能。PWA・ゲームモジュールの動作確認には HTTP サーバーを使用（例: `python -m http.server 8000` をこのフォルダで実行し http://localhost:8000/ を開く）。

## デザイン追加
`themes/catalog.js` の app/cards/tables 配列へ項目を追加すると設定に自動表示。カード形状変更は `cards/renderer.js`。SVGは以前作成した独自描画を再利用。テーマとゲームロジックを分離。

## ゲーム追加
`games/README.md` を参照。ゲームは全て準備中。ゲーム進行・成績・バックアップUIは未実装。公開更新ごとに sw.js のキャッシュ版と画面の版を更新する。
