# ゲーム追加
1. games/ に各ゲームの専用ディレクトリを追加する（例 games/freecell/index.js）。
2. ES module の `export function mount(root, api) { ... }` で root に描画する。必要ならイベント・タイマーを解除する関数を返す。
3. api.card(rank, suit) / api.back() は共通カード要素。rank=1〜13、suit=0:♠, 1:♥, 2:♣, 3:♦。api.settings は設定のスナップショット。api.storage.get(key, fallback) / set(key, value) はゲーム別に保存する。
4. games/catalog.js の該当ゲームを state:'ready', entry:'./games/freecell/index.js' に変更する。
5. オフライン対応のため sw.js の CORE にゲームのローカル依存ファイルを追加し、CACHE の版を変更する。
フリーセル実装済み。ゲームの途中保存は各ゲームの storage に分離する。
