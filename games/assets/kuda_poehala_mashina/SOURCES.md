# Звуки игры «Куда поехала машина?»

- `engine.mp3` — спокойный мотор «бу-бу» на время движения: фрагмент 3,0–8,2 с записи
  Mixkit «Old car arriving» (item 1536), https://mixkit.co/free-sound-effects/car/ .
  Лицензия: https://mixkit.co/license/modal/sfxFree/ . Файл обрезан скриптом
  `D:\Claude files\logoped\images\mashina\make_engine.py`, играет с начала фрагмента и глушится в конце движения.
- `mixkit-fairy-magic-sparkle-871.wav` — Fairy magic sparkle, item 871: переиспользуется тот же файл,
  что в играх «Ой, смотри!» и «Что дать Мишке?» (папка `assets/oy_smotri/`).

Источник: Mixkit, https://mixkit.co/free-sound-effects/ .
Подробности и лицензии переиспользованных записей — в `assets/oy_smotri/SOURCES.md`,
запись мотора также в `site/audio/credits.json` (ключ `kp_engine`).

Картинки сцен сгенерированы через Codex (пластилиновые макеты, `D:\Claude files\logoped\images\mashina\`:
bg_garage3_raw.png — гараж плоским разрезом со входом слева, bg_house_raw.png, bg_bridge_raw.png;
передний слой гаража вырезан из того же фона скриптом make_assets.py).
Машина — библиотечная `assets/lib/car.webp`.
