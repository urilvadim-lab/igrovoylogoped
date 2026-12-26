let disposeSpeech=()=>{};
for(const d of GUIDES){
 const game=SpeechGames[d.key],g=21+NG.groups.length;
 NG.groups.push({name:d.title});NG.titles.push(d.title);NG.aims.push(d.short);
 NG.plans.push([['Пример',d.cue],['Ваша очередь',d.hint]]);
 NG.pics.push({kind:'speech4',g,game,d,wide:true,title:d.title,level:d.short,thumb:'cover'+d.key+'.jpg',alpha:true,info:{skill:d.what,say:d.hint}});
}
function runSpeech(p){
 disposeSpeech();
 const r=slides[cur].querySelector('.speech4'),d=p.d,key=d.key;
 r.replaceChildren();r.onclick=null;
 let scene=null,clean=[],active=false,expert=false,speaking=true,feedbackUntil=0,ended=false,progress='';
 const about='/games/'+{"echo":"ostrova-eha","suitcase":"sekrety-chemodana","post":"zvukovoy-pochtalon","orbit":"raketa-na-starte","fire":"svetlyachki-v-lesu","train":"slova-na-relsah"}[key]+'/';
 const configs=['echo','suitcase','post','orbit'].includes(key);
 try{speaking=localStorage.getItem('guideAudio')!=='0'}catch{}
 const voice=$('readAloud'),nav=$('next'),prevBtn=$('prev'),hints=$('hints');
 function setVoice(){voice.textContent=speaking?'Речь вкл.':'Речь выкл.';voice.setAttribute('aria-pressed',String(speaking));voice.title='Включить или выключить речь персонажей в примере'}
 setVoice();
 function closeScene(){scene?.stop();scene=null;if(active){r.firstElementChild?.removeAttribute('inert');r.classList.remove('exPause')}}
 function reset(){stopTip();closeScene();clean.splice(0).forEach(f=>f());active=false;r.replaceChildren();r.onclick=null}
 disposeSpeech=reset;
 function status(i,n){const gate=window.IGL_GATE;if(gate&&i>gate.free&&typeof gate.show==='function'){gate.show();return false}progress=i+' из '+n;if(!scene)$('pos').textContent=progress}
 function sync(){
  $('pos').textContent=scene?'':progress||'Игра';
  $('ttl').textContent=d.title;$('lvl').textContent=scene?'Пример с Мишей':d.short;
  prevBtn.disabled=false;prevBtn.textContent=scene?'‹ Об игре':'↺ Пример';
  nav.disabled=false;nav.textContent=scene&&active?'Вернуться':configs?'Настройки':scene?'Играть':'Об игре';
  nav.title=configs?'Настройки для логопеда и взрослого':scene?'Начать задание':'Открыть описание';
  hints.textContent='💡 Подсказка';hints.title='Как играть и что сказать ребёнку';
  document.querySelectorAll('#dots .thumb').forEach((el,i)=>el.classList.toggle('active',i===(scene?0:1)));
 }
 function fxGame(n){
  if(!n)return;
  if(n==='win')n='ok';
  else if(n==='pop')n=({orbit:'star',suitcase:r.querySelector('.scPacking')?'card':'tap',echo:'pop',post:'slide'}[key]||'pop');
  fx(n)
 }
 const api={voice:()=>speaking,fx:fxGame,cleanup:f=>clean.push(f),progress:status,expert:false,paused:()=>!!scene||performance.now()<feedbackUntil,
 finish:()=>{
   if(ended)return;ended=true;stopTip();
   openModal('<div class="nbox"><img class="nimg" src="assets/narrator_thumbs.png" alt=""><div class="nsay"><b>'+d.reward+'</b><br>'+d.home+'</div></div><div class="mnav"><button class="btn" id="fa">Ещё раз</button>'+(configs?'<button class="btn primary" id="gameMenu">Другие звуки</button>':'')+(configs?'<a class="btn" href="/games/?practice=1#info">Все игры</a>':'<a class="btn primary" href="/games/?practice=1#info">Все игры</a>')+'</div>');
   burst($('modal'));
   $('fa').onclick=()=>{ended=false;closeModal();begin(expert)};
   if(configs)$('gameMenu').onclick=()=>{ended=false;closeModal();begin(true)}
 }};
 function begin(custom=false){
  reset();progress='';ended=false;expert=api.expert=custom;
  active=true;p.game.mount(r,api);animateSpeech(r,key,clean);sync();fx('open');
 }
 function play(){
  if(!active)return begin(false);
  closeScene();sync()
 }
 function example(auto){
  closeScene();
  if(active){r.classList.add('exPause');r.firstElementChild?.setAttribute('inert','')}
  scene=playScene(r,d,play,api);sync();
  if(auto)scene.watch()
 }
 let tipVoice;
 function stopTip(){
  if(tipVoice){tipVoice.pause();tipVoice.onended=null;tipVoice=null}
  const btn=$('listenHint');
  if(btn){btn.textContent='▶ Послушать подсказку';btn.setAttribute('aria-pressed','false')}
 }
 function help(){
  stopTip();
  scene?.pause();
  openModal('<h2>'+d.title+'</h2><button class="btn sixHear" id="listenHint" aria-pressed="false">▶ Послушать подсказку</button><p>'+d.hint+'</p><div class="tip"><b>Если трудно</b> '+d.easy+'</div><p>'+d.set+'</p><div class="mnav"><button class="btn" id="watchDemo">▶ Пример</button>'+(configs?'<button id="speechOptions" class="btn">Настройки логопеда</button>':'')+'<button class="btn primary" id="speechResume">Вернуться</button></div>');
  $('listenHint').onclick=()=>{
   if(tipVoice){stopTip();return}
   const btn=$('listenHint');
   if(muted||!speaking){btn.textContent=muted?'Сначала включите звук вверху':'Сначала включите речь вверху';return}
   const a=tipVoice=new Audio('audio/guide/bear_help_'+key+'.mp3?v=20261226d');
   btn.textContent='■ Остановить';btn.setAttribute('aria-pressed','true');
   a.onended=stopTip;
   a.play().catch(()=>{if(tipVoice===a){stopTip();btn.textContent='Подсказка написана ниже'}})
  };
  $('speechResume').onclick=closeModal;
  $('watchDemo').onclick=()=>{closeModal();example(true)};
  if(configs)$('speechOptions').onclick=()=>{closeModal();begin(true)}
 }
 window.resumeSpeech=()=>{stopTip();scene?.resume();if(ended&&active)begin(false)};
 window.showSpeechHelp=help;
 document.querySelector('.brand h1').textContent='Игровой логопед';
 document.querySelector('.brand p').textContent='Александра Карачинцева';
 document.title=d.title+' · Игровой логопед';
 voice.onclick=()=>{speaking=!speaking;setVoice();try{localStorage.setItem('guideAudio',speaking?'1':'0')}catch{}
  if(!speaking)scene?.mute();else if(scene)scene.watch()};
 window.speechMute=()=>{if(muted){stopTip();scene?.mute()}};
 $('help').onclick=hints.onclick=help;
 $('good').onclick=()=>{feedbackUntil=performance.now()+2400;burst()};
 $('restartSix').onclick=()=>{reset();example(false)};
 prevBtn.onclick=()=>{if(scene)location.href=about;else example(true)};
 nav.onclick=()=>{if(scene&&active)play();else if(configs)begin(true);else if(scene)begin(false);else location.href=about};
 dots.innerHTML='<button class="thumb" title="Пример" aria-label="Пример"><img class="alpha" src="assets/adjkids/adj_misha.webp" alt=""></button><button class="thumb" title="Играть" aria-label="Играть"><img src="cover'+key+'.jpg" alt=""></button>';
 dots.firstChild.onclick=()=>example(true);dots.lastChild.onclick=()=>{if(scene&&active)play();else begin(false)};
 example(false);
 if(location.search.includes('mode=expert'))begin(true);
 requestAnimationFrame(fit)
}

function animateSpeech(root,key,clean){
 if(key==='fire'||key==='train')return;
 const c=document.createElement('canvas'),g=c.getContext('2d');
 c.width=1280;c.height=720;c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:'+(key==='echo'?1:12);root.append(c);
 const particles=Array.from({length:42},(_,i)=>[Math.random(),Math.random(),Math.random()*6.28,i]);
 let raf,last=0,trail=[],pulses=[];
 function click(e){
 const b=c.getBoundingClientRect();pulses.push([(e.clientX-b.left)*1280/b.width,(e.clientY-b.top)*720/b.height,performance.now()]);
 }
 root.addEventListener('pointerdown',click);
 function loop(now){
 raf=requestAnimationFrame(loop);if(now-last<32)return;last=now;
 const t=now*.001;g.clearRect(0,0,1280,720);
 if(key==='suitcase'){
 g.save();g.globalAlpha=.13+.04*Math.sin(t);const light=g.createLinearGradient(0,160,490,700);light.addColorStop(0,'#fffed2');light.addColorStop(1,'#fffbd600');g.fillStyle=light;
 g.beginPath();g.moveTo(0,120);g.lineTo(0,345);g.lineTo(458,720);g.lineTo(800+30*Math.sin(t*.7),720);g.fill();g.restore()
 }
 const calm=root.querySelector('.ec-now,.ec-wait')?.isConnected;
 for(const [x,y,a,i] of particles){
 const h=Math.sin(t*1.6+a);g.save();
 if(key==='echo'&&i<13){
 const u=(t*.35+x)%1;g.translate(100+y*1080,180+a*56);g.globalAlpha=Math.sin(u*Math.PI)*(calm?.1:.36);g.lineWidth=2;g.strokeStyle='#e6ffff';
 for(let j=0;j<2;j++){g.beginPath();g.ellipse(0,0,12+u*50+j*12,2+u*8+j*4,0,.1,5.25);g.stroke()}
 }else if(key==='post'&&i<7){
 g.translate((x*1350+t*39)%1420-70+Math.sin(t+a)*40,((y+t*.066)%1)*810-40);g.rotate(a+t*1.7);g.scale(1,.4+h*.6);g.fillStyle=i%2?'#e7b444':'#87be45';g.globalAlpha=.76;g.beginPath();g.moveTo(-14,0);g.quadraticCurveTo(0,-14,14,0);g.quadraticCurveTo(0,14,-14,0);g.fill()
 }else if(key==='orbit'||key==='suitcase'){
 const space=key==='orbit';g.translate(x*(space?1280:442)+h*14,space?y*628:((y+t*.043)%1)*710);g.globalAlpha=(.52+.46*h)*(space?.84:.68);g.fillStyle='#fffee2';g.shadowBlur=10;g.shadowColor='#fff4a8';g.beginPath();g.arc(0,0,1.3+x*1.6,0,7);g.fill();
 if(space&&i%4===0){g.fillRect(-6,-.65,12,1.3);g.fillRect(-.65,-7,1.3,14)}
 }
 g.restore()
 }
 const ship=root.querySelector('.ob-ship.thrust');if(ship){const s=ship.getBoundingClientRect(),b=c.getBoundingClientRect();trail.push([(s.left+s.width/2-b.left)*1280/b.width,(s.top+s.height/2-b.top)*720/b.height,now])}
 trail=trail.filter(([x,y,start])=>{let u=(now-start)/650;if(u>1)return false;g.save();g.globalAlpha=(1-u)*.74;g.fillStyle='#fff4c0';g.shadowBlur=23;g.shadowColor='#ffbf4a';g.beginPath();g.arc(x,y+u*8,12*(1-u),0,7);g.fill();g.restore();return true});
 pulses=pulses.filter(([x,y,start])=>{let u=(now-start)/480;if(u>1)return false;g.save();g.globalAlpha=1-u;g.strokeStyle='#fff6ca';g.lineWidth=3;g.beginPath();g.ellipse(x,y,10+u*65,10+u*(key==='echo'?14:65),0,0,7);g.stroke();g.restore();return true});
 }
 raf=requestAnimationFrame(loop);clean.push(()=>{cancelAnimationFrame(raf);root.removeEventListener('pointerdown',click);c.remove()})
}
