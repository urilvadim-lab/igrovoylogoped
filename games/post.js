(() => {
  'use strict';
  const pairs=[['С','Ш'],['З','Ж'],['Р','Л'],['К','Т']];
  const asset=name=>'assets/sprite_'+name+'.png';
  window.SpeechGames.post={
    title:'Звуковой почтальон',
    aim:'Различаем близкие звуки на слух в слогах',
    thumb:asset('mt_parrot'),
    mount(root,api){
      const stage=document.createElement('div');
      stage.className='zp61';
      root.append(stage);
      let pair,deck,n=0,help=0,helped=false,phase='pair',timer;
      const btn=(action,label,cls='')=>'<button type="button" class="zp-btn '+cls+'" data-post="'+action+'">'+label+'</button>';
      const mail='<span class="zp-mail" aria-hidden="true"><i></i></span>';
      const parrot='<img class="zp-parrot" src="'+asset('mt_parrot')+'" alt="Попугай">';
      const choices=()=>pairs.map((p,i)=>btn('pair'+i,p.join(' — '))).join('');
      function intro(){
        phase='pair';
        stage.innerHTML='<div class="zp-preview">'+parrot+mail+'</div><div class="zp-paper zp-welcome"><h2>Звуковой почтальон</h2><p>Какие звуки будем различать?</p><div class="zp-choices">'+choices()+'</div></div>';
      }
      function prepare(i){
        pair=pairs[i];
        n=help=0; helped=false;
        do{
          deck=[0,0,0,0,1,1,1,1];
          for(let j=deck.length-1;j>0;j--){
            const k=Math.floor(Math.random()*(j+1));
            [deck[j],deck[k]]=[deck[k],deck[j]];
          }
        }while(/000|111/.test(deck.join('')));
        phase='learn';
        const animal=(i,name,img)=>'<button type="button" class="zp-animal zp-a'+i+'" data-post="'+(i?'right':'left')+'" disabled><img src="'+asset(img)+'" alt="'+name+'"><span>'+name+' · '+pair[i]+'А</span></button>';
        stage.innerHTML='<div class="zp-line" aria-label="Доставлено писем"></div><div class="zp-paper zp-prompt" aria-live="polite"></div>'+animal(0,'Зайка','rabbit')+animal(1,'Мишка','bear')+'<div class="zp-courier">'+parrot+mail+'</div><div class="zp-controls"></div>';
        render();
      }
      const q=sel=>stage.querySelector(sel);
      function render(){
        api.progress(Math.min(n+1,8),8);const open=phase==='listen';
        const sound=pair[deck[n]]+'А';
        stage.dataset.phase=phase;
        stage.querySelectorAll('.zp-animal').forEach(el=>{el.disabled=!open;el.classList.remove('zp-bounce')});
        q('.zp-line').innerHTML=deck.map((_,i)=>'<i class="'+(i<n?'sent':'')+'"></i>').join('')+'<strong>'+n+' / 8</strong>';
        let text='',controls='';
        switch(phase){
          case 'learn':
            text='Зайке — «'+pair[0]+'А», Мишке — «'+pair[1]+'А».<small>Назовите оба слога и укажите на каждого друга.</small>';
            controls=btn('back','Другие звуки','zp-soft')+btn('start','Начать');
            break;
          case 'ready':
            text='Кому письмо?<small>Попросите ребёнка закрыть глаза. Подсмотрите слог.</small>';
            controls=btn('show','Подсмотреть слог');
            break;
          case 'secret':
            text='Запомните «'+sound+'»<small>Спрячьте слог. Попросите ребёнка открыть глаза.</small>';
            controls=btn('hide','Спрятать слог');
            break;
          case 'listen':
            text='Кому отправим письмо?<small>Скажите слог. Ребёнок показывает на зверя, взрослый нажимает на него.</small>';
            controls=btn('show','Повторить слог','zp-soft');
            break;
          case 'again':
            text='Послушаем ещё раз<small>Сравните «'+pair[0]+'А» и «'+pair[1]+'А», затем повторите нужный слог.</small>';
            controls=btn('show','Подсмотреть слог');
            break;
          case 'result':
            text='Все письма доставлены!<small>С первой попытки — '+(8-help)+' из 8. С помощью — '+help+'.</small>';
            controls=btn('back','Другие звуки','zp-soft')+btn('done','Завершить');
        }
        q('.zp-prompt').innerHTML=text;
        q('.zp-controls').innerHTML=controls;
      }
      function answer(side){
        if(side!==deck[n]){
          if(!helped){help++;helped=true}
          api.fx('hint');phase='again';
          render();
          return;
        }
        phase='flight';
        stage.dataset.phase=phase;
        stage.querySelectorAll('.zp-animal').forEach(el=>el.disabled=true);
        q('.zp-controls').innerHTML='';
        q('.zp-prompt').textContent=side?'Письмо для Мишки!':'Письмо для Зайки!';
        const dest=q('.zp-a'+side);
        const letter=q('.zp-mail');
        letter.style.setProperty('--dx',side?'26cqw':'-26cqw');
        letter.style.setProperty('--tilt',side?'14deg':'-14deg');
        api.fx('pop');
        timer=setTimeout(()=>{
          dest.classList.add('zp-bounce');
          q('.zp-line').children[n].classList.add('sent');
          api.fx('star');
          timer=setTimeout(()=>{
            n++;helped=false;
            phase=n===8?'result':'ready';
            render();
          },820);
        },760);
      }
      function click(e){
        const b=e.target.closest('button[data-post]');
        if(!b||b.disabled||phase==='flight')return;
        const a=b.dataset.post;if(!['left','right','done'].includes(a))api.fx(a==='show'?'card':a==='hide'?'close':'tap');
        if(a.startsWith('pair'))return prepare(+a.slice(-1));
        if(a==='back')return intro();
        if(a==='done')return api.finish();
        if(a==='left'||a==='right'){
          if(phase==='listen')answer(+(a==='right'));
          return;
        }
        phase=({start:'ready',show:'secret',hide:'listen'})[a];
        render();
      }
      stage.addEventListener('click',click);
      api.cleanup(()=>{clearTimeout(timer);stage.removeEventListener('click',click);stage.remove()});
      if(api.expert)intro();else prepare(0);
    }
  };
})();

