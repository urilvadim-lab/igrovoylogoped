/* «Птичка за голосом» — птичка летит за высотой голоса ребёнка: выше звук — выше птичка.
   Длинный спокойный полёт: собирает искры, никогда не разбивается, без микрофона — демо-режим.
   Четыре локации: у каждой свой фон, цветы и палитра искр. Птица везде одна и та же. */
window.PT_SET = {
  name: "Птичка за голосом",
  title: "Птичка за голосом: тянем звук — птичка летит",
  aim: "Тянуть звук и менять его высоту: птичка летит за голосом вверх и вниз",
  folder: "assets/ptichka/",
  bg: "bg_meadow.webp",
  levels: [
    { key: "luga", title: "Птичка за голосом", name: "Лужайка", speed: 7, stars: 8, tint: "",
      bg: "bg_meadow.webp", plants: ["flower.webp", "tulip.webp"],
      sparks: ["#ffd76a", "#ff9ec4", "#c9a7ff"],
      say: "Включите микрофон и протяните любой звук: «у-у-у», «а-а-а». Выше голос — выше птичка." },
    { key: "oblaka", title: "Птичка за голосом", name: "Облака", speed: 9, stars: 9, tint: "soft",
      bg: "bg_clouds.webp", plants: ["lilac.webp", "flower.webp"],
      sparks: ["#c9a7ff", "#9fd0ff", "#ffd76a"],
      say: "Птичка летит по небу. Тянем звук выше и ниже — птичка собирает искры." },
    { key: "zakat", title: "Птичка за голосом", name: "Закат", speed: 11, stars: 10, tint: "warm",
      bg: "bg_sunset.webp", plants: ["sunflower.webp", "tulip.webp"],
      sparks: ["#ffb36a", "#ffd76a", "#ff9ec4"],
      say: "Закат. Голос ведёт птичку между облаками к искрам." },
    { key: "les", title: "Птичка за голосом", name: "Лесная поляна", speed: 12.5, stars: 10, tint: "",
      bg: "bg_forest.webp", plants: ["mushroom.webp", "flower.webp"],
      sparks: ["#9fe8c9", "#ffd76a", "#c9a7ff"],
      say: "Лесная поляна. Последний полёт: птичка летит за голосом и собирает искры." }
  ]
};
