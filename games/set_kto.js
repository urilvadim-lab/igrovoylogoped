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
    {name:"собака",  kind:"who",  img:"assets/an_dog.png",              cw:13.5, cy:88, hw:6, hx:69, hy:55, move:"hop",       sfx:"dog",   extraAsk:"Кто это? Что он делает? Как говорит?", extraAns:"Это собака. Сидит, виляет хвостом. — Гав!"},
    {name:"машинка", kind:"what", img:"assets/an_car.png",              cw:22,   cy:89, hw:10.5, hx:11,   hy:40, move:"glide",     sfx:"car"},
    {name:"снегирь", kind:"who",  img:"assets/oy_smotri/bird.webp",     cw:17,   cy:88, hw:6.5, hx:92, hy:35, move:"fly",       extraAsk:"Кто это? Что он делает?", extraAns:"Это снегирь. Сидит на дереве и клюёт зёрнышки."},
    {name:"кубик",   kind:"what", img:"assets/om/cube.webp",            cw:16,   cy:89, hw:8,    hx:8,    hy:51, move:"glide",     sfx:"drop"},
    {name:"утка",    kind:"who",  img:"assets/an_duck.png",             cw:12.5, cy:88, hw:5.5, hx:85, hy:50, move:"hop", pond:true, sfx:"duck", extraAsk:"Кто это? Что он делает? Как говорит?", extraAns:"Это утка. Плавает у пруда. — Кря-кря!"},
    {name:"книжка",  kind:"what", img:"assets/sp/book.webp",            cw:18,   cy:89, hw:9,    hx:13,   hy:26, move:"glide",     sfx:"slide"},
    {name:"зайчик",  kind:"who",  img:"assets/oy_smotri/rabbit.webp",   cw:11.5, cy:88, hw:5.8, hx:74, hy:72, move:"hopbig",    sfx:"jump",  extraAsk:"Кто это? Что он делает?", extraAns:"Это зайчик. Скачет по лугу."},
    {name:"яблоко",  kind:"what", img:"assets/lib/food_apple.webp",     cw:15,   cy:89, hw:7, hx:10, hy:65, move:"rollsmall", sfx:"drop"},
    {name:"лошадка", kind:"who",  img:"assets/an_horse.png",            cw:14.5, cy:88, hw:6.5, hx:77, hy:51, move:"hop",       sfx:"horse", extraAsk:"Кто это? Что он делает?", extraAns:"Это лошадка. Стоит и машет хвостом."},
    {name:"зонтик",  kind:"what", img:"assets/lib/no_umbrella.webp",    cw:8.5,  cy:88, hw:4.6, hx:18, hy:64, move:"glide",     sfx:"slide"}
  ],
  whatAns: {
    "машинка":"Это машинка. Красная, с колёсами.",
    "кубик":"Это кубик. Яркий, с гранями.",
    "книжка":"Это книжка. С картинками.",
    "яблоко":"Это яблоко. Красное, круглое.",
    "зонтик":"Это зонтик. Закрытый, с ручкой."
  },
  chapters: [
  {id: "home", name: "Дома", bg: "img/new/bg_kto_home.webp", host: "cat", intro: "cat_intro_home.mp3", introText: "Давай играть дома!", rounds: [
    {key: "man", name: "мужчина", kind: "who", img: "assets/kto2/item_man.webp", cw: 12, cy: 88, hx: 56, hy: 59, hw: 8.5, move: "hop", voice: "boy2_man.mp3", modelText: "Это мужчина. Он живой.", extraAsk: "Кто это? Что он делает?", extraAns: "Это мужчина. Он ходит, говорит, работает."},
    {key: "tv", name: "телевизор", kind: "what", img: "assets/kto2/item_tv.webp", cw: 24, cy: 89, hx: 33.5, hy: 58, hw: 13, move: "glide", voice: "boy2_tv.mp3", modelText: "Это телевизор. Он неживой."},
    {key: "woman", name: "женщина", kind: "who", img: "assets/kto2/item_woman.webp", cw: 12.5, cy: 88, hx: 65.5, hy: 59, hw: 9, move: "hop", voice: "boy2_woman.mp3", modelText: "Это женщина. Она живая.", extraAsk: "Кто это? Что она делает?", extraAns: "Это женщина. Она ходит, говорит, работает."},
    {key: "lamp", name: "лампа", kind: "what", img: "assets/kto2/item_lamp.webp", cw: 12, cy: 88, hx: 7, hy: 38, hw: 4.7, move: "glide", voice: "boy2_lamp.mp3", modelText: "Это лампа. Она неживая."},
    {key: "fish", name: "рыбка", kind: "who", img: "assets/kto2/item_fish.webp", cw: 13, cy: 88, hx: 89, hy: 41.6, hw: 7.4, move: "glide", voice: "boy2_fish.mp3", modelText: "Это рыбка. Она живая.", extraAsk: "Кто это? Что она делает?", extraAns: "Это рыбка. Она плавает в воде."},
    {key: "chair", name: "стул", kind: "what", img: "assets/kto2/item_chair.webp", cw: 15, cy: 88, hx: 22, hy: 95, hw: 13, move: "glide", voice: "boy2_chair.mp3", modelText: "Это стул. Он неживой."},
    {key: "girl", name: "девочка", kind: "who", img: "assets/kto2/item_girl.webp", cw: 10.5, cy: 88, hx: 74, hy: 58, hw: 8.5, move: "hop", voice: "boy2_girl.mp3", modelText: "Это девочка. Она живая.", extraAsk: "Кто это? Что она делает?", extraAns: "Это девочка. Она играет и говорит."},
    {key: "bicycle", name: "велосипед", kind: "what", img: "assets/kto2/item_bicycle.webp", cw: 22, cy: 89, hx: 12, hy: 79, hw: 20, move: "glide", voice: "boy2_bicycle.mp3", modelText: "Это велосипед. Он неживой."},
    {key: "flower", name: "цветок", kind: "who", img: "assets/kto2/item_flower.webp", cw: 9, cy: 88, hx: 34, hy: 82, hw: 6.8, move: "hop", voice: "boy2_flower.mp3", modelText: "Это цветок. Он живой.", extraAsk: "Кто это? Что он делает?", extraAns: "Это цветок. Он растёт."},
    {key: "telephone", name: "телефон", kind: "what", img: "assets/kto2/item_telephone.webp", cw: 6, cy: 88, hx: 16, hy: 38.3, hw: 4, move: "glide", voice: "boy2_telephone.mp3", modelText: "Это телефон. Он неживой."}
  ]},
  {id: "ocean", name: "Океан", bg: "img/new/bg_kto_ocean.webp", host: "bear", intro: "bear_ocean_intro.mp3", introText: "Давай играть в океане!", rounds: [
    {key: "fish2", name: "рыба", kind: "who", img: "assets/kto2/item_fish2.webp", cw: 13, cy: 88, hx: 58, hy: 36, hw: 9, move: "swim", voice: "boy2_fish2.mp3", modelText: "Это рыба. Она живая.", extraAsk: "Кто это? Что она делает?", extraAns: "Это рыба. Она плавает."},
    {key: "mask", name: "маска", kind: "what", img: "assets/kto2/item_mask.webp", cw: 11, cy: 89, hx: 8, hy: 65, hw: 7, move: "glide", voice: "boy2_mask.mp3", modelText: "Это маска. Она неживая."},
    {key: "crab", name: "краб", kind: "who", img: "assets/kto2/item_crab.webp", cw: 13, cy: 88, hx: 72, hy: 81, hw: 9, move: "hop", voice: "boy2_crab.mp3", modelText: "Это краб. Он живой.", extraAsk: "Кто это? Что он делает?", extraAns: "Это краб. Он ползает по дну."},
    {key: "fins", name: "ласты", kind: "what", img: "assets/kto2/item_fins.webp", cw: 12, cy: 89, hx: 16, hy: 67, hw: 7, move: "glide", voice: "boy2_fins.mp3", modelText: "Это ласты. Они неживые."},
    {key: "turtle", name: "черепаха", kind: "who", img: "assets/kto2/item_turtle.webp", cw: 15, cy: 88, hx: 70, hy: 30, hw: 10, move: "swim", voice: "boy2_turtle.mp3", modelText: "Это черепаха. Она живая.", extraAsk: "Кто это? Что она делает?", extraAns: "Это черепаха. Она плавает и ползает."},
    {key: "torch", name: "фонарь", kind: "what", img: "assets/kto2/item_torch.webp", cw: 11, cy: 89, hx: 25, hy: 63, hw: 7, move: "glide", voice: "boy2_torch.mp3", modelText: "Это фонарь. Он неживой."},
    {key: "octopus", name: "осьминог", kind: "who", img: "assets/kto2/item_octopus.webp", cw: 14, cy: 88, hx: 68, hy: 54, hw: 10, move: "swim", voice: "boy2_octopus.mp3", modelText: "Это осьминог. Он живой.", extraAsk: "Кто это? Что он делает?", extraAns: "Это осьминог. Он плавает."},
    {key: "bucket2", name: "ведёрко", kind: "what", img: "assets/kto2/item_bucket2.webp", cw: 12, cy: 89, hx: 7, hy: 89, hw: 8.5, move: "glide", voice: "boy2_bucket2.mp3", modelText: "Это ведёрко. Оно неживое."},
    {key: "starfish", name: "звезда", kind: "who", img: "assets/kto2/item_starfish.webp", cw: 15, cy: 88, hx: 62, hy: 90, hw: 7.6, move: "glide", voice: "boy2_starfish.mp3", modelText: "Это звезда. Она живая.", extraAsk: "Кто это? Что она делает?", extraAns: "Это звезда. Она лежит на песке."},
    {key: "anchor", name: "якорь", kind: "what", img: "assets/kto2/item_anchor.webp", cw: 12, cy: 89, hx: 28, hy: 89, hw: 8, move: "glide", voice: "boy2_anchor.mp3", modelText: "Это якорь. Он неживой."}
  ]},
  {id: "garden", name: "Сад", bg: "img/new/bg_kto_garden.webp", host: "cat", intro: "cat_intro_garden.mp3", introText: "Давай играть в саду!", rounds: [
    {key: "sunflower", name: "подсолнух", kind: "who", img: "assets/kto2/item_sunflower.webp", cw: 11, cy: 88, hx: 71, hy: 68, hw: 9, move: "hop", voice: "boy2_sunflower.mp3", modelText: "Это подсолнух. Он живой.", extraAsk: "Кто это? Что он делает?", extraAns: "Это подсолнух. Он растёт."},
    {key: "can2", name: "лейка", kind: "what", img: "assets/kto2/item_can2.webp", cw: 13, cy: 89, hx: 10, hy: 53, hw: 9, move: "glide", voice: "boy2_can2.mp3", modelText: "Это лейка. Она неживая."},
    {key: "butterfly", name: "бабочка", kind: "who", img: "assets/kto2/item_butterfly.webp", cw: 14, cy: 88, hx: 82, hy: 38, hw: 8, move: "fly", voice: "boy2_butterfly.mp3", modelText: "Это бабочка. Она живая.", extraAsk: "Кто это? Что она делает?", extraAns: "Это бабочка. Она летает."},
    {key: "trowel", name: "лопатка", kind: "what", img: "assets/kto2/item_trowel.webp", cw: 11, cy: 89, hx: 28, hy: 54, hw: 7, move: "glide", voice: "boy2_trowel.mp3", modelText: "Это лопатка. Она неживая."},
    {key: "worm", name: "червячок", kind: "who", img: "assets/kto2/item_worm.webp", cw: 9, cy: 88, hx: 70, hy: 72, hw: 6.5, move: "glide", voice: "boy2_worm.mp3", modelText: "Это червячок. Он живой.", extraAsk: "Кто это? Что он делает?", extraAns: "Это червячок. Он ползает в земле."},
    {key: "stone", name: "камень", kind: "what", img: "assets/kto2/item_stone.webp", cw: 9, cy: 89, hx: 35, hy: 51, hw: 5.5, move: "glide", voice: "boy2_stone.mp3", modelText: "Это камень. Он неживой."},
    {key: "bee", name: "пчела", kind: "who", img: "assets/kto2/item_bee.webp", cw: 13, cy: 88, hx: 61, hy: 46, hw: 6.5, move: "fly", voice: "boy2_bee.mp3", modelText: "Это пчела. Она живая.", extraAsk: "Кто это? Что она делает?", extraAns: "Это пчела. Она летает и жужжит."},
    {key: "glove", name: "перчатка", kind: "what", img: "assets/kto2/item_glove.webp", cw: 10, cy: 89, hx: 20, hy: 51, hw: 6, move: "glide", voice: "boy2_glove.mp3", modelText: "Это перчатка. Она неживая."},
    {key: "ladybug", name: "божья коровка", kind: "who", img: "assets/kto2/item_ladybug.webp", cw: 9, cy: 88, hx: 75.8, hy: 66, hw: 4.6, move: "glide", voice: "boy2_ladybug.mp3", modelText: "Это божья коровка. Она живая.", extraAsk: "Кто это? Что она делает?", extraAns: "Это божья коровка. Она ползает."},
    {key: "hose", name: "шланг", kind: "what", img: "assets/kto2/item_hose.webp", cw: 12, cy: 89, hx: 27, hy: 91, hw: 12, move: "glide", voice: "boy2_hose.mp3", modelText: "Это шланг. Он неживой."}
  ]}
  ]
};
