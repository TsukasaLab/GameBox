/* それぞれの配列に一意のidを持つ定義を追加すると設定画面に自動反映。 */
window.GameBoxThemes = {
 app:[{id:'royal-navy',name:'ロイヤルネイビー',colors:{header:'#142747',background:'#10223f',surface:'#1e385b',surface2:'#29476d',gold:'#ddcba2',text:'#fffaf0',muted:'#c9d7e8',line:'#56708f',button:'#284467'}}],
 cards:[{id:'royal',name:'ロイヤルカード',colors:{paper:'#fffdf5','paper-end':'#eee9df',ink:'#152940',red:'#9f2038','card-border':'#d9d7cd',back:'#1b365e','back-line':'#c8b88f'},cardFont:'Georgia, "Times New Roman", serif',backPattern:'lattice',faceStyle:'portrait'}],
 tables:[{id:'navy',name:'ネイビーテーブル',colors:{board:'#142b50','board-light':'#29476d'}}]
};
/* GPで解放するテーマ。描画処理とは独立。 */
for(const [id,name,board,light] of [['emerald','エメラルド','#163e35','#317761'],['platinum','プラチナ','#40566e','#8299b1']])GameBoxThemes.tables.push({id,name,colors:{board,'board-light':light}});
for(const [id,name,back,line,paper,end] of [['ruby','ルビー','#80394b','#e0bb96','#fff8f1','#f0e3dc'],['purple','ロイヤルパープル','#534176','#d8bc86','#faf6ff','#ede6f4'],['champagne','シャンパンゴールド','#9d8455','#fff1cd','#fff8e5','#e9dcc0']])GameBoxThemes.cards.push({...GameBoxThemes.cards[0],id,name,colors:{...GameBoxThemes.cards[0].colors,back,'back-line':line,paper,'paper-end':end}});
/* Block Fall cosmetics: independent palette, material, frame and background. */
GameBoxThemes.blockColors=[
{id:'bf-jewel',name:'ジュエル',colors:{'bf-palette':'#658fa9,#d6ac68,#a96a77,#699b8c,#9c83b7,#c17f56,#7198ce,#b7b779,#75b7b7'}},
{id:'bf-dusk',name:'トワイライト',colors:{'bf-palette':'#7b8fae,#b7a1ce,#d3a0b0,#8bb8b9,#a6b88e,#d9b48a,#859fc6,#bd88aa,#a2b7d5'}},
{id:'bf-autumn',name:'アンティーク',colors:{'bf-palette':'#bfa06b,#a95850,#6b9390,#9992b4,#7385a0,#b5b27d,#ce8d66,#849c79,#d0b8a3'}}];
GameBoxThemes.blockTextures=[{id:'bf-satin',name:'サテン',colors:{'bf-texture':'linear-gradient(145deg,#ffffff28,transparent 48%,#00000025)'}},{id:'bf-glass',name:'クリスタル',colors:{'bf-texture':'linear-gradient(145deg,#ffffff88 0%,#ffffff22 35%,transparent 48%,#00000055 100%)'}},{id:'bf-metal',name:'ヘアライン',colors:{'bf-texture':'repeating-linear-gradient(110deg,#ffffff18 0 1px,#00000018 1px 3px),linear-gradient(145deg,#ffffff45,#00000033)'}}];
GameBoxThemes.blockFrames=[{id:'bf-brass',name:'ブラス',colors:{'bf-frame':'#c7af80','bf-frame-dark':'#665333'}},{id:'bf-silver',name:'シルバー',colors:{'bf-frame':'#b8c4d4','bf-frame-dark':'#536478'}},{id:'bf-rose',name:'ローズゴールド',colors:{'bf-frame':'#cd9a85','bf-frame-dark':'#684439'}}];
GameBoxThemes.blockBackgrounds=[{id:'bf-midnight',name:'ミッドナイト',colors:{'bf-bg':'#111f35','bf-bg-light':'#263e5b'}},{id:'bf-forest',name:'深緑',colors:{'bf-bg':'#102b26','bf-bg-light':'#285448'}},{id:'bf-wine',name:'ボルドー',colors:{'bf-bg':'#301d2b','bf-bg-light':'#59354d'}}];
