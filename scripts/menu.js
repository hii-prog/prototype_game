const $=id=>document.getElementById(id);
const modes={versus:['Versus','CPU 3体と60秒で大きさを競おう'],solo:['Solo','ひとりで街を食べた割合に挑戦'],onelife:['1 Life','CPU対戦。自分が食べられたら終了！']};
const stages={
  plaza:['Gummy Park','観覧車とケーキ塔がそびえるお菓子の街'],
  canal:['Swiss Soda','白い運河の街と灯台の3本橋'],
  ring:['Night Festival','大鳥居と五重塔が輝く夜祭りの街'],
  hill:['Parfait Hill','3段テラスと急坂・飛び降り衝撃波の丘'],
  pinball:['Pop Pinball','透けるガラス床とバンパー＆加速レーン盤'],
  maze:['Wonder Maze','超巨大王宮迷路・スクイーズ＆生垣跨ぎ・ミニマップ']
};
const difficulties={Easy:['Easy','らくらく吸いこみ・磁石6秒'],Normal:['Normal','少し近づいて食べよう・磁石5秒'],Hard:['Hard','狙いを定めて食べよう・磁石4秒']};

export function setupMenu(options,{sound,pause,resume,quit,playing}){
  const dialog=document.querySelector('dialog');
  const list=$('choices');
  const show=(name,content='')=>{
    dialog.querySelector('h2').textContent=name;
    list.innerHTML=content;
    if(!dialog.open)dialog.showModal();
  };
  const dismiss=()=>dialog.close();
  const refresh=()=>{
    $('start-overlay').dataset.stage=options.stage;
    $('stage-name').textContent=stages[options.stage][0];
    Array.from($('dots').children).forEach((el,i)=>el.classList.toggle('active',Object.keys(stages)[i]===options.stage));
    $('mode').querySelector('span').textContent=modes[options.mode][0];
    $('level').querySelector('span').textContent=options.level;
    $('audio').classList.toggle('off',sound.muted);
    $('sound-icon-on').style.display=sound.muted?'none':'block';
    $('sound-icon-off').style.display=sound.muted?'block':'none';
    for (const id of ['audio','sound-btn']) $(id).setAttribute('aria-pressed',String(!sound.muted));
  };
  const add=(label,action,selected=false)=>{
    const button=document.createElement('button');
    button.innerHTML=label;
    if(selected)button.className='selected';
    button.onclick=action;
    list.append(button);
  };
  function choose(id,title,key,choices){
    $(id).onclick=()=>{
      show(title);
      for(const [value,[label,description]] of Object.entries(choices)){
        add(label+'<small>'+description+'</small>',()=>{
          options[key]=value;refresh();dismiss();
        },options[key]===value);
      }
    };
  }
  choose('place','ステージ','stage',stages);
  choose('mode','あそびかたを選ぶ','mode',modes);
  choose('level','むずかしさ','level',difficulties);
  function cycle(dir){
    const keys=Object.keys(stages);
    options.stage=keys[(keys.indexOf(options.stage)+keys.length+dir)%keys.length];refresh();
  }
  $('prev').onclick=()=>cycle(-1);
  $('next').onclick=()=>cycle(1);
  $('close').onclick=dismiss;
  $('settings').onclick=()=>{
    show('設定');
    for(const [key,label] of [
      ['assist','おたすけ（逃げる時間を延長）'],
      ['low','軽量表示（影と解像度を調整）'],
      ['steady','画面の揺れをオフ'],
      ['bgm','BGMを鳴らす'],
      ['sfx','効果音（SE）を鳴らす']
    ]){
      const el=document.createElement('label'), input=document.createElement('input');
      input.type='checkbox';input.checked=options[key];
      input.onchange=()=>{
        options[key]=input.checked;
        if(key==='bgm')sound.setBgmMuted(!input.checked);
        if(key==='sfx')sound.setSfxMuted(!input.checked);
      };
      el.append(input,label);list.append(el);
    }
    const a=document.createElement('a');
    a.href='classic.html';a.textContent='元の SWALLOW v3 を開く';list.append(a);
  };
  $('help').onclick=()=>show('あそびかた',`
    <p>青いスライムがきみだよ！ ドラッグ／WASDで移動、<b>短タップ・Space・DASHボタン</b>でバーストダッシュ！</p>
    <p>下り坂で加速すると+15%大きいものも弾き食べ！ 高台から飛び降りると着地衝撃波で周囲を吹き飛ばせるよ。</p>
    <p><b>Wonder Maze</b>：大理石の壁は食べられないよ！ 小さいうちは抜け道とスクイーズで進み、大きくなると緑の生垣を跨げるように。残り40秒・15秒で可動壁が沈んで迷路が開くよ！</p>
    <p><b>逆転ワザ</b>：バースト体当たりやダイブ衝撃波を1位に当てると質量を削ってごちそう玉が飛び出すよ！ 下位アイテムは追尾ボム・ジャイアントキラー・ボルテックスに強化！</p>
    <p>残り40秒・25秒・15秒で新しい構造物や超巨大黄金タワーが出現！ 小さくても3回体当たりか爆弾で崩せるよ。</p>`);
  $('audio').onclick=$('sound-btn').onclick=()=>{sound.unlock();sound.toggleMute();refresh()};
  function interrupt(){
    if(!playing())return;
    pause();
    show('ひとやすみ');
    add('つづける',dismiss,true);
    add('タイトルに戻る',()=>{quit();dismiss()});
  }
  dialog.onclose=resume;
  $('pause').onclick=interrupt;
  $('home').onclick=quit;
  window.addEventListener('keydown',e=>{
    if(e.code==='Escape'&&!dialog.open){e.preventDefault();interrupt()}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()});
  document.addEventListener('click',e=>{
    if(e.target.closest('button')){sound.unlock();sound.playClick()}
  });
  sound.setBgmMuted(!options.bgm);
  sound.setSfxMuted(!options.sfx);
  refresh();
}
