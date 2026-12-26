(function(){
'use strict';
const games=window.SpeechGames=window.SpeechGames||{};
const words=[
 {all:'мама',parts:['МА','МА']},{all:'каша',parts:['КА','ША']},{all:'рыба',parts:['РЫ','БА']},{all:'ваза',parts:['ВА','ЗА']},
 {all:'молоко',parts:['МО','ЛО','КО']},{all:'машина',parts:['МА','ШИ','НА']},{all:'собака',parts:['СО','БА','КА']},{all:'малина',parts:['МА','ЛИ','НА']}
];
games.train={title:'Слова на рельсах',aim:'Собираем слово с последнего слога',thumb:'img/cover_ng_train.svg',cover:'img/cover_ng_train.svg',
 mount(root,api){
  let word=0,step=1,slow=false,dead=false,timers=[];
  const button=(act,text,cls='')=>'<button type="button" class="tr64-btn '+cls+'" data-tr="'+act+'">'+text+'</button>';
  root.innerHTML='<div class="tr64"><div class="tr64-sky"><i></i><i></i><i></i></div><div class="tr64-hill"></div><header class="tr64-top"></header><div class="tr64-speech"></div><div class="tr64-rail"></div><div class="tr64-train"></div><footer class="tr64-controls"></footer></div>';
  const scene=root.firstElementChild,top=scene.querySelector('.tr64-top'),speech=scene.querySelector('.tr64-speech'),train=scene.querySelector('.tr64-train'),controls=scene.querySelector('.tr64-controls');
  function clear(){timers.forEach(clearTimeout);timers=[]}
  function draw(){
   const w=words[word],parts=w.parts.slice(-step),complete=step===w.parts.length;
   api.progress(word+1,words.length);
   top.innerHTML='<small>Слово '+(word+1)+' из '+words.length+'</small><strong>Собираем слово с конца</strong><span>Сначала последний слог, потом добавляем предыдущие слоги слева.</span>';
   speech.innerHTML='<small>Скажите ребёнку:</small><b>«'+parts.join(' – ')+'»</b>'+(complete?'<em>Скажите слово целиком: «'+w.all+'»</em>':'<em>Ребёнок повторяет, затем нажмите кнопку</em>');
   train.innerHTML=parts.map((p,i)=>'<div class="tr64-wagon '+(i===0&&step>1?'tr64-new':'')+'" style="--i:'+i+'"><span>'+p+'</span><i></i><i></i></div>').join('')+'<img class="tr64-engine" src="assets/an_train.png" alt="Паровоз едет вправо">';
   train.classList.remove('tr64-run');void train.offsetWidth;train.classList.add('tr64-run');
   if(complete&&word===words.length-1)controls.innerHTML=button('done','Все слова готовы!','primary');
   else if(complete)controls.innerHTML=button('again','Повторить слово')+button('next','Следующее слово','primary');
   else controls.innerHTML=button('hint',slow?'Спрятать подсказку':'По слогам')+button('repeat','Ребёнок повторил','primary');
   if(slow&& !complete)parts.forEach((_,i)=>timers.push(setTimeout(()=>train.querySelectorAll('.tr64-wagon')[i]?.classList.add('tr64-focus'),i*440)));
  }
  function click(e){const b=e.target.closest('[data-tr]');if(!b)return;const act=b.dataset.tr;
   api.fx('tap');
   if(act==='hint'){slow=!slow;draw();return}
   if(act==='again'){step=1;draw();return}
   if(act==='repeat'){step=Math.min(step+1,words[word].parts.length);draw();return}
   if(act==='next'){word++;step=1;draw();return}
   if(act==='done'){dead=true;clear();api.fx('win');api.finish()}
  }
  scene.addEventListener('click',click);api.cleanup(()=>{dead=true;clear();scene.removeEventListener('click',click);scene.remove()});draw();
 }
};
})();
