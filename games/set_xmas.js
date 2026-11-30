/* НОВОГОДНИЙ НАБОР игр l=36-39: картинки, слова и тексты. Механика в xmas.js.
   Для обычной версии заменить этот файл другим с теми же полями. Слова и задания должна проверить Александра. */
(function(){
const X=n=>"assets/ny2/"+n+".webp", N=n=>"assets/ny_room/"+n+".webp", Y=n=>"assets/ny/"+n+".webp", L=n=>"assets/lib/"+n+".webp", A=n=>"assets/"+n+".png";
const BG=n=>"img/new/bg_ny_"+n+".jpg";

/* ---------- 36. Поймай снежинку: есть ли звук Ш ---------- */
const F=(say,yes,img)=>({say,yes,img:img||null});
const snow={id:"snow",name:"Поймай снежинку",title:"Развитие речи: поймай снежинку (слышим звук Ш)",
 aim:"фонематический слух: услышать звук Ш среди других звуков, в слогах и словах",
 plan:[["Слушаем","Взрослый произносит звук, слог или слово"],["Хлопаем","Если есть «ш», ребёнок хлопает"],["Отмечаем","Взрослый нажимает то, что сделал ребёнок"]],
 bg:BG("snow"),hero:Y("tw_joy"),done:"Все снежинки пойманы!",
 levels:[
  {title:"Слышишь «ш»?",level:"Отдельные звуки",thumb:N("ny_ball_blue"),skill:"Узнаём звук Ш среди других звуков.",
   steps:[F("ш-ш-ш",true),F("м-м-м",false),F("а-а-а",false),F("ш-ш-ш",true),F("т-т-т",false),F("ш-ш-ш",true)]},
  {title:"«Ш» в слогах",level:"Слоги",thumb:N("ny_ball_red"),skill:"Слышим звук Ш в слоге.",
   steps:[F("ша",true),F("ма",false),F("шо",true),F("па",false),F("ту",false),F("шу",true),F("аш",true),F("ко",false)]},
  {title:"«Ш» в словах",level:"Слова",thumb:Y("ny_hat"),skill:"Слышим звук Ш в слове.",
   steps:[F("шапка",true,Y("ny_hat")),F("дом",false,A("w_dom")),F("шуба",true,Y("ny_coat")),F("кот",false,A("w_kot")),F("мышка",true,Y("ny_mouse")),F("банан",false,L("food_banana")),F("шишка",true,Y("ny_cone")),F("мак",false,A("w_mak"))]}
 ]};

/* ---------- 37. Мешки Деда Мороза: обобщения ---------- */
const It=(n,img)=>({n,img});
const I={ball:It("мяч",A("toy_ball")),car:It("машина",L("car")),bear:It("мишка",L("bear_calm")),
 apple:It("яблоко",L("food_apple")),banana:It("банан",L("food_banana")),cookie:It("печенье",L("food_cookie")),bread:It("хлеб",L("food_bread")),carrot:It("морковка",L("food_carrot")),cheese:It("сыр",L("food_cheese")),
 hat:It("шапка",Y("ny_hat")),coat:It("шуба",Y("ny_coat")),sock:It("носок",L("no_sock")),shoe:It("ботинок",L("no_shoe")),umbrella:It("зонтик",L("no_umbrella")),
 cat:It("кошка",A("an_cat")),dog:It("собака",A("an_dog")),duck:It("уточка",A("an_duck"))};
const GR={toys:{n:"Игрушки",one:"игрушка",icon:A("toy_ball")},food:{n:"Еда",one:"еда",icon:L("food_apple")},wear:{n:"Одежда",one:"одежда",icon:Y("ny_hat")}};
const Put=(item,to,groups)=>({kind:"put",item:I[item],to,groups});
const Odd=(list,ok,why)=>({kind:"odd",items:list.map(k=>I[k]),ok,why});
const two=["toys","food"], three=["toys","food","wear"];
const sack={id:"sack",name:"Мешки Деда Мороза",title:"Слоги и первые слова: мешки Деда Мороза",
 aim:"называние предметов и обобщающие слова: игрушки, еда, одежда",
 plan:[["Называем","Что приготовил Дед Мороз?"],["Раскладываем","Игрушки, еда или одежда"],["Ищем лишнее","Что не подходит и почему"]],
 bg:BG("yard"),santa:X("santa_open"),santaJoy:X("santa_joy"),sackImg:Y("ny_sack"),groups:GR,done:"Дед Мороз собрал подарки!",
 levels:[
  {title:"Два мешка",level:"Игрушки и еда",thumb:Y("ny_sack"),skill:"Различаем игрушки и еду, называем предметы.",
   steps:[Put("ball","toys",two),Put("apple","food",two),Put("car","toys",two),Put("banana","food",two),Put("bear","toys",two),Put("cookie","food",two)]},
  {title:"Три мешка",level:"Ещё одежда",thumb:Y("ny_hat"),skill:"Три группы: игрушки, еда, одежда.",
   steps:[Put("hat","wear",three),Put("carrot","food",three),Put("ball","toys",three),Put("sock","wear",three),Put("bread","food",three),Put("coat","wear",three)]},
  {title:"Что лишнее?",level:"Найди лишнее",thumb:L("no_shoe"),skill:"Находим предмет из другой группы и объясняем.",
   steps:[Odd(["apple","banana","shoe","bread"],2,"Ботинок лишний: это не еда."),
          Odd(["ball","car","bear","carrot"],3,"Морковка лишняя: это не игрушка."),
          Odd(["banana","hat","coat","sock"],0,"Банан лишний: это не одежда."),
          Odd(["cat","car","dog","duck"],1,"Машина лишняя: это не животное."),
          Odd(["carrot","apple","umbrella","cheese"],2,"Зонтик лишний: это не еда."),
          Odd(["sock","bear","shoe","hat"],1,"Мишка лишний: это не одежда.")]}
 ]};

/* ---------- 38. Великан и гном: уменьшительные слова ---------- */
const G=(big,small,img,ask,hh)=>({big,small,img,ask,h:hh||30});
const giant={id:"giant",name:"Великан и гном",title:"Развитие речи: великан и гном (большой и маленький)",
 aim:"уменьшительные слова: шар - шарик, ёлка - ёлочка, и согласование «маленький, маленькая, маленькое»",
 plan:[["У великана","Называем большой предмет"],["У гнома","Ребёнок называет маленький"],["Получилось","Подарок уменьшается и летит к гному"]],
 bg:BG("giant"),giant:X("giant_give"),giantJoy:X("giant_joy"),gnome:X("gnome_take"),gnomeJoy:X("gnome_joy"),done:"Гном получил все подарки!",
 levels:[
  {title:"Шар и шарик",level:"Слова на -ик",thumb:N("ny_ball_red"),skill:"Образуем маленькое слово: шар - шарик.",
   steps:[G("шар","шарик",N("ny_ball_red")),G("дом","домик",A("w_dom"),null,32),G("мяч","мячик",A("toy_ball"),null,26),G("стол","столик",N("ny_table"),null,24),G("кот","котик",A("w_kot"),null,30),G("зонт","зонтик",L("no_umbrella"),null,34)]},
  {title:"Ёлка и ёлочка",level:"Труднее",thumb:Y("ny_tree"),skill:"Образуем маленькое слово с разными окончаниями.",
   steps:[G("шапка","шапочка",Y("ny_hat"),null,26),G("шуба","шубка",Y("ny_coat"),null,30),G("ёлка","ёлочка",Y("ny_tree"),null,38),G("мешок","мешочек",Y("ny_sack"),null,28),G("шишка","шишечка",Y("ny_cone"),null,26),G("подарок","подарочек",N("ny_gift_red"),null,28)]},
  {title:"Маленький, маленькая",level:"Два слова",thumb:L("food_apple"),skill:"Согласуем: маленький, маленькая, маленькое.",
   steps:[G("большой дом","маленький домик",A("w_dom"),"Какой дом у гнома?",32),G("большая ёлка","маленькая ёлочка",Y("ny_tree"),"Какая ёлка у гнома?",38),G("большое яблоко","маленькое яблочко",L("food_apple"),"Какое яблоко у гнома?",26),G("большой мяч","маленький мячик",A("toy_ball"),"Какой мяч у гнома?",26),G("большая шапка","маленькая шапочка",Y("ny_hat"),"Какая шапка у гнома?",26),G("большой стол","маленький столик",N("ny_table"),"Какой стол у гнома?",24)]}
 ]};

/* ---------- 39. Нарядим ёлку: просьба и первые фразы ---------- */
const O={bell:{n:"колокольчик",img:X("orn_bell")},candy:{n:"конфета",img:X("orn_candy")},cookie:{n:"пряник",img:X("orn_cookie")},bird:{n:"птичка",img:X("orn_bird")},
 heart:{n:"сердечко",img:X("orn_heart")},lantern:{n:"фонарик",img:X("orn_lantern")},red:{n:"красный шар",img:N("ny_ball_red")},blue:{n:"синий шар",img:N("ny_ball_blue")}};
const Give=(k,say)=>({kind:"ask",say,toy:O[k]});
const Pick=(a,b,c)=>({kind:"pick",toys:[O[a],O[b],O[c]]});
const decor={id:"decor",name:"Нарядим ёлку",title:"Слоги и первые слова: нарядим ёлку",
 aim:"просьбу и первые фразы: «дай», название игрушки, «дай птичку», «ещё шар»",
 plan:[["Просим","«Дай!» словом или жестом"],["Выбираем","Какую игрушку повесить"],["Говорим фразу","«Дай птичку», «Ещё шар»"]],
 bg:BG("decor"),tree:X("tree_bare"),hero:Y("tw_stand"),heroJoy:Y("tw_joy"),done:"Какая красивая ёлка!",
 /* места игрушек на ёлке в долях картинки ёлки, % */
 spots:[[50,27],[39,43],[62,44],[28,61],[51,59],[73,62],[34,79],[66,79]],
 levels:[
  {title:"Дай!",level:"Первая просьба",thumb:X("orn_bell"),skill:"Просьба «дай» словом, слогом или жестом.",
   steps:[Give("red","дай"),Give("bell","дай"),Give("blue","дай"),Give("cookie","дай"),Give("heart","дай"),Give("bird","дай")]},
  {title:"Что повесим?",level:"Выбираем и называем",thumb:X("orn_bird"),skill:"Ребёнок выбирает игрушку и называет её или показывает.",
   steps:[Pick("bell","candy","cookie"),Pick("bird","heart","lantern"),Pick("red","bell","bird"),Pick("candy","blue","heart"),Pick("lantern","cookie","red"),Pick("heart","bird","bell")]},
  {title:"Дай птичку!",level:"Два слова",thumb:X("orn_heart"),skill:"Просьба из двух слов.",
   steps:[Give("bird","дай птичку"),Give("red","ещё шар"),Give("cookie","дай пряник"),Give("candy","хочу конфету"),Give("lantern","дай фонарик"),Give("blue","ещё шарик")]}
 ]};
window.XMAS_SETS=[snow,sack,giant,decor];
})();
