/* それぞれの配列に一意のidを持つ定義を追加すると設定画面に自動反映。 */
window.GameBoxThemes = {
 app:[{id:'royal-navy',name:'ロイヤルネイビー',colors:{header:'#142747',background:'#10223f',surface:'#1e385b',surface2:'#29476d',gold:'#ddcba2',text:'#fffaf0',muted:'#c9d7e8',line:'#56708f',button:'#284467'}}],
 cards:[{id:'royal',name:'ロイヤルカード',colors:{paper:'#fffdf5','paper-end':'#eee9df',ink:'#152940',red:'#9f2038','card-border':'#d9d7cd',back:'#1b365e','back-line':'#c8b88f'},cardFont:'Georgia, "Times New Roman", serif',backPattern:'lattice',faceStyle:'portrait'}],
 tables:[{id:'navy',name:'ネイビーテーブル',colors:{board:'#142b50','board-light':'#29476d'}}]
};
/* GPで解放するテーマ。描画処理とは独立。 */
for(const [id,name,board,light] of [['emerald','エメラルド','#163e35','#317761'],['platinum','プラチナ','#40566e','#8299b1']])GameBoxThemes.tables.push({id,name,colors:{board,'board-light':light}});
for(const [id,name,back,line,paper,end] of [['ruby','ルビー','#80394b','#e0bb96','#fff8f1','#f0e3dc'],['purple','ロイヤルパープル','#534176','#d8bc86','#faf6ff','#ede6f4'],['champagne','シャンパンゴールド','#9d8455','#fff1cd','#fff8e5','#e9dcc0']])GameBoxThemes.cards.push({...GameBoxThemes.cards[0],id,name,colors:{...GameBoxThemes.cards[0].colors,back,'back-line':line,paper,'paper-end':end}});
