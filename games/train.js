(() => {
'use strict';
const words = [
 ['ма ма','assets/sp/mama.webp',0], ['во да','assets/sp/water.webp',1],
 ['мы ло','assets/sprite_p_soap.png',0], ['ка ша','assets/sp/porridge.webp',0],
 ['ли са','assets/w_lisa.png',1], ['но га','assets/w_noga.png',1],
 ['ма ши на','assets/w_mashina.png',1], ['со ба ка','assets/sp/dog.webp',1],
 ['мо ло ко','assets/sprite_p_milk.png',2], ['ра ке та','assets/lib/rocket.webp',1],
 ['ко ро ва','assets/w_korova.png',1], ['ко ле со','assets/w_koleso.png',2],
 ['па ро во зик','assets/an_train.png',2], ['ве ло си пед','assets/sprite_p_bicycle.png',3],
 ['че ре па ха','assets/sprite_mt_turtle.png',2], ['те ле ви зор','assets/sprite_mt_tv.png',2],
 ['па ро хо дик','assets/sp_boat.png',2], ['че ло ве чек','assets/sprite_kid_olya.png',2]
].map(([s,src,accent])=>({parts:s.split(' '),src,accent}));
const wheel='<i class="tr64wheel"></i>';
const loco=`<div class="tr64engine">
 <div class="tr64plume"><i></i><i></i><i></i><i></i></div>
 <div class="tr64motor">
 <div class="tr64chimney"></div>
 <div class="tr64boiler"><i></i></div>
 <div class="tr64beam"></div>
 <div class="tr64cab"><div class="tr64driver"><img alt="" src="assets/lib/bear_calm.webp"><img alt="" src="assets/lib/bear_joy.webp"></div></div>
 <div class="tr64cowl"><i></i></div>
 <div class="tr64base"></div></div>
 ${wheel.repeat(3)}<i class="tr64rod"></i>
 </div>`;

function wagon(syl,color){
 const div=document.createElement('div');
 div.className='tr64car tr64c'+color;
 div.innerHTML='<i class="tr64link"></i><div class="tr64coach"><b>'+syl+'</b></div>'+wheel.repeat(2);
 return div;
}
window.SpeechGames.train={
 demo(){
  return '<div class="tr64 tr64demo"><div class="tr64rails"></div><div class="tr64line"><div class="tr64train">'+wagon('ма',2).outerHTML+wagon('ма',1).outerHTML+loco+'</div></div></div>';
 },
 title:'Слова на рельсах',aim:'Собираем слово с последнего слога',thumb:'assets/lib/rocket.webp',
 mount(root,api){
  const scene=document.createElement('div');
  scene.className='tr64';
  scene.innerHTML=`<div class="tr64ticket"><img alt=""><div aria-live="polite"><span></span><strong></strong></div></div>
  <div class="tr64rails"></div>
  <div class="tr64line"><div class="tr64train">${loco}</div></div>
  <div class="tr64buttons">
    <button data-back>На шаг назад</button>
    <button data-slow>По слогам</button>
    <button data-ok>Ребёнок повторил</button>
  </div>`;
  root.replaceChildren(scene);
  const el=s=>scene.querySelector(s), train=el('.tr64train'), ticket=el('.tr64ticket'), engine=el('.tr64engine');
  const btns=Array.from(scene.querySelectorAll('button'));
  const jobs=new Set();
  function later(fn,ms){const id=setTimeout(()=>{jobs.delete(id);fn()},ms);jobs.add(id)}
  api.cleanup(()=>{jobs.forEach(clearTimeout);scene.remove()});
  let index=0, count=1, locked=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function motion(node,frames,ms,curve='cubic-bezier(.2,.8,.24,1)'){
   if(!reduced)node.animate(frames,{duration:ms,easing:curve});
  }
  function busy(value){locked=value;btns.forEach(b=>b.disabled=value)}
  function show(){
   const w=words[index], all=count===w.parts.length, stage=Math.floor(index/6)+1, inStage=index%6+1;
   el('.tr64ticket img').src=w.src;
   el('.tr64ticket span').textContent='Этап '+stage+' из 3 · '+w.parts.length+' слога · слово '+inStage+' из 6';
   const sample=w.parts.slice(-count).map((s,i)=>count>1&&i===w.accent+count-w.parts.length?s+'\u0301':s).join('');
   el('.tr64ticket strong').textContent='«'+sample+'»';
   el('[data-back]').hidden=el('[data-slow]').hidden=count===1;
   motion(ticket,[{transform:'scale(.9)',opacity:.15},{transform:'scale(1)',opacity:1}],330);
  }
  function rotate(node,distance,duration,curve){
   for(const disk of node.querySelectorAll('.tr64wheel')){
    const n=distance/(disk.parentNode===engine?5.8:4.7)/Math.PI;
    motion(disk,[{rotate:'0turn'},{rotate:Math.round(n*8)/8+'turn'}],duration,curve);
   }
  }
  function arrive(){
   busy(true);count=1;const w=words[index];
   train.querySelectorAll('.tr64car').forEach(e=>e.remove());
   train.prepend(wagon(w.parts.at(-1),1));
   scene.classList.remove('tr64happy','tr64depart');
   api.progress?.(index+1,words.length);
   if(words[index+1])new Image().src=words[index+1].src;
   show();api.fx('slide');
   const curve='cubic-bezier(.15,.55,.3,1)';
   motion(train,[{transform:'translateX(-76cqw)'},{transform:'translateX(0)'}],830,curve);
   rotate(train,76,830,curve);
   later(()=>busy(false),850);
  }
  function change(delta){
   busy(true);
   const prev=[...train.children], incoming=delta>0;
   count+=delta;
   const curve='cubic-bezier(.26,.65,.38,1)';
   if(incoming){
    const car=wagon(words[index].parts.at(-count),count);
    train.prepend(car);api.fx('slide');
    motion(car,[{transform:'translateX(-54cqw)'},{transform:'translateX(0)'}],660,curve);
    rotate(car,54,660,curve);
    later(()=>{api.fx('tap');motion(car.querySelector('.tr64coach'),[{translate:'0 0'},{translate:'0 -.95cqw'},{translate:'0 0'}],240,'ease-in-out')},630);
   }else{
    const car=prev.shift();
    car.remove();api.fx('step');
   }
   for(const node of prev){
    motion(node,[{transform:'translateX('+(-delta*10)+'cqw)'},{transform:'translateX(0)'}],620,curve);
    rotate(node,delta*10,620,curve);
   }
   show();later(()=>busy(false),incoming?890:640);
  }
  function slow(){
   busy(true);
   const list=Array.from(train.querySelectorAll('.tr64coach'));
   el('.tr64ticket span').textContent='Скажите по слогам';
   list.forEach((car,i)=>later(()=>{
    api.fx('step');el('.tr64ticket strong').textContent='«'+car.textContent+'»';
    motion(car,[{translate:'0 0'},{translate:'0 -2cqw',filter:'brightness(1.14)'},{translate:'0 0'}],650,'ease-in-out');
    car.classList.add('tr64lit');later(()=>car.classList.remove('tr64lit'),650);
   },i*880));
   later(()=>{show();busy(false)},list.length*880);
  }
  function stars(final){
   for(let i=0;i<(final?54:15);i++){
    const s=document.createElement('i');s.className='tr64star';
    s.style.left=(final?Math.random()*98:31+Math.random()*38)+'%';
    s.style.top=(final?30+Math.random()*38:27+Math.random()*12)+'%';
    s.style.background=['#ffe374','#fffbe7','#ff9677','#74e7d4'][i%4];
    scene.append(s);
    motion(s,[{opacity:0,translate:'0 0',scale:0},{opacity:1,translate:(Math.random()*16-8)+'cqw -12cqw',scale:1,offset:.4},{opacity:0,translate:(Math.random()*24-12)+'cqw 10cqw',rotate:'230deg',scale:.3}],final?1600:860,'ease-out');
    later(()=>s.remove(),final?1590:850);
   }
  }
  function depart(){
   busy(true);const final=index===words.length-1;
   scene.classList.add('tr64happy');stars(final);api.fx(final?'win':'star');
   el('.tr64ticket span').textContent=final?'Все слова собраны!':'Слово собрано!';
   const wait=final?1380:480;
   later(()=>{
    api.fx('go');scene.classList.add('tr64depart');
    const curve='cubic-bezier(.53,.04,.84,.62)';
    motion(train,[{transform:'translateX(0)'},{transform:'translateX(100cqw)'}],1050,curve);
    rotate(train,100,1050,curve);
    later(()=>{if(final){train.style.visibility='hidden';api.finish()}else{index++;arrive()}},1040);
   },wait);
  }
  scene.onclick=e=>{
   const b=e.target.closest('button');
   if(!b||locked||b.hidden)return;
   if('back' in b.dataset)change(-1);
   else if('slow' in b.dataset)slow();
   else if(count===words[index].parts.length)depart();
   else change(1);
  };
  arrive();
 }
};
})();
