(function(){
'use strict';
const games=window.SpeechGames=window.SpeechGames||{};
const sprite=n=>'assets/sprite_pike_'+n+'.webp';
games.echo={
  title:'Острова эха',aim:'Чередуем слоги с двумя знакомыми звуками',thumb:sprite('frogDance'),
  mount(root,api){
    const pairs=['СШ','ЗЖ','РЛ','СЗ','ШЖ','ТК','ПБ','ТД','КГ','СЦ','ЧЩ','ФВ'];
    const tasks=['01','10','010','101','0101','1010','0110','1001'];
    const actors=[['frog','frogOpen','frogDance'],['turtleClosed','turtle','turtleDance']];
    let round=0,pair='',vowel='А',slow=false,phase='menu',timers=[];
    const later=(ms,fn)=>timers.push(setTimeout(fn,ms));
    const find=s=>root.querySelector('.echo4 '+s);
    const all=s=>Array.from(root.querySelectorAll('.echo4 '+s));
    const button=(act,txt,cls='')=>'<button type="button" class="'+cls+'" data-ec="'+act+'">'+txt+'</button>';
    const img=(n,c='')=>'<img alt="" draggable="false" class="'+c+'" src="'+sprite(n)+'">';
    root.innerHTML='<div class="echo4">'+actors.map((a,i)=>'<div class="ec-isle ec-i'+i+'"><i></i><img alt="" class="ec-pad" src="assets/sprite_pike_leaf.png"><div class="ec-animal">'+a.map((n,j)=>img(n,'ec-pose'+j)).join('')+'</div><span class="ec-rings"></span></div>').join('')+
      '<div class="ec-flowers">'+tasks.map(()=>'<div>'+img('flower')+'</div>').join('')+'</div><div class="ec-top" aria-live="polite"></div><div class="ec-tools"></div><div class="ec-glints"></div></div>';
    const scene=root.firstChild,top=find('.ec-top'),tools=find('.ec-tools'),isles=all('.ec-isle'),flowers=all('.ec-flowers div');
    function clear(){
      timers.forEach(clearTimeout);timers=[];
      isles.forEach(i=>i.classList.remove('ec-sing'));
      all('.ec-step').forEach(el=>el.classList.remove('ec-now','ec-past'));
    }
    function menu(){
      clear();round=0;phase='menu';scene.classList.remove('ec-finale');
      flowers.forEach(f=>f.classList.remove('ec-bloom'));
      top.innerHTML='<strong>Острова эха</strong><small>Какую пару звуков будем чередовать?</small>';
      tools.innerHTML='<div class="ec-options">'+pairs.map(p=>button(p,p.split('').join(' – '),'ec-pair')).join('')+'</div>';
    }
    function chooseVowel(){
      phase='vowel';
      top.innerHTML='<strong>'+pair.split('').join(' – ')+'</strong><small>С какой гласной будем играть?</small>';
      tools.innerHTML=button('menu','Назад')+['А','О','У'].map(v=>button(v,pair[0]+v+' – '+pair[1]+v,'ec-pair')).join('');
    }
    function controls(){
      const busy=phase==='play';
      tools.innerHTML=button('menu','Другие звуки')+button('speed',slow?'Быстрее':'Медленнее')+
        button('again',busy?'Повторить':'Ещё раз')+
        (busy?'<span class="ec-wait">Говорите вы</span>':button('ok','Получилось','ec-main'));
    }
    function play(){
      clear();phase='play';controls();api.progress(round+1,tasks.length);
      const v=vowel,order=tasks[round];
      top.innerHTML='<small>Скажите вслух, когда друзья подпрыгнут</small><div class="ec-line">'+
        [...order].map(i=>'<b class="ec-step ec-s'+i+'">'+pair[i]+v+'</b>').join('')+'</div>';
      const steps=all('.ec-step'),beat=slow?1260:870;
      [...order].forEach((side,index)=>{
        const island=isles[side];
        later(550+index*beat,()=>{
          island.classList.add('ec-sing');steps[index].classList.add('ec-now');
        });
        later(550+index*beat+beat*.76,()=>{
          island.classList.remove('ec-sing');steps[index].classList.replace('ec-now','ec-past');
        });
      });
      later(550+order.length*beat,()=>{
        phase='answer';find('.ec-top small').textContent='Теперь ребёнок повторяет за вами';controls();
      });
    }
    function celebrate(){
      phase='reward';clear();tools.replaceChildren();
      const flower=flowers[round++],last=round===tasks.length;
      flower.classList.add('ec-bloom');
      top.innerHTML='<strong>'+(last?'Все кувшинки расцвели!':'Ещё один цветок!')+'</strong>';
      if(round===1)top.innerHTML='<strong>Первая кувшинка!</strong>';
      api.fx('pop');later(330,()=>api.fx(last?'win':'star'));
      const glints=find('.ec-glints');
      glints.innerHTML=Array.from({length:last?40:14},(_,j)=>{
        const a=j*2.4,r=7+Math.random()*12;
        return '<i style="left:'+(last?Math.random()*100:22+7*(round-.5))+'%;top:'+(last?75+Math.random()*25:73)+'%;--dx:'+Math.cos(a)*r+'cqw;--dy:'+(-r*(last?5:1.6))+'cqh;animation-delay:'+Math.random()*.25+'s"></i>';
      }).join('');
      if(last){
        scene.classList.add('ec-finale');phase='end';
        tools.innerHTML=button('menu','Другая пара')+button('finish','Завершить','ec-main');
      }else later(1450,play);
    }
    function click(e){
      const b=e.target.closest('[data-ec]');if(!b||!scene.contains(b))return;
      const act=b.dataset.ec;
      if(act==='menu'){api.fx('tap');menu()}
      else if(pairs.includes(act)){api.fx('tap');pair=act;chooseVowel();}
      else if(phase==='vowel'&&['А','О','У'].includes(act)){vowel=act;play();}
      else if(act==='speed'){slow=!slow;play();}
      else if(act==='again')play();
      else if(act==='ok'&&phase==='answer')celebrate();
      else if(act==='finish'&&phase==='end'){clear();api.finish();}
    }
    scene.addEventListener('click',click);api.cleanup(()=>{clear();scene.removeEventListener('click',click);});
    if(api.expert)menu();else{pair='ПБ';vowel='А';slow=false;play()}
  }
};
})();
