(() => {
'use strict';
const rounds=[
  ['А',1,700],['У',1,700],['А',2,850],['О',2,660],['У',3,780],['А',2,1120],['О',3,630],
  ['МА',1,760],['ПА',2,820],['БА',1,690],['НА',3,740],['МУ',2,910],['ПО',3,680],['ТА',2,840],
  ['МИ',1,720],['ПУ',2,800],['БО',3,690],['НУ',1,760],['ТИ',2,860],['МО',3,710],['ПИ',2,820]
];
const colors=[['#a8e8d8','#32978d','#18525f'],['#bde3ff','#7391d8','#46448c'],['#ffceb4','#e9897b','#9c4555']];
let uid=0;
function bug(c){
  const [a,b,d]=colors[c%3], id='f63'+(++uid);
  const grad=(k,stops)=>'<radialGradient id="'+id+k+'" cx=".35" cy=".2" r=".84">'+stops.map((s,i)=>'<stop offset="'+i/(stops.length-1)+'" stop-color="'+s+'"/>').join('')+'</radialGradient>';
  const paint=k=>'url(#'+id+k+')';
  const mirror=content=>content+'<g transform="translate(280 0) scale(-1 1)">'+content+'</g>';
  return `<div class="f63-fly" aria-hidden="true"><div class="f63-hover"><svg viewBox="0 0 280 300" xmlns="http://www.w3.org/2000/svg">
    <defs>
      ${grad('shell',['#fffde8',a,b,d])}
      ${grad('face',['#fffdf3','#ffefcc','#e2ad7b'])}
      ${grad('bulb',['#ffffed','#fff784','#ffcd37','#ff9b37'])}
      ${grad('off',['#ffffed','#c2e0db','#8aaeb2','#64739c'])}
      ${grad('wing',['#fffffa','#c4f1ff','#92bcdb'])}
      ${grad('eye',['#6c4a46','#382738','#231b2f'])}
      ${grad('glow',['#fffccc','#ffe665','#ffce46'])}
    </defs>
    ${mirror(`<g class="f63-wing">
      <path d="M105 180C35 187 4 136 17 106C35 73 83 124 105 180Z" fill="${paint('wing')}" stroke="#fff9ee" stroke-width="3"/>
      <path d="M104 181C52 228 15 212 17 188C20 164 69 162 104 181Z" fill="${paint('wing')}" stroke="#fff9ee" stroke-width="3"/>
      <path d="M28 115Q34 97 51 115M27 187Q32 177 49 179" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>
    </g>`)}
    ${mirror(`<path d="M119 67 Q107 14 74 24" fill="none" stroke="${d}" stroke-width="8" stroke-linecap="round"/><circle cx="74" cy="24" r="13" fill="${paint('shell')}"/>
    <ellipse cx="112" cy="265" rx="13" ry="17" transform="rotate(27 112 265)" fill="${paint('shell')}"/>`)}
    <ellipse cx="140" cy="201" rx="60" ry="75" fill="${paint('shell')}"/>
    <circle cx="140" cy="223" r="49" fill="${paint('off')}"/>
    <g class="f63-lamp">
      <circle cx="140" cy="223" r="49" fill="${paint('bulb')}"/>
      <path d="M140 188 Q143 218 175 223 Q143 226 140 258 Q136 227 105 223 Q136 218 140 188" fill="#ffffec"/>
    </g>
    <path d="M105 210 Q109 196 123 192" fill="none" stroke="#fff" stroke-width="8" opacity=".72" stroke-linecap="round"/>
    ${mirror(`<ellipse cx="87" cy="185" rx="13" ry="24" transform="rotate(28 87 185)" fill="${paint('shell')}"/>`)}
    <ellipse cx="140" cy="106" rx="86" ry="73" fill="${paint('shell')}"/>
    <ellipse cx="140" cy="117" rx="73" ry="55" fill="${paint('face')}"/>
    ${mirror(`<g class="f63-blink"><ellipse cx="111" cy="110" rx="12" ry="16" fill="${paint('eye')}"/><circle cx="108" cy="104" r="4.3" fill="white"/><circle cx="115" cy="114" r="1.8" fill="#fff5c3"/></g>
      <ellipse cx="93" cy="133" rx="13" ry="8" fill="#f88575" opacity=".56"/>
      <path d="M101 84 Q110 78 117 82" fill="none" stroke="#905641" stroke-width="4" stroke-linecap="round"/>`)}
    <path d="M127 134 Q140 149 153 134" stroke="#65382e" stroke-width="5" stroke-linecap="round" fill="none"/>
    <g class="f63-lamp"><path d="M124 134Q140 140 156 134Q154 154 140 154Q126 154 124 134" fill="#72363e"/><path d="M129 148Q140 140 151 148Q140 160 129 148" fill="#ff927d"/></g>
  </svg></div></div>`;
}
window.SpeechGames.fire={bug:bug,
  title:'Светлячки в лесу',aim:'Повторяем короткие звуки с паузами',thumb:'fire.jpg',
  mount(root,api){
    const box=document.createElement('div');
    box.className='fire63';
    root.appendChild(box);
    const q=s=>box.querySelector(s), btn=(key,text,cl='')=>'<button type="button" class="f63-btn '+cl+'" data-fire="'+key+'">'+text+'</button>';
    let phase='menu',round=0,score=0,raf=0,dead=false,wait=0,step=0,guard=0,last=0;
    let ctx=null,stream=null,source=null,analyser=null,buffer=null,ticket=0,threshold=0,ambient=[],loud=0,hush=0,armed=false;
    const setState=s=>{phase=s; box.dataset.phase=s};
    const pause=()=>document.hidden||!!document.getElementById('modal')?.classList.contains('show')||api.paused?.();
    const flies=()=>Array.from(box.querySelectorAll('.f63-fly'));
    const say=t=>q('.f63-msg').textContent=t;
    function stopMic(){
      ticket++;
      if(stream)stream.getTracks().forEach(t=>t.stop());
      source?.disconnect();analyser?.disconnect();
      if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});
      stream=ctx=analyser=buffer=source=null;
      armed=false;loud=hush=0;
    }
    function menu(note=''){
      setState('menu');
      box.innerHTML='<div class="f63-hero">'+bug(0)+'</div><div class="f63-intro"><h2>Светлячки в лесу</h2><p>Короткий звук или слог — один огонёк. Между ними сделайте паузу.</p>'+btn('manual','Без микрофона')+btn('mic','С микрофоном','soft')+'<small role="status">'+(note||'Без микрофона взрослый отмечает каждый звук кнопкой.')+'</small></div>';
    }
    async function microphone(){
      setState('request');
      const serial=++ticket;
      q('[data-fire=mic]').disabled=true;
      const status=q('small');
      status.textContent='Разрешите микрофон или выберите игру без него.';
      try{
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!Audio||!navigator.mediaDevices?.getUserMedia)throw Error();
        ctx=new Audio();
        const active=ctx;
        const running=active.resume().catch(()=>{});
        const mic=await navigator.mediaDevices.getUserMedia({audio:{autoGainControl:false,echoCancellation:true,noiseSuppression:true}});
        if(dead||serial!==ticket){mic.getTracks().forEach(t=>t.stop());return}
        stream=mic;
        await running;
        if(dead||serial!==ticket)return;
        if(active.state!=='running')throw Error();
        source=active.createMediaStreamSource(stream);
        analyser=active.createAnalyser();
        analyser.fftSize=2048;
        buffer=new Float32Array(analyser.fftSize);
        source.connect(analyser);
        stream.getAudioTracks()[0].addEventListener('ended',()=>{if(serial===ticket&&!dead)manual()});
        status.textContent='Секунду тишины, пожалуйста. Настраиваем микрофон…';
        setState('calibrate');
        wait=1450;ambient=[];
      }catch(e){
        if(dead||serial!==ticket)return;
        stopMic();
        menu('Микрофон недоступен. Можно играть без него или повторить попытку.');
      }
    }
    function manual(){
      stopMic();
      if(['menu','request','calibrate'].includes(phase))return begin();
      q('[data-fire=off]')?.remove();
      if(phase==='listen')say('Отметьте каждый короткий звук кнопкой');
    }
    function begin(){
      round=0;
      box.innerHTML='<div class="f63-sky"></div><div class="f63-msg" role="status"></div><div class="f63-field"></div><div class="f63-footer">'+btn('repeat','Показать ещё','soft')+btn('beat','Зажечь огонёк')+(stream?btn('off','Выкл. микрофон','soft'):'')+'</div>';
      show();
    }
    function resetGate(){
      armed=false;loud=hush=0;
    }
    function show(){
      const [letter,n]=rounds[round];
      if(api.progress?.(round+1,rounds.length)===false){stopMic();setState('blocked');return}
      setState('demo');
      score=step=guard=0;wait=560;resetGate();
      q('.f63-field').innerHTML=Array.from({length:n},(_,i)=>bug(i+round)).join('');
      q('.f63-field').dataset.n=n;
      q('[data-fire=beat]').disabled=q('[data-fire=repeat]').disabled=true;
      say('Смотри на огоньки. Повтори звук или слог за взрослым');
      flies().forEach((el,i)=>{
        el.style.setProperty('--delay',(-i*.68)+'s');
        el.insertAdjacentHTML('beforeend','<b>'+letter+'!</b>');
      });
    }
    function demo(){
      const [,n,gap]=rounds[round];
      if(step===n*2){
        setState('listen');
        say(stream?'Твой ход! Скажи коротко, как в примере':'Отметьте каждый короткий звук кнопкой');
        q('[data-fire=beat]').disabled=q('[data-fire=repeat]').disabled=false;
        flies()[0].classList.add('cue');
        return;
      }
      const on=!(step%2),el=flies()[Math.floor(step/2)];
      el.classList.toggle('lit',on);
      if(on)api.fx('tap');
      wait=on?390:step===2*n-1?580:gap-390;
      step++;
    }
    function beat(){
      if(phase!=='listen'||guard>0||pause())return;
      const ff=flies(),el=ff[score++];
      el.classList.remove('cue');el.classList.add('lit');
      q('[data-fire=beat]').disabled=true;
      guard=240;resetGate();
      if(!stream)api.fx('pop');
      if(score<ff.length){
        ff[score].classList.add('cue');
        return;
      }
      setState('reward');
      q('[data-fire=repeat]').disabled=true;
      const praise=['Первый светлячок проснулся!','Теперь их двое!','Засветилась тропинка!','Полетели к друзьям!','Лес становится светлее!','Осталась одна полянка!'];
      const spots=[[8,36],[88,32],[17,17],[78,18],[27,38],[69,38],[49,22]];
      const spot=spots[round%spots.length];
      say(round===rounds.length-1?'Весь лес засиял!':praise[round%praise.length]);
      q('.f63-sky').insertAdjacentHTML('beforeend','<i style="left:'+spot[0]+'%;top:'+spot[1]+'%;animation-delay:-'+round*.33+'s"></i>');
      api.fx('star');
      wait=1690;
    }
    function finish(){
      stopMic();
      setState('finish');
      say('Все светлячки проснулись!');
      q('.f63-footer').innerHTML=btn('finish','Завершить');
      const field=q('.f63-field');
      field.innerHTML=Array.from({length:7},(_,i)=>bug(i)).join('');
      flies().forEach((el,i)=>{
        el.classList.add('lit');
        el.style.left=(5.5+i*12.3)+'%';el.style.top=(i%2?7:43)+'%';
        el.style.setProperty('--delay',(-i*.5)+'s');
      });
      api.fx('win');
    }
    function level(){
      analyser.getFloatTimeDomainData(buffer);
      let sum=0;
      for(const v of buffer)sum+=v*v;
      return Math.sqrt(sum/buffer.length);
    }
    function detect(dt){
      if(ctx.state!=='running'||stream.getAudioTracks()[0]?.muted){
        resetGate();say('Можно продолжить кнопкой «Зажечь огонёк»');return;
      }
      const rms=level();
      if(rms<threshold*.72){
        loud=0;hush+=dt;
        if(hush>=135)armed=true;
      }else if(rms>=threshold){
        hush=0;
        if(!armed)return;
        loud+=dt;
        if(loud>=56)beat();
      }
    }
    function frame(t){
      if(dead)return;
      raf=requestAnimationFrame(frame);
      const dt=last?Math.min(t-last,70):0;last=t;
      if(pause()){resetGate();return}
      if(phase==='listen'){
        if(guard>0){
          guard-=dt;
          if(guard<=0)q('[data-fire=beat]').disabled=false;
        }else if(stream)detect(dt);
        return;
      }
      if(phase==='demo'||phase==='reward'||phase==='calibrate'){
        wait-=dt;
        if(phase==='calibrate'&&wait<1150)ambient.push(level());
        if(wait>0)return;
        if(phase==='demo')return demo();
        if(phase==='reward')return ++round===rounds.length?finish():show();
        ambient.sort((a,b)=>a-b);
        threshold=Math.max(.009,Math.min(.10,ambient[Math.floor(ambient.length*.75)]*2.7));
        begin();
      }
    }
    function click(e){
      const b=e.target.closest('[data-fire]');
      if(dead||!b||b.disabled||pause())return;
      switch(b.dataset.fire){
        case 'manual':case 'off':manual();break;
        case 'mic':microphone();break;
        case 'beat':beat();break;
        case 'repeat':show();break;
        case 'finish':api.finish();break;
      }
    }
    function leave(){if(stream||ctx)manual()}
    box.addEventListener('click',click);
    window.addEventListener('pagehide',leave);
    api.cleanup(()=>{
      dead=true;cancelAnimationFrame(raf);stopMic();
      box.removeEventListener('click',click);
      window.removeEventListener('pagehide',leave);box.remove();
    });
    menu();raf=requestAnimationFrame(frame);
  }
};
})();
