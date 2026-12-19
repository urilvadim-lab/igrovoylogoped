/* Игры l=22–31 (2026-11-27). Подключается ДО основного скрипта lesson.html.
   Данные кладутся в window.NG, основной скрипт добавляет их в PICS_ALL/GROUPS/LTITLE/LAIM/GXPLAN.
   Общие функции (tone, whoosh, chime, burst, gxStars, gxPraise, gxSay, $, PICS, cur, sub) берутся из lesson.html во время игры.
   Пути: общая библиотека героев и предметов assets/lib/*.webp (см. assets/lib/CATALOG.md). */
(function(){
"use strict";
const L=n=>"assets/lib/"+n+".webp";
const A=n=>"assets/"+n+".png";
const BG=n=>"img/new/"+n+".jpg";
const ROOM=BG("bg_room");
const NG=window.NG={groups:[],titles:[],aims:[],plans:[],pics:[]};
const FIRST_G=21; let G=FIRST_G;
function game(name,title,aim,plan,pics){ NG.groups.push({name}); NG.titles.push(title); NG.aims.push(aim); NG.plans.push(plan);
  pics.forEach(p=>NG.pics.push(Object.assign({kind:"ng",g:G,alpha:true,info:{skill:p.skill,say:p.say}},p))); G++; }

/* ---------- 22. Повтори за мной ---------- */
const M=(t,word,a,b,adult,o)=>Object.assign({t,word,a:L(a),b:L(b),adult},o||{});
game("Повтори за мной","Запуск речи для малышей: повтори за мной","подражание: ребёнок повторяет движения за Тёмой и за вами",
 [["Всё тело","Хлопаем, топаем, машем"],["Руки и пальцы","Кулачки, ладошки, пальчик"],["Лицо","Рот, улыбка, трубочка, щёки, язык"],["С предметами","Мяч, ложка, кубики, шапка, колокольчик"]],
 [{t:"imit",wide:true,title:"Повтори: всё тело",level:"Крупные движения",thumb:L("tm_clap_b"),skill:"Подражание крупным движениям: хлопаем, топаем, машем.",say:"Делайте движение вместе с Тёмой. Говорите коротко и весело, а потом подождите.",
   steps:[M("Хлопаем!","Хлоп-хлоп!","tm_clap_a","tm_clap_b","Хлопните в ладоши сами и скажите «хлоп-хлоп».",{snd:"g_clap"}),
          M("Топаем!","Топ-топ!","tm_stomp_a","tm_stomp_b","Потопайте вместе, сидя или стоя.",{snd:"g_stomp"}),
          M("Машем!","Пока-пока!","tm_wave_a","tm_wave_b","Помашите ребёнку и дождитесь, когда он помашет в ответ.",{sway:true}),
          M("Руки вверх!","Вверх!","tm_up_a","tm_up_b","Поднимите руки и скажите «вверх», опустите: «вниз»."),
          M("Прыгаем!","Прыг!","tm_jump_a","tm_jump_b","Прыгайте вместе. Можно держать ребёнка за руки.",{lift:9,snd:"g_stomp",sndOn:0})]},
  {t:"imit",wide:true,title:"Повтори: руки и пальцы",level:"Мелкие движения",thumb:L("tm_thumb_b"),skill:"Подражание движениям рук и пальцев.",say:"Сядьте лицом к ребёнку, чтобы он хорошо видел ваши руки.",
   steps:[M("Кулачки","Раз — кулачки!","tm_open","tm_fists","Раскройте ладони и сожмите в кулачки."),
          M("Ладошки вместе","Вместе!","tm_palms_a","tm_palms_b","Разведите ладони и соедините."),
          M("Пальчик вверх","Вот!","tm_fist1","tm_index","Покажите указательный палец. Если трудно, мягко помогите."),
          M("Большой палец","Во!","tm_fist2","tm_thumb_b","Покажите «класс» и улыбнитесь.")]},
  {t:"imit",wide:true,title:"Повтори: лицо",level:"Мимика",face:true,thumb:L("tm_face_tongue"),skill:"Подражание движениям рта и лица.",say:"Покажите движение своим лицом близко к ребёнку. Можно смотреть вдвоём в зеркало.",
   steps:[M("Открой рот","А-а-а!","tm_face_calm","tm_face_open","Широко откройте рот и протяните «а-а-а»."),
          M("Улыбнись","И-и-и!","tm_face_calm","tm_face_smile","Улыбнитесь широко, покажите зубы."),
          M("Трубочка","У-у-у!","tm_face_calm","tm_face_tube","Вытяните губы трубочкой."),
          M("Надуй щёки","Пф-ф!","tm_face_calm","tm_face_puff","Надуйте щёки и легонько хлопните по ним."),
          M("Язычок","Язычок!","tm_face_calm","tm_face_tongue","Покажите язык. Не заставляйте: это просто игра.")]},
  {t:"imit",wide:true,title:"Повтори: с предметами",level:"Действия с предметами",thumb:L("tm_hat_b"),skill:"Подражание действиям с предметами.",say:"Дайте ребёнку такой же предмет, как у вас. Сначала покажите вы, потом он.",
   steps:[{t:"Приготовьте предметы",prep:true,adult:"Нужны: мяч, ложка с кастрюлькой, два кубика, шапка, колокольчик. Вместо колокольчика подойдёт погремушка. Если чего-то нет, пропустите задание кнопкой «Дальше»."},
          M("Покати мяч","Кати!","tm_roll_a","tm_roll_b","Сядьте напротив и катите мяч друг другу."),
          M("Постучи ложкой","Тук-тук!","tm_spoon_a","tm_spoon_b","Постучите ложкой по кастрюльке или крышке.",{snd:"g_pot"}),
          M("Кубик на кубик","Оп!","tm_cube_a","tm_cube_b","Поставьте один кубик на другой."),
          M("Надень шапку","Шапка!","tm_hat_a","tm_hat_b","Наденьте шапку на себя, потом пусть наденет ребёнок."),
          M("Позвони","Динь-динь!","tm_bell_a","tm_bell_b","Позвоните и остановитесь. Ждите, что позвонит ребёнок.",{sway:true,snd:"g_bell",every:2})]}]);

/* ---------- 23. Раз, два, три… пауза ---------- */
const PZ=(id,title,thumb,adult,bg)=>({t:"pause",title,level:"Ждём сигнал ребёнка",thumb,scene:id,bg,adult,steps:[{}],
  skill:"Инициатива в общении: ребёнок взглядом, жестом или звуком просит продолжить.",
  say:"Скажите вместе с экраном «раз, два…», замолчите и ждите. Любой сигнал ребёнка означает «ещё!»."});
game("Раз, два, три… пауза!","Запуск речи для малышей: раз, два, три… пауза!","инициативу в общении: ребёнок подаёт сигнал, чтобы игра продолжилась",
 [["Считаем","Раз, два…"],["Ждём","Взгляд, жест или звук ребёнка"],["Поехали!","Взрослый нажимает кнопку, и всё оживает"]],
 [Object.assign(PZ("car","Машинка на горке",L("car"),"Машинка стоит наверху и вот-вот поедет.",BG("bg_hill_wide")),{wide:true}),
  PZ("balloon","Воздушный шарик",A("sp_balloon"),"Шарик почти надут и хочет улететь.","img/blow/bg_sky.jpg"),
  PZ("swing","Качели",L("swing"),"Оля ждёт, когда качели полетят.",BG("bg_lawn")),
  PZ("tower","Башня из кубиков",L("tower"),"Башня качается и сейчас упадёт.",ROOM),
  PZ("rocket","Ракета",L("rocket"),"Ракета готовится к старту.",BG("bg_night")),
  PZ("bubbles","Мыльные пузыри",A("toy_bubbles"),"Сейчас будет много пузырей.",ROOM),
  PZ("box","Коробка с сюрпризом",L("box_closed"),"В коробке кто-то шевелится.",ROOM),
  PZ("train","Паровозик",A("sp_train"),"Паровозик пыхтит и ждёт отправления.","img/blow/bg_rail.jpg")]);

/* ---------- 24. Съедобное — несъедобное ---------- */
const E=(img,n,yes)=>({img:L(img),n,yes});
game("Съедобное — несъедобное","Запуск речи для малышей: съедобное — несъедобное","понимание вопроса «это едят?» и первые ответы: «да», «нет», «ням»",
 [["Смотрим","Что показали мишке?"],["Отвечаем","«Ням», «да», «нет», кивок или жест"],["Кормим","Мишка ест или смешно отказывается"]],
 [{t:"edible",wide:true,title:"Мишка кушает: просто",level:"Очевидные пары",thumb:L("food_apple"),skill:"Понимание: что едят, а что нет. Ответ словом, кивком или жестом.",say:"Спросите: «Это едят?» Подождите ответа, а потом нажмите то, что ответил ребёнок.",
   steps:[E("food_apple","Яблоко",true),E("no_shoe","Ботинок",false),E("food_banana","Банан",true),E("no_hat","Шапка",false),E("food_cookie","Печенье",true),E("no_book","Книга",false)]},
  {t:"edible",wide:true,title:"Мишка кушает: вперемешку",level:"Труднее",thumb:L("food_carrot"),skill:"Понимание и называние: еда и вещи.",say:"Спросите: «Что это? Это едят?» Назовите предмет вместе.",
   steps:[E("food_carrot","Морковка",true),E("no_sock","Носок",false),E("food_bread","Хлеб",true),E("no_brick","Кубик",false),E("no_umbrella","Зонтик",false),E("food_cheese","Сыр",true)]}]);

/* ---------- 25. Найди такой же ---------- */
const S=(sample,ok,a,b,n)=>({sample,ok,opts:[ok,a,b].filter(Boolean),n});
const w=n=>A("w_"+n), an=n=>A("an_"+n);
game("Найди такой же","Запуск речи для малышей: найди такой же","зрительное сопоставление: находим такую же картинку, тень и предмет того же вида",
 [["Такая же картинка","Выбираем из двух и трёх"],["Тень","Чья это тень?"],["Тот же предмет","Другой на вид, а называется так же"]],
 [{t:"same",wide:true,title:"Такая же картинка",level:"Уровень 1",thumb:w("myach"),skill:"Сопоставление одинаковых картинок.",say:"Покажите на верхнюю картинку: «Найди такую же». Пусть ребёнок покажет пальцем.",
   steps:[S(w("myach"),w("myach"),an("cat"),null,"мяч"),S(an("cow"),an("cow"),w("dom"),null,"корова"),S(w("sok"),w("sok"),an("car"),null,"сок"),S(an("duck"),an("duck"),w("dom"),w("noga"),"утка"),S(w("mashina"),w("mashina"),w("tsvetok"),an("dog"),"машина"),S(w("slon"),w("slon"),w("lisa"),w("stol"),"слон")]},
  {t:"same",wide:true,title:"Чья тень?",level:"Уровень 2",shadow:true,thumb:an("horse"),skill:"Сопоставление предмета и его силуэта.",say:"Скажите: «Это тень. Чья она?» Предложите посмотреть на форму.",
   steps:[S(an("duck"),an("duck"),w("dom"),null,"утка"),S(w("slon"),w("slon"),w("myach"),null,"слон"),S(an("train"),an("train"),an("cat"),w("tsvetok"),"поезд"),S(w("traktor"),w("traktor"),w("stol"),an("hen"),"трактор"),S(an("horse"),an("horse"),an("pig"),an("sheep"),"лошадь"),S(w("vertolet"),w("vertolet"),w("mashina"),w("krokodil"),"вертолёт")]},
  {t:"same",wide:true,title:"Тоже мяч, тоже дом",level:"Уровень 3",thumb:L("var_ball"),skill:"Обобщение: разные на вид предметы с одним названием.",say:"Скажите: «Это мяч. Найди ещё мяч». Потом назовите оба вместе.",
   steps:[S(L("var_ball"),w("myach"),w("dom"),null,"мяч"),S(L("var_truck"),w("mashina"),an("cat"),null,"машина"),S(L("var_house"),w("dom"),w("stol"),w("sok"),"дом"),S(L("var_cat"),an("cat"),an("dog"),an("pig"),"кошка"),S(L("var_flower"),w("tsvetok"),w("malina"),w("luk"),"цветок"),S(L("var_table"),w("stol"),w("dom"),w("koleso"),"стол")]}]);

/* ---------- 26. Первые слова: дай, ещё, помоги, открой, всё ---------- */
const W=(task,before,after,btn,adult)=>({task,before,after,btn,adult});
const it=(src,x,b,h,c)=>({src,x,b,h,c});
const WG=(word,title,thumb,steps)=>({t:"word",title,word,level:"Слово «"+word.replace("!","")+"»",thumb,steps,
  skill:"Первое полезное слово «"+word.replace("!","").toLowerCase()+"»: слово или жест что-то меняет.",
  say:"Покажите, что случилось, и подождите. Если ребёнок молчит, скажите слово сами и подождите ещё."});
game("Первые слова","Слоги и первые слова: дай, ещё, помоги, открой, всё","первые полезные слова: «дай», «ещё», «помоги», «открой», «всё»",
 [["Дай","Хочу то, что у мамы"],["Ещё","Закончилось, а хочется"],["Помоги","Не достать самому"],["Открой","Закрыто"],["Всё","Закончили"]],
 [WG("Дай!","Дай",A("toy_ball"),[
   W("Мяч у мамы. Тёма хочет мяч.",[it(L("mama_gives"),70,16,66),it(L("tm_ask"),28,16,52)],[it(A("mama"),72,16,66),it(L("tm_ball"),30,16,54,"hop")],"Дать мяч","Держите паузу. Подскажите: «Дай!» Подойдёт и жест рукой."),
   W("Тёма хочет яблоко.",[it(L("food_apple"),70,38,28,"breathe"),it(L("tm_ask"),30,16,56)],[it(L("food_apple"),40,30,18,"pop"),it(L("tm_up_b"),30,16,56,"hop")],"Дать яблоко","«Дай!» или «Дай ням-ням!». Любая попытка засчитывается.")]),
  WG("Ещё!","Ещё",L("glass_full"),[
   W("Сок закончился.",[it(L("glass_empty"),68,24,34),it(L("tm_ask"),30,16,56)],[it(L("glass_full"),68,24,34,"pop"),it(L("tm_up_b"),30,16,56,"hop")],"Налить ещё","Покажите пустой стакан и ждите. Подскажите: «Ещё!»"),
   W("Каша закончилась.",[it(L("bowl_empty"),68,22,28),it(L("tm_ask"),30,16,56)],[it(L("bowl_full"),68,22,30,"pop"),it(L("tm_up_b"),30,16,56,"hop")],"Положить ещё","«Ещё!» можно сказать и жестом: сложить пальцы вместе.")]),
  WG("Помоги!","Помоги",L("tm_reach"),[
   W("Мяч высоко. Тёме не достать.",[it(L("shelf"),64,56,14),it(A("toy_ball"),64,66,17),it(L("tm_reach"),42,16,58)],[it(L("shelf"),64,56,14),it(L("tm_ball"),42,16,56,"hop")],"Помочь","Подождите, пока ребёнок посмотрит на вас. Подскажите: «Помоги!»"),
   W("Банка не открывается.",[it(L("jar_closed"),68,22,38,"shake"),it(L("tm_surprise"),30,16,56)],[it(L("jar_open"),68,22,38,"pop"),it(L("tm_up_b"),30,16,56,"hop")],"Помочь открыть","Сделайте вид, что крышка тугая. Ждите «помоги».")]),
  WG("Открой!","Открой",L("box_closed"),[
   W("Что в коробке?",[it(L("box_closed"),50,20,46,"shake")],[it(L("box_open"),50,20,62,"pop")],"Открыть","Покажите на коробку: «Кто там?» Ждите «открой»."),
   W("За дверью кто-то есть.",[it(L("door_closed"),50,16,66,"shake")],[it(L("door_puppy"),50,16,66,"pop")],"Открыть дверь","Постучите по столу: «тук-тук». Подождите «открой».")]),
  WG("Всё!","Всё",L("bowl_empty"),[
   W("Тёма доел кашу.",[it(L("tm_eat"),50,16,62,"breathe")],[it(L("bowl_empty"),70,20,26,"pop"),it(L("tm_allgone"),34,16,58,"hop")],"Доел!","Разведите руки: «всё!» Пусть ребёнок повторит жест или слово."),
   W("Сок выпит.",[it(L("glass_full"),68,24,34,"breathe"),it(L("tm_up_a"),30,16,56)],[it(L("glass_empty"),68,24,34,"pop"),it(L("tm_allgone"),30,16,56,"hop")],"Выпил!","Скажите: «Нет сока. Всё!»")])]);

/* ---------- 27. Ку-ку ---------- */
const K=(who,name,say,place,adult,o)=>Object.assign({who,name,say,place:L(place),adult},o||{});
game("Ку-ку! Кто там?","Слоги и первые слова: ку-ку! кто там?","слова «мама», «папа», «тут», «там», «вот»",
 [["Кто там?","Ждём и угадываем"],["Ку-ку!","Герой выглядывает, называем"],["Там или тут?","Ищем, кто где спрятался"]],
 [{t:"peek",wide:true,title:"Кто спрятался?",level:"Мама, папа, киса",thumb:A("mama"),skill:"Первые слова: мама, папа, киса, ляля, собака.",say:"Спросите: «Кто там?» Сделайте паузу и посмотрите на ребёнка с ожиданием.",
   steps:[K(A("mama"),"Мама!","Мама тут!","curtain","Скажите: «Где мама?»"),K(A("sprite_mt_papa"),"Папа!","Папа тут!","blanket","Скажите: «Где папа?»"),
          K(A("an_cat"),"Киса!","Киса тут!","basket","Позовите тихонько: «кис-кис»."),K(A("an_dog"),"Собака!","Вот собака!","toyhouse","Спросите: «Кто в домике?»"),
          K(A("toddler_happy"),"Ляля!","Вот ляля!","bush","Спросите: «Кто за кустом?»"),K(A("sprite_kid_olya"),"Оля!","Оля тут!","cardboard","Позовите: «О-ля!»")]},
  {t:"where",wide:true,title:"Там или тут?",level:"Тут, там, вот",thumb:L("basket"),skill:"Указательный жест и слова «там», «тут», «вот».",say:"Спросите: «Где спрятался?» Пусть ребёнок покажет пальцем и скажет «там». Нажмите то место, на которое он показал.",
   steps:[{who:A("an_cat"),name:"киса",places:["basket","bush"],at:0},{who:A("mama"),name:"мама",places:["curtain","blanket"],at:1},{who:A("an_dog"),name:"собачка",places:["cardboard","toyhouse","basket"],at:1},{who:A("sprite_mt_papa"),name:"папа",places:["blanket","curtain","bush"],at:2},{who:A("an_duck"),name:"уточка",places:["bush","basket","cardboard"],at:0}]}]);

/* ---------- 28. Ой! Бах! Ням! (каждое действие в своём месте, видно сразу) ---------- */
const O=(word,line,scene,snd,o)=>Object.assign({word,line,scene:scene?(scene.startsWith("assets/")?scene:BG(scene)):null,snd},o||{});
const OG=(title,level,thumb,btn,steps)=>({t:"oi",wide:true,title,level,thumb,btn,steps,skill:"Лепетные слова и восклицания в понятной ситуации.",
  say:"Покажите на картинку: что делает герой? Нажмите кнопку, скажите слово с выражением и подождите, пока попробует ребёнок."});
game("Ой! Бах! Ням!","Слоги и первые слова: ой! бах! ням!","короткие слова: «бах», «ой», «ух», «тук-тук», «ням-ням», «буль-буль», «кап-кап», «бай-бай»",
 [["Смотрим","Что делает Тёма?"],["Озвучиваем","Взрослый говорит с выражением"],["Теперь ты","Пауза, и говорит ребёнок"]],
 [OG("Бах, ой, ух","Что случилось",L("cubes_fallen"),"▶ Что случилось?",[
   O("Бах!","Стоит башня… и вдруг —",null,"g_stomp",{bg:"assets/oi2/plate_room.webp",before:[it(L("tower"),50,16,66,"tense")],after:[it("assets/oi2/cubes_fallen2.webp",50,16,34,"pop")]}),
   O("Ой!","Тёма споткнулся и сел —",null,"oi",{animStep:{plate:"assets/oi2/plate_yard.webp",boy:"assets/oi2/tema_knee.webp",anim:"hop",dur:800,pos:[50,12,60],burst:[52,69],spark:[[8,86,0],[92,38,1]]}}),
   O("Ух!","Тёма катится с горки —",null,"uh",{slide:true}),
   O("Тук-тук!","Тёма стучит в дверь —",null,"h_door",{ms:2200,animStep:{plate:"assets/oi2/plate_door.webp",boy:"assets/oi2/tema_knock.webp",anim:"knock",dx:2,dur:950,pos:[49,18,62],burst:[57,36],spark:[[14,16,0],[88,20,1]]}})]),
  OG("Ням, буль, кап","Каждый день",L("food_cookie"),"▶ Скажем вместе",[
   O("Ням-ням!","Тёма ест кашу —",null,"am",{animStep:{plate:"assets/oi2/plate_eat.webp",boy:"assets/oi2/tema_eat.webp",anim:"nod",dur:1100,pos:[47,30,62],front:"assets/oi2/table_front.webp",frontPos:[50,4,46],steam:[47,52],glow:[86,22,22],spark:[[14,24,0],[86,32,1]]}}),
   O("Буль-буль!","Тёма купается —",null,"h_water",{ms:2600,fx:"bubbles",animStep:{plate:"assets/oi2/plate_bath.webp",boy:"assets/oi2/tema_bath.webp",anim:"bob",dur:1200,pos:[50,46,40],spark:[[16,18,0],[86,16,1]]}}),
   O("Кап-кап!","Идёт дождик —",null,"h_rain",{ms:3500,fx:"rain",animStep:{plate:"assets/oi2/plate_rain.webp",boy:"assets/oi2/tema_rain.webp",anim:"jump",dur:850,pos:[50,28,58],rings:[50,74],spark:[[10,88,0],[92,90,1]]}}),
   O("Бай-бай!","Тёма спит в кроватке. Тихо —","assets/oi2/scene_sleep.webp","aa",{fx:"zzz",move:"slow",zzz:[44,30],glow:[78,22,18],spark:[[74,16,0],[85,30,1],[10,40,2]]})])]);

/* ---------- 29. Барабанчик ---------- */
const D=(syl,img,title)=>({syl,img,title});
game("Барабанчик","Слоги и первые слова: барабанчик","ритм и слоговой рисунок: повторяем удары, потом слоги и слова",
 [["Слушаем","Мишка играет ритм"],["Повторяем","Ладошками по столу или голосом"],["Слова","Отбиваем каждый слог"]],
 [{t:"drum",wide:true,title:"Мишка барабанит",level:"Ритм",thumb:L("drum_ready"),skill:"Повторение простого ритма: сколько ударов и где пауза.",say:"Нажмите «Играй, мишка», послушайте вместе, потом повторите ладошкой по столу и скажите «бам».",
   steps:[D(["Бам"],null,"Один удар"),D(["Бам","бам"],null,"Два удара"),D(["Бам","бам","бам"],null,"Три удара"),D(["Бам","","бам","бам"],null,"Удар, пауза, два удара"),D(["Бам","бам","","бам"],null,"Два удара, пауза, удар")]},
  {t:"drum",wide:true,title:"Слова с барабаном",level:"Два слога",thumb:w("lisa"),skill:"Слова из двух слогов: один удар на каждый слог.",say:"Говорите слово по слогам вместе с мишкой: один слог, один хлопок по столу.",
   steps:[D(["ма","ма"],A("mama"),"Мама"),D(["па","па"],A("sprite_mt_papa"),"Папа"),D(["ля","ля"],A("toddler_happy"),"Ляля"),D(["ли","са"],w("lisa"),"Лиса"),D(["ру","ка"],w("ruka"),"Рука"),D(["но","га"],w("noga"),"Нога")]},
  {t:"drum",wide:true,title:"Длинные слова",level:"Три слога",thumb:w("mashina"),skill:"Слова из трёх слогов с опорой на ритм.",say:"Сначала медленно по слогам, потом быстро всё слово целиком.",
   steps:[D(["ма","ши","на"],w("mashina"),"Машина"),D(["со","ба","ка"],an("dog"),"Собака"),D(["ко","ро","ва"],w("korova"),"Корова"),D(["ма","ли","на"],w("malina"),"Малина"),D(["па","на","ма"],w("panama"),"Панама")]}]);

/* ---------- 30. Договори словечко (стихи написаны для этой игры). Герой виден сразу и движется ---------- */
const R=(l1,l2,ans,img,place,move,o)=>Object.assign({l1,l2,ans,img,place:place.indexOf("/")>0?place:BG(place),move},o||{});
const RG=(title,level,thumb,steps)=>({t:"rhyme",wide:true,title,level,thumb,steps,skill:"Договаривание слова в стихотворной строчке: "+level.toLowerCase()+".",
  say:"Покажите на героя и назовите его. Читайте не спеша, а перед последним словом замолчите и посмотрите на ребёнка."});
const SKY="img/blow/bg_sky.jpg", RAIL="img/blow/bg_rail.jpg";
game("Договори словечко","Слоги и первые слова: договори словечко","умение договаривать: звук, короткое и длинное слово в конце стихотворной строчки",
 [["Смотрим","Кто пришёл? Называем"],["Слушаем стишок","Читает взрослый"],["Договариваем","Ребёнок заканчивает строчку"]],
 [RG("Договори звук","Звукоподражания",an("cow"),[
   R("Я траву в лугу жую","и зову всех:","му-у-у!",an("cow"),"bg_meadow","walk",{snd:"cow"}),
   R("Скажет нам в густой траве","белая овечка:","бе-е!",an("sheep"),"bg_meadow","come",{snd:"sheep"}),
   R("Утром рано у двора","уточка кричит:","кря-кря!",an("duck"),"bg_pond","swim",{b:25,h:48,snd:"duck",sndAt:700}),
   R("На болоте есть трава,","там лягушки:","ква-ква!",an("frog"),"bg_pond","hopin",{b:24,h:50,snd:"frog",sndAt:2500}),
   R("По дороге мчит такси","и сигналит нам:","би-би!",L("taxi_yellow"),"bg_road","drive",{b:15,snd:"car",sndAt:2600}),
   R("Катится в шахту вагонетка,","стучат колёса:","тук-тук-тук!",L("minecart"),"img/new/bg_mine.jpg","drive",{b:24,h:38})]),
  RG("Договори слово","Короткие слова",w("myach"),[
   R("Прыгнул с горки он и вскачь!","Круглый, звонкий, красный","мяч!",w("myach"),"bg_lawn","bounce",{h:34}),
   R("Кто мурлычет у ворот?","Ну конечно, это","кот!",w("kot"),"bg_meadow","walk",{snd:"cat",sndAt:2700}),
   R("Крыша, окна, дверь при нём:","это наш любимый","дом!",w("dom"),"bg_meadow","come",{h:50}),
   R("Рыжий хвост, кругом леса.","Это хитрая","лиса!",w("lisa"),"bg_forest","walk"),
   R("Он большой, почти как дом,","машет хоботом наш","слон!",w("slon"),"bg_savanna","come",{h:54,snd:"elephant",sndAt:2900}),
   R("Красный-красный, вот так так!","Распустился в поле","мак!",w("mak"),"bg_meadow","grow")]),
  RG("Договори длинное слово","Длинные слова",w("vertolet"),[
   R("Крыльев нет, а он в полёт!","Это в небе","вертолёт!",w("vertolet"),SKY,"fly",{b:36,h:36,flip:true,snd:"heli",sndAt:2600}),
   R("Фары, руль, четыре шины.","По дороге мчит","машина!",w("mashina"),"bg_road","drive",{h:34,b:15,flip:true,snd:"car",sndAt:2600}),
   R("Вот стакан, а в нём обнова:","молоко дала","корова!",w("korova"),"bg_meadow","come",{snd:"cow",sndAt:2900}),
   R("Он в реке весь день бродил,","зубы скалил","крокодил!",w("krokodil"),"bg_pond","swim",{b:25,h:48}),
   R("Вот какая тут картина:","спелая в саду","малина!",w("malina"),"bg_forest","grow"),
   R("Дам тебе я два совета:","сначала суп, потом","конфета!",w("konfeta"),"bg_room","come",{h:38})])]);

/* ---------- 31. Первая фраза ---------- */
const F=(c1,c2,before,after,phrase,fx)=>({cards:[c1,c2],before,after,phrase,fx});
const C=(t,img)=>({t,img});
const PH=(title,thumb,steps)=>({t:"phrase",wide:true,title,level:"Два слова вместе",thumb,steps,skill:"Фраза из двух слов: называем по порядку и говорим вместе.",
  say:"Пусть ребёнок покажет первую картинку и назовёт её, потом вторую. Нажимайте по порядку, а в конце скажите фразу целиком."});
game("Первая фраза","Слоги и первые слова: первая фраза","фразу из двух слов: «мама, дай», «папа, иди», «киса, спи»",
 [["Первое слово","Показываем и называем"],["Второе слово","Добавляем к первому"],["Вся фраза","Говорим вместе, и картинка оживает"]],
 [PH("Прошу",L("mama_gives"),[
   F(C("Мама",A("mama")),C("дай",L("tm_ask")),[it(A("mama"),50,30,44,"breathe")],[it(L("mama_gives"),36,12,62,"pop"),it(L("tm_ball"),64,12,36,"hop")],"Мама, дай!"),
   F(C("Мама",A("mama")),C("налей",L("jug")),[it(L("glass_empty"),50,30,34,"breathe")],[it(L("glass_full"),32,14,38,"hop"),it(L("jug"),44,30,34,"pop")],"Мама, налей!"),
   F(C("Папа",A("sprite_mt_papa")),C("иди",L("papa_walk")),[it(A("sprite_mt_papa"),26,30,42,"breathe")],[it(L("papa_walk"),50,12,52,"hop")],"Папа, иди!")]),
  PH("Скажи, что делать",L("cat_sleep"),[
   F(C("Киса",A("an_cat")),C("спи",L("cat_sleep")),[it(A("an_cat"),50,30,40,"breathe")],[it(L("cat_sleep"),50,16,46,"breathe")],"Киса, спи!","zzz"),
   F(C("Оля",A("sprite_kid_olya")),C("ешь",L("food_apple")),[it(A("sprite_kid_olya"),50,30,44,"breathe")],[it(A("sprite_kid_olya"),50,12,54,"pop"),it(L("food_apple"),50,34,22,"pop")],"Оля, ешь!"),
   F(C("Мяч",A("toy_ball")),C("прыгай",A("toy_ball")),[it(A("toy_ball"),50,32,30,"breathe")],[it(A("toy_ball"),50,12,44,"ballhop")],"Мяч, прыгай!")])]);

/* ============ Движок ============ */
const ST={}; let timers=[];
const later=(f,ms)=>{ const t=setTimeout(f,ms); timers.push(t); return t; };
const every=(f,ms)=>{ const t=setInterval(f,ms); timers.push(t); return t; };
NG.stop=()=>{ timers.forEach(t=>{ clearTimeout(t); clearInterval(t); }); timers=[]; };
NG.make=(s,p)=>{ s.innerHTML=`<div class="ng"></div>`; ST[PICS.indexOf(p)]={root:s.firstChild,p}; };
NG.order=p=>p.steps.map((x,i)=>i+1);
NG.pos=p=>p.steps.length>1?`Задание ${Math.max(1,sub)} из ${p.steps.length}`:"Ждём сигнал";
const h=(html)=>{ const d=document.createElement("div"); d.innerHTML=html.trim(); return d.firstChild; };
function spr(R,o){ const e=h(`<div class="ng-s ${o.c||""}" style="left:${o.x}%;bottom:${o.b}%;height:${o.h}%"><img src="${o.src}" alt="" draggable="false"></div>`); R.appendChild(e); return e; }
function layer(R,list){ const d=h(`<div class="pz"></div>`); list.forEach(o=>spr(d,o)); R.appendChild(d); return d; }
function bg(R,src){ R.appendChild(h(`<img class="ng-bg" src="${src}" alt="" draggable="false">`)); }
const SOON=w=>`<small>Сейчас скажем: «${w}»</small>`;
function top(R,text){ R.querySelectorAll(".ng-top").forEach(e=>e.remove()); R.appendChild(h(`<div class="ng-top">${text}</div>`)); }
function word(R,text,pulse){ R.querySelectorAll(".ng-word,.ng-wait").forEach(e=>e.remove()); if(text) R.appendChild(h(`<div class="ng-word ${pulse?"pulse":""}">${text}</div>`)); }
function dots(R){ word(R,""); R.appendChild(h(`<div class="ng-wait"><i></i><i></i><i></i></div>`)); }
function acts(R,list){ R.querySelectorAll(".ng-act").forEach(e=>e.remove()); const a=h(`<div class="ng-act"></div>`); list.forEach(([text,cls,fn])=>{ const b=h(`<button type="button" class="ng-btn ${cls||""}">${text}</button>`); b.onclick=e=>{ e.stopPropagation(); fn(b); }; a.appendChild(b); }); R.appendChild(a); }
function cheer(R,y){ chime(); gxStars(R,50,y||45,16); gxPraise(R); }
function forward(){ return [cur===PICS.length-1&&sub===PICS[cur].steps.length?"Завершить ✓":"Дальше ›","green",()=>next()]; }
/* настоящие записи (Wikimedia Commons, авторы в audio/credits.json) */
const RA={};
function REAL(k,ms){ if(muted) return; const a=(RA[k]||(RA[k]=new Audio("audio/"+k+".mp3"))).cloneNode(); a.volume=.9; a.play().catch(()=>{}); if(ms) later(()=>a.pause(),ms); }
const CRED={g_clap:"Хлопок",g_stomp:"Топот",g_drum:"Барабан",g_pot:"Кастрюля",g_bell:"Колокольчик",h_door:"Стук в дверь",h_water:"Вода",h_rain:"Дождь"};
/* звуки сигналов: записи audio/ui (проигрыватель fx в lesson.html); слова произносит взрослый */
const SND={ bah(){ fx("fall"); }, oi(){ fx("oi"); }, uh(){ fx("uh"); }, am(){ fx("am"); }, aa(){ fx("lullaby"); }, go(){ fx("go"); }, tick(){ fx("tick"); }, pop(){ fx("pop"); } };

/* --- повтори за мной --- */
function rImit(st,s){
  const R=st.root; bg(R,BG("bg_room_imit_wide"));
  if(s.prep){
    top(R,"Приготовьте предметы");
    const items=[[A("toy_ball"),"Мяч"],[L("tm_spoon_a"),"Ложка и кастрюля"],[L("tm_cube_b"),"2 кубика"],[L("tm_hat_a"),"Шапка"],[A("toy_bell"),"Колокольчик"]];
    R.appendChild(h(`<div class="pr-grid">${items.map((x,i)=>`<figure style="--i:${i}"><img src="${x[0]}" alt=""><figcaption>${x[1]}</figcaption></figure>`).join("")}</div>`));
    acts(R,[["Всё готово ›","green",()=>next()],["Пропустить уровень","soft",()=>{ if(cur<PICS.length-1) go(cur+1); else showFinale(); }]]); return;
  }
  top(R,s.t);
  const face=st.p.face; let e, img;
  if(face){ e=h(`<div class="ng-mirror"><img src="${s.a}" alt="" draggable="false"></div>`); R.appendChild(e); img=e.firstChild; }
  else { e=spr(R,{src:s.a,x:50,b:11,h:74}); img=e.firstChild; }
  new Image().src=s.b; let k=0, beats=0, quiet=false;
  every(()=>{ k^=1; img.src=k?s.b:s.a;
    if(!face) e.style.bottom=(11+(k&&s.lift?s.lift:0))+"%";
    if(s.sway) img.style.rotate=(k?"3deg":"-3deg");
    if(!face){ e.classList.remove("beat"); void e.offsetWidth; e.classList.add("beat"); }
    if(s.snd&&!quiet&&k===(s.sndOn===undefined?1:s.sndOn)){ beats++; if(beats<=5&&(!s.every||beats%s.every===1)) REAL(s.snd); }
  },850);
  later(()=>{ word(R,s.word,true); R.querySelectorAll(".ng-top").forEach(x=>x.remove()); const wd=R.querySelector(".ng-word"); wd.style.top="2.6%"; wd.style.fontSize="8cqw"; },900);
  const done=["⭐ Получилось!","pulse",()=>{ quiet=true; cheer(R,42); if(!face) e.classList.add("hop"); acts(R,[["Ещё раз","soft",()=>ngRender()],forward()]); }];
  acts(R,s.snd?[done,["🔊 Звук","soft",()=>{ beats=0; REAL(s.snd); }]]:[done]);
}

/* --- пауза --- */
function rPause(st){
  const R=st.root, p=st.p; bg(R,p.bg);
  const Z=h(`<div class="pz"></div>`); R.appendChild(Z);
  const el=o=>spr(Z,o);
  let tense=()=>{}, run=()=>{};
  if(p.scene==="car"){ const c=el({src:L("car"),x:16,b:47,h:17}); c.firstChild.style.rotate="28deg";
    /* «машинка заведена»: дым из выхлопа (задний низ спрайта), пыль из-под колёс, свет фары.
       Частицы лежат в слое, который поворачивается вместе с картинкой, и едут на машинке. */
    const layer=h('<div style="position:absolute;inset:0;pointer-events:none"></div>'); layer.style.rotate="28deg"; c.appendChild(layer);
    const glow=h('<i style="position:absolute;left:93%;top:40%;width:24%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,rgba(255,238,175,.9),rgba(255,238,175,0) 70%);opacity:0;transition:opacity .6s;pointer-events:none"></i>'); layer.appendChild(glow);
    const puffZ=(x,yTop,size,col,dx,dy,op,dur)=>{
      const d=h('<i></i>');
      d.style.cssText=`position:absolute;left:${x}%;top:${yTop}%;width:${size}%;aspect-ratio:1;border-radius:50%;background:${col};opacity:0;pointer-events:none;filter:blur(1.5px)`;
      Z.appendChild(d);
      const an=d.animate([
        {transform:"translate(-50%,-50%) scale(.45)",opacity:0},
        {transform:`translate(calc(-50% - ${dx*0.35}cqw),calc(-50% + ${dy*0.35}cqh)) scale(1)`,opacity:op,offset:.25},
        {transform:`translate(calc(-50% - ${dx}cqw),calc(-50% + ${dy}cqh)) scale(1.9)`,opacity:0}
      ],{duration:dur,easing:"ease-out",fill:"backwards"});
      an.onfinish=()=>d.remove();
    };
    const carPt=(fx,fy)=>{ const r=c.getBoundingClientRect(), f=R.getBoundingClientRect(); return {x:(r.x+fx*r.width-f.x)/f.width*100, y:(r.y+fy*r.height-f.y)/f.height*100}; };
    let idleT=null;
    tense=()=>{ c.classList.add("tense"); glow.style.opacity=.3;
      if(!idleT) idleT=every(()=>{const q=carPt(.03,.9); puffZ(q.x,q.y,2.6,"#aebfc7",5,-2.5,.7,1200);},550); };
    run=()=>{ c.classList.remove("tense"); if(idleT){clearInterval(idleT);idleT=null}
      glow.style.opacity=.9;
      const ex=every(()=>{const q=carPt(.03,.9); puffZ(q.x,q.y,3,"#aebfc7",8,-3.5,.85,950);},150);
      const du=every(()=>{const a=carPt(.23,1),b=carPt(.77,1); puffZ(a.x,a.y,3.2,"#f5e7c8",6,1,.9,1000); puffZ(b.x,b.y,3.2,"#f5e7c8",6,1,.9,1000);},150);
      later(()=>{clearInterval(ex);clearInterval(du);glow.style.opacity=.15;},2250);
      /* точки: центр низа машинки (spr ставит центр по x) по замеренной дороге bg_hill_wide (pause_test/ANCHORS.md); старт ниже гребня, где дорога идёт вниз-вправо */
      const way=[[16,47,28],[20,44,22],[24,39,16],[28,35,10],[32,31,5],[36,29,2],[42,28,0],[54,27.5,0],[68,28,0],[80,28,0]];
      c.animate(way.map(w=>({left:w[0]+"%",bottom:w[1]+"%"})),{duration:2200,easing:"cubic-bezier(.45,0,.75,1)",fill:"forwards"});
      const rot=way.map(w=>({rotate:w[2]+"deg"}));
      c.firstChild.animate(rot,{duration:2200,easing:"cubic-bezier(.45,0,.75,1)",fill:"forwards"});
      layer.animate(rot,{duration:2200,easing:"cubic-bezier(.45,0,.75,1)",fill:"forwards"});
      /* кузов подпрыгивает на ходу, ступицы колёс крутятся (центры и диаметр замерены по car.webp: pause_test/ANCHORS.md) */
      c.firstChild.animate([{transform:"translateY(0)"},{transform:"translateY(-1.1cqh)",offset:.18},{transform:"translateY(0)",offset:.36},{transform:"translateY(-0.8cqh)",offset:.54},{transform:"translateY(0)",offset:.72},{transform:"translateY(-0.5cqh)",offset:.88},{transform:"translateY(0)"}],{duration:2200,easing:"linear"});
      [[27.3,80.3],[75.5,80.3]].forEach(w=>{
        const hub=h('<i></i>');
        hub.style.cssText=`position:absolute;left:${w[0]}%;top:${w[1]}%;width:25.8%;aspect-ratio:1;transform:translate(-50%,-50%);pointer-events:none`;
        const sp=h('<i></i>');
        sp.style.cssText="position:absolute;inset:27%;border-radius:50%;background:conic-gradient(from 0deg,rgba(70,40,10,.9) 0 20deg,transparent 20deg 120deg,rgba(70,40,10,.9) 120deg 140deg,transparent 140deg 240deg,rgba(70,40,10,.9) 240deg 260deg,transparent 260deg)";
        hub.appendChild(sp); layer.appendChild(hub);
        const an=sp.animate([{rotate:"0deg"},{rotate:"1080deg"}],{duration:2200,easing:"linear"});
        an.onfinish=()=>hub.remove();
      }); }; }
  if(p.scene==="balloon"){ const c=el({src:A("sp_balloon"),x:50,b:24,h:24,c:"pz-move"}); c.style.transition="height .8s cubic-bezier(.3,1.6,.5,1),bottom 2.4s cubic-bezier(.5,0,.7,1),left 2.4s"; tense=k=>{ c.style.height=(24+k*13)+"%"; if(k===2) c.classList.add("tense"); }; run=()=>{ c.classList.remove("tense"); c.style.bottom="112%"; c.style.left="64%"; }; }
  if(p.scene==="swing"){
    Z.appendChild(h(`<svg class="pz-frame" viewBox="0 0 400 300" preserveAspectRatio="none"><g stroke="#8a5a2b" stroke-width="11" stroke-linecap="round" fill="none"><path d="M200 44L96 250"/><path d="M200 44L304 250"/></g><g stroke="#b98350" stroke-width="5" stroke-linecap="round" fill="none"><path d="M199 46L96 248"/><path d="M201 46L303 248"/></g></svg>`));
    const c=h(`<div class="pz-swing" style="--rx:53.1%;aspect-ratio:825/984"><img src="${L("swing_side")}" alt="" draggable="false"></div>`); Z.appendChild(c);
    Z.appendChild(h(`<i class="pz-pin"></i>`));
    tense=()=>c.classList.add("back"); run=()=>c.classList.add("run"); }
  if(p.scene==="tower"){ const c=el({src:L("tower"),x:50,b:17,h:62}); tense=()=>c.classList.add("tense"); run=()=>{ Z.innerHTML=""; spr(Z,{src:L("cubes_fallen"),x:50,b:16,h:34,c:"pop"}); SND.bah(); }; }
  if(p.scene==="rocket"){ const c=el({src:L("rocket"),x:50,b:20,h:44,c:"pz-move"}); c.style.transition="bottom 2.2s cubic-bezier(.6,0,.8,1)";
    const glow=h('<i style="position:absolute;left:50%;top:86%;width:85%;aspect-ratio:1;transform:translate(-50%,-30%);border-radius:50%;background:radial-gradient(circle,rgba(255,180,60,.55),rgba(255,110,40,0) 70%);opacity:0;transition:opacity .5s;pointer-events:none"></i>'); c.appendChild(glow);
    const smk=(x,y,s,col,dx,dy,op,dur)=>{ const d=h('<i></i>'); d.style.cssText=`position:absolute;left:${x}%;top:${y}%;width:${s}%;aspect-ratio:1;border-radius:50%;background:${col};opacity:0;pointer-events:none;filter:blur(2px)`; Z.appendChild(d); const an=d.animate([{transform:"translate(-50%,-50%) scale(.5)",opacity:0},{transform:`translate(calc(-50% + ${dx*.3}cqw),calc(-50% + ${dy*.3}cqh)) scale(1)`,opacity:op,offset:.25},{transform:`translate(calc(-50% + ${dx}cqw),calc(-50% + ${dy}cqh)) scale(2.1)`,opacity:0}],{duration:dur,easing:"ease-out",fill:"backwards"}); an.onfinish=()=>d.remove(); };
    tense=()=>{ c.classList.add("tense"); glow.style.opacity=.35; };
    run=()=>{ c.classList.remove("tense"); glow.style.opacity=.9; c.appendChild(h(`<i class="pz-fire"></i>`));
      const sm=every(()=>{ smk(50+(Math.random()*8-4),78,3.4,"#d8dee2",Math.random()*10-5,-3,.8,1100); smk(50+(Math.random()*8-4),80,3,"#f0e2c4",Math.random()*12-6,-1.5,.8,1000); },140);
      later(()=>{clearInterval(sm); glow.style.opacity=0;},1500);
      c.style.bottom="118%"; }; }
  if(p.scene==="bubbles"){ const c=el({src:A("toy_bubbles"),x:50,b:18,h:36,c:"breathe"}); tense=()=>{ c.classList.remove("breathe"); c.classList.add("tense"); }; run=()=>{ c.classList.remove("tense"); for(let i=0;i<34;i++){ const b=h(`<i class="pz-bub"></i>`); const s=4+Math.random()*10; b.style.cssText=`left:${47+Math.random()*6}%;top:50%;width:${s}cqw;height:${s}cqw;--dx:${(Math.random()-.5)*90}cqw;--dy:${-12-Math.random()*42}cqh;animation-delay:${i*.07}s;opacity:0`; Z.appendChild(b); if(i%4===0) later(SND.pop,i*70); } }; }
  if(p.scene==="box"){ const c=el({src:L("box_closed"),x:50,b:18,h:46}); tense=()=>c.classList.add("tense"); run=()=>{ Z.innerHTML=""; spr(Z,{src:L("box_open"),x:50,b:18,h:62,c:"pop"}); }; }
  if(p.scene==="train"){ const c=el({src:A("sp_train"),x:38,b:24,h:32,c:"pz-move"}); tense=()=>c.classList.add("tense"); run=()=>{ c.classList.remove("tense"); c.style.left="140%"; if(!muted){ const a=new Audio("audio/train.mp3"); a.volume=.8; const pr=a.play(); if(pr&&pr.catch)pr.catch(()=>{}); later(()=>a.pause(),3200); } }; }
  function ready(){
    word(R,""); top(R,p.title);
    acts(R,[["▶ Раз, два…","pulse",()=>{ acts(R,[]); word(R,"Раз…"); SND.tick(); tense(1);
      later(()=>{ word(R,"два…"); SND.tick(); tense(2); },1300);
      later(()=>{ top(R,"Молчим и ждём сигнал ребёнка"); dots(R); acts(R,[["Три! Поехали!","",fire]]); },2700); }]]);
  }
  function fire(){
    word(R,"Три!"); top(R,p.title); acts(R,[]); SND.go(); run();
    later(()=>{ word(R,""); cheer(R,40); acts(R,[["Ещё раз!","",()=>ngRender()],forward()]); },2400);
  }
  ready();
}

/* --- съедобное --- */
function rEdible(st,s){
  const R=st.root; bg(R,BG("bg_room_edible_wide"));
  const bear=spr(R,{src:L("bear_calm"),x:50,b:13,h:68,c:"breathe"}), img=bear.firstChild;
  const item=h(`<div class="ed-item"><img src="${s.img}" alt="${s.n}"></div>`); R.appendChild(item);
  ["bear_open","bear_chew","bear_no","bear_think"].forEach(n=>new Image().src=L(n));
  top(R,s.n+". Это едят?");
  let done=false;
  const ask=()=>acts(R,[["😋 Ням! Едят","green pulse",()=>pick(true)],["🙅 Не едят","red",()=>pick(false)]]);
  function pick(v){
    if(done) return;
    if(v!==s.yes){ img.src=L("bear_think"); top(R,"Давай подумаем ещё. Это едят?"); bear.classList.add("shake"); fx("bad"); later(()=>{ img.src=L("bear_calm"); bear.classList.remove("shake"); },1400); return; }
    done=true; acts(R,[]);
    if(s.yes){ img.src=L("bear_open"); top(R,"Ням-ням!"); word(R,"Ням!"); later(()=>item.classList.add("eat"),250); later(()=>{ item.classList.add("gone"); img.src=L("bear_chew"); SND.am(); bear.classList.add("hop"); },1100); later(()=>{ word(R,""); top(R,"Вкусно! "+s.n+" едят."); cheer(R,40); acts(R,[forward()]); },2400); }
    else { item.classList.add("near"); later(()=>{ img.src=L("bear_no"); word(R,"Не-ет!"); SND.oi(); bear.classList.add("shake"); item.classList.remove("near"); },850); later(()=>{ word(R,""); top(R,"Правильно! "+s.n+" не едят."); cheer(R,40); acts(R,[forward()]); },2400); }
  }
  ask();
}

/* --- найди такой же --- */
function rSame(st,s){
  const R=st.root, p=st.p; bg(R,BG("bg_room_same_wide"));
  const ord=s.opts.slice().sort(()=>Math.random()-.5);
  top(R,p.shadow?"Чья это тень?":(p.title.startsWith("Тоже")?"Найди ещё: "+s.n:"Найди такой же"));
  const smp=h(`<div class="fs-sample ${p.shadow?"shadow":""}"><img class="ng-pic" src="${s.sample}" alt=""></div>`); R.appendChild(smp);
  const box=h(`<div class="fs-opts"></div>`); R.appendChild(box); let done=false;
  ord.forEach((src,i)=>{ const b=h(`<button type="button" class="fs-o" style="--i:${i}"><img class="ng-pic" src="${src}" alt=""></button>`); b.onclick=()=>{ if(done) return;
    if(src!==s.ok){ b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); later(()=>b.classList.remove("shake"),600); fx("bad"); return; }
    done=true; box.querySelectorAll(".fs-o").forEach(x=>{ if(x!==b) x.classList.add("dim"); }); b.classList.add("good"); smp.classList.add("solved"); word(R,s.n[0].toUpperCase()+s.n.slice(1)+"!"); { const wd=R.querySelector(".ng-word"); if(wd){ wd.style.top="53%"; wd.style.fontSize="6.5cqw"; } } cheer(R,40); { const pr=R.querySelector(".gx-praise"); if(pr){ pr.style.left="10%"; pr.style.top="13%"; pr.style.transform="none"; pr.style.animation="none"; pr.style.opacity="1"; } }
    later(()=>{ word(R,""); const f=forward(); R.querySelectorAll(".ng-act").forEach(e=>e.remove()); acts(R,[f]); R.querySelector(".ng-act").style.bottom="40%"; },1500); };
    box.appendChild(b); });
}

/* --- первые слова --- */
function rWord(st,s){
  const R=st.root; bg(R,ROOM); top(R,s.task+SOON(st.p.word));
  let Z=layer(R,s.before);
  later(()=>dots(R),900);
  acts(R,[["🗣 Что скажем?","pulse",()=>{ word(R,st.p.word,true); SFX.panel(); acts(R,[[s.btn+"!","pulse",()=>{ acts(R,[]); Z.remove(); Z=layer(R,s.after); word(R,st.p.word); SND.pop(); cheer(R,46); later(()=>acts(R,[["Ещё раз","soft",()=>ngRender()],forward()]),1200); }]]); }]]);
}

/* --- ку-ку --- */
function rPeek(st,s){
  const R=st.root; bg(R,BG("bg_room_peek_wide")); top(R,"Кто там спрятался?"+SOON(s.name));
  const who=spr(R,{src:s.who,x:50,b:12,h:68,c:"kk-who"}); who.style.transform="translateX(-50%) scale(.55)"; who.style.opacity="0"; who.style.zIndex=1;
  const pl=spr(R,{src:s.place,x:50,b:12,h:64});
  every(()=>{ pl.classList.remove("shake"); void pl.offsetWidth; pl.classList.add("shake"); },2600);
  later(()=>dots(R),700);
  acts(R,[["🙈 Ку-ку!","pulse",()=>{ NG.stop(); acts(R,[]); pl.classList.remove("shake"); pl.style.transition="left .6s cubic-bezier(.4,1.4,.5,1),height .6s"; pl.style.left="26%"; pl.style.height="42%"; who.style.opacity="1"; who.style.transform="translateX(-50%) scale(1.08)"; who.style.left="60%"; who.style.zIndex=3; SND.pop(); word(R,s.name); top(R,s.say); { const wd=R.querySelector(".ng-word"); if(wd){wd.style.left="7%"; wd.style.width="32%"; wd.style.textAlign="center"; wd.style.transform="none"; wd.style.animation="none"; wd.style.top="30%"; wd.style.fontSize="6.5cqw";} } later(()=>{ cheer(R,42); { const pr=R.querySelector(".gx-praise"); if(pr){pr.style.left="6%"; pr.style.top="14%"; pr.style.transform="none"; pr.style.animation="none"; pr.style.opacity="1";} } acts(R,[["Спрятать опять","soft",()=>ngRender()],forward()]); },700); }]]);
}
function rWhere(st,s){
  const R=st.root; bg(R,BG("bg_room_peek_wide")); top(R,"Где спрятался герой: "+s.name+"?"+SOON("там!"));
  const n=s.places.length, xs=n===2?[30,70]:[20,50,80];
  const who=spr(R,{src:s.who,x:xs[s.at],b:16,h:50,c:"kk-who"}); who.style.opacity="0"; who.style.zIndex=1; who.style.transform="translateX(-50%) scale(.4)";
  const peek=spr(R,{src:s.who,x:xs[s.at],b:44,h:28}); peek.style.zIndex=1;
  let done=false;
  s.places.forEach((pn,i)=>{ const e=spr(R,{src:L(pn),x:xs[i],b:14,h:n===2?46:40,c:"pop"}); e.style.pointerEvents="auto"; e.style.cursor="pointer";
    e.onclick=()=>{ if(done) return; if(i!==s.at){ e.classList.remove("shake","pop"); void e.offsetWidth; e.classList.add("shake"); word(R,"Тут никого!"); fx("bad"); later(()=>word(R,""),1200); return; }
      done=true; peek.remove(); who.style.opacity="1"; who.style.zIndex=4; who.style.bottom="34%"; who.style.transform="translateX(-50%) scale(1.15)"; SND.pop(); word(R,"Вот!"); { const wd=R.querySelector(".ng-word"); if(wd){wd.style.left=s.at===0?"76%":"6%"; wd.style.width="24%"; wd.style.textAlign="center"; wd.style.transform="none"; wd.style.animation="none"; wd.style.top="18%"; wd.style.fontSize="6cqw";} } top(R,"Вот "+s.name+"! Тут!"); cheer(R,45); { const pr=R.querySelector(".gx-praise"); if(pr){pr.style.top="83%"; pr.style.animation="none"; pr.style.opacity="1";} } later(()=>acts(R,[forward()]),900); }; });
}

/* --- ой бах ням --- */
function rOi(st,s){
  const R=st.root; R.classList.add("oi2"); let Z=null, pic=null; st._boy=null;
  if(s.slide){ bg(R,"assets/oi2/plate_slide.webp");
    R.appendChild(h(`<i class="sl-glow"></i>`));
    [[26,9,0],[38,68,1],[93,93,2]].forEach(([x,y,i])=>{ const sp=h(`<i class="sl-spark"></i>`); sp.style.left=x+"%"; sp.style.top=y+"%"; sp.style.animationDelay=(i*.9)+"s"; R.appendChild(sp); });
    const boy=h(`<div class="sl-boy"><img src="assets/oi2/tema_slide.webp" alt="" draggable="false"></div>`); boy.style.height="48%"; R.appendChild(boy); st._boy=boy; }
  else if(s.animStep){ const A=s.animStep; bg(R,A.plate);
    if(A.glow){ const g=h(`<i class="sl-glow"></i>`); g.style.left=A.glow[0]+"%"; g.style.top=A.glow[1]+"%"; if(A.glow[2]){ g.style.width=A.glow[2]+"cqw"; g.style.height=A.glow[2]+"cqw"; g.style.margin=(-A.glow[2]/2)+"cqw 0 0 "+(-A.glow[2]/2)+"cqw"; } R.appendChild(g); }
    (A.spark||[]).forEach(([x,y,i])=>{ const sp=h(`<i class="sl-spark"></i>`); sp.style.left=x+"%"; sp.style.top=y+"%"; sp.style.animationDelay=((i||0)*.9)+"s"; R.appendChild(sp); });
    const boy=h(`<div class="sl-boy aboy${A.anim==="breathe"?" breathe":""}"><img src="${A.boy}" alt="" draggable="false"></div>`);
    boy.style.left=A.pos[0]+"%"; boy.style.bottom=A.pos[1]+"%"; boy.style.height=A.pos[2]+"%"; R.appendChild(boy); st._boy=boy;
    if(A.front){ const fr=h(`<div class="sl-front"><img src="${A.front}" alt="" draggable="false"></div>`); fr.style.left=A.frontPos[0]+"%"; fr.style.bottom=A.frontPos[1]+"%"; fr.style.height=A.frontPos[2]+"%"; R.appendChild(fr); }
    if(A.steam) for(let i=0;i<3;i++){ const w=h(`<i class="sl-wisp"></i>`); w.style.left=(A.steam[0]-1.5)+"%"; w.style.top=A.steam[1]+"%"; w.style.animationDelay=(i*.85)+"s"; R.appendChild(w); } }
  else if(s.scene){ pic=h(`<img class="ng-bg ng-scene ${s.move||""}" src="${s.scene}" alt="" draggable="false">`); R.appendChild(pic);
    if(s.glow){ const g=h(`<i class="sl-glow"></i>`); g.style.left=s.glow[0]+"%"; g.style.top=s.glow[1]+"%"; if(s.glow[2]){ g.style.width=s.glow[2]+"cqw"; g.style.height=s.glow[2]+"cqw"; g.style.margin=(-s.glow[2]/2)+"cqw 0 0 "+(-s.glow[2]/2)+"cqw"; } R.appendChild(g); }
    (s.spark||[]).forEach(([x,y,i])=>{ const sp=h(`<i class="sl-spark"></i>`); sp.style.left=x+"%"; sp.style.top=y+"%"; sp.style.animationDelay=((i||0)*.9)+"s"; R.appendChild(sp); }); }
  else { bg(R,s.bg||ROOM); Z=layer(R,s.before);
    if(s.bg){ [[18,20,0],[82,18,1]].forEach(([x,y,i])=>{ const sp=h(`<i class="sl-spark"></i>`); sp.style.left=x+"%"; sp.style.top=y+"%"; sp.style.animationDelay=(i*.9)+"s"; R.appendChild(sp); }); } }
  top(R,s.line+" …"+SOON(s.word));
  const show=()=>{ acts(R,[]);
    if(s.slide){ const img=st._boy.firstChild;
      const fin="translate(-32cqw,38cqh) rotate(2deg) scale(1.2)";
      let slideAn=null; try{ slideAn=img.animate?img.animate([
        {transform:"translate(0,0) rotate(0deg) scale(1)",offset:0},
        {transform:"translate(-6cqw,8cqh) rotate(-6deg) scale(1.04)",offset:.2},
        {transform:"translate(-13cqw,18cqh) rotate(-9deg) scale(1.09)",offset:.45},
        {transform:"translate(-21cqw,28cqh) rotate(-7deg) scale(1.14)",offset:.68},
        {transform:"translate(-28cqw,36cqh) rotate(-3deg) scale(1.18)",offset:.88},
        {transform:fin,offset:1}
      ],{duration:1500,easing:"cubic-bezier(.5,.05,.8,.55)",fill:"forwards"}):null;
      if(slideAn) slideAn.onfinish=()=>{
        try{ if(img.animate) img.animate([{transform:fin},{transform:"translate(-32cqw,35cqh) rotate(2deg) scale(1.2)"},{transform:fin},{transform:"translate(-32cqw,37cqh) rotate(2deg) scale(1.2)"},{transform:fin}],{duration:480,easing:"ease-out"}); }catch(e){}
      };
      }catch(e){}
      for(let i=0;i<6;i++){ const w=h(`<i class="sl-wind"></i>`); w.style.cssText=`left:${52+i*3}%;top:${34+i*4}%;animation-delay:${i*.12}s`; R.appendChild(w); later(()=>w.remove(),1600); }
    }
    else if(s.animStep){ const A=s.animStep, img=st._boy.firstChild, dx=A.dx||2;
      const K={
        hop:[{transform:"translateY(0) rotate(0deg)"},{transform:"translateY(-3.5cqh) rotate(-2deg)",offset:.35},{transform:"translateY(0) rotate(1deg)",offset:.62},{transform:"translateY(-1.4cqh)",offset:.82},{transform:"translateY(0) rotate(0deg)"}],
        knock:[{transform:"translateX(0)"},{transform:`translateX(${dx}cqw)`,offset:.14},{transform:"translateX(0)",offset:.28},{transform:`translateX(${dx}cqw)`,offset:.42},{transform:"translateX(0)",offset:.56},{transform:`translateX(${dx}cqw)`,offset:.7},{transform:"translateX(0)"}],
        nod:[{transform:"rotate(0deg) translateY(0)"},{transform:"rotate(2.2deg) translateY(.9cqh)",offset:.25},{transform:"rotate(0deg) translateY(0)",offset:.5},{transform:"rotate(2.2deg) translateY(.9cqh)",offset:.75},{transform:"rotate(0deg) translateY(0)"}],
        bob:[{transform:"translateY(0)"},{transform:"translateY(-2.4cqh)",offset:.3},{transform:"translateY(0)",offset:.55},{transform:"translateY(-1.4cqh)",offset:.8},{transform:"translateY(0)"}],
        jump:[{transform:"translateY(0) rotate(0deg)"},{transform:"translateY(-6.5cqh) rotate(-3deg)",offset:.35},{transform:"translateY(0) rotate(1deg)",offset:.62},{transform:"translateY(-2.5cqh) rotate(-1deg)",offset:.82},{transform:"translateY(0) rotate(0deg)"}]
      };
      if(K[A.anim]&&img.animate){ try{ img.animate(K[A.anim],{duration:A.dur||950,easing:"ease-in-out"}); }catch(e){} }
      if(A.burst) for(let i=0;i<5;i++){ const sp=h(`<i class="sl-spark"></i>`); sp.style.cssText=`left:${A.burst[0]-4+i*2}%;top:${A.burst[1]-(i%2)*3}%;animation-delay:${i*.07}s`; R.appendChild(sp); later(()=>sp.remove(),1700); }
      if(A.rings) for(let i=0;i<3;i++){ const rg=h(`<i class="sl-ringp"></i>`); rg.style.cssText=`left:${A.rings[0]}%;top:${A.rings[1]}%;animation-delay:${i*.28}s`; R.appendChild(rg); later(()=>rg.remove(),2000); } }
    else if(!s.scene){ Z.remove(); Z=layer(R,s.after);
      if(s.bg) for(let i=0;i<5;i++){ const sp=h(`<i class="sl-spark"></i>`); sp.style.cssText=`left:${42+i*4}%;top:${72-(i%2)*5}%;animation-delay:${i*.07}s`; R.appendChild(sp); later(()=>sp.remove(),1700); } }
    else { pic.classList.remove("punch"); void pic.offsetWidth; pic.classList.add("punch"); }
    if(s.fx==="rain") for(let i=0;i<34;i++){ const d=h(`<i class="rn"></i>`); d.style.cssText=`left:${3+Math.random()*94}%;top:${4+Math.random()*42}%;animation-delay:${Math.random()}s`; R.appendChild(d); }
    if(s.fx==="bubbles") for(let i=0;i<26;i++){ const b=h(`<i class="pz-bub"></i>`); const sz=3+Math.random()*6; b.style.cssText=`left:${25+Math.random()*50}%;top:70%;width:${sz}cqw;height:${sz}cqw;--dx:${(Math.random()-.5)*30}cqw;--dy:${-20-Math.random()*38}cqh;animation-delay:${i*.09}s;opacity:0`; R.appendChild(b); }
    if(s.fx==="zzz") for(let k=0;k<3;k++){ const ZA=s.zzz||(s.animStep&&s.animStep.zzz)||[62,40]; R.appendChild(h(`<i class="ng-z" style="left:${ZA[0]+k*6}%;top:${ZA[1]-k*7}%;font-size:${5+k*2}cqw;animation-delay:${k*.6}s">z</i>`)); }
    if(/^(g_|h_)/.test(s.snd)) REAL(s.snd,s.ms); else SND[s.snd]();
    const high=()=>{ if(!s.scene) return; R.querySelectorAll(".ng-top").forEach(x=>x.remove()); const wd=R.querySelector(".ng-word"); wd.style.top="1.6%"; wd.style.fontSize="7.4cqw"; };
    word(R,s.word); top(R,s.line+" "+s.word); high();
    later(()=>{ word(R,s.word,true); top(R,"Теперь ты! Скажи: "+s.word); high(); acts(R,[["⭐ Попробовал!","pulse",()=>{ cheer(R,46); acts(R,[["Ещё раз","soft",()=>ngRender()],forward()]); }],["Ещё раз показать","soft",()=>ngRender()]]); },1800); };
  acts(R,[[st.p.btn,"pulse",show]]);
}

/* --- барабанчик --- */
function rDrum(st,s){
  const R=st.root; bg(R,BG("bg_room_drum_wide")); top(R,s.title);
  const bear=spr(R,{src:L("drum_ready"),x:s.img?40:50,b:16,h:66,c:"dr-bear"}), img=bear.firstChild;
  ["drum_left","drum_right","drum_joy","drum_both","drum_wait"].forEach(n=>new Image().src=L(n));
  if(s.img) R.appendChild(h(`<div class="dr-card"><img class="ng-pic" src="${s.img}" alt=""></div>`));
  const row=h(`<div class="dr-row">${s.syl.map(x=>x?`<i>${x}</i>`:`<i style="visibility:hidden;min-width:5cqw;padding:0"></i>`).join("")}</div>`); R.appendChild(row);
  const dd=row.querySelectorAll("i"); let playing=false;
  function play(){
    if(playing) return; playing=true; acts(R,[]); let side=0; const step=620;
    s.syl.forEach((x,i)=>later(()=>{ if(!x){ img.src=L("drum_ready"); return; } side^=1; img.src=L(side?"drum_left":"drum_right"); REAL("g_drum"); dd[i].classList.add("on"); bear.classList.remove("beat"); void bear.offsetWidth; bear.classList.add("beat"); { const br=bear.getBoundingClientRect(), fr=R.getBoundingClientRect(); const dx=(br.x+br.width*.38-fr.x)/fr.width*100, dy=(br.y+br.height*.74-fr.y)/fr.height*100;
      [0,150].forEach(dt=>later(()=>{ const ring=h('<i></i>'); ring.style.cssText=`position:absolute;left:${dx}%;top:${dy}%;width:5%;aspect-ratio:1;border:.45cqw solid rgba(255,170,60,.85);border-radius:50%;opacity:0;pointer-events:none;z-index:6`; R.appendChild(ring); const an=ring.animate([{transform:"translate(-50%,-50%) scale(.35)",opacity:.95},{transform:"translate(-50%,-50%) scale(2.6)",opacity:0}],{duration:750,easing:"ease-out",fill:"backwards"}); an.onfinish=()=>ring.remove();
        const nt=h('<i>♪</i>'); nt.style.cssText=`position:absolute;left:${dx+(Math.random()*6-3)}%;top:${dy-4}%;transform:translate(-50%,-50%);color:#e16d38;font-size:3.4cqw;font-weight:800;opacity:0;pointer-events:none;z-index:6`; R.appendChild(nt); const an2=nt.animate([{transform:"translate(-50%,-50%) translateY(0) rotate(0deg)",opacity:0},{transform:"translate(-50%,-80%) translateY(-3cqh) rotate(14deg)",opacity:1,offset:.3},{transform:"translate(-50%,-140%) translateY(-6cqh) rotate(28deg)",opacity:0}],{duration:1100,easing:"ease-out",fill:"backwards"}); an2.onfinish=()=>nt.remove(); },dt));
      img.animate([{transform:"translateY(0)"},{transform:"translateY(-2.2cqh) scale(1.02)",offset:.35},{transform:"translateY(0)"}],{duration:260,easing:"ease-out"}); } later(()=>dd[i].classList.remove("on"),420); },350+i*step));
    later(()=>{ playing=false; img.src=L("drum_wait"); top(R,"Теперь ты!"); acts(R,[["⭐ Получилось!","pulse",()=>{ img.src=L("drum_joy"); dd.forEach(d=>{ if(d.textContent) d.classList.add("on"); }); top(R,s.title+"!"); cheer(R,40); acts(R,[["🥁 Ещё раз","soft",()=>ngRender()],forward()]); }],["🥁 Послушать ещё","soft",()=>{ top(R,s.title); play(); }]]); },500+s.syl.length*step);
  }
  acts(R,[["🥁 Играй, мишка!","pulse",play]]);
}

/* --- договори словечко --- */
function rRhyme(st,s){
  const R=st.root; bg(R,s.place);
  R.appendChild(h(`<div class="rh-verse">${s.l1}<br>${s.l2} <span class="rh-gap">…</span><small class="rh-soon">Ребёнок договорит: «${s.ans}»</small></div>`));
  const hero=h(`<div class="rh-hero" style="bottom:${s.b===undefined?11:s.b}%;height:${s.h||52}%"><div class="rh-mv ${s.move}"><img src="${s.img}" alt="" draggable="false"${s.flip?' style="scale:-1 1"':''}></div></div>`); R.appendChild(hero);
  const playSnd=()=>{ if(muted||!s.snd) return; const a=new Audio("audio/"+s.snd+".mp3"); a.volume=.9; const pr=a.play(); if(pr&&pr.catch)pr.catch(()=>{}); };
  if(s.snd) later(playSnd, s.sndAt||2700);
  const heroPt=(fx,fy)=>{ const im=hero.querySelector("img"), r=im.getBoundingClientRect(), f=R.getBoundingClientRect(); return {x:(r.x+fx*r.width-f.x)/f.width*100, y:(r.y+fy*r.height-f.y)/f.height*100}; };
  const puffAt=(fx,fy,size,col,dx,dy,op,dur,ring)=>{
    const q=heroPt(fx,fy); const d=h('<i></i>');
    d.style.cssText=ring
      ? `position:absolute;left:${q.x}%;top:${q.y}%;width:${size}%;aspect-ratio:2.2;border:2px solid rgba(255,255,255,.85);border-radius:50%;opacity:0;pointer-events:none;z-index:5`
      : `position:absolute;left:${q.x}%;top:${q.y}%;width:${size}%;aspect-ratio:1;border-radius:50%;background:${col};opacity:0;pointer-events:none;filter:blur(1.5px);z-index:5`;
    R.appendChild(d);
    const an=d.animate([{transform:"translate(-50%,-50%) scale(.4)",opacity:0},{transform:`translate(calc(-50% - ${dx*0.35}cqw),calc(-50% + ${dy*0.35}cqh)) scale(1)`,opacity:op,offset:.25},{transform:`translate(calc(-50% - ${dx}cqw),calc(-50% + ${dy}cqh)) scale(${ring?1.7:1.9})`,opacity:0}],{duration:dur,easing:"ease-out",fill:"backwards"});
    an.onfinish=()=>d.remove();
  };
  if(s.move==="swim"||s.move==="hopin") every(()=>puffAt(.5,.97,4.5,"",3,0,.85,1150,true),520);
  if(s.snd==="cow"){ const du=every(()=>puffAt(.5,1,3,"#f5e7c8",5,1,.85,950),280); later(()=>clearInterval(du),2900); }
  if(s.snd==="car"){ const ex=every(()=>puffAt(.05,.92,3,"#aebfc7",7,-3,.8,900),150); later(()=>clearInterval(ex),2900); }
  let done=false;
  const open=()=>{ if(done) return; done=true; const g=R.querySelector(".rh-gap"); g.textContent=s.ans; g.classList.add("on"); R.querySelector(".rh-soon")?.remove(); const m=hero.firstChild; m.className="rh-mv party"; SND.pop(); playSnd(); acts(R,[]); later(()=>{ cheer(R,56); acts(R,[["Прочитать снова","soft",()=>ngRender()],forward()]); },900); };
  acts(R, s.snd?[["🔊 Послушать","soft",()=>playSnd()],["⭐ Договорили!","pulse",open]]:[["⭐ Договорили!","pulse",open]]);
}

/* --- первая фраза --- */
function rPhrase(st,s){
  const R=st.root; bg(R,BG("bg_room_phrase_wide"));
  const strip=h(`<div class="ph-strip"><div class="ph-slot"></div><div class="ph-slot"></div></div>`); R.appendChild(strip);
  let Z=layer(R,s.before), n=0;
  const cards=h(`<div class="ph-cards"></div>`); R.appendChild(cards);
  s.cards.forEach((c,i)=>{ const b=h(`<button type="button" class="ph-card" style="--i:${i}"><img src="${c.img}" alt=""><b>${c.t}</b></button>`); b.onclick=()=>{
    if(i!==n){ b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); fx("bad"); return; }
    const sl=strip.children[n]; sl.innerHTML=b.innerHTML; sl.classList.add("full"); b.classList.add("used"); SND.pop(); n++;
    if(n===2){ later(()=>{ cards.remove(); Z.remove(); Z=layer(R,s.after); { const els=Z.querySelectorAll(".ng-s");
        const puffAt=(el,fx,fy,size,col,dx,dy,op,dur)=>{ const r=el.getBoundingClientRect(), f=R.getBoundingClientRect(); const d=h('<i></i>'); d.style.cssText=`position:absolute;left:${(r.x+fx*r.width-f.x)/f.width*100}%;top:${(r.y+fy*r.height-f.y)/f.height*100}%;width:${size}%;aspect-ratio:1;border-radius:50%;background:${col};opacity:0;pointer-events:none;filter:blur(1px);z-index:6`; R.appendChild(d); const an=d.animate([{transform:"translate(-50%,-50%) scale(.5)",opacity:0},{transform:`translate(calc(-50% - ${dx*.35}cqw),calc(-50% + ${dy*.35}cqh)) scale(1)`,opacity:op,offset:.25},{transform:`translate(calc(-50% - ${dx}cqw),calc(-50% + ${dy}cqh)) scale(1.8)`,opacity:0}],{duration:dur,easing:"ease-out",fill:"backwards"}); an.onfinish=()=>d.remove(); };
        const sparkAt=(el,fx,fy)=>{ const r=el.getBoundingClientRect(), f=R.getBoundingClientRect(); const d=h('<i>★</i>'); d.style.cssText=`position:absolute;left:${(r.x+fx*r.width-f.x)/f.width*100}%;top:${(r.y+fy*r.height-f.y)/f.height*100}%;transform:translate(-50%,-50%);color:#ffb703;font-size:3.2cqw;opacity:0;pointer-events:none;z-index:6;text-shadow:0 0 1cqw rgba(255,183,3,.8)`; R.appendChild(d); const an=d.animate([{transform:"translate(-50%,-50%) scale(.4) rotate(0deg)",opacity:0},{transform:"translate(-50%,-75%) scale(1.25) rotate(45deg)",opacity:1,offset:.3},{transform:"translate(-50%,-125%) scale(.6) rotate(95deg)",opacity:0}],{duration:950,easing:"ease-out",fill:"backwards"}); an.onfinish=()=>d.remove(); };
        if(s.phrase.indexOf("налей")>=0){ const gl=els[0]; [0,260,520].forEach(t=>later(()=>puffAt(gl,.5,.04,2.4,"#ffb703",2,-2,.95,750),t)); }
        else if(s.phrase.indexOf("прыгай")>=0){ const bl=els[0]; const iv=every(()=>puffAt(bl,.5,1,4.5,"#f5e7c8",4,1,.85,800),620); later(()=>clearInterval(iv),2400); }
        else if(s.phrase.indexOf("иди")>=0){ const pp=els[0]; const iv=every(()=>puffAt(pp,.5,1,3.6,"#e8d9b8",4,1,.8,800),430); later(()=>clearInterval(iv),2200); }
        else { els.forEach((el,i)=>{ later(()=>sparkAt(el,.5,.06),200+i*260); }); } } if(s.fx==="zzz") for(let k=0;k<3;k++){ const z=h(`<div class="ng-word" style="left:${64+k*7}%;top:${48-k*8}%;font-size:${4+k*1.6}cqw;animation-delay:${k*.45}s">z</div>`); Z.appendChild(z); }
        [0,1].forEach(k=>later(()=>{ const x=strip.children[k]; x.classList.remove("full","say"); x.style.cssText="border:.5cqw solid #e8a34c;background:linear-gradient(160deg,rgba(255,244,220,.94),rgba(255,227,170,.9));box-shadow:0 1.2cqh 2.6cqh rgba(160,95,20,.38)"; void x.offsetWidth; x.classList.add("say"); SND.tick(); },500+k*700));
        later(()=>{ word(R,s.phrase,true); R.querySelector(".ng-word.pulse").style.top="26%"; R.querySelector(".ng-word.pulse").style.fontSize="5.5cqw"; cheer(R,55); acts(R,[["Ещё раз","soft",()=>ngRender()],forward()]); },1900); },700); } };
    cards.appendChild(b); });
}

const RENDER={imit:rImit,pause:rPause,edible:rEdible,same:rSame,word:rWord,peek:rPeek,where:rWhere,oi:rOi,drum:rDrum,rhyme:rRhyme,phrase:rPhrase};
function ngRender(){
  NG.stop(); const st=ST[cur]; if(!st) return; const p=st.p, s=p.steps[Math.max(1,sub)-1];
  st.root.innerHTML=""; RENDER[p.t](st,s);
}
NG.render=ngRender;

/* --- панель взрослого --- */
const HOW={
  imit:"Тёма показывает движение по кругу. 1) Сделайте его сами. 2) Скажите «делай так» и подождите. 3) Если не получается, мягко помогите руками ребёнка. 4) Нажмите «Получилось!» и похвалите.",
  pause:"1) Нажмите «Раз, два…» и считайте вслух. 2) Замолчите, смотрите на ребёнка и ждите 3–10 секунд. 3) Любой сигнал (взгляд, жест, звук, слово «три») принимайте сразу: нажимайте «Поехали!». 4) Если сигнала нет, скажите «три» сами и сыграйте ещё раз.",
  edible:"1) Назовите предмет и спросите: «Это едят?» 2) Подождите ответа: слово, «ням», кивок или жест. 3) Нажмите то, что ответил ребёнок.",
  same:"Ребёнок показывает картинку пальцем. Нажмите её сами или дайте нажать ему. Назовите, что нашли.",
  word:"1) Покажите, что случилось. 2) Подождите. 3) Нажмите «Что скажем?»: появится слово. 4) Когда ребёнок скажет слово, часть слова или покажет жестом, нажмите жёлтую кнопку: картинка изменится.",
  peek:"1) Спросите: «Кто там?» и подождите. 2) Нажмите «Ку-ку!». 3) Назовите героя и подождите, пока ребёнок попробует повторить.",
  where:"Пусть ребёнок покажет пальцем и скажет «там» или «тут». Нажмите выбранное место.",
  oi:"1) Прочитайте строчку вверху. 2) Нажмите кнопку и с выражением скажите слово. 3) Дайте ребёнку попробовать. Играя повторно, замолчите перед словом.",
  drum:"1) Нажмите «Играй, мишка!». 2) Повторите сами: ладошкой по столу и голосом. 3) Теперь ребёнок. Если трудно, держите его ладошку и играйте вместе.",
  rhyme:"Назовите героя, прочитайте стишок и остановитесь перед последним словом. Подождите. Когда ребёнок договорит или попробует, нажмите «Договорили!»: появится слово, а герой обрадуется.",
  phrase:"Нажимайте картинки по порядку слева направо, когда ребёнок покажет и назовёт каждую. Потом скажите фразу вместе, без паузы между словами."
};
const ASK={
  imit:s=>s.prep?[]:["Смотри на Тёму!","Делай так!","Молодец, ещё раз!"],
  pause:()=>["Раз… два…","(молчите и ждите)","Три! Поехали!"],
  edible:s=>["Что это?","Это едят?","Покажи, как мишка ест."],
  same:s=>["Что это?","Найди такой же.","Покажи пальчиком."],
  word:(s,p)=>["Что случилось?","Что скажем?","Скажи: «"+p.word+"»"],
  peek:s=>["Кто там?","Ку-ку!","Кто это?"],
  where:s=>["Где "+s.name+"?","Покажи пальчиком.","Там или тут?"],
  oi:s=>["Что делает?","Скажи вместе со мной.","А теперь сам!"],
  drum:s=>["Послушай!","Повтори за мишкой.","Скажи по слогам."],
  rhyme:s=>["Кто это?","Послушай стишок.","Договори словечко!"],
  phrase:s=>["Кто это или что это?","Что дальше?","Скажи всё вместе: «"+s.phrase+"»"]
};
NG.side=()=>{
  const p=PICS[cur], d=INFO[cur], s=p.steps[Math.max(1,sub)-1];
  let t=`<h3>Отрабатываем</h3><p class="skill">${d.skill}</p>`;
  if(p.steps.length>1) t+=`<span class="chip where">Задание ${Math.max(1,sub)} из ${p.steps.length}</span>`;
  const note=s.adult||p.adult;
  if(note) t+=`<div class="tip"><b>Сейчас</b>${note}</div>`;
  t+=`<div class="tip"><b>Как играть</b>${HOW[p.t]}</div>`;
  const q=ASK[p.t](s,p);
  if(q.length) t+=`<div class="ask">Что говорить</div>`+q.map((x,k)=>`<button class="q" data-k="ng:${cur}:${sub}:${k}"><b>${k+1}</b><span>${x}</span></button>`).join("");
  t+=`<button class="zbtn" id="ngAgain">🔁 Задание заново</button>`;
  if(["imit","drum","oi"].includes(p.t)) t+=`<details class="cred"><summary>Авторы звуков</summary><div id="ngCred">Загрузка…</div></details>`;
  $("side").innerHTML=t;
  const cr=$("side").querySelector(".cred"); if(cr) cr.addEventListener("toggle",()=>{ fetch("audio/credits.json").then(r=>r.json()).then(j=>{ const box=$("ngCred"); if(box) box.innerHTML=j.filter(c=>CRED[c.key]).map(c=>`<div>${CRED[c.key]}: <a href="${c.page}" target="_blank" rel="noopener">${c.file}</a>, ${c.license}${c.artist?`, ${c.artist}`:""}</div>`).join("")+`<div style="margin-top:6px">Источники: Wikimedia Commons, Mixkit. Фрагменты обрезаны.</div>`; }).catch(()=>{}); });
  $("ngAgain").onclick=()=>{ ngRender(); SFX.all(); };
  $("side").querySelectorAll(".q").forEach(b=>b.onclick=()=>{ b.classList.toggle("done"); SFX.panel(); });
  $("side").scrollTop=0;
};
})();
