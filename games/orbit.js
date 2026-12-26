window.SpeechGames.orbit={title:'Ракета на старте',aim:'Закрепляем отдельный звук и соединяем его с гласными',thumb:'assets/lib/rocket.webp',mount(root,api){
root.innerHTML='<div class="ob"></div>';const box=root.firstChild;
let sound='С',mode=1,k=0,dead=false,rows=[],busy=false;
api.cleanup(()=>dead=true);
const star='assets/sprite_mt_star.png',rocket='assets/lib/rocket.webp', img=(src,c)=>'<img draggable="false" alt="" class="'+c+'" src="'+src+'">';
const btn=(t,id,c='')=>'<button class="'+c+'" data-ob="'+id+'">'+t+'</button>';
const modes=['Отдельно','СА','АС','АСА','СА – АС'];
function menu(){
 box.innerHTML='<div class="ob-halo"></div>'+img(rocket,'ob-hero')+'<section><b>Ракета на старте</b><p>Какой звук закрепляем?</p>'+[...'СШФХЛР'].map(x=>btn(x,x,x==sound?'sel':'')).join('')+'<p>Выберите дорожку</p>'+modes.map((x,i)=>btn(x.replaceAll('С',sound),i,i==mode?'sel':'')).join('')+'<footer>'+btn('Начать полёт','go','sel')+'</footer></section>';
}
const pts=[[10,71],[23,45],[40,58],[56,36],[72,53],[88,32]];
function start(){
 k=0;rows=[...'АОУЫА'].map((x,i)=>{let a=sound+x,b=x+sound;if(a=='ШЫ')a='ШИ';if(a=='ХЫ')a='ХО';return [[sound,sound,sound,sound,sound][i],a,b,(b+[...'АОУАУ'][i]).replace('ШЫ','ШИ'),a+' – '+b][mode]});
 box.innerHTML='<div class="ob-path">'+pts.slice(1).map(([x,y],i)=>'<div style="left:'+x+'%;top:'+y+'%">'+img(star,'')+'</div>').join('')+'</div><div class="ob-ship"><i></i>'+img(rocket,'')+'</div><header></header><aside></aside><footer>'+btn('Другие звуки','menu')+btn('Ещё раз','again')+btn('Летим!','next','sel')+'</footer>';
 box.querySelectorAll('button')[2].setAttribute('data-ok','');draw();
}
function draw(){api.progress(k+1,5);
 box.querySelector('header').innerHTML='<small>'+(k+1)+' из 5</small> '+(mode?'Скажите':'Произнесите звук')+' <strong>'+rows[k]+'</strong><span class="obAsk">Ребёнок повторил? Нажмите «Летим!»</span>';
 box.querySelector('aside').textContent='';box.querySelectorAll('button').forEach(b=>b.disabled=false);busy=false
}
function fly(){api.fx('go');
 busy=true;box.querySelectorAll('button').forEach(b=>b.disabled=true);
 const ship=box.querySelector('.ob-ship'),[x,y]=pts[++k],s=box.querySelectorAll('.ob-path div')[k-1];
 ship.classList.add('thrust');ship.style.left=x+'%';ship.style.top=y+'%';ship.style.rotate=k==5?'0deg':k%2?'119deg':'51deg';
 setTimeout(()=>{if(dead)return;ship.classList.remove('thrust');s.className='hit';api.fx(k==5?'win':'pop');
 for(let i=0;i<14;i++){const f=document.createElement('i');s.append(f);f.animate([{transform:'scale(1)'},{transform:'rotate('+i*26+'deg) translateX('+(5+i%4)+'cqw) scale(.1)',opacity:0}],{duration:790,fill:'forwards'})}
 if(k===5){box.querySelector('header').textContent='Все пять звёзд зажглись!';box.querySelector('footer').hidden=true;box.querySelector('aside').textContent='';ship.style.top='-25%';setTimeout(()=>{if(!dead)api.finish()},1450)}
 else draw()
 },850)
}
box.onclick=e=>{let b=e.target.closest('button');if(!b||busy)return;let v=b.dataset.ob;
 if(v=='go')start();else if(v=='menu')menu();else if(v=='next')fly();else if(v=='again'){api.fx('hint');box.querySelector('aside').textContent='Сначала вместе, затем самостоятельно';box.querySelector('strong').animate([{opacity:.25},{opacity:1}],650);box.querySelector('.ob-ship').animate([{translate:'-50% -50%'},{translate:'-50% -66%'},{translate:'-50% -50%'}],700)}
 else{api.fx('tap');if(isNaN(+v))sound=v;else mode=+v;menu()}};
if(api.expert)menu();else start()
}}
