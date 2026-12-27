/* «Ой, смотри!» — восемь событий для совместного внимания. Данные и кадры отдельно. */
(() => {
  "use strict";
  const set = window.OY_SET, engine = window.NG;
  const group = 21 + engine.groups.length;
  const tag = "oy-smotri";
  const previous = {make:engine.make,render:engine.render,side:engine.side,stop:engine.stop,order:engine.order,pos:engine.pos};
  const states = new Map();
  let animation = null, frameTimer = null;
  const timers=[];
  const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
  const sounds = {
    bird: "mixkit-little-bird-calling-chirp-23.wav",
    bird_flutter: "mixkit-small-bird-flutter-2694.wav",
    hat: "mixkit-cartoon-falling-whistle-395.wav",
    star: "mixkit-fairy-magic-sparkle-871.wav",
    squirrel: "mixkit-fast-small-sweep-transition-166.wav",
    rabbit: "mixkit-fast-small-sweep-transition-166.wav",
    snow_lump: "mixkit-cartoon-falling-whistle-395.wav",
    sled: "mixkit-fast-small-sweep-transition-166.wav",
    sun_cloud: "mixkit-fairy-magic-sparkle-871.wav"
  };
  const soundPlayers = new Map();
  addEventListener("DOMContentLoaded",()=>document.getElementById("snd")?.addEventListener("click",()=>{if(muted)soundPlayers.forEach(player=>player.pause());}));
  function sound(key){
    if(muted || !sounds[key]) return;
    let player=soundPlayers.get(key);
    if(!player){player=new Audio("assets/oy_smotri/"+sounds[key]);player.volume=.4;soundPlayers.set(key,player);}
    player.currentTime=0;player.play().catch(()=>{});
  }

  engine.groups.push({name:set.name});
  engine.titles.push(set.title);
  engine.aims.push(set.aim);
  engine.plans.push([["Смотрим вместе","Короткие события за окном"]]);
  set.rounds.forEach((round,index) => engine.pics.push({
    kind:"ng",t:tag,g:group,wide:true,alpha:true,title:round.title,level:"Смотрим вместе",
    thumb:set.background,round,number:index+1,total:set.rounds.length,steps:[{}],
    info:{skill:set.aim,say:"Назовите событие коротко. Подождите взгляд, жест, звук или слово ребёнка и ответьте ему."}
  }));

  const active = () => states.get(PICS[cur]);
  const button = (label,kind,action,success) => {
    const element = document.createElement("button");
    element.type = "button";
    element.className = "ng-btn " + kind;
    element.textContent = label;
    if(success) element.dataset.ok = "1";
    element.addEventListener("click",event => {event.stopPropagation();action();});
    return element;
  };
  const stop = () => {if(animation){animation.cancel();animation=null;} if(frameTimer){clearInterval(frameTimer);frameTimer=null;} while(timers.length)clearTimeout(timers.pop());soundPlayers.forEach(player=>player.pause());};

  function draw(state){
    stop();
    const {root,picture} = state, round=picture.round;
    root.replaceChildren();
    root.className="ng oy-root";
    const background=document.createElement("img");
    background.className="ng-bg oy-bg";
    background.src=set.background;
    background.alt="";
    const world=document.createElement("div");
    world.className="oy-world";
    const subject=document.createElement("img");
    subject.className="oy-subject oy-"+round.key;
    subject.src=round.image;
    subject.alt="";
    subject.draggable=false;
    subject.style.left=(state.played?round.end[0]:round.start[0])+"%";
    subject.style.top=(state.played?round.end[1]:round.start[1])+"%";
    subject.style.width=round.width+"%";
    subject.style.opacity=(state.played||!round.appear)?"1":"0";
    if(state.played)subject.style.transform=round.to||"none";
    const controls=document.createElement("div");
    controls.className="ng-act";
    const status=document.createElement("div");
    status.className="oy-status";
    status.textContent=state.phase==="praised" ? "Молодец!" : state.phase==="model" ? round.adult : state.played ? "Что здесь случилось?" : "Смотри, что сейчас произойдёт";
    const snow=document.createElement("div");
    snow.className="oy-snow";
    for(let i=0;i<15;i++){const flake=document.createElement("i");flake.style.setProperty("--x",((i*37)%95+2)+"%");flake.style.setProperty("--delay",(-(i*0.41)).toFixed(2)+"s");flake.style.setProperty("--speed",(5+(i%5))+"s");snow.append(flake);}
    const light=document.createElement("div");light.className="oy-sunlight";
    if(round.key==="sun_cloud"){world.append(light);if(state.played)light.classList.add("on");}
    const branchSnow=document.createElement("div");
    branchSnow.className="oy-branch-snow";
    if(round.key==="snow_lump"){
      [[19,33,3],[24,27,3],[29,31,3],[34,36,3],[28,42,3]].forEach(([x,y,w],i)=>{
        const cap=document.createElement("i");cap.className="oy-snow-cap";cap.style.cssText=`left:${x}%;top:${y}%;width:${w}%;--i:${i}`;branchSnow.append(cap);
      });
      for(let i=0;i<32;i++){
        const flake=document.createElement("i");flake.className="oy-branch-flake";
        flake.style.cssText=`left:${18+(i*29)%22}%;top:${27+(i*17)%16}%;--dx:${(i%7-3)*2.1}cqw;--delay:${(i%9)*55}ms;--size:${.3+(i%4)*.12}cqw`;
        branchSnow.append(flake);
      }
      subject.style.display="none";
    }
    world.append(snow,branchSnow,subject);
    root.append(background,world,status,controls);
    const act=() => {
      controls.replaceChildren();
      if(state.phase==="ready") controls.append(button("Показать событие","green",play));
      else if(state.phase==="praised") controls.append(button("Молодец! Дальше","green",()=>next(),true));
      else {
        controls.append(button("Повторить","soft",play));
        if(state.phase==="question") controls.append(button("Пример ответа","soft",model));
        controls.append(button("Ответил или показал","green",mark,true));
      }
    };
    function play(){
      stop();
      state.played=true;
      state.phase="question";
      status.textContent="Смотри!";
      if(round.key==="bird"){sound("bird_flutter");later(()=>sound("bird"),1100);}
      else if(round.key==="rabbit"){fx("jump");later(()=>fx("jump"),820);}
      else sound(round.key);
      if(round.key==="snow_lump"){
        branchSnow.classList.remove("falling");void branchSnow.offsetWidth;branchSnow.classList.add("falling");
      }
      subject.style.left=round.start[0]+"%";
      subject.style.top=round.start[1]+"%";
      subject.style.opacity=round.appear?"0":"1";
      subject.style.transform=round.from||"none";
      light.classList.remove("on");
      const flyingBird=round.key==="bird" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
      const birdOffset=round.width*2.28*(533/1600);
      if(flyingBird){subject.style.width=(round.width*2.28)+"%";subject.style.left=(round.start[0]-birdOffset)+"%";subject.style.top=(round.start[1]-6)+"%";}
      if(round.frames?.length && !matchMedia("(prefers-reduced-motion: reduce)").matches){
        let frame=0;
        subject.src="assets/oy_smotri/"+round.frames[0];
        frameTimer=setInterval(()=>{subject.src="assets/oy_smotri/"+round.frames[++frame%round.frames.length]},round.frameMs||160);
      }
      const frames=round.key==="rabbit" ? [
        {left:"-15%",top:"47%"},{left:"4%",top:"41%"},{left:"18%",top:"47%"},{left:"33%",top:"40%"},{left:"49%",top:"47%"}
      ] : round.key==="squirrel" ? [
        {left:"-18%",top:"16%"},{left:"-2%",top:"11%"},{left:"12%",top:"16%"},{left:"20%",top:"12%"},{left:"25%",top:"16%"}
      ] : [
        {left:(flyingBird?round.start[0]-birdOffset:round.start[0])+"%",top:(flyingBird?round.start[1]-6:round.start[1])+"%",opacity:round.appear?0:1,transform:round.from||"none"},
        {left:(flyingBird?round.end[0]-birdOffset:round.end[0])+"%",top:(flyingBird?round.end[1]-6:round.end[1])+"%",opacity:1,transform:round.to||"none"}
      ];
      animation=subject.animate(frames,{duration:round.duration||1900,easing:"ease-in-out",fill:"forwards"});
      if(round.key==="sun_cloud") requestAnimationFrame(()=>light.classList.add("on"));
      animation.onfinish=()=>{
        if(frameTimer){clearInterval(frameTimer);frameTimer=null;subject.src=round.image;}
        subject.style.width=round.width+"%";
        subject.style.left=round.end[0]+"%";
        subject.style.top=round.end[1]+"%";
        subject.style.opacity="1";
        subject.style.transform=round.to||"none";
        animation.cancel();animation=null;
        status.textContent="Что здесь случилось?";
      };
      act();
    }
    function model(){state.phase="model";status.textContent=round.adult;act();}
    function mark(){window.familyDone?.(50);state.marked=true;state.phase="praised";doneQ.add(tag+":"+cur);status.textContent="Молодец!";SFX.win();if(typeof gxStars==="function")gxStars(root,50,45,16);if(typeof gxPraise==="function")gxPraise(root);act();}
    act();
  }
  engine.make=(slide,picture)=>{
    if(picture.t!==tag)return previous.make(slide,picture);
    const root=document.createElement("div");root.className="ng oy-root";
    slide.append(root);states.set(picture,{root,picture,played:false,marked:false,phase:"ready"});
  };
  engine.render=()=>{
    const state=active();
    if(!state)return previous.render();
    draw(state);
  };
  engine.side=()=>{
    const state=active();if(!state)return previous.side();
    const panel=document.getElementById("side");
    panel.replaceChildren();
    for(const [heading,body] of [["Что делает взрослый","Покажите событие. После него спросите: «Что случилось?» Подождите ответ, жест или взгляд. Если нужно, нажмите «Пример ответа» и скажите короткую фразу."],["Пример реплики",state.picture.round.adult],["Возможный отклик ребёнка",state.picture.round.child||"Посмотрел на взрослого, показал пальцем, произнёс звук или слово."],["Если ребёнок только смотрит","Сами покажите на событие и назовите его. Дайте время и повторите без требования сказать слово."]]){
      const h=document.createElement("h3"),p=document.createElement("p");h.textContent=heading;p.textContent=body;panel.append(h,p);
    }
    panel.scrollTop=0;
  };
  engine.stop=()=>{stop();previous.stop();};
  engine.order=picture=>picture.t===tag?[0]:previous.order(picture);
  engine.pos=picture=>picture.t===tag?"Событие "+picture.number+" из "+picture.total:previous.pos(picture);
})();
