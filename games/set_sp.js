/* Набор игры «Составь предложение» (кто + что делает + что), l=45. Механика в sp.js.
   Слова и подбор картинок должна проверить Александра. */
(function(){
const A=n=>"assets/sp/"+n+".webp", L=n=>"assets/lib/"+n+".webp", OM=n=>"assets/om/"+n+".webp", M=k=>"assets/sprite_m_"+k+"_1.png";
/* Кто. asp - ширина/высота картинки, hand и mouth - точки в долях картинки (x слева, y сверху), kid - ребёнок (ниже ростом) */
const WHO={
  mama:{n:"мама",img:A("mama_s"),asp:0.344,hand:[.5,0.45],mouth:[.5,0.22]},
  papa:{n:"папа",img:A("papa_s"),asp:0.377,hand:[.5,0.44],mouth:[.5,0.2]},
  babushka:{n:"бабушка",img:A("babushka_s"),asp:0.398,hand:[.5,0.46],mouth:[.5,0.23]},
  dedushka:{n:"дедушка",img:A("dedushka_s"),asp:0.397,hand:[.5,0.44],mouth:[.5,0.19]},
  brat:{n:"брат",img:A("brat_s"),asp:0.291,hand:[.5,0.48],mouth:[.5,0.24],kid:true},
  sestra:{n:"сестра",img:A("sestra_s"),asp:0.423,hand:[.5,0.47],mouth:[.5,0.2],kid:true},
  tetya:{n:"тётя",img:A("tetya_s"),asp:0.337,hand:[.5,0.46],mouth:[.5,0.21]},
  dyadya:{n:"дядя",img:A("dyadya_s"),asp:0.325,hand:[.5,0.45],mouth:[.5,0.19]}
};
/* Что: w - как говорим после глагола, s - слогов, h - высота в кадре (% высоты), big - стоит на полу, many - нарисовать несколько штук */
const O=(img,w,s,h,x)=>Object.assign({img,w,s,h:Math.round(h*1.4)},x||{});   /* 1.4 - общий масштаб предметов в сцене */
const OBJ={
  juice:O(L("glass_full"),"сок",1,15), tea:O(A("tea"),"чай",1,12), water:O(A("water"),"воду",2,15), compote:O(A("compote"),"компот",2,15),
  milk:O(A("milk"),"молоко",3,18), cocoa:O(A("cocoa"),"какао",3,13),
  soup:O(A("soup"),"суп",1,13,{bowl:1}), cheese:O(L("food_cheese"),"сыр",1,11), porridge:O(A("porridge"),"кашу",2,13,{bowl:1}), banana:O(L("food_banana"),"банан",2,12),
  apple:O(L("food_apple"),"яблоко",3,11), cutlet:O(A("cutlets"),"котлету",3,11,{bowl:1}), cookie:O(L("food_cookie"),"печенье",3,10),
  table:O(M("table"),"стол",1,30,{big:1}), cup:O(A("tea"),"чашку",2,12), window:O(OM("window"),"окно",2,34,{big:1,wall:1}), plate:O(OM("plate"),"тарелку",3,9),
  car:O(L("car"),"машину",3,20,{big:1}), toycar:O(L("car"),"машинку",3,14,{big:1}),
  bread:O(L("food_bread"),"хлеб",1,12), watermelon:O(A("watermelon"),"арбуз",2,16), lemon:O(A("lemon"),"лимон",2,10), carrot:O(L("food_carrot"),"морковку",3,14),
  cabbage:O(A("cabbage"),"капусту",3,15), borscht:O(A("borscht"),"борщ",1,13,{bowl:1}), potato:O(A("potato"),"картошку",3,12), dumplings:O(A("dumplings"),"пельмени",3,11,{bowl:1}),
  scarf:O(A("scarf"),"шарф",1,13), dress:O(A("dress"),"платье",2,20), trousers:O(A("trousers"),"брюки",2,20), shirt:O(A("shirt"),"рубашку",3,17), tshirt:O(A("tshirt"),"футболку",3,16),
  onion:O(A("onion"),"лук",1,11), shoes:O(A("shoes"),"туфли",2,11), orange:O(A("orange"),"апельсин",3,11),
  hens:O(A("hen"),"кур",1,15,{big:1,many:3,pet:1}), cat:O(A("cat"),"кота",2,20,{big:1,pet:1}), bird:O(A("bird"),"птичку",2,12,{big:1,pet:1}),
  dog:O(A("dog"),"собаку",3,22,{big:1,pet:1}), baby:O(A("baby"),"малыша",3,22,{big:1,pet:1}),
  cake:O(A("cake"),"торт",1,14), chair:O(M("chair"),"стул",1,30,{big:1}), bag:O(OM("bag"),"сумку",2,15), box:O(L("box_closed"),"коробку",3,17), basket:O(L("basket"),"корзину",3,15),
  book:O(A("book"),"книгу",2,13), tale:O(A("tale"),"сказку",2,14), magazine:O(A("magazine"),"журнал",2,14), letter:O(A("letter"),"письмо",2,10),
  newspaper:O(A("newspaper"),"газету",3,14), card:O(A("card"),"открытку",3,13),
  house:O(OM("house"),"дом",1,14), ball:O(A("ball"),"мяч",1,11), flower:O(OM("flower"),"цветок",2,14), sun:O(A("sun"),"солнце",2,13), pdog:O(A("dog"),"собаку",3,14),
  socks:O(A("socks"),"носки",2,12), stroller:O(A("stroller"),"коляску",3,24,{big:1}), barrow:O(A("barrow"),"тачку",2,18,{big:1}),
  salad:O(A("salad"),"салат",2,11,{bowl:1}), pancakes:O(A("pancakes"),"блины",2,11,{bowl:1,pan:1}), cutlets:O(A("cutlets"),"котлеты",3,11,{bowl:1,pan:1}),
  rball:O(A("ball"),"мяч",1,11,{big:1,roll:1}),
  doll:O(M("doll"),"куклу",2,14), bear:O(L("bear_calm"),"мишку",2,14), bunny:O("assets/sprite_rabbit.png","зайку",2,14), puppy:O(A("dog"),"собачку",3,14),
  pear:O(OM("pear"),"грушу",2,11), knifeo:O(A("knife"),"нож",1,12), spoono:O(OM("spoon"),"ложку",2,11), poto:O(A("pot"),"кастрюлю",3,13)
};
/* Что делает: n - слово, s - слогов, img - картинка-действие, a - анимация, room - фон, o - предметы по слогам [1, 2, 3] */
const V={
  drink:{n:"пьёт",s:1,a:"drink",p:"mouth",room:"k",o:[["juice","tea"],["water","compote"],["milk","cocoa"]]},
  eat:{n:"ест",s:1,a:"eat",p:"mouth",room:"k",o:[["cheese","bread"],["banana","pear"],["apple","cookie"]]},
  wash:{n:"моет",s:2,a:"wash",p:"rub",room:"k",o:[["knifeo"],["cup","spoono"],["plate","poto"]]},
  cut:{n:"режет",s:2,a:"cut",p:"table",room:"k",o:[["bread","cheese"],["watermelon","lemon"],["carrot","cabbage"]]},
  boil:{n:"варит",s:2,a:"boil",p:"table",room:"k",o:[["soup","borscht"],["porridge","compote"],["potato","dumplings"]]},
  iron:{n:"гладит",s:2,a:"iron",p:"table",room:"r",o:[["scarf"],["dress","trousers"],["shirt","tshirt"]]},
  peel:{n:"чистит",s:2,a:"peel",p:"rub",room:"k",o:[["onion"],["shoes"],["potato","orange","carrot"]]},
  feed:{n:"кормит",s:2,a:"feed",p:"squat",room:"r",o:[["hens"],["cat","bird"],["dog","baby"]]},
  carry:{n:"несёт",s:2,a:"carry",p:"walk",room:"r",o:[["cake","chair"],["bag","watermelon"],["box","basket"]]},
  read:{n:"читает",s:3,a:"read",p:"mouth",room:"r",o:[[],["book","tale","magazine","letter"],["newspaper","card"]]},
  draw:{n:"рисует",s:3,a:"draw",p:"table",room:"r",o:[["house","ball"],["flower","sun"],["toycar","pdog"]]},
  launder:{n:"стирает",s:3,a:"launder",p:"squat",room:"r",o:[["scarf"],["socks","dress"],["shirt","tshirt"]]},
  roll:{n:"катает",s:3,a:"roll",p:"walk",room:"r",o:[["rball"],["barrow"],["toycar","stroller"]]},
  bathe:{n:"купает",s:3,a:"bathe",room:"r",o:[[],["doll","bear","bunny"],["baby","puppy"]]}
};
Object.keys(V).forEach(k=>V[k].img=A("v_"+k));
const ROOM={k:"img/new/bg_sp_kitchen.jpg",r:"img/new/bg_sp_room.jpg"};
/* предметы-помощники для анимаций */
const TOOL={knife:A("knife"),board:A("board"),pot:A("pot"),pan:A("pan"),iron:A("iron_t"),basin:A("basin"),sponge:A("sponge"),peeler:A("peeler"),petbowl:A("petbowl"),grain:A("grain"),crayon:A("crayon"),easel:A("easel"),ladle:A("ladle"),spoon:OM("spoon"),table:M("table")};
/* позы героев: 5 движений по 2 кадра, точки предмета (o: x,y,w,h) и кулака (t: x,y) в долях картинки; заполняет images\sp\poses.py */
const POSE=window.SP_POSE||{};
const T=(who,verb)=>({who,verb});
window.SP_SET={
  name:"Составь предложение",
  title:"Слоги и первые слова: составь предложение",
  aim:"фраза из трёх слов: кто, что делает и что",
  plan:[["Действие в 1 слог","Мама пьёт сок, папа ест хлеб"],["Действие в 2 слога","Моет, режет, варит, гладит, чистит, кормит, несёт"],["Действие в 3 слога","Читает, рисует, стирает, катает, купает"]],
  who:WHO,obj:OBJ,verb:V,room:ROOM,tool:TOOL,pose:POSE,
  tasks:[
    T("mama","drink"),T("papa","eat"),
    T("babushka","wash"),T("papa","cut"),T("mama","boil"),T("tetya","iron"),T("dedushka","peel"),T("sestra","feed"),T("dyadya","carry"),
    T("dedushka","read"),T("brat","draw"),T("babushka","launder"),T("sestra","roll"),T("mama","bathe")
  ]
};
})();
