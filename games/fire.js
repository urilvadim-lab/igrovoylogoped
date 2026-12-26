(function(){
'use strict';
const games=window.SpeechGames=window.SpeechGames||{};
const counts=[1,2,1,3,2,3,2];
function bug(i){return '<span class="f63-fly" aria-hidden="true"><i class="f63-wing"></i><b></b><em></em><small></small></span>'}
games.fire={title:'Светлячки в лесу',aim:'Повторяем короткие звуки с паузой',thumb:'img/cover_ng_fire.svg',cover:'img/cover_ng_fire.svg',bug,
 mount(root,api){
  let round=0,heard=0,phase='model',dead=false,timers=[];
  const later=(ms,fn)=>timers.push(setTimeout(()=>{if(!dead)fn()},ms));
  const button=(act,text,cls='')=>'<button type="button" class="f63-btn '+cls+'" data-fire="'+act+'">'+text+'</button>';
  root.innerHTML='<div class="fire63"><div class="f63-sky"></div><div class="f63-hills"></div><div class="f63-top"></div><div class="f63-row">'+bug(0)+bug(1)+bug(2)+'</div><div class="f63-ground"></div><div class="f63-controls"></div><div class="f63-spark" aria-hidden="true"></div></div>';
  const stage=root.firstElementChild,top=stage.querySelector('.f63-top'),row=stage.querySelector('.f63-row'),controls=stage.querySelector('.f63-controls'),bugs=[...row.children];
  function clear(){timers.forEach(clearTimeout);timers=[]}
  function paint(){
   const need=counts[round];
   bugs.forEach((b,i)=>b.classList.toggle('lit',phase==='model'?i<heard:i<heard));
   top.innerHTML='<small>Раунд '+(round+1)+' из '+counts.length+'</small><strong>'+(phase==='model'?'Сначала взрослый показывает':phase==='repeat'?'Теперь очередь ребёнка':'Лес загорается!')+'</strong><span>'+(phase==='model'?'Скажите короткий звук столько раз, сколько вспыхнет фонариков.':phase==='repeat'?'Ребёнок повторяет столько же раз. Нажмите кнопку на каждый звук.':'Молодец! Можно идти дальше.')+'</span>';
   if(phase==='model')controls.innerHTML=button('again','Показать ещё раз')+button('show','Показать','primary');
   else if(phase==='repeat')controls.innerHTML=button('again','Повторить показ')+button('tap','🔆 Звук прозвучал','primary');
   else controls.innerHTML=button('again','Повторить')+button('next',round===counts.length-1?'Завершить':'Следующий раунд','primary');
  }
  function model(){clear();phase='model';heard=0;paint();api.progress(round+1,counts.length);const n=counts[round];
   for(let i=0;i<n;i++)later(520+i*730,()=>{heard=i+1;bugs[i].classList.add('lit');api.fx('tap')});
   later(520+n*730,()=>{phase='repeat';heard=0;paint()});
  }
  function click(e){const b=e.target.closest('[data-fire]');if(!b)return;const act=b.dataset.fire;
   if(act==='show'||act==='again'){api.fx('hint');model();return}
   if(act==='tap'&&phase==='repeat'){heard++;bugs[heard-1]?.classList.add('lit');api.fx('tap');if(heard>=counts[round]){phase='done';paint();api.fx('pop')}return}
   if(act==='next'&&phase==='done'){if(round===counts.length-1){dead=true;clear();api.fx('win');api.finish();return}round++;model()}
  }
  stage.addEventListener('click',click);api.cleanup(()=>{dead=true;clear();stage.removeEventListener('click',click);stage.remove()});
  model();
 }
};
})();
