/* «Кто это? Что это?» — данные раундов (порядок в игре случайный при каждом запуске). */
window.KTO_SET = {
  name: "Кто это? Что это?",
  title: "Кто это? Что это?",
  aim: "Различение вопросов «кто» (живые) и «что» (неживые) и ответ целой фразой: «Это кто! Это кошка. Она живая» / «Это что! Это мяч. Он не живой».",
  background: "img/new/bg_kto_chto.jpg",
  /* показ: кошка — живая (уходит вправо на луг), мяч — неживой (влево на полку); Миша отвечает, Мишка хвалит и «нажимает» кнопку стороны */
  demoCat: {name:"кошка", kind:"who", img:"assets/an_cat.png", cw:13.5, cy:88, hw:5.4, hx:72, hy:56.5, homeX:64, homeY:49},
  demoBall: {name:"мяч", kind:"what", img:"assets/lib/var_ball.webp", cw:16, cy:90, hw:9.5, hx:18.5, hy:82},
  /* 10 раундов ребёнка: 5 живых, 5 неживых; cw — ширина в центре (%), cy — земля в центре (%),
     hw/hx/hy — дом (ширина, центр x, земля y, %); move — как уходит домой */
  rounds: [
    {name:"собака",  kind:"who",  img:"assets/an_dog.png",              cw:13.5, cy:88, hw:6,    hx:70,   hy:55, move:"hop",       sfx:"dog",   extraAsk:"Кто это? Что он делает? Как говорит?", extraAns:"Это собака. Сидит, виляет хвостом. — Гав!"},
    {name:"машинка", kind:"what", img:"assets/an_car.png",              cw:22,   cy:89, hw:10.5, hx:11,   hy:40, move:"glide",     sfx:"car"},
    {name:"снегирь", kind:"who",  img:"assets/oy_smotri/bird.webp",     cw:17,   cy:88, hw:6.5,  hx:85,   hy:38, move:"fly",       extraAsk:"Кто это? Что он делает?", extraAns:"Это снегирь. Сидит на дереве и клюёт зёрнышки."},
    {name:"кубик",   kind:"what", img:"assets/om/cube.webp",            cw:16,   cy:89, hw:8,    hx:8,    hy:51, move:"glide",     sfx:"drop"},
    {name:"утка",    kind:"who",  img:"assets/an_duck.png",             cw:12.5, cy:88, hw:6,    hx:76,   hy:56, move:"hop", pond:true, sfx:"duck", extraAsk:"Кто это? Что он делает? Как говорит?", extraAns:"Это утка. Плавает у пруда. — Кря-кря!"},
    {name:"книжка",  kind:"what", img:"assets/sp/book.webp",            cw:18,   cy:89, hw:9,    hx:13,   hy:26, move:"glide",     sfx:"slide"},
    {name:"зайчик",  kind:"who",  img:"assets/oy_smotri/rabbit.webp",   cw:11.5, cy:88, hw:5.8,  hx:80,   hy:67, move:"hopbig",    sfx:"jump",  extraAsk:"Кто это? Что он делает?", extraAns:"Это зайчик. Скачет по лугу."},
    {name:"яблоко",  kind:"what", img:"assets/lib/food_apple.webp",     cw:15,   cy:89, hw:7.5,  hx:15,   hy:64, move:"rollsmall", sfx:"drop"},
    {name:"лошадка", kind:"who",  img:"assets/an_horse.png",            cw:14.5, cy:88, hw:6.5,  hx:81,   hy:52, move:"hop",       sfx:"horse", extraAsk:"Кто это? Что он делает?", extraAns:"Это лошадка. Стоит и машет хвостом."},
    {name:"зонтик",  kind:"what", img:"assets/lib/no_umbrella.webp",    cw:8.5,  cy:88, hw:5,    hx:19.5, hy:64, move:"glide",     sfx:"slide"}
  ],
  whatAns: {
    "машинка":"Это машинка. Красная, с колёсами.",
    "кубик":"Это кубик. Яркий, с гранями.",
    "книжка":"Это книжка. С картинками.",
    "яблоко":"Это яблоко. Красное, круглое.",
    "зонтик":"Это зонтик. Закрытый, с ручкой."
  }
};
