# GameBox 0.6.2: ゲーム追加ガイド

1. `games/<id>/index.js` を ES module として追加し、`mount(root, api)` を export。画面を描画し、離脱時のタイマー・イベントを解除する cleanup 関数を返す。ゲーム固有の CSS とエンジンを同じフォルダに置く。
2. `games/catalog.js` の `id, name, description, category, icon, state:'ready', entry` を登録する。ゲーム固有の状態構造は独立させる。
3. `api.card(rank,suit)` / `api.back()` は共通カード描画。rank=1–13, suit=0:♠, 1:♥, 2:♣, 3:♦。`api.settings` はアプリ設定、`api.audio.effect(name)` は共通音声。
4. `api.session.clock(initialSeconds)` は小数秒を保持する共通時計。`sample(active)` で経過を加算、`reset(seconds)` で区間を切り替える。中断・非表示・終了時に必ず同期し、再開時に reset。
5. `api.storage.get(key, fallback)` / `set(key,value)` はゲーム別。中断データの共通形式は `session={id,started,completed,elapsed,state:{moves,...},...}`。id はゲーム試行ごとに一意。
6. `api.rewards.track({id,status,at,moves,seconds,score,hints,undos},session)` は履歴と中断盤面を同じ保存単位で更新。status は playing / abandoned。降参は session=null。`api.rewards.complete({id,moves,seconds,score,hints,undos},session)` はクリア記録と GP を一度だけ登録する。戻り値 `persisted` を確認。`api.rewards.isCompleted(id)` で完了済み試行を判定。
7. `validateSavedValue(key,value)` を export し、インポート時に全ゲーム固有データの妥当性を検証する。旧形式の移行が必要ならゲーム側で対応する。
8. 確認は `await api.ui.confirm(message)`。画面遷移はアプリ共通の `#home`, `#history/<id>`, `#game/<id>` を使う。ゲーム内でヘッダーやフッターを生成しない。
9. CSS は `index.html`、すべてのローカル依存は `sw.js` の assets に登録し、各バージョン参照を揃える。

共通機能: ヘッダー・テーマ・カード・BGM・効果音・設定・GP・履歴集計/グラフ・データ管理・中断判定・タイマー・確認ウィンドウ。ゲーム固有の状態遷移と得点ルールは各モジュールで実装する。

ソリティア: `games/solitaire/`。共通カードスタイル `games/freecell/style.css` を使用し、7列と山札の配置だけ個別CSSで上書きする。`core/card-rules.js` は共通カード番号・複製関数。

共通操作「やり直し」: 確認後、元の配札または初期状態を再生成し、開始済みなら旧試行を abandoned として新しい未開始セッションと一括保存。試行ID・時間・手数・得点・手戻し履歴を初期化する。開始前の操作はプレイ回数に加算しない。

共通カード操作: 場札のつながった末尾の束はどこをタップしても全選択。移動先に適合する最大の合法な末尾部分を移動。裏向き・未露出カードは含めない。厳密なルール判定と候補の補完を分離する。

検証済み配札: `verified-deals.js` に乱数番号と合法なクリア経路を保持し、`core/deal-guide.js` の `pickSeed` と `createGuide` を利用する。旧乱数番号の `deal` は変更しない。検証済み経路を外れた場合は履歴を参照する進展優先ヒントへ切り替える。

ブロックフォール: `games/blocks/`。`mount`、`validateSavedValue`、共通時計、試行管理、GP、設定、音声を利用する。盤面は12×18、2〜5マスの独自混合形状。リアルタイムゲームは開始・一時停止を明示し、フォーカス離脱で停止する。再開時には保存盤面・乱数・次の形状をそのまま利用。やり直しは同じseed、開始済みの試行を未クリアとして記録。
デザインは `themes/catalog.js` の blockColors / blockTextures / blockFrames / blockBackgrounds に追加し、GP対象は `core/rewards.js` の designs に登録する。IDは他カテゴリと重複させない。

ブロックフォールのモード設定は `state.rules={mode,initial,variable}`、試行記録の `rules` と `lines` にも同じ内容を保持する。旧データは rules 未設定を legacy と扱う。`GameBoxRewards.history(game,mode)` / `stats(game,mode)` はブロックフォールのモードで絞り込み可能。操作設定は共通設定 `blockControl`。

ブロックフォール：接地後の固定猶予と延長回数はゲーム固有の session.lockTiming に保存。時間停止中は消費しない。
