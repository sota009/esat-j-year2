const cities=['Tokyo','Sydney','Singapore','Cairo','Paris','London','New York','Tokyo'],jp=['東京','シドニー','シンガポール','カイロ','パリ','ロンドン','ニューヨーク','東京'], nations=['日本','オーストラリア','シンガポール','エジプト','フランス','イギリス','アメリカ','日本'];
const union='<rect width="36" height="24" fill="#153780"/><path d="M0 0L36 24M0 24L36 0M18 0V24M0 12H36" stroke="white" stroke-width="6"/><path d="M0 0L36 24M0 24L36 0" stroke="#e12643" stroke-width="2"/><path d="M18 0V24M0 12H36" stroke="#e12643" stroke-width="4"/>';
const flags=['<circle cx="18" cy="12" r="7.5" fill="#db0033"/>','<rect width="36" height="24" fill="#102579"/><g transform="scale(.5)">'+union+'</g><text fill="white" y="22" x="5" font-size="10">★</text><path stroke="white" stroke-width="3" d="M27 4v2m-5 5v2m10-4v2m-5 7v2"/>','<path fill="#ee2541" d="M0 0h36v12H0z"/><circle cx="8" cy="6" r="4.5"/><circle cx="10" cy="6" r="4" fill="#ee2541"/><text x="9" y="8" font-size="6">★</text>','<path fill="#db1930" d="M0 0h36v8H0z"/><path fill="black" d="M0 16h36v8H0z"/><circle fill="#e5ad25" cx="18" cy="12" r="3"/>','<path fill="#123a94" d="M0 0h12v24H0z"/><path fill="#ec2137" d="M24 0h12v24H24z"/>',union,'<path stroke="#da2038" stroke-width="2" d="M0 1h36M0 5h36M0 9h36M0 13h36M0 17h36M0 21h36"/><rect fill="#224183" width="16" height="13"/><path stroke="white" stroke-dasharray="1 2" d="M2 3h13M2 6h13M2 9h13"/>'];
function flag(i){return '<svg aria-hidden="true" viewBox="0 0 36 24" fill="white"><rect width="36" height="24"/>'+flags[i%7]+'</svg>'}
const quiz=[
['空港','airport','station','museum','Where are you from?','I’m from Japan.','It’s sunny.','At seven.','Where は場所をたずねます。'],
['港','harbor','hill','forest','What can we see from here?','We can see the bridge.','It’s ten dollars.','On Sunday.','see は「見る」。見えるものを答えよう。'],
['道を渡る','cross the street','take a seat','turn left','How can I get to the park?','Go straight for two blocks.','It opens at nine.','I like soccer.','道順をたずねられています。'],
['古代の','ancient','modern','popular','Which do you want to visit, the pyramids or the museum?','The pyramids, please.','By train.','For two days.','Which はどちらかを選ぶ質問です。'],
['美術館・博物館','museum','library','hospital','Why do you want to visit Paris?','Because I like art.','Next Friday.','With my sister.','Why には理由で答えよう。'],
['入場券','ticket','pocket','jacket','What time does the tour start?','At ten.','At the gate.','Ten people.','What time は時刻をたずねます。'],
['写真を撮る','take a picture','draw a map','write a letter','Could you take a picture of us?','Sure. Say cheese!','It’s near the bank.','I’m fifteen.','カメラのシャッターを押してほしいと頼まれました。'],
['思い出','memory','money','message','How was your trip?','It was great!','At the station.','I’ll go tomorrow.','旅行の感想を過去形で答えよう。']
];
const key='englishQuest.v1', fresh={stage:0,q:0,days:0,laps:0};
let game={...fresh},quest=false,questLap,storedGame;
try{storedGame=localStorage.getItem(key);game={...fresh,...JSON.parse(storedGame)}}catch{}
function persist(){
if(saveLocal(key,game))storedGame=JSON.stringify(game);
else el('notice').textContent='保存できません。このページを閉じると旅の記録が消えます。'
}
// Never let an outdated tab replace a newer journey.
function syncGame(){
try{
const raw=localStorage.getItem(key);
if(raw===storedGame||raw===null)return false;
const next={...fresh,...JSON.parse(raw)};
if(!Number.isInteger(next.stage)||next.stage<0||next.stage>8||!Number.isInteger(next.q)||next.q<0||next.q>2)return false;
storedGame=raw;game=next;paint();
if(popup.open)popup.close();
return true;
}catch{return false}
}
const today=Math.floor((Date.now()+32400000)/86400000);
if(game.day!==today){game.days=game.day===today-1?game.days+1:1;game.day=today;persist()}
const popup=el('popup'),inside=el('inside');
function panel(title,body){inside.replaceChildren(make('h2',title),make('p',body));if(!popup.open)popup.showModal();popup.scrollTop=0}
function option(label,fn,style=''){const b=make('button',label,style);b.onclick=()=>{if(!syncGame())fn()};inside.append(b);return b}
function paint(){
const n=game.stage,i=Math.min(n,7);
el('view').style.backgroundImage='url(city'+i%7+'.webp)';
el('stage').textContent=n===8?'COMPLETE':'STAGE 0'+(n+1);
el('city').textContent=cities[i];el('country').textContent=jp[i]+' ・ '+nations[i];
el('task').textContent=n===8?'世界一周達成！':'ミッション　'+questionsLabel(i);
el('parts').textContent=n===8?'全8ステージをクリアしました':['英単語','会話クイズ','スピーキング'].map((s,j)=>(j<game.q?'✓ ':'')+s).join('  /  ');
el('cta').textContent=n===8?'もう一周する':game.q?'つづきから':'ステージ開始';
el('count').textContent=n+' / 8 クリア';el('days').textContent=game.days;
el('stops').replaceChildren();
jp.forEach((s,j)=>{
let b=make('button','',j===n?'here':j<n?'past':'');
b.innerHTML='<span class="node">'+flag(j)+'<i>'+(j<n?'✓':j===n?'▶':'<svg style="width:14px;box-shadow:none;vertical-align:middle" viewBox="0 0 16 16" fill="white"><rect x="2" y="7" width="12" height="9" rx="2"/><rect x="5" y="2" width="6" height="10" rx="3" stroke="white" stroke-width="2" fill="none"/></svg>')+'</i></span>'+s;
b.setAttribute('aria-label','ステージ'+(j+1)+' '+s+(j<n?' クリア':j>n?' 未解放':' 挑戦する'));
b.onclick=()=>{if(syncGame())return;j===n?play():panel('STAGE 0'+(j+1)+'　'+s,questionsLabel(j)+'（Part '+labels[j]+'）\n'+(j<n?'スタンプ獲得済み！':'前のステージをクリアすると遊べます。'))};
el('stops').append(b)
})
}
function questionsLabel(i){return ['自己紹介を音読しよう','留学生を紹介しよう','質問に答えよう','どちらかを選ぼう','理由を話そう','英語で質問しよう','絵を説明しよう','物語を伝えよう'][i]}
function play(){
syncGame();
let i=game.stage,j=game.q;
if(i===8){panel('新しい旅に出よう','周回記録を残して東京から始めます。');option('出発する',()=>{game.stage=0;game.prev=null;persist();paint();play()},'go');return}
if(j===2){
panel(jp[i]+'　3 / 3','Part '+labels[i]+'　'+questionsLabel(i)+'\n声に出して答えたら「解答を終える」を押そう。解答後に「スタンプをもらう」を押すとクリアです。音声の自動採点はありません。');
let lab=make('label',' 解答を録音する'),cb=make('input');cb.type='checkbox';cb.checked=el('record').checked;lab.prepend(cb);inside.append(lab,make('p','録音はホームに戻ると消えます。'));
option('スピーキングへ',()=>{el('record').checked=cb.checked;popup.close();el('settings').requestSubmit(el('questStart'))},'go');return}
let a=quiz[i],correct=a[j*4+1];
panel(jp[i]+'　'+(j+1)+' / 3',j?'会話に合う返事を選ぼう。':'日本語に合う英語を選ぼう。');
inside.append(make('p',a[j*4],'qq'));
let msg=make('p');msg.setAttribute('role','status');
let choices=a.slice(j*4+1,j*4+4);
while(choices.length){let v=choices.splice(Math.floor(Math.random()*choices.length),1)[0];
let b=option(v,()=>{if(v!==correct){b.disabled=true;b.className='wrong';msg.textContent=j?a[8]:'ヒント　'+correct[0]+' から始まるよ。';return}
inside.querySelectorAll('button').forEach(x=>x.disabled=true);b.className='won';b.disabled=false;b.onclick=null;msg.textContent='正解！ '+(j?a[8]:a[0]+' ＝ '+correct);game.q++;persist();paint();option('次へ',play,'go').focus()})}
inside.append(msg)
}
function clearCity(){
if(!quest)return;
syncGame();
if(game.stage!==position||game.q!==2||game.laps!==questLap){
home().then(()=>{el('notice').textContent='別のタブで旅の進み具合が更新されました。'});return
}
game.stage++;game.q=0;if(position===3)game.prev=activeSet.code;
if(game.stage===8)game.laps++;persist();paint();
home().then(()=>{panel(game.stage===8?'世界一周達成！':jp[position]+' クリア！','スタンプを獲得しました。'+(game.stage<8?'\n次の目的地は'+jp[game.stage]+'です。':'\nおかえりなさい！'));if(game.stage<8)option('次のステージへ',play,'go');option('ホームへ',()=>popup.close())})
}
el('daily').onclick=()=>{syncGame();panel('連続ログイン '+game.days+'日','日本時間の午前0時に日付が変わります。')};
el('pass').onclick=()=>{syncGame();panel('パスポート','世界一周 '+game.laps+' 回　スタンプ '+game.stage+' / 8\n'+jp.slice(0,game.stage).map(x=>'✓ '+x).join('　'));inside.append(make('small','進み具合はこのブラウザに保存されます。'))};
el('play').onclick=play;paint();
window.addEventListener('storage',event=>{if(event.key===key)syncGame()});
