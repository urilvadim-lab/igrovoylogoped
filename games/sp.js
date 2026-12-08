/* «Составь предложение»: доска «кто → что делает → что» и анимация действия.
   Взрослый выбирает «кто» и «что делает» (нажать на карточку - откроется выбор), три предмета появляются сами: 1, 2 и 3 слога.
   Ребёнок говорит всю фразу, взрослый нажимает на предмет, который ребёнок назвал, и герой выполняет действие.
   Данные в set_sp.js. Приставка классов sp-. Окно «Как играть» берёт стили gk-intro из gk.css. */
(function(){
"use strict";
const S=window.SP_SET, NG=window.NG, G=21+NG.groups.length;
NG.groups.push({name:S.name}); NG.titles.push(S.title); NG.aims.push(S.aim); NG.plans.push(S.plan);
window.SP_LESSON=G+1;
const LEVEL={1:"Действие в 1 слог",2:"Действие в 2 слога",3:"Действие в 3 слога"};
const SKILL="Фраза из трёх слов: кто, что делает и что. Глагол и слова в 1, 2 и 3 слога.";
S.tasks.forEach((t,i)=>{
  const v=S.verb[t.verb];
  NG.pics.push({kind:"ng",t:"sp",g:G,wide:true,alpha:true,title:"Задание "+(i+1),level:LEVEL[v.s],thumb:v.img,task:t,n:i+1,total:S.tasks.length,steps:[{}],
    info:{skill:SKILL,say:"Ребёнок говорит всю фразу, взрослый нажимает на предмет, который он назвал."}});
});

const ST={}; let timers=[], anims=[];
const later=(f,ms)=>{ timers.push(setTimeout(f,ms)); };
const wait=ms=>new Promise(r=>later(r,ms));
const h=html=>{ const d=document.createElement("div"); d.innerHTML=html.trim(); return d.firstChild; };
const base={make:NG.make,render:NG.render,side:NG.side,stop:NG.stop,order:NG.order,pos:NG.pos};
const mine=()=>PICS[cur]&&PICS[cur].t==="sp";
NG.make=(s,p)=>{ if(p.t!=="sp") return base.make(s,p);
  s.innerHTML='<div class="ng sp-root"></div>';
  ST[PICS.indexOf(p)]={root:s.firstChild,p,who:p.task.who,verb:p.task.verb,objs:null,said:new Set(),act:null,run:0}; };
NG.stop=()=>{ base.stop(); timers.forEach(clearTimeout); timers=[]; anims.forEach(a=>{ try{ a.cancel(); }catch(e){} }); anims=[]; };
NG.order=p=>p.t==="sp"?[0]:base.order(p);
NG.pos=p=>p.t==="sp"?`Задание ${p.n} из ${p.total}`:base.pos(p);

const cap=s=>s[0].toUpperCase()+s.slice(1);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const dots=n=>"<i></i>".repeat(n);
/* три предмета: по одному на 1, 2 и 3 слога; если в каком-то числе слогов слов нет, берём из соседнего */
function choose(st,prev){
  const v=S.verb[st.verb], out=[];
  [0,1,2].forEach(i=>{
    let pool=v.o[i].filter(k=>out.indexOf(k)<0);
    if(!pool.length) pool=v.o[1].concat(v.o[2]).filter(k=>out.indexOf(k)<0);
    const fresh=pool.filter(k=>!prev||prev.indexOf(k)<0);
    out.push(pick(fresh.length?fresh:pool));
  });
  st.objs=out; st.said=new Set();
}
const phrase=(st,o)=>`${cap(S.who[st.who].n)} ${S.verb[st.verb].n} ${S.obj[o].w}`;
function line(R,st,o,cls){
  R.querySelectorAll(".sp-line").forEach(e=>e.remove());
  const w=S.who[st.who], v=S.verb[st.verb];
  R.appendChild(h(`<div class="sp-line ${cls||""}"><b class="a">${cap(w.n)}</b> <b class="b">${v.n}</b> <b class="c">${o?S.obj[o].w:"…"}</b></div>`));
}
function acts(R,list){
  R.querySelectorAll(".ng-act").forEach(e=>e.remove()); const a=h('<div class="ng-act"></div>');
  list.forEach(([text,cls,fn,ok])=>{ const b=h(`<button type="button" class="ng-btn ${cls}">${text}</button>`); if(ok) b.dataset.ok="1";
    b.onclick=e=>{ e.stopPropagation(); fn(b); }; a.appendChild(b); });
  R.appendChild(a);
}

/* ---------- доска ---------- */
const OY=[19.5,44,68.5];                    /* центры трёх карточек «что», % высоты кадра */
function board(st){
  const R=st.root, w=S.who[st.who], v=S.verb[st.verb];
  R.innerHTML="";
  R.appendChild(h(`<img class="sp-bg dim" src="${S.room[v.room]}" alt="" draggable="false">`));
  const B=h(`<div class="sp-board"><div class="sp-title">Составь предложение</div>
    <svg class="sp-arrows" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true">
      <defs><marker id="spHead" markerWidth="6" markerHeight="6" refX="4.6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#7a5545"/></marker></defs>
      <line x1="438" y1="392" x2="512" y2="392"/>
      ${OY.map(y=>`<line class="to" x1="876" y1="${392+(y*9-392)*.12}" x2="${1150}" y2="${y*9}"/>`).join("")}
    </svg></div>`);
  R.appendChild(B);
  const who=h(`<button type="button" class="sp-card big who" aria-label="Кто: ${w.n}. Нажмите, чтобы выбрать"><span class="sp-lab">${w.n}</span><img src="${w.img}" alt="" draggable="false"><em class="sp-ch">сменить</em></button>`);
  const verb=h(`<button type="button" class="sp-card big verb" aria-label="Что делает: ${v.n}. Нажмите, чтобы выбрать"><img src="${v.img}" alt="" draggable="false"><span class="sp-lab">${v.n}</span><em class="sp-ch">сменить</em></button>`);
  who.onclick=e=>{ e.stopPropagation(); picker(st,"who"); };
  verb.onclick=e=>{ e.stopPropagation(); picker(st,"verb"); };
  R.appendChild(who); R.appendChild(verb);
  st.objs.forEach((k,i)=>{
    const o=S.obj[k], c=h(`<button type="button" class="sp-card obj" style="top:calc(${OY[i]}% - 10.5cqh);--d:${(.15+i*.12).toFixed(2)}s" aria-label="Ребёнок сказал: ${phrase(st,k)}"><img src="${o.img}" alt="" draggable="false"><span class="sp-syl" title="слогов: ${o.s}">${dots(o.s)}</span></button>`);
    if(st.said.has(k)) c.appendChild(h('<b class="sp-ok">✓</b>'));
    c.onclick=e=>{ e.stopPropagation(); if(st.busy) return; said(st,k,c,i); };
    R.appendChild(c);
  });
  acts(R,[["👂 Образец","soft",()=>{ const k=pick(st.objs); line(R,st,k,"peek"); gSay(phrase(st,k)); }],
          ["↻ Другие картинки","soft",()=>{ choose(st,st.objs); board(st); SFX.all(); }]]);
}
/* ребёнок сказал фразу, взрослый нажал на предмет: путь кто -> что делает -> что подсвечивается, слова фразы загораются по очереди */
function said(st,k,c,i){
  const R=st.root; st.busy=true; NG.stop();
  R.querySelectorAll(".sp-card.obj").forEach(e=>{ if(e!==c) e.classList.add("dim"); });
  const ls=R.querySelectorAll(".sp-arrows line"); ls[0].classList.add("on"); if(ls[i+1]) ls[i+1].classList.add("on");
  R.querySelector(".sp-card.who").classList.add("lit"); later(()=>R.querySelector(".sp-card.verb").classList.add("lit"),300); later(()=>c.classList.add("lit"),600);
  line(R,st,k,"yes seq"); fx("hint");
  later(()=>{ chime(); const b=c.getBoundingClientRect(), r=R.getBoundingClientRect();
    gxStars(R,(b.left+b.width/2-r.left)/r.width*100,(b.top+b.height/2-r.top)/r.height*100,14); gxPraise(R);
    if(!c.querySelector(".sp-ok")) c.appendChild(h('<b class="sp-ok">✓</b>'));
    st.said.add(k); doneQ.add("sp:"+cur); },900);
  later(()=>{ st.busy=false;
    R.querySelectorAll(".dim,.lit,.on").forEach(e=>e.classList.remove("dim","lit","on"));
    acts(R,[["👂 Образец","soft",()=>{ const q=pick(st.objs); line(R,st,q,"peek"); gSay(phrase(st,q)); }],
            ["↻ Другие картинки","soft",()=>{ choose(st,st.objs); board(st); SFX.all(); }],
            [cur===PICS.length-1?"Завершить ✓":"Дальше ›","green",()=>next()]]); },2600);
}/* выбор «кто» или «что делает»: выбирает взрослый, окно закрывается само */
function picker(st,kind){
  const R=st.root; R.querySelectorAll(".sp-pick").forEach(e=>e.remove()); SFX.panel();
  const P=h(`<div class="sp-pick" role="dialog" aria-label="${kind==="who"?"Кто?":"Что делает?"}"><div class="sp-pbox"><div class="sp-phead"><b>${kind==="who"?"Кто?":"Что делает?"}</b><button type="button" class="sp-x" aria-label="Закрыть">✕</button></div><div class="sp-pbody"></div></div></div>`);
  const body=P.querySelector(".sp-pbody");
  const item=(img,name,on,fn)=>{ const b=h(`<button type="button" class="sp-pi${on?" on":""}"><img src="${img}" alt="" draggable="false"><span>${name}</span></button>`); b.onclick=e=>{ e.stopPropagation(); fn(); }; return b; };
  if(kind==="who"){
    const g=h('<div class="sp-pgrid w4"></div>'); body.appendChild(g);
    Object.keys(S.who).forEach(k=>g.appendChild(item(S.who[k].img,S.who[k].n,k===st.who,()=>{ st.who=k; P.remove(); board(st); popCard(st,".who"); NG.side(); })));
  } else {
    [1,2,3].forEach(n=>{
      const row=h(`<div class="sp-prow"><small>${n} ${n===1?"слог":"слога"}</small><div class="sp-pgrid"></div></div>`); body.appendChild(row);
      Object.keys(S.verb).filter(k=>S.verb[k].s===n).forEach(k=>row.lastChild.appendChild(item(S.verb[k].img,S.verb[k].n,k===st.verb,()=>{
        if(k!==st.verb){ st.verb=k; choose(st); } P.remove(); board(st); popCard(st,".verb"); NG.side(); })));
    });
  }
  P.onclick=e=>{ e.stopPropagation(); if(e.target===P) P.remove(); };
  P.querySelector(".sp-x").onclick=e=>{ e.stopPropagation(); P.remove(); };
  R.appendChild(P);
}
function popCard(st,sel){ const c=st.root.querySelector(".sp-card"+sel); if(c){ c.classList.add("pop"); } SFX.all(); }

/* ---------- сцена с действием ---------- */
const FLOOR=7;
function A(el,kf,ms,opt){ const a=el.animate(kf,Object.assign({duration:ms,easing:"ease-in-out",fill:"forwards"},opt||{})); anims.push(a); return a.finished.catch(()=>{}); }
function put(R,img,cls,x,b,hh,z){ const e=h(`<img class="sp-p ${cls||""}" src="${img}" alt="" draggable="false" style="left:${x}%;bottom:${b}%;height:${hh}cqh;z-index:${z||4}">`); R.appendChild(e); return e; }
function puff(R,kind,x,b,n){                     /* пузыри, пар, крошки, сердечки */
  for(let i=0;i<(n||6);i++) later(()=>{
    const e=h(`<i class="sp-fx ${kind}" style="left:${(x+(Math.random()-.5)*6).toFixed(1)}%;bottom:${(b+(Math.random()-.5)*4).toFixed(1)}%;--dx:${((Math.random()-.5)*8).toFixed(1)}cqw;--s:${(.6+Math.random()*.8).toFixed(2)}">${kind==="heart"?"♥":""}</i>`);
    R.appendChild(e); later(()=>e.remove(),1700);
  },i*140);
}
async function play(st,k){
  if(SCN[S.verb[st.verb].a]) return playScene(st,k); const PP=S.pose[st.who]; if(PP&&PP[S.verb[st.verb].p]) return playPose(st,k);
  NG.stop(); const run=++st.run, R=st.root, w=S.who[st.who], v=S.verb[st.verb], o=S.obj[k];
  st.act=k; R.innerHTML="";
  R.appendChild(h(`<img class="sp-bg" src="${S.room[v.room]}" alt="" draggable="false">`));
  /* герой */
  const H=w.kid?52:66, cx=v.a==="carry"?24:31, ww=H*w.asp*9/16;
  const hero=h(`<div class="sp-hero" style="left:${cx}%;bottom:${FLOOR}%;height:${H}%"><img src="${w.img}" alt="${w.n}" draggable="false"></div>`); R.appendChild(hero);
  const hx=cx+(w.hand[0]-.5)*ww, hy=FLOOR+(1-w.hand[1])*H, mx=cx+(w.mouth[0]-.5)*ww, my=FLOOR+(1-w.mouth[1])*H;
  const wx=cx+ww/2+17;                                   /* где делаем дело: справа от героя */
  const TB=S.tool, tableH=34, top=FLOOR+tableH*.8;       /* верх столешницы */
  const alive=()=>run===st.run&&ST[cur]===st;
  const inHand=(hh)=>put(R,o.img,"in",hx,hy-hh*.35,hh,6);
  let obj;
  try{
  switch(v.a){
    case "drink":{
      obj=inHand(o.h); await wait(500);
      for(let i=0;i<2&&alive();i++){
        await A(obj,[{transform:"translate(-50%,0)"},{transform:`translate(calc(-50% + ${(mx-hx+2).toFixed(1)}cqw),${-(my-hy-o.h*.2).toFixed(1)}cqh) rotate(-28deg)`}],700);
        puff(R,"bub",mx+3,my,3); await wait(700);
        await A(obj,[{transform:`translate(calc(-50% + ${(mx-hx+2).toFixed(1)}cqw),${-(my-hy-o.h*.2).toFixed(1)}cqh) rotate(-28deg)`},{transform:"translate(-50%,0)"}],600);
      }
      break; }
    case "eat":{
      obj=inHand(o.h); await wait(500);
      if(o.bowl){
        const sp=put(R,TB.spoon,"",hx+2,hy+o.h*.4,8,7);
        for(let i=0;i<3&&alive();i++){
          await A(sp,[{transform:"translate(-50%,0) rotate(20deg)"},{transform:`translate(calc(-50% + ${(mx-hx).toFixed(1)}cqw),${-(my-hy-o.h*.4).toFixed(1)}cqh) rotate(-30deg)`}],550);
          await wait(250); await A(sp,[{transform:`translate(calc(-50% + ${(mx-hx).toFixed(1)}cqw),${-(my-hy-o.h*.4).toFixed(1)}cqh) rotate(-30deg)`},{transform:"translate(-50%,0) rotate(20deg)"}],500);
        }
      } else {
        const to=`translate(calc(-50% + ${(mx-hx+1).toFixed(1)}cqw),${-(my-hy-o.h*.3).toFixed(1)}cqh)`;
        await A(obj,[{transform:"translate(-50%,0)"},{transform:to}],700);
        for(let i=0;i<3&&alive();i++){ await wait(350); puff(R,"crumb",mx+2,my-3,4); await A(obj,[{transform:to+` scale(${1-i*.25})`},{transform:to+` scale(${.8-i*.27})`}],250); }
        await A(obj,[{opacity:1},{opacity:0}],300);
      }
      bubble(R,"Ням-ням!",mx+6,my+4); break; }
    case "wash":{
      const big=o.big, x=big?wx:hx+8, b=big?(o.wall?FLOOR+14:FLOOR):hy-o.h*.3;
      obj=put(R,o.img,"",x,b,o.h,5); await wait(400);
      const sg=put(R,TB.sponge,"",x,b+o.h*.35,9,7);
      const r=big?6:3;
      await A(sg,Array.from({length:9},(_,i)=>({transform:`translate(calc(-50% + ${(Math.cos(i*1.6)*r).toFixed(1)}cqw),${(Math.sin(i*1.6)*r*.9).toFixed(1)}cqh)`})),2600);
      puff(R,"bub",x,b+o.h*.5,10); await A(sg,[{opacity:1},{opacity:0}],300);
      shine(R,x,b+o.h*.5); break; }
    case "cut":{
      put(R,TB.table,"",wx,FLOOR,tableH,3); put(R,TB.board,"",wx,top-1,8,4);
      obj=put(R,o.img,"",wx,top+1,o.h,5); await wait(300);
      const kn=put(R,TB.knife,"",wx+1,top+o.h*.75,13,7);
      for(let i=0;i<3&&alive();i++){ await A(kn,[{transform:"translate(-50%,0) rotate(-12deg)"},{transform:`translate(-50%,${(o.h*.45).toFixed(1)}cqh) rotate(-4deg)`},{transform:"translate(-50%,0) rotate(-12deg)"}],520); }
      kn.remove(); halves(R,obj); fx("hint"); break; }
    case "cook":{
      put(R,TB.table,"",wx,FLOOR,tableH,3);
      const pan=o.pan, pot=put(R,pan?TB.pan:TB.pot,"",wx-3,top-1,pan?11:19,5);
      const tool=put(R,pan?TB.knife:TB.ladle,"spoon",wx-2,top+(pan?8:16),13,6);
      for(let i=0;i<5&&alive();i++){ puff(R,"steam",wx-2,top+(pan?7:14),2);
        await A(tool,[{transform:"translate(-50%,0) rotate(-14deg)"},{transform:"translate(calc(-50% + 3cqw),-1cqh) rotate(12deg)"},{transform:"translate(-50%,0) rotate(-14deg)"}],560); }
      tool.remove();
      obj=put(R,o.img,"pop",wx+11,top-1,o.h,6); shine(R,wx+11,top+o.h*.5); break; }
    case "iron":{
      put(R,TB.table,"",wx,FLOOR,tableH,3);
      obj=put(R,o.img,"flat",wx,top-2,o.h*.8,4); await wait(300);
      const ir=put(R,TB.iron,"",wx-6,top+o.h*.25,12,6);
      for(let i=0;i<3&&alive();i++){ puff(R,"steam",wx,top+o.h*.5,2);
        await A(ir,[{transform:"translate(-50%,0)"},{transform:"translate(calc(-50% + 12cqw),0)"},{transform:"translate(-50%,0)"}],1000); }
      await A(ir,[{opacity:1},{opacity:0}],300); shine(R,wx,top+o.h*.4); break; }
    case "peel":{
      const x=hx+9, b=hy-o.h*.4;
      obj=put(R,o.img,"",x,b,o.h,5); await wait(300);
      const shoe=k==="shoes", tl=put(R,shoe?TB.sponge:TB.peeler,"",x+2,b+o.h*.7,shoe?8:12,7);
      for(let i=0;i<4&&alive();i++){ await A(tl,[{transform:"translate(-50%,0) rotate(-20deg)"},{transform:`translate(-50%,${(o.h*.5).toFixed(1)}cqh) rotate(-35deg)`}],420);
        puff(R,shoe?"bub":"peel",x+2,b,3); tl.animate([{transform:"translate(-50%,0) rotate(-20deg)"}],{duration:1,fill:"forwards"}); await wait(120); }
      tl.remove(); shine(R,x,b+o.h*.5); break; }
    case "feed":{
      const n=o.many||1, xs=n>1?[wx-7,wx+2,wx+11]:[wx+4];
      const pets=xs.map((x,i)=>put(R,o.img,"pet",x,FLOOR,o.h*(i===1?1:.92),4+i));
      obj=pets[0];
      const food=k==="baby"?S.obj.porridge.img:k==="hens"?TB.grain:TB.petbowl;
      const fb=put(R,food,"",hx,hy-3,9,7); await wait(400);
      const fx2=(k==="baby"?wx-6:xs[0]-6);
      await A(fb,[{transform:"translate(-50%,0)"},{transform:`translate(calc(-50% + ${(fx2-hx).toFixed(1)}cqw),${(hy-3-FLOOR).toFixed(1)}cqh)`}],900,{easing:"cubic-bezier(.4,0,.6,1)"});
      for(let i=0;i<3&&alive();i++){ await Promise.all(pets.map((p,j)=>A(p,[{transform:"translate(-50%,0) rotate(0)"},{transform:`translate(-50%,0) rotate(${j%2?6:-6}deg) scaleY(.94)`},{transform:"translate(-50%,0) rotate(0)"}],420,{delay:j*90}))); }
      puff(R,"heart",xs[0],FLOOR+o.h,5); break; }
    case "carry":{
      obj=put(R,o.img,"",hx,hy-o.h*.2,o.h,6); await wait(400);
      const dist=34, both=[hero,obj];
      for(const dir of [1,-1]){ if(!alive()) break;
        await Promise.all(both.map(e=>A(e,[0,1,2,3,4,5,6].map(i=>({transform:`translate(calc(-50% + ${(dir>0?i:6-i)*dist/6}cqw),${i%2?-1.5:0}cqh)`})),2200,{easing:"linear"})));
        await wait(300); }
      break; }
    case "read":{
      obj=inHand(o.h); await wait(400);
      const up=`translate(calc(-50% + ${(mx-hx+4).toFixed(1)}cqw),${-((my-hy)*.25).toFixed(1)}cqh) scale(1.15)`;
      await A(obj,[{transform:"translate(-50%,0)"},{transform:up}],800);
      for(let i=0;i<3&&alive();i++){ await A(obj,[{transform:up},{transform:up+" scaleX(.82) rotate(-4deg)"},{transform:up}],700); }
      bubble(R,"…",mx+8,my+2); await wait(400); break; }
    case "draw":{
      const ea=put(R,TB.easel,"",wx,FLOOR,48,3);
      const px=wx, pb=FLOOR+48*.5, ph=o.h;
      obj=put(R,o.img,"drawn",px,pb,Math.min(ph,21),4);
      const cr=put(R,TB.crayon,"",px-5,pb+10,9,6);
      A(obj,[{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0 0 0 0)"}],2600,{easing:"linear"});
      await A(cr,Array.from({length:10},(_,i)=>({transform:`translate(calc(-50% + ${(i*1.1).toFixed(1)}cqw),${(i%2?-9:0)}cqh)`})),2600,{easing:"linear"});
      cr.remove(); shine(R,px,pb+8); break; }
    case "launder":{
      const ba=put(R,TB.basin,"",wx,FLOOR,22,6);
      obj=put(R,o.img,"",wx,FLOOR+22,o.h*.8,4); await wait(300);
      for(let i=0;i<3&&alive();i++){ await A(obj,[{transform:"translate(-50%,0)"},{transform:"translate(-50%,10cqh) rotate(8deg)"},{transform:"translate(-50%,0) rotate(-4deg)"}],900); puff(R,"bub",wx,FLOOR+16,5); }
      shine(R,wx,FLOOR+24); break; }
    case "roll":{
      obj=put(R,o.img,"",wx,FLOOR,o.h,5); await wait(300);
      const rot=o.roll?1:0;
      for(const d of [1,-1,1,-1]){ if(!alive()) break;
        await A(obj,[{transform:`translate(calc(-50% + ${d>0?-6:12}cqw),0) rotate(${rot*(d>0?0:360)}deg)`},{transform:`translate(calc(-50% + ${d>0?12:-6}cqw),0) rotate(${rot*(d>0?360:0)}deg)`}],1100); }
      await A(obj,[{transform:"translate(calc(-50% + -6cqw),0)"},{transform:"translate(-50%,0)"}],500);
      break; }
  }
  }catch(e){}
  if(!alive()) return;
  st.said.add(k); doneQ.add("sp:"+cur);
  line(R,st,k,"yes"); chime(); gxStars(R,cx,100-hy,14); gxPraise(R); hero.classList.add("joy");
  later(()=>acts(R,[["‹ К доске","soft",()=>{ st.act=null; board(st); }],["↻ Ещё раз","soft",()=>play(st,k)],[cur===PICS.length-1?"Завершить ✓":"Дальше ›","green",()=>next()]]),700);
}
/* ---------- анимация по позам: 5 движений по 2 кадра у каждого героя (данные в sp_pose.js) ----------
   Предмет кладётся в руку по пурпурной метке кадра, инструмент - в кулак по голубой. Кадры сменяются в ритм действия. */
const TOOLS={   /* g - точка хвата в долях картинки, r - поворот, h - высота в % кадра */
  knife:{g:[.5,.86],r:172,h:13}, ladle:{g:[.86,.08],r:-10,h:14}, iron:{g:[.55,.32],r:0,h:10}, sponge:{g:[.5,.5],r:0,h:7},
  peeler:{g:[.5,.82],r:-35,h:11}, crayon:{g:[.62,.38],r:0,h:9}
};
const TIMG={knife:"knife",ladle:"ladle",iron:"iron",sponge:"sponge",peeler:"peeler",crayon:"crayon"};
async function playPose(st,k){
  NG.stop(); const run=++st.run, R=st.root, w=S.who[st.who], v=S.verb[st.verb], o=S.obj[k], P=S.pose[st.who][v.p];
  st.act=k; R.innerHTML="";
  R.appendChild(h(`<img class="sp-bg" src="${S.room[v.room]}" alt="" draggable="false">`));
  const alive=()=>run===st.run&&ST[cur]===st;
  const walk=v.p==="walk", H=w.kid?52:66, asp=P.a.asp, WF=H*asp*9/16;
  let cx=walk?20:(v.p==="mouth"||v.p==="rub"?40:28);
  /* сцена героя: всё, что движется вместе с ним, кладём внутрь .sp-stage */
  const stage=h('<div class="sp-stage"></div>'); R.appendChild(stage);
  const fx_=(f,x)=>cx+(x-.5)*WF, fy=(f,y)=>FLOOR+(1-y)*H;                 /* доли кадра -> % сцены (x слева, y снизу) */
  const hero=h(`<div class="sp-hero2" style="left:${cx}%;bottom:${FLOOR}%;height:${H}%;width:${WF}%"><img src="${P.a.img}" alt="${w.n}" draggable="false"></div>`);
  [P.a.img,P.b.img].forEach(s=>{ const i=new Image(); i.src=s; });
  const props=[];          /* {el, place(rec)} - то, что держится за кадр */
  const hold=(img,front,scale)=>{ const e=h(`<div class="sp-hold${front?" front":""}"><img src="${img}" alt="" draggable="false"></div>`);
    props.push({el:e,place:r=>{ if(!r.o) return; const [x,y,ww,hh]=r.o, s=scale||1.3;
      e.style.left=fx_(0,x+ww/2)+"%"; e.style.bottom=fy(0,y+hh/2)+"%"; e.style.width=(ww*WF*s)+"%"; e.style.height=(hh*H*s)+"%"; }}); return e; };
  const grip=(tool)=>{ const T=TOOLS[tool], e=h(`<div class="sp-grip"><img src="${S.tool[TIMG[tool]]}" alt="" draggable="false" style="height:${T.h}cqh;transform-origin:${T.g[0]*100}% ${T.g[1]*100}%;transform:translate(${-T.g[0]*100}%,${-T.g[1]*100}%) rotate(${T.r}deg)"></div>`);
    props.push({el:e,place:r=>{ if(!r.t) return; e.style.left=fx_(0,r.t[0])+"%"; e.style.bottom=fy(0,r.t[1])+"%"; }}); return e; };
  let F="a";
  const frame=f=>{ F=f; hero.firstChild.src=P[f].img; props.forEach(p=>p.place(P[f])); };
  const beat=async(f,ms)=>{ if(!alive()) return; frame(f); await wait(ms); };
  const B=P.b, tB=B.t||[.7,.5];
  /* стол справа: верх столешницы на высоте кулака в нижнем кадре */
  const tableAt=()=>{ const top=fy(0,tB[1])-1.5, th=(top-FLOOR)/.81, x=fx_(0,tB[0])+3;
    stage.appendChild(put(R,S.tool.table,"",x,FLOOR,th,3)); return {x,top}; };
  stage.appendChild(hero);
  let obj=null, end={x:cx,b:FLOOR+H*.6};
  try{
  switch(v.a){
    case "drink":{
      obj=hold(o.img,true); stage.appendChild(obj); frame("a"); await wait(800);
      for(let i=0;i<2&&alive();i++){ await beat("b",1200); puff(R,"bub",obj?parseFloat(obj.style.left)+3:cx,parseFloat(obj.style.bottom)+3,3); await beat("a",700); }
      break; }
    case "eat":{
      obj=hold(o.img,true); stage.appendChild(obj); frame("a"); await wait(700);
      for(let i=0;i<3&&alive();i++){ await beat("b",350); puff(R,"crumb",parseFloat(obj.style.left),parseFloat(obj.style.bottom),4); obj.firstChild.style.scale=String(.78-i*.24); await wait(400); await beat("a",550); }
      obj.firstChild.style.opacity="0"; bubble(R,"Ням-ням!",fx_(0,.6),fy(0,.12)); break; }
    case "read":{
      obj=hold(o.img,true,1.45); stage.appendChild(obj); frame("a"); await wait(600);
      for(let i=0;i<3&&alive();i++){ await A(obj.firstChild,[{transform:"none"},{transform:"scaleX(.75) rotate(-4deg)"},{transform:"none"}],800); }
      bubble(R,"…",fx_(0,.7),fy(0,.1)); break; }
    case "wash": case "peel":{
      obj=hold(o.img,false); stage.appendChild(obj);
      const shoe=k==="shoes", tl=grip(v.a==="wash"||shoe?"sponge":"peeler"); stage.appendChild(tl);
      for(let i=0;i<6&&alive();i++){ await beat(i%2?"b":"a",420); const x=parseFloat(obj.style.left), b=parseFloat(obj.style.bottom);
        puff(R,v.a==="wash"||shoe?"bub":"peel",x,b,v.a==="wash"?3:2); }
      frame("a"); shine(R,parseFloat(obj.style.left),parseFloat(obj.style.bottom)); break; }
    case "cut": case "iron": case "boil": case "cook": case "draw":{
      const T=tableAt(), ox=fx_(0,tB[0])+1;
      let tool="knife", under=null;
      if(v.a==="cut"){ under=put(R,S.tool.board,"",ox,T.top-1,8,4); stage.appendChild(under); obj=put(R,o.img,"",ox,T.top+1,o.h,4); }
      if(v.a==="iron"){ tool="iron"; obj=put(R,o.img,"flat",ox,T.top-1,o.h*.85,4); }
      if(v.a==="boil"||v.a==="cook"){ tool="ladle"; under=put(R,v.a==="cook"||o.pan?S.tool.pan:S.tool.pot,"",ox-1,T.top-1,v.a==="cook"||o.pan?10:17,4); stage.appendChild(under); }
      if(v.a==="draw"){ tool="crayon"; under=put(R,S.tool.easel,"",ox+3,T.top-1,26,4); stage.appendChild(under);
        obj=put(R,o.img,"drawn",ox+3,T.top+26*.42,Math.min(o.h,11),5); obj.style.clipPath="inset(0 100% 0 0)"; }
      if(obj) stage.appendChild(obj);
      stage.appendChild(grip(tool)); frame("a"); await wait(500);
      const n=v.a==="cut"?3:v.a==="draw"?6:5;
      for(let i=0;i<n&&alive();i++){
        await beat("b",v.a==="cut"?380:420);
        if(v.a==="iron"||v.a==="boil"||v.a==="cook") puff(R,"steam",ox,T.top+4,2);
        if(v.a==="draw") obj.style.clipPath=`inset(0 ${Math.max(0,100-(i+1)*100/n).toFixed(0)}% 0 0)`;
        await beat("a",v.a==="cut"?420:380);
      }
      if(v.a==="cut"){ halves(R,obj); fx("hint"); }
      if(v.a==="boil"||v.a==="cook"){ obj=put(R,o.img,"pop",ox+11,T.top-1,o.h,6); stage.appendChild(obj); }
      shine(R,ox,T.top+6); end={x:ox,b:T.top+8}; break; }
    case "carry": case "roll":{
      if(v.a==="carry"){ obj=hold(o.img,true,1.4); stage.appendChild(obj); }
      else { const r=P.a.o||[.7,.5,.2,.2]; obj=put(R,o.img,"",fx_(0,r[0]+r[2])+o.h*.3,FLOOR,o.h,6); stage.appendChild(obj); }
      frame("a"); await wait(400);
      const go=async(dir)=>{ stage.style.transition="transform 2.6s linear"; stage.style.transform=`translateX(${dir>0?38:0}cqw)`;
        if(o.roll) A(obj,[{transform:"translateX(-50%) rotate(0)"},{transform:`translateX(-50%) rotate(${dir*540}deg)`}],2600,{easing:"linear"});
        for(let i=0;i<8&&alive();i++) await beat(i%2?"b":"a",325); };
      await go(1); end={x:cx+38,b:FLOOR+H*.5}; break; }
    case "feed":{
      const food=k==="baby"?S.obj.porridge.img:k==="hens"?S.tool.grain:S.tool.petbowl;
      const bowl=hold(food,true,1.1); stage.appendChild(bowl);
      const rb=P.b.o||[.7,.8,.15,.1], px=fx_(0,rb[0]+rb[2])+7, n=o.many||1, xs=n>1?[px,px+8,px+16]:[px+3];
      const pets=xs.map((x,i)=>{ const e=put(R,o.img,"pet",x,FLOOR,o.h*(i===1?1:.92),4+i); stage.appendChild(e); return e; });
      obj=pets[0]; frame("a"); await wait(900); await beat("b",500);
      for(let i=0;i<3&&alive();i++){ await Promise.all(pets.map((p,j)=>A(p,[{transform:"translateX(-50%) rotate(0)"},{transform:`translateX(-50%) rotate(${j%2?7:-7}deg) scaleY(.93)`},{transform:"translateX(-50%) rotate(0)"}],460,{delay:j*90}))); }
      puff(R,"heart",xs[0],FLOOR+o.h,5); end={x:xs[0],b:FLOOR+o.h}; break; }
    case "launder":{
      const rb=P.b.o||[.7,.8,.2,.1], bx=fx_(0,rb[0]+rb[2]/2);
      obj=hold(o.img,false,1.3); stage.appendChild(obj);
      stage.appendChild(put(R,S.tool.basin,"front",bx,FLOOR,Math.max(14,(fy(0,rb[1]+rb[3]*.4)-FLOOR)),7));
      frame("a"); await wait(500);
      for(let i=0;i<4&&alive();i++){ await beat("b",520); puff(R,"bub",bx,FLOOR+10,4); await beat("a",480); }
      shine(R,parseFloat(obj.style.left),parseFloat(obj.style.bottom)); break; }
  }
  }catch(e){ console.error(e); }
  if(!alive()) return;
  if(F!=="a"&&v.a!=="feed") frame("a");
  st.said.add(k); doneQ.add("sp:"+cur);
  line(R,st,k,"yes"); chime(); gxStars(R,end.x,100-end.b,14); gxPraise(R);
  later(()=>acts(R,[["‹ К доске","soft",()=>{ st.act=null; board(st); }],["↻ Ещё раз","soft",()=>play(st,k)],[cur===PICS.length-1?"Завершить ✓":"Дальше ›","green",()=>next()]]),700);
}
/* ---------- сцена крупным планом: цельный глиняный фон + рука в 2 кадрах, предмет лежит на поверхности ----------
   Координаты - % сцены 16:9 (l,t,w - рамка руки; slot - где стоит предмет: x центр, b низ, h высота). */
const SCN={
  /* bg - фон; hand - руки из sp_scene.js (кроме cut: там рамки заданы вручную); P - куда в кадре A попадает рабочая точка руки (x,y % сверху);
     slot - где стоит предмет на поверхности (x центр, b низ, h высота, % сцены); snd - звук на каждый такт; n - тактов */
  cut:{bg:"img/new/sc_cut.jpg",a:{img:"assets/sp/sc/h_cut_a.webp",l:45.6,t:-19.8,w:54.4},b:{img:"assets/sp/sc/h_cut_b.webp",l:43.2,t:21.3,w:56.8},slot:{x:58,b:24,h:36},snd:"audio/sp/chop.mp3",n:3},
  drink:{bg:"img/new/sc_table.jpg",hand:"drink",hs:45,P:[56,52],obj:"grip",oh:1.25,snd:"audio/sp/drink.mp3",n:2},
  eat:{bg:"img/new/sc_table.jpg",hand:"eat",hs:60,P:[56,55],obj:"grip",oh:1.35,snd:"audio/sp/eat.mp3",n:3},
  wash:{bg:"img/new/sc_sink.jpg",hand:"wash",hs:50,slot:{x:52,b:14,h:30},snd:"audio/sp/wash.mp3",n:6,fxk:"bub"},
  boil:{bg:"img/new/sc_pot.jpg",hand:"ladle",hs:62,pot:[29,44],slot:{x:74,b:18,h:30},snd:"audio/sp/boil.mp3",n:6,fxk:"steam"},
  cook:{bg:"img/new/sc_pan.jpg",hand:"spat",hs:58,pot:[31,57],slot:{x:76,b:18,h:30},snd:"audio/sp/cook.mp3",n:6,fxk:"steam"},
  iron:{bg:"img/new/sc_ironb.jpg",hand:"iron",hs:45,slot:{x:46,b:33,h:26},snd:"audio/sp/iron.mp3",n:6,fxk:"steam"},
  peel:{bg:"img/new/sc_cut.jpg",hand:"peel",hs:45,slot:{x:52,b:24,h:34},snd:"audio/sp/peel.mp3",n:5,fxk:"peel",shoe:{bg:"img/new/sc_floor.jpg",hand:"brush",hs:45,slot:{x:64,b:22,h:30},snd:"audio/sp/brush.mp3",n:6,fxk:"bub"}},
  feed:{bg:"img/new/sc_floor.jpg",hand:"feed",hs:35,P:[62,40],obj:"grip",oh:1.2,snd:"audio/sp/bowl.mp3",n:1},
  carry:{bg:"img/new/sc_floor.jpg",hand:"carry",hs:60,edge:"b",P:[50,46],obj:"grip",oh:1.3,snd:"audio/ui/step.mp3",n:8,pan:true},
  read:{bg:"img/new/sc_floor.jpg",hand:"read",hs:55,edge:"b",P:[50,48],obj:"grip",oh:1.15,snd:"audio/sp/read.mp3",n:4,blur:true},
  draw:{bg:"img/new/sc_paper.jpg",hand:"crayon",hs:45,slot:{x:53,b:12,h:34},snd:"audio/sp/draw.mp3",n:7},
  launder:{bg:"img/new/sc_basin.jpg",hand:"wring",hs:60,edge:"b",P:[50,46],obj:"grip",oh:1.3,snd:"audio/sp/launder.mp3",n:5,fxk:"bub"},
  roll:{bg:"img/new/sc_floor.jpg",hand:"push",hs:40,slot:{x:72,b:22,h:30},snd:"audio/sp/roll.mp3",n:8}
};
const ANIMAL={cat:"audio/cat.mp3",dog:"audio/dog.mp3",hens:"audio/hen.mp3",bird:"audio/duck.mp3"};
function sfx(src,vol){ if(muted||!src) return; try{ const a=new Audio(src); a.volume=vol||1; a.play().catch(()=>{}); }catch(e){} }
/* рука: клетка листа ставится так, чтобы рабочая точка кадра A попала в P, а срез предплечья - на край сцены */
function handBox(M,P,wp,hs){          /* hs - высота клетки листа в % сцены; рабочая точка кадра A -> P */
  const A=M.a, ar=A.ch/A.cw, Sh=hs, Sw=Sh/ar*9/16;
  return {L:P[0]-wp[0]*Sw,T:P[1]-wp[1]*Sh,Sw,Sh};
}
async function playScene(st,k){
  NG.stop(); const run=++st.run, R=st.root, w=S.who[st.who], v=S.verb[st.verb], o=S.obj[k];
  let C=SCN[v.a]; if(C.shoe&&k==="shoes") C=C.shoe;
  st.act=k; R.innerHTML="";
  const alive=()=>run===st.run&&ST[cur]===st;
  const bg=h(`<img class="sp-bg sc${C.blur?" blur":""}" src="${C.bg}" alt="" draggable="false">`); R.appendChild(bg);
  R.appendChild(h(`<div class="sp-who"><img src="${w.img}" alt="" draggable="false"><span>${w.n}</span></div>`));
  const beat=()=>{ sfx(C.snd,.9); };
  let end=[50,50];
  try{
  if(!C.hand){                                              /* режет: рамки руки заданы вручную */
    const it=h(`<img class="sp-p sc-obj" src="${o.img}" alt="" draggable="false" style="left:${C.slot.x}%;bottom:${C.slot.b}%;height:${C.slot.h}%">`); R.appendChild(it);
    const hd=h(`<img class="sc-hand" src="${C.a.img}" alt="" draggable="false">`); R.appendChild(hd);
    const fr=f=>{ const q=C[f]; hd.src=q.img; hd.style.left=q.l+"%"; hd.style.top=q.t+"%"; hd.style.width=q.w+"%"; };
    fr("a"); await A(hd,[{translate:"30cqw -20cqh"},{translate:"0 0"}],650,{easing:"cubic-bezier(.3,1.2,.5,1)"});
    for(let i=0;i<C.n&&alive();i++){ await wait(i?380:250); fr("b"); beat(); puff(R,"crumb",C.slot.x,C.slot.b+4,3);
      A(it,[{scale:"1 1"},{scale:"1.03 .95"},{scale:"1 1"}],220); await wait(330); if(i<C.n-1) fr("a"); }
    if(alive()){ halves(R,it); fx("hint"); await wait(250); await A(hd,[{translate:"0 0"},{translate:"35cqw -25cqh"}],600,{easing:"ease-in"}); hd.style.opacity="0"; }
    end=[C.slot.x,100-C.slot.b-C.slot.h/2];
  } else {
    const M=(window.SP_SC||{})[C.hand]; if(!M) throw new Error("нет руки "+C.hand);
    const edge=M.a.edge||"r";
    const oc=r=>[r.o[0]+r.o[2]/2,r.o[1]+r.o[3]/2];
    const pal=q=>[q.bb[0]+q.bb[2]*.22,q.bb[1]+q.bb[3]*.8];   /* ладонь без метки (катает) */
    const wp=M.a.t||(M.a.o?oc(M.a):pal(M.a));
    let P=C.P;
    if(!P&&C.slot) P=C.hand==="push"?[C.slot.x+o.h*.12,100-C.slot.b-C.slot.h*.8]:C.pot?C.pot:[C.slot.x,100-C.slot.b-C.slot.h*(C.hand==="crayon"?.5:.55)];
    const B=handBox(M,P,wp,C.hs||50);
    const grp=h('<div class="sc-grp"></div>'); R.appendChild(grp);        /* рука и то, что в ней, двигаются вместе */
    let it=null;
    const food=k==="baby"?S.obj.porridge.img:k==="hens"?S.tool.grain:S.tool.petbowl;
    if(C.obj==="grip"){ it=h(`<img class="sc-held" src="${v.a==="feed"?food:o.img}" alt="" draggable="false">`); grp.appendChild(it); }
    else if(C.slot&&!C.pot){ it=h(`<img class="sp-p sc-obj${v.a==="iron"?" flat":""}" src="${o.img}" alt="" draggable="false" style="left:${C.slot.x}%;bottom:${C.slot.b}%;height:${C.slot.h}%">`);
      (C.hand==="push"?grp:R).appendChild(it); }
    if(v.a==="draw"&&it) it.style.clipPath="inset(0 100% 0 0)";
    const hd=h(`<img class="sc-hand" src="${M.a.img}" alt="" draggable="false">`); grp.appendChild(hd);
    const arm=h(`<img class="sc-hand sc-arm" src="${M.a.arm}" alt="" draggable="false">`); grp.appendChild(arm);
    [M.a.img,M.b.img].forEach(s=>{ const i=new Image(); i.src=s; });
    const fr=f=>{ const q=M[f]; hd.src=q.img;
      const hl=B.L+q.bb[0]*B.Sw, ht=B.T+q.bb[1]*B.Sh, hw=q.bb[2]*B.Sw, hh=q.bb[3]*B.Sh;
      hd.style.left=hl+"%"; hd.style.top=ht+"%"; hd.style.width=hw+"%"; hd.style.height=hh+"%"; arm.src=q.arm;
      if(edge==="b") Object.assign(arm.style,{left:hl+"%",width:hw+"%",top:(ht+hh-.4)+"%",height:Math.max(0,101-ht-hh)+"%"});
      else Object.assign(arm.style,{top:ht+"%",height:hh+"%",left:(hl+hw-.4)+"%",width:Math.max(0,101-hl-hw)+"%"});
      if(C.obj==="grip"&&q.o){ const s=C.oh||1.2, cx=B.L+(q.o[0]+q.o[2]/2)*B.Sw, cy=B.T+(q.o[1]+q.o[3]/2)*B.Sh;
        const side=Math.max(q.o[2]*B.Sw*16/9,q.o[3]*B.Sh)*s;
        it.style.left=cx+"%"; it.style.top=cy+"%"; it.style.width=(side*9/16)+"%"; it.style.height=side+"%"; } };
    const wpt=f=>{ const q=M[f], p=q.t||(q.o?oc(q):pal(q)); return [B.L+p[0]*B.Sw,B.T+p[1]*B.Sh]; };
    fr("a"); const inFrom=edge==="b"?"0 40cqh":"40cqw -10cqh";
    await A(grp,[{translate:inFrom},{translate:"0 0"}],650,{easing:"cubic-bezier(.3,1.1,.5,1)"});
    const step=async(f,ms)=>{ if(!alive()) return; fr(f); await wait(ms); };
    switch(v.a){
      case "drink":
        for(let i=0;i<C.n&&alive();i++){ await wait(350); await step("b",150); beat(); await wait(1100); await step("a",500); }
        break;
      case "eat":
        for(let i=0;i<C.n&&alive();i++){ await wait(300); await step("b",250); beat(); const p=wpt("b"); puff(R,"crumb",p[0],100-p[1],4);
          it.style.setProperty("--bite",(28+i*22)+"%"); it.classList.add("bitten"); await wait(450); await step("a",350); }
        it.style.opacity="0"; break;
      case "feed":{
        await wait(400); await step("b",500); beat();
        const p=wpt("b"); const bowl=put(R,food,"",p[0],Math.max(6,100-p[1]-6),14,4);
        it.style.opacity="0"; await A(grp,[{translate:"0 0"},{translate:"40cqw 0"}],500,{easing:"ease-in"});
        const n=o.many||1, xs=n>1?[p[0]+8,p[0]+20,p[0]+32]:[p[0]+16];
        const pets=xs.map((x,i)=>{ const e=put(R,o.img,"pet",x,6,(o.h||20)*1.6*(i===1?1:.9),5+i); return e; });
        await Promise.all(pets.map((e,i)=>A(e,[{translate:"60cqw 0"},{translate:"0 0"}],900,{delay:i*150,easing:"ease-out"})));
        sfx(ANIMAL[k]||null,.8);
        for(let i=0;i<3&&alive();i++){ await Promise.all(pets.map((e,j)=>A(e,[{rotate:"0deg"},{rotate:(j%2?6:-6)+"deg",scale:"1 .94"},{rotate:"0deg"}],460,{delay:j*90}))); }
        puff(R,"heart",xs[0],30,6); end=[xs[0],50]; break; }
      case "carry":
        if(C.pan) A(bg,[{translate:"0 0",scale:"1.12"},{translate:"-6% 0",scale:"1.12"}],C.n*330,{easing:"linear"});
        for(let i=0;i<C.n&&alive();i++){ await step(i%2?"a":"b",330); if(i%2) beat(); }
        fr("a"); break;
      case "read":
        for(let i=0;i<C.n&&alive();i++){ await step("b",700); beat(); await step("a",700); }
        break;
      case "roll":{
        const ball=k==="rball";
        A(grp,[{translate:"0 0"},{translate:ball?"-12cqw 0":"-38cqw 0"}],ball?900:C.n*300,{easing:ball?"ease-in":"linear"});
        if(ball&&it){ it.remove(); grp.parentNode.appendChild(it); }
        if(ball) A(it,[{translate:"0 0",rotate:"0deg"},{translate:"-50cqw 0",rotate:"-540deg"}],1900,{delay:500,easing:"ease-out"});
        for(let i=0;i<C.n&&alive();i++){ await step(i%2?"a":"b",300); if(i%3===0) beat(); }
        end=[ball?C.slot.x-50:C.slot.x-38,60]; break; }
      default:{   /* инструмент над предметом: моет, варит, готовит, гладит, чистит, рисует, стирает */
        for(let i=0;i<C.n&&alive();i++){
          await step(i%2?"a":"b",v.a==="draw"?330:380);
          if(i%2===0||C.n<4) beat();
          const p=wpt(i%2?"a":"b");
          if(C.fxk) puff(R,C.fxk,p[0],100-p[1]+(C.fxk==="steam"?4:0),C.fxk==="peel"?2:3);
          if(v.a==="draw"&&it) it.style.clipPath=`inset(0 ${Math.max(0,100-(i+1)*100/C.n).toFixed(0)}% 0 0)`;
        }
        fr("a");
        if(C.pot){ const d=put(R,o.img,"pop",C.slot.x,C.slot.b,C.slot.h,6); A(d,[{scale:".3",opacity:0},{scale:"1",opacity:1}],450,{easing:"cubic-bezier(.3,1.5,.5,1)"}); end=[C.slot.x,100-C.slot.b-C.slot.h/2]; }
        else if(C.slot) end=[C.slot.x,100-C.slot.b-C.slot.h/2];
      }
    }
    if(alive()&&v.a!=="feed"&&v.a!=="roll"&&v.a!=="eat"){ if(C.obj==="grip"){ end=wpt("a"); } }
  }
  }catch(e){ console.error(e); }
  if(!alive()) return;
  st.said.add(k); doneQ.add("sp:"+cur);
  line(R,st,k,"yes"); chime(); gxStars(R,end[0],end[1],14); gxPraise(R);
  later(()=>acts(R,[["‹ К доске","soft",()=>{ st.act=null; board(st); }],["↻ Ещё раз","soft",()=>play(st,k)],[cur===PICS.length-1?"Завершить ✓":"Дальше ›","green",()=>next()]]),700);
}function bubble(R,t,x,b){ const e=h(`<div class="sp-bubble" style="left:${x}%;bottom:${b}%">${t}</div>`); R.appendChild(e); }
function shine(R,x,b){ gxStars(R,x,100-b,8); }
function halves(R,el){
  const css=el.getAttribute("style"), src=el.getAttribute("src"); el.remove();
  [["inset(0 50% 0 0)",-3,-8],["inset(0 0 0 50%)",3,8]].forEach(([c,dx,r])=>{ const e=h(`<img class="sp-p" src="${src}" alt="" draggable="false" style="${css};clip-path:${c}">`); R.appendChild(e);
    A(e,[{transform:"translate(-50%,0)"},{transform:`translate(calc(-50% + ${dx}cqw),0) rotate(${r}deg)`}],500,{easing:"cubic-bezier(.3,1.4,.5,1)"}); });
}

function render(){
  NG.stop(); const st=ST[cur]; if(!st) return;
  document.body.classList.toggle("noru",!hasRu());
  if(!st.objs) choose(st);
  st.act=null; st.busy=false; board(st);
}
let seen=false;
function intro(){
  if(seen||document.querySelector(".sp-intro")) return;
  const e=h(`<div class="gk-intro sp-intro" role="dialog" aria-modal="true" aria-label="Как играть"><div class="gk-intro-box">
    <h3>Как играть</h3>
    <p>Кто и что делает, выбираете <b>вы</b>: нажмите на карточку, и откроется выбор.</p>
    <p>Ребёнок говорит всю фразу: <b class="ok">«Мама пьёт сок»</b></p>
    <p>Нажмите на ту картинку, которую он назвал, и мама выпьет сок.</p>
    <p>Если трудно, нажмите <b>«Образец»</b> и скажите вместе.</p>
    <button type="button" class="ng-btn green">Начать ›</button></div></div>`);
  e.querySelector("button").onclick=ev=>{ ev.stopPropagation(); seen=true; e.remove(); };
  e.onclick=ev=>ev.stopPropagation();
  document.body.appendChild(e);
}
NG.render=()=>{ if(mine()){ render(); intro(); return; } const e=document.querySelector(".sp-intro"); if(e) e.remove(); return base.render(); };

NG.side=()=>{
  if(!mine()) return base.side();
  const p=PICS[cur], st=ST[cur]; if(!st.objs) choose(st);
  const w=S.who[st.who], v=S.verb[st.verb];
  const how="Кто и что делает, выбирает взрослый: нажмите на карточку. Три картинки справа появляются сами: слово в 1, 2 и 3 слога (точки в углу). Ребёнок говорит всю фразу, вы нажимаете на картинку, которую он назвал.";
  const q=["Кто это?","Что делает?",`Что ${v.n} ${w.n}?`,"Скажи всё вместе."];
  let s=`<h3>Отрабатываем</h3><p class="skill">${INFO[cur].skill}</p><span class="chip where">${NG.pos(p)}</span><div class="tip"><b>Как играть</b>${how}</div>`;
  s+=`<div class="ask">Что говорить</div>`+q.map((x,i)=>`<button class="q" data-k="sp:${cur}:${i}"><b>${i+1}</b><span>${x}</span></button>`).join("");
  s+=`<div class="ask">Образцы</div><p class="skill">${st.objs.map(k=>phrase(st,k)+".").join("<br>")}</p>`;
  s+=`<button class="zbtn" id="ngAgain">🔁 Задание заново</button>`;
  $("side").innerHTML=s;
  $("ngAgain").onclick=()=>{ st.who=p.task.who; st.verb=p.task.verb; choose(st); render(); NG.side(); SFX.all(); };
  $("side").querySelectorAll(".q").forEach(b=>b.onclick=()=>{ b.classList.toggle("done"); SFX.panel(); });
  $("side").scrollTop=0;
};
})();
