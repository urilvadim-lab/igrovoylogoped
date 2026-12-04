/* Набор игры «Котёнок-шалун» (где что лежит), l=43: локации, мебель, предметы, 20 заданий. Механика в gk.js.
   Слова и задания должна проверить Александра. Праздничную комнату после 14.01 можно заменить, поменяв только LOC.ny. */
(function(){
const G=n=>"assets/gk/"+n+".webp", M=k=>"assets/sprite_m_"+k+"_1.png";
/* места: x, y - точка опоры в долях картинки мебели (y сверху); loc - «где», put - «куда» */
const P=(x,y,loc,put)=>({x,y,loc,put}), NEAR=(loc,put)=>({near:true,y:1,loc,put});
/* h - высота в % кадра, asp - ширина/высота картинки, front - с какой доли высоты начинается передняя стенка (для «в») */
const FURN={
  sofa:{img:G("sofa"),h:46,asp:1.247,places:{on:P(.5,.53,"на диване","на диван"),under:P(.5,1,"под диваном","под диван"),near:NEAR("около дивана","около дивана")}},
  tree:{img:"assets/ny/ny_tree.webp",h:60,asp:.712,places:{under:P(.5,.99,"под ёлкой","под ёлку"),near:NEAR("около ёлки","около ёлки")}},
  box:{img:G("box"),h:30,asp:1.267,front:.37,places:{in:P(.5,.43,"в коробке","в коробку"),near:NEAR("около коробки","около коробки")}},
  bed:{img:G("bed"),h:44,asp:1.34,places:{on:P(.62,.36,"на кровати","на кровать"),under:P(.54,.99,"под кроватью","под кровать")}},
  chair:{img:M("chair"),h:46,asp:.645,places:{on:P(.5,.56,"на стуле","на стул"),under:P(.5,.99,"под стулом","под стул")}},
  table:{img:M("table"),h:37,asp:1.389,places:{on:P(.5,.19,"на столе","на стол"),under:P(.5,.98,"под столом","под стол")}},
  bench:{img:G("bench"),h:46,asp:1.306,places:{on:P(.5,.6,"на скамейке","на скамейку"),under:P(.5,.99,"под скамейкой","под скамейку")}},
  basket:{img:G("basket"),h:28,asp:1.344,front:.4,places:{in:P(.5,.47,"в корзине","в корзину"),near:NEAR("около корзины","около корзины")}}
};
/* w - ширина одного предмета в % кадра; one, many - «где кто»; acc1 - «положи кого» в единственном числе */
const O=(img,w,asp,one,many,acc1)=>({img,w,asp,one,many,acc1:acc1||one});
const OBJ={
  pencil:O(M("pencil"),9,3.8,"карандаш","карандаши"),
  ball:O(M("ball"),5,1,"мяч","мячи"),
  doll:O(M("doll"),5.8,.77,"кукла","куклы","куклу"),
  apple:O(M("apple"),5,.89,"яблоко","яблоки"),
  bauble:O("assets/ny_room/ny_ball_red.webp",4.2,.76,"шарик","шарики"),
  gift:O("assets/ny_room/ny_gift_red.webp",5,.92,"подарок","подарки"),
  candy:O("assets/om/candy.webp",6.4,1.92,"конфета","конфеты","конфету"),
  car:O("assets/lib/car.webp",6.8,1.45,"машинка","машинки","машинку")
};
const LOC={ny:{name:"Новогодняя комната",bg:"img/new/bg_ny_room.jpg"},room:{name:"Детская",bg:"img/new/bg_gk_room.jpg"},lawn:{name:"Во дворе",bg:"img/new/bg_lawn.jpg"}};
/* c("мяч",много,номер мебели,место) - кучка предметов в кадре */
const c=(o,many,f,at)=>({o,many:!!many,f,at});
const FIND=(loc,furn,items,ok)=>({kind:"find",loc,furn,items,ok});
const SAY=(loc,furn,items,ask)=>({kind:"say",loc,furn,items,ask});                              /* ask: с какой кучки начать */
const MOVE=(loc,furn,items,cat)=>({kind:"say",loc,furn,items,ask:0,cat});                        /* cat: куда котёнок потом переставит первую кучку [мебель, место] */
/* Котёнок Шкода: в каждом задании своя поза и место [поза, x центра в %, низ в %, высота в %]; картинки assets/gk/cat_<поза>.webp */
const CAT=[
  ["peek",90,0,24],["lie",17,17,22],["hat",50,17,29],["stretch",51,16,23],["peek",91,0,23],["back",50,15,24],
  ["peek",28,65.5,17],["sleep",50,19,17],["pounce",50,20,23],["sit",50,19,27],["sit",72,64,19],["stretch",50,18,23],
  ["pounce",50,20,22],["lie",28,64,17],
  ["hat",50,22,27],["peek",72,66,17],["sleep",33,48,16],["lie",28,50.5,18],["sit",50,21,27],["sleep",28,39.5,17]
];
window.GK_SET={
  name:"Котёнок-шалун",
  title:"Развитие речи: котёнок-шалун, где что лежит?",
  aim:"своя фраза с одним и многими предметами и предлогами «на», «под», «в», «около»",
  plan:[["Один и много","«Что в кружке? И где?» - «Куклы под кроватью»"],["Что и где","Разные предметы, а иногда котёнок всё переставляет"]],
  furn:FURN,obj:OBJ,loc:LOC,cat:CAT,
  tasks:[
    FIND("ny",["sofa"],[c("pencil",1,0,"on"),c("pencil",0,0,"under")],1),
    FIND("ny",["sofa"],[c("ball",0,0,"under"),c("ball",1,0,"near"),c("ball",1,0,"on")],1),
    FIND("ny",["box","tree"],[c("gift",0,0,"in"),c("gift",1,1,"under"),c("gift",0,1,"near")],1),
    FIND("room",["bed","chair"],[c("doll",1,0,"on"),c("doll",1,0,"under"),c("doll",0,1,"on")],1),
    FIND("room",["table","box"],[c("apple",1,0,"on"),c("apple",0,1,"in"),c("apple",1,0,"under")],1),
    FIND("lawn",["bench","basket"],[c("ball",1,1,"in"),c("ball",0,0,"on"),c("ball",1,0,"under")],1),
    SAY("ny",["sofa","tree"],[c("bauble",1,1,"under"),c("ball",0,0,"under")],0),
    SAY("ny",["sofa","tree"],[c("gift",0,0,"on"),c("candy",1,1,"under")],0),
    MOVE("ny",["box","sofa"],[c("candy",1,0,"in"),c("ball",0,1,"on")],[1,"under"]),
    SAY("room",["bed","chair"],[c("doll",0,1,"on"),c("ball",1,0,"on")],0),
    SAY("room",["bed","chair"],[c("car",1,0,"under"),c("apple",0,1,"on")],0),
    SAY("room",["table","box"],[c("pencil",1,0,"on"),c("doll",0,1,"in")],0),
    MOVE("lawn",["bench","basket"],[c("apple",1,1,"in"),c("car",0,0,"under")],[0,"on"]),
    SAY("lawn",["bench","basket"],[c("ball",0,0,"under"),c("candy",1,0,"on")],0),
    SAY("ny",["sofa","tree"],[c("bauble",1,1,"under"),c("gift",0,0,"on")],0),
    SAY("ny",["box","sofa"],[c("candy",0,0,"in"),c("pencil",1,1,"under")],0),
    SAY("room",["bed","chair"],[c("car",1,0,"under"),c("doll",1,1,"on")],1),
    SAY("room",["table","box"],[c("apple",0,0,"under"),c("ball",1,1,"in")],0),
    SAY("lawn",["bench","basket"],[c("doll",0,0,"on"),c("apple",1,1,"in")],0),
    SAY("lawn",["bench","basket"],[c("car",1,0,"under"),c("candy",1,1,"near")],0)
  ]
};
})();
