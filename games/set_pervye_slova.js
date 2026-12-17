/* «Первые слова» l=26 — переделка 16.12: глиняные сцены парами «до → после», механика прежняя
   (взрослый подсказывает слово, ребёнок повторяет словом или жестом, взрослый жмёт «Получилось»).
   Глаза/якоря замерены по сеткам и кропам лиц (images\kakoy_test\grids, ANCHORS.md у «Какого?»). */
window.PS_SET = {
  name: "Первые слова",
  title: "Слоги и первые слова: дай, ещё, помоги, открой, всё",
  aim: "Первые полезные слова: «дай», «ещё», «помоги», «открой», «всё». Взрослый подсказывает слово, ребёнок повторяет словом или жестом — и действие сразу происходит на экране.",
  folder: "assets/pervye_slova/",
  home: "Дома играйте так же по-настоящему: попросите ребёнка сказать «дай», «ещё», «помоги», «открой», «всё» в настоящих делах — сок, каша, коробка, дверь. Принимайте слово, слог или жест и сразу давайте просимое.",
  plans: [["Дай и ещё", "Просим то, что нужно: мяч, яблоко, сок, кашу"], ["Помоги и открой", "Мяч высоко, тугая банка, коробка и дверь"], ["Всё", "Съели и выпили до конца — пусто"]],
  rounds: [
    {
      key: "mach", title: "Первые слова", img: "mach_after.webp", before: "mach_before.webp",
      setup: "Мама держит мяч. Скажи: «Дай!»", result: "Мама дала мяч: Тёма держит его в руках.",
      word: "ДАЙ!", praise: "Молодец! Мяч у Тёмы!",
      adult: "Сначала скажите: «Мама держит мяч. Тёма просит мяч». Подождите, пока ребёнок повторит «дай» или покажет жест, потом нажмите «Получилось».",
      accepts: "«дай», «дай мяч» или жест ладошкой к маме.",
      comment: "Мама дала мяч — Тёма держит его в руках. Скажите вместе: «Дай мяч».",
      skill: "Слово «дай»: предмет у взрослого, Тёма просит.",
      synth: "thump", laugh: true, glowWin: [80, 23], glintsAfter: [30, 42], star: [30, 42],
      spriteScene: {
        plate: "plate_mach2.webp", temaAsk: "tema_ask2.webp", temaHold: "tema_hold2.webp",
        mamaHold: "mama_hold3.webp", mamaGive: "mama_give3.webp", ball: "ps2_ball.webp",
        tema: { ax: 28.8, bottom: 94, h: 76, feetAsk: 56.7, feetHold: 60.4, aspect: 0.742 },
        mama: { ax: 66.5, bottom: 96.5, h: 90, feetHold: 35.6, feetGive: 35.5, scaleX: 1, aspect: 0.944 },
        ballStart: { x: 54, y: 39, w: 14.5 }, ballCtl: { x: 45, y: 22 }, ballEnd: { x: 36, y: 42, w: 16 }, ballShadowY: 88
      },
      eyes: [[30.8, 37.1, 4.8, 5.1], [36.8, 35.5, 4.3, 5.1]],
      eyesBefore: [[31.5, 36.7, 5.5, 5.4], [37.3, 35.1, 4.3, 5.8]]
    },
    {
      key: "yabloko", title: "Первые слова", img: "yabloko_after.webp", before: "yabloko_before.webp",
      setup: "Тёма хочет яблоко. Скажи: «Дай!»", result: "Тёма держит яблоко и кусает его.",
      word: "ДАЙ!", praise: "Молодец! Яблоко у Тёмы!",
      adult: "Сначала скажите: «Тёма хочет яблоко». Подождите слова «дай» или жеста к яблоку, потом нажмите «Получилось».",
      accepts: "«дай», «дай ням-ням» или жест к яблоку.",
      comment: "Тёма взял яблоко и кусает его. Скажите вместе: «Дай яблоко».",
      skill: "Слово «дай»: яблоко на тарелке, Тёма просит.",
      synth: "crunch", biteFile: true, glowWin: [13, 25], glintsAfter: [47, 37], star: [47, 37],
      spriteScene: {
        kind: "fly", plate: "plate_yabloko2.webp",
        frontStatic: [
          { src: "apple_table.webp", ax: 57.5, bottom: 99.0, h: 35.5, feet: 50.5, aspect: 1.9954 },
          { src: "apple_plate.webp", ax: 55.0, bottom: 70.97, h: 6.39, feet: 50.0, aspect: 4.3617 }
        ],
        temaAsk: { src: "apple_tema_ask.webp", ax: 41.6, bottom: 99.6, h: 97.4, feet: 49.1, aspect: 0.609 },
        temaBite: { src: "apple_tema_bite.webp", ax: 41.6, bottom: 99.6, h: 97.4, feet: 60.2, aspect: 0.5124 },
        object: { src: "apple_fruit.webp", start: { x: 54.2, y: 60.32, w: 9.84 }, ctl: { x: 41, y: 40 }, end: { x: 46.9, y: 35.7, w: 10.8 }, shadowY: 71, shadowW: 9 }
      }
    },
    {
      key: "sok", title: "Первые слова", img: "sok_after.webp", before: "sok_before.webp",
      setup: "Сок закончился. Скажи: «Ещё!»", result: "Стакан снова полный: Тёма пьёт сок.",
      word: "ЕЩЁ!", praise: "Молодец! Сок снова полный!",
      adult: "Сначала скажите: «Сок закончился». Покажите пустой стакан, подождите слова «ещё» или жеста, потом нажмите «Получилось».",
      accepts: "«ещё», «ещё сок» или жест стаканом.",
      comment: "Стакан снова полный — Тёма пьёт сок. Скажите вместе: «Ещё сок».",
      skill: "Слово «ещё»: стакан пустой, Тёма просит ещё.",
      glowWin: [16, 18], glintsAfter: [46, 38], star: [46, 40],
      spriteScene: {
        kind: "seq", plate: "plate_sok2.webp",
        actors: { tema: {
          ask: { src: "sok_tema_ask.webp", ax: 43.0, bottom: 98.5, h: 94.5, feet: 56.6, aspect: 0.583 },
          drink: { src: "sok_tema_drink.webp", ax: 43.0, bottom: 98.5, h: 94.5, feet: 67.0, aspect: 0.5066 }
        } },
        statics: [
          { name: "table", src: "apple_table.webp", ax: 63.0, bottom: 90.0, h: 34.0, feet: 50.5, aspect: 1.9954 },
          { name: "glassEmpty", src: "sok_glass_empty.webp", ax: 61.0, bottom: 64.0, h: 19.0, feet: 50.0, aspect: 0.7792 },
          { name: "glassFull", src: "sok_glass_full.webp", ax: 61.0, bottom: 64.0, h: 19.0, feet: 50.2, aspect: 0.7766, hidden: true }
        ],
        objects: { jug: { src: "sok_jug.webp", w: 13, x: 112, y: 40 } },
        stream: { x: 60.9, y: 37.2, w: 1.3, h: 9.0, color: "linear-gradient(180deg,#f9a825,#f57c00)" },
        final: { poses: { tema: "drink" }, hide: ["glassEmpty", "glassFull"] },
        steps: [
          { t: "sound", name: "whoosh" },
          { t: "show", el: "jug", x: 112, y: 40 },
          { t: "fly", el: "jug", to: { x: 69, y: 42 }, ctl: { x: 94, y: 26 }, dur: 950 },
          { t: "tilt", el: "jug", deg: -32, dur: 500 },
          { t: "sound", name: "pour", vol: .45 },
          { t: "stream", on: true },
          { t: "wait", ms: 650 },
          { t: "swap", from: "glassEmpty", to: "glassFull" },
          { t: "sound", name: "pop" },
          { t: "stream", on: false },
          { t: "tilt", el: "jug", deg: 0, dur: 420 },
          { t: "fly", el: "jug", to: { x: 112, y: 36 }, ctl: { x: 92, y: 24 }, dur: 850 },
          { t: "hide", el: "glassFull" },
          { t: "pose", actor: "tema", to: "drink" }
        ]
      }
    },
    {
      key: "kasha", title: "Первые слова", img: "kasha_after.webp", before: "kasha_before.webp",
      setup: "Каша закончилась. Скажи: «Ещё!»", result: "Миска снова полная: Тёма ест кашу.",
      word: "ЕЩЁ!", praise: "Молодец! Каша снова полная!",
      adult: "Сначала скажите: «Каша закончилась». Покажите пустую миску, подождите слова «ещё» или жеста пальцами вместе, потом нажмите «Получилось».",
      accepts: "«ещё», «ещё кашу» или жест пальцами вместе.",
      comment: "Миска снова полная — Тёма ест кашу. Скажите вместе: «Ещё кашу».",
      skill: "Слово «ещё»: миска пустая, Тёма просит ещё.",
      rays: [89, 26], steamAfter: [48, 52], star: [48, 48],
      spriteScene: {
        kind: "seq", plate: "plate_kasha2.webp",
        actors: { tema: {
          ask: { src: "kasha_tema_ask.webp", ax: 44.0, bottom: 98.5, h: 95.5, feet: 55.0, aspect: 0.6237 },
          eat: { src: "kasha_tema_eat.webp", ax: 44.0, bottom: 98.5, h: 95.5, feet: 63.0, aspect: 0.5532 }
        } },
        statics: [
          { name: "table", src: "apple_table.webp", ax: 55.5, bottom: 96.0, h: 36.0, feet: 50.5, aspect: 1.9954 },
          { name: "bowlEmpty", src: "kasha_bowl_empty.webp", ax: 48.0, bottom: 65.0, h: 13.0, feet: 50.0, aspect: 1.4313 },
          { name: "bowlFull", src: "kasha_bowl_full.webp", ax: 48.0, bottom: 65.0, h: 13.0, feet: 50.2, aspect: 1.4414, hidden: true },
          { name: "spoon", src: "kasha_spoon.webp", ax: 64.91, bottom: 65.0, h: 10.0, feet: 11.4, aspect: 1.5676 }
        ],
        objects: { pot: { src: "kasha_pot.webp", w: 14, x: -12, y: 34 } },
        stream: { x: 49.4, y: 40.0, w: 2.2, h: 12.0, color: "linear-gradient(180deg,#f7ecd2,#ecd9a8)" },
        final: { poses: { tema: "eat" }, hide: ["bowlEmpty", "spoon"] },
        steps: [
          { t: "sound", name: "whoosh" },
          { t: "show", el: "pot", x: -12, y: 34 },
          { t: "fly", el: "pot", to: { x: 54, y: 32 }, ctl: { x: 18, y: 18 }, dur: 950 },
          { t: "tilt", el: "pot", deg: 28, dur: 500 },
          { t: "sound", name: "pour", vol: .2 },
          { t: "stream", on: true },
          { t: "wait", ms: 600 },
          { t: "swap", from: "bowlEmpty", to: "bowlFull" },
          { t: "sound", name: "g_pot" },
          { t: "steam", on: true },
          { t: "stream", on: false },
          { t: "tilt", el: "pot", deg: 0, dur: 420 },
          { t: "fly", el: "pot", to: { x: -14, y: 26 }, ctl: { x: 16, y: 14 }, dur: 850 },
          { t: "hide", el: "spoon" },
          { t: "pose", actor: "tema", to: "eat" }
        ]
      }
    },
    {
      key: "pomogi", title: "Первые слова", img: "pomogi_after.webp", before: "pomogi_before.webp",
      setup: "Мяч высоко. Скажи: «Помоги!»", result: "Мама помогла: мяч у Тёмы в руках.",
      word: "ПОМОГИ!", praise: "Молодец! Мяч у Тёмы!",
      adult: "Сначала скажите: «Мяч высоко, Тёма не достаёт». Подождите слова «помоги» или взгляда на вас, потом нажмите «Получилось».",
      accepts: "«помоги», «помоги достать» или жест к маме.",
      comment: "Мама помогла достать мяч — он у Тёмы в руках. Скажите вместе: «Помоги».",
      skill: "Слово «помоги»: мяч высоко, Тёма не достаёт сам.",
      glowWin: [44, 23], glintsAfter: [56, 53], star: [56, 53],
      spriteScene: {
        kind: "seq", plate: "plate_pomogi2.webp",
        actors: {
          mama: {
            watch: { src: "pomogi_mama_watch.webp", ax: 19.0, bottom: 95.0, h: 90.0, feet: 56.1, aspect: 0.325 },
            help: { src: "pomogi_mama_help.webp", ax: 19.0, bottom: 95.0, h: 90.0, feet: 27.0, aspect: 0.5918 }
          },
          tema: {
            reach: { src: "pomogi_tema_reach.webp", ax: 53.5, bottom: 94.0, h: 72.0, feet: 37.0, aspect: 0.5825 },
            hold: { src: "pomogi_tema_hold.webp", ax: 53.0, bottom: 97.0, h: 71.0, feet: 53.9, aspect: 0.5108 }
          }
        },
        statics: [],
        objects: { ball: { src: "ps2_ball.webp", w: 11, x: 80, y: 11.5, visible: true, shadowY: 92, shadowW: 10 } },
        final: { poses: { mama: "help", tema: "hold" }, hide: ["ball"] },
        steps: [
          { t: "sound", name: "whoosh" },
          { t: "pose", actor: "mama", to: "help" },
          { t: "fly", el: "ball", to: { x: 56, y: 53 }, ctl: { x: 66, y: 28 }, dur: 1150, w: 12 },
          { t: "sound", name: "thump" },
          { t: "hide", el: "ball" },
          { t: "pose", actor: "tema", to: "hold", laugh: true, vol: .35 }
        ]
      }
    },
    {
      key: "banka", title: "Первые слова", img: "banka_after.webp", before: "banka_before.webp",
      setup: "Банка закрыта туго. Скажи: «Помоги!»", result: "Крышка открыта: банка стоит без крышки.",
      word: "ПОМОГИ!", praise: "Молодец! Банка открыта!",
      adult: "Сначала скажите: «Банка закрыта туго». Сделайте вид, что крышка не поддаётся, подождите слова «помоги», потом нажмите «Получилось».",
      accepts: "«помоги», «помоги открыть» или жест к банке.",
      comment: "Крышка открыта — внутри печенье. Скажите вместе: «Помоги открыть».",
      skill: "Слово «помоги»: тугая крышка, Тёма не открывает сам.",
      glowWin: [16, 22], glintsAfter: [56, 54], star: [60, 55],
      spriteScene: {
        kind: "seq", plate: "plate_banka2.webp",
        actors: { tema: {
          tug: { src: "banka_tema_tug.webp", ax: 47.0, bottom: 98.0, h: 95.0, feet: 60.9, aspect: 0.5763 },
          joy: { src: "banka_tema_joy.webp", ax: 47.0, bottom: 98.0, h: 95.0, feet: 57.2, aspect: 0.7073 }
        } },
        statics: [
          { name: "table", src: "banka_table.webp", ax: 55.5, bottom: 94.0, h: 31.0, feet: 49.7, aspect: 1.6994 },
          { name: "jar", src: "banka_jar.webp", ax: 52.5, bottom: 68.0, h: 22.0, feet: 50.2, aspect: 0.7997 }
        ],
        objects: { lid: { src: "banka_lid.webp", w: 8.5, x: 52.5, y: 49, visible: true } },
        sweat: { pose: "tug", drops: [{ x: 30, y: 14, d: 0 }, { x: 27, y: 18, d: .6 }, { x: 33, y: 12, d: 1.1 }] },
        final: { poses: { tema: "joy" } },
        steps: [
          { t: "sound", name: "creak" },
          { t: "sound", name: "pop" },
          { t: "fly", el: "lid", to: { x: 66.5, y: 62 }, ctl: { x: 63, y: 34 }, dur: 900, rot: 540, w: 9 },
          { t: "sound", name: "thump" },
          { t: "hop", el: "lid", dy: 2.5 },
          { t: "pose", actor: "tema", to: "joy", laugh: true, vol: .3 }
        ]
      }
    },
    {
      key: "korobka", title: "Первые слова", img: "korobka_after.webp", before: "korobka_before.webp",
      setup: "В коробке кто-то есть. Скажи: «Открой!»", result: "Коробка открыта: внутри сюрприз.",
      word: "ОТКРОЙ!", praise: "Молодец! В коробке мяч!",
      adult: "Сначала скажите: «В коробке кто-то есть». Постучите по коробке: «тук-тук». Подождите слова «открой», потом нажмите «Получилось».",
      accepts: "«открой», «открой коробку» или жест к коробке.",
      comment: "Коробка открыта — внутри мячик-сюрприз. Скажите вместе: «Открой».",
      skill: "Слово «открой»: закрытая коробка, внутри сюрприз.",
      glowWin: [80, 23], glintsAfter: [63, 55], star: [63, 55],
      spriteScene: {
        kind: "seq", plate: "plate_korobka2.webp", staticsBehindActors: true,
        actors: { tema: {
          curious: { src: "korobka_tema_curious.webp", ax: 32.0, bottom: 92.0, h: 89.0, feet: 35.1, aspect: 0.7883 },
          joy: { src: "korobka_tema_joy.webp", ax: 32.0, bottom: 92.0, h: 89.0, feet: 49.7, aspect: 0.78 }
        } },
        statics: [
          { name: "boxClosed", src: "korobka_closed.webp", ax: 60.0, bottom: 91.0, h: 42.0, feet: 59.2, aspect: 1.1908 },
          { name: "boxOpen", src: "korobka_open.webp", ax: 63.0, bottom: 91.0, h: 40.0, feet: 57.5, aspect: 1.5546, hidden: true }
        ],
        objects: {},
        final: { poses: { tema: "joy" }, show: ["boxOpen"], hide: ["boxClosed"] },
        steps: [
          { t: "sound", name: "thud" },
          { t: "bounce", el: "boxClosed", dy: 3, dur: 380 },
          { t: "sound", name: "thud" },
          { t: "bounce", el: "boxClosed", dy: 3, dur: 380 },
          { t: "swap", from: "boxClosed", to: "boxOpen" },
          { t: "sound", name: "sweep" },
          { t: "bounce", el: "boxOpen", dy: 7, dur: 600 },
          { t: "sound", name: "thud" },
          { t: "pose", actor: "tema", to: "joy", laugh: true, vol: .35 }
        ]
      }
    },
    {
      key: "dver", title: "Первые слова", img: "dver_after.webp", before: "dver_before.webp",
      setup: "За дверью кто-то есть. Скажи: «Открой!»", result: "Дверь открыта: за ней щенок.",
      word: "ОТКРОЙ!", praise: "Молодец! За дверью щенок!",
      adult: "Сначала скажите: «За дверью кто-то есть». Постучите по столу или двери: «тук-тук». Подождите слова «открой», потом нажмите «Получилось».",
      accepts: "«открой», «открой дверь» или жест к двери.",
      comment: "Дверь открыта — за ней щенок. Скажите вместе: «Открой дверь».",
      skill: "Слово «открой»: закрытая дверь, за ней щенок.",
      glowWin: [17, 24], glintsAfter: [62, 58], star: [62, 58],
      spriteScene: {
        kind: "seq", plate: "plate_dver2.webp", staticsBehindActors: true, perspective: 1250,
        actors: { tema: {
          knock: { src: "dver_tema_knock.webp", ax: 44.0, bottom: 89.0, h: 82.0, feet: 55.2, aspect: 0.5147 },
          joy: { src: "dver_tema_joy.webp", ax: 44.0, bottom: 89.0, h: 82.0, feet: 49.3, aspect: 0.632 }
        } },
        statics: [
          { name: "puppy", src: "dver_puppy.webp", ax: 62.0, bottom: 73.0, h: 27.0, feet: 48.5, aspect: 0.814 },
          { name: "door", src: "dver_door_main20.webp", ax: 78.75, bottom: 90.97, h: 74.31, feet: 100.0, aspect: 0.6879, scaleX: 1.0 },
          { name: "doorCap", src: "dver_door_cap20.webp", ax: 78.75, bottom: 17.08, h: 17.08, feet: 100.0, aspect: 2.9919, scaleX: 1.0 },
          { name: "archFront", src: "dver_arch_front20.webp", ax: 100, bottom: 100, h: 100, feet: 100, aspect: 1.77778 }
        ],
        objects: {},
        final: { poses: { tema: "joy" }, doorDeg: -74 },
        steps: [
          { t: "sound", name: "h_door" },
          { t: "door", el: "door", deg: -74, feet: 100, sx: 1.0, dur: 1000 },
          { t: "bounce", el: "puppy", dy: 9, dur: 550 },
          { t: "sound", name: "pop" },
          { t: "pose", actor: "tema", to: "joy" }
        ]
      }
    },
    {
      key: "vsyo_kasha", title: "Первые слова", img: "vsyo_kasha_after.webp", before: "vsyo_kasha_before.webp",
      setup: "Тёма ест последнюю ложку каши.", result: "Миска пустая и чистая: Тёма разводит руками.",
      word: "ВСЁ!", praise: "Молодец! Всё съел!",
      adult: "Сначала скажите: «Тёма ест последнюю ложку». Когда ребёнок увидит пустую миску, разведите руки и скажите: «Всё!» — пусть повторит жест или слово, потом нажмите «Получилось».",
      accepts: "«всё», «всё съел» или жест разведёнными руками.",
      comment: "Миска пустая и чистая — всё съедено. Скажите вместе: «Всё!»",
      skill: "Слово «всё»: каша съедена до конца.",
      rays: [89, 26], star: [48, 50],
      spriteScene: {
        kind: "seq", plate: "plate_kasha2.webp",
        actors: { tema: {
          eat: { src: "kasha_tema_eat.webp", ax: 44.0, bottom: 98.5, h: 95.5, feet: 63.0, aspect: 0.5532 },
          shrug: { src: "vsyo_shrug_pajama.webp", ax: 44.0, bottom: 98.5, h: 95.5, feet: 50.3, aspect: 0.635 }
        } },
        statics: [
          { name: "table", src: "apple_table.webp", ax: 55.5, bottom: 96.0, h: 36.0, feet: 50.5, aspect: 1.9954 },
          { name: "bowlAlmost", src: "vsyo_bowl_almost.webp", ax: 48.0, bottom: 63.0, h: 14.0, feet: 49.8, aspect: 1.3596 },
          { name: "bowlEmpty", src: "kasha_bowl_empty.webp", ax: 48.0, bottom: 64.0, h: 14.0, feet: 50.0, aspect: 1.4313, hidden: true },
          { name: "spoonInBowl", src: "kasha_spoon.webp", ax: 46.3, bottom: 63.0, h: 9.0, feet: 11.4, aspect: 1.5676, hidden: true }
        ],
        objects: {},
        final: { poses: { tema: "shrug" }, show: ["bowlEmpty", "spoonInBowl"], hide: ["bowlAlmost"] },
        steps: [
          { t: "settle", actor: "tema" },
          { t: "swap", from: "bowlAlmost", to: "bowlEmpty" },
          { t: "show", el: "spoonInBowl" },
          { t: "sound", name: "g_pot" },
          { t: "pose", actor: "tema", to: "shrug" }
        ]
      }
    },
    {
      key: "vsyo_sok", title: "Первые слова", img: "vsyo_sok_after.webp", before: "vsyo_sok_before.webp",
      setup: "Тёма допивает сок.", result: "Стакан пустой: Тёма разводит руками.",
      word: "ВСЁ!", praise: "Молодец! Всё выпил!",
      adult: "Сначала скажите: «Тёма допивает сок». Когда стакан опустеет, разведите руки и скажите: «Всё!» — пусть повторит жест или слово, потом нажмите «Получилось».",
      accepts: "«всё», «всё выпил» или жест разведёнными руками.",
      comment: "Стакан пустой — всё выпито. Скажите вместе: «Всё!»",
      skill: "Слово «всё»: сок выпит до конца.",
      glowWin: [16, 18], star: [62, 55],
      spriteScene: {
        kind: "seq", plate: "plate_sok2.webp",
        actors: { tema: {
          drink: { src: "vsyo_sok_drink.webp", ax: 43.0, bottom: 98.5, h: 94.5, feet: 65.3, aspect: 0.5567 },
          shrug: { src: "vsyo_sok_shrug.webp", ax: 43.0, bottom: 98.5, h: 94.5, feet: 57.5, aspect: 0.6211 }
        } },
        statics: [
          { name: "table", src: "apple_table.webp", ax: 63.0, bottom: 90.0, h: 34.0, feet: 50.5, aspect: 1.9954 },
          { name: "glassEmpty", src: "sok_glass_empty.webp", ax: 61.0, bottom: 64.0, h: 19.0, feet: 50.0, aspect: 0.7792, hidden: true }
        ],
        objects: {},
        final: { poses: { tema: "shrug" }, show: ["glassEmpty"] },
        steps: [
          { t: "settle", actor: "tema" },
          { t: "show", el: "glassEmpty" },
          { t: "sound", name: "pop" },
          { t: "pose", actor: "tema", to: "shrug" }
        ]
      }
    }
  ]
};
