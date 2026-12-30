const $=id=>document.getElementById(id);
const modes={versus:['Versus','CPU 3体と60秒で大きさを競おう'],solo:['Solo','ひとりで街を食べた割合に挑戦'],onelife:['1 Life','CPU対戦。自分が食べられたら終了！']};
const stages={
  plaza:['Gummy Park','グミとケーキのお菓子の街'],
  canal:['Swiss Soda','白い街と運河にかかる3本の橋'],
  ring:['Night Festival','夜祭りの明かりと光のしずく'],
  hill:['Parfait Hill','3段テラスと坂道・ジャンプ台の丘'],
  pinball:['Pop Pinball','弾くバンパーと加速レーンのピンボール盤']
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
    <p>青いスライムがきみだよ！ 画面をドラッグするか、矢印キー・WASD で動こう。</p>
    <p>小さなものを食べて大きくなろう。ぴょんと跳ねたら食べられる合図。5コンボでスピードアップ！</p>
    <p>緑の輪の相手は食べられるよ。赤い輪が近づいたら逃げよう。最初の15秒は安全！</p>
    <p>◆ 磁石で引き寄せ、金の星で加速、紫の玉で一時的に大きくなるよ。トゲ爆弾は小さいと押せて、大きいと破裂してごちそう玉が飛び散るよ！</p>
    <p>★ 丘ステージは坂道やジャンプ台で上の段へ！ ピンボール盤はスターバンパーや加速レーンでスライムも爆弾も跳ね飛ばせるよ。残り15秒はゴールデンタイム！</p>`);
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
