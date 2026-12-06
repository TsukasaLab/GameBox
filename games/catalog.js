/* ゲームを追加するときは entry に相対パスを設定し、state を ready に変更する。
 * モジュールは mount(root, api) を export。必要なら後片付け関数を返す。 */
window.GameBoxGames=[
{id:'freecell',name:'フリーセル',description:'4つの空きマスを使ってカードを整理。',category:'cards',icon:'♠',state:'ready',entry:'./games/freecell/index.js',legacyCompleted:s=>s.state?.found?.flat().length===52},
{id:'solitaire',name:'ソリティア',description:'カードを順番に並べてすべてそろえよう。',category:'cards',icon:'♥',state:'ready',entry:'./games/solitaire/index.js',legacyCompleted:s=>s.state?.found?.flat().length===52},
{id:'blocks',name:'ブロックフォール',description:'ブロックを組み合わせて横一列をそろえよう。',category:'puzzle',icon:'▦',state:'ready',entry:'./games/blocks/index.js',legacyCompleted:s=>s.state?.status!=='playing'}];
