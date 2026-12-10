// Подключение к навигации и широкому кадру существующего движка.
(() => {
  "use strict";
  const set = window.DLYA_CHEGO;
  const engine = window.NG;
  const group = 21 + engine.groups.length;
  const tag = "dlya-chego";
  const effects = {
    "Фен": ["air", "dc-dryer"],
    "Холодильник": ["cool", "dc-fridge"],
    "Стиральная машина": ["wash", "dc-washer"],
    "Чайник": ["steam", "dc-kettle"],
    "Пылесос": ["dust", "dc-vacuum"],
    "Микроволновка": ["heat", "dc-ready"],
    "Зонт": ["rain", "dc-rain"],
    "Ножницы": ["snip", "dc-scissors"],
    "Расчёска": ["comb", "slide"],
    "Зубная щётка": ["foam", "dc-brush"]
  };
  const kitchen = new Set(["Холодильник", "Чайник", "Микроволновка"]);
  const total = set.sections.reduce((sum, section) => sum + section.items.length, 0);
  const base = { make: engine.make, render: engine.render, side: engine.side, order: engine.order, pos: engine.pos };
  const state = new Map();
  let number = 0;

  engine.groups.push({ name: set.name });
  engine.titles.push(set.title);
  engine.aims.push(set.aim);
  engine.plans.push(set.sections.map(section => [section.title, section.items.length + (section.items.length >= 5 ? " заданий" : " задания")]));
  for (const section of set.sections) {
    for (const item of section.items) {
      engine.pics.push({
        kind: "ng", t: tag, g: group, wide: true, alpha: true, title: item.name, level: section.title,
        thumb: item.image, item, number: ++number, total, steps: [{}],
        info: { skill: set.aim, say: "Вопрос и варианты читает взрослый. Сначала дайте ребёнку время ответить своими словами." }
      });
    }
  }

  function element(tagName, className = "", text = "") {
    const node = document.createElement(tagName);
    node.className = className;
    node.textContent = text;
    return node;
  }

  function button(label, className, action) {
    const node = element("button", className, label);
    node.type = "button";
    node.addEventListener("click", event => {
      event.stopPropagation();
      action(event.currentTarget);
    });
    return node;
  }

  function questionFor(item) {
    return "Для чего " + item.stem.split(" ").at(-1) + " " + item.name.toLowerCase() + "?";
  }

  function answerOptions(item) {
    const options = item.right === 0 ? [item.answer, item.distractor] : [item.distractor, item.answer];
    return options.map(option => "чтобы " + option);
  }

  function modelFor(item) {
    return item.stem + ", чтобы " + item.answer + ".";
  }

  function progressFor(picture) {
    const progress = element("div", "dc-progress");
    progress.setAttribute("role", "img");
    progress.setAttribute("aria-label", "Задание " + picture.number + " из " + total);
    for (const task of state.values()) {
      const current = task.picture === picture;
      progress.append(element("i", [current ? "dc-dot-current" : "", task.answered ? "dc-dot-done" : ""].join(" ")));
    }
    return progress;
  }

  function animateAnswer(entry) {
    const name = entry.picture.item.name;
    const [effect, sound] = effects[name];
    const exhibit = entry.root.querySelector(".dc-exhibit");
    const ornament = element("div", "dc-effect");
    ornament.setAttribute("aria-hidden", "true");
    ornament.append(element("i"), element("i"), element("i"));
    exhibit.classList.add("dc-celebrate", "dc-effect-" + effect);
    exhibit.append(ornament);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) gxStars(exhibit, 50, 25, 7);
    if (sound.startsWith("dc-")) FXV[sound] = .24;
    fx(sound);
    setTimeout(() => {
      exhibit.classList.remove("dc-celebrate", "dc-effect-" + effect);
      ornament.remove();
    }, 1400);
  }

  function complete(entry, focus) {
    if (entry.answered) return;
    entry.answered = true;
    doneQ.add(tag + ":" + cur);
    render(entry, focus);
    animateAnswer(entry);
  }

  function select(entry, index) {
    if (entry.answered) return;
    entry.selected = index;
    const focus = "dc-option-" + index;
    if (index === entry.picture.item.right) {
      complete(entry, focus);
    } else {
      fx("hint");
      render(entry, focus);
    }
  }

  function render(entry, focus) {
    const { root, picture, selected, answered } = entry;
    const item = picture.item;
    const hasPanel = entry.revealed || answered;
    root.classList.toggle("dc-answered", answered);
    root.classList.toggle("dc-has-panel", hasPanel);
    root.classList.toggle("dc-outdoors", item.name === "Зонт");
    document.body.classList.toggle("dc-complete", answered);
    const backdrop = element("img", "dc-backdrop");
    const location = kitchen.has(item.name) ? "bg_sp_kitchen.jpg" : item.name === "Зонт" ? "bg_park.jpg" : "bg_sp_room.jpg";
    backdrop.src = "img/new/" + location;
    backdrop.alt = "";

    const exhibit = element("div", "dc-exhibit");
    const image = element("img", "dc-item");
    image.src = item.image;
    image.alt = item.name;
    image.draggable = false;
    exhibit.append(image);

    const heading = element("div", "dc-heading");
    const question = element("div", "dc-question-card");
    question.append(element("h2", "dc-question", questionFor(item)));
    if (answered) {
      const model = element("p", "dc-confirmed", modelFor(item));
      model.tabIndex = -1;
      question.append(model);
    }
    heading.append(question, progressFor(picture));

    const scene = element("div", "dc-scene");
    scene.append(exhibit);
    const content = element("div", "dc-content");

    if (entry.revealed && !answered) {
      const choices = element("div", "dc-choices");
      for (const [index, option] of answerOptions(item).entries()) {
        const chosen = selected === index;
        const answer = button(option, "ng-btn dc-choice" + (chosen ? " dc-retry" : ""), () => select(entry, index));
        answer.dataset.dcControl = "dc-option-" + index;
        answer.setAttribute("aria-pressed", String(chosen));
        choices.append(answer);
      }
      content.append(choices);
    }

    const feedback = element("p", "dc-feedback");
    feedback.setAttribute("role", "status");
    if (answered) {
      feedback.textContent = item.follow;
    } else if (selected !== null) {
      feedback.textContent = "Подумай ещё.";
    }
    content.append(feedback);
    if (hasPanel) scene.append(content);

    const footer = element("div", "dc-controls");
    if (!entry.revealed && !answered) {
      const reveal = button("Показать варианты", "ng-btn soft dc-link", () => {
        entry.revealed = true;
        render(entry, "dc-option-0");
      });
      reveal.dataset.dcControl = "dc-reveal";
      footer.append(reveal);
    }
    root.replaceChildren(backdrop, heading, scene, footer);
    if (focus) {
      const target = answered ? ".dc-confirmed" : `[data-dc-control="${focus}"]`;
      root.querySelector(target)?.focus({ preventScroll: true });
    }
  }

  engine.make = (slide, picture) => {
    if (picture.t !== tag) return base.make(slide, picture);
    const root = element("div", "ng dc-root");
    slide.append(root);
    state.set(picture, { root, picture, selected: null, revealed: false, answered: false });
  };
  engine.render = () => {
    const entry = state.get(PICS[cur]);
    if (entry) {
      document.body.classList.add("dc-game");
      return render(entry);
    }
    document.body.classList.remove("dc-game", "dc-complete");
    return base.render();
  };
  engine.side = () => {
    const entry = state.get(PICS[cur]);
    if (!entry) return base.side();
    const item = entry.picture.item;
    const panel = $("side");
    const model = modelFor(item);
    const steps = element("ol", "dc-adult-steps");
    for (const step of [
      "Прочитайте вопрос вслух: «" + questionFor(item) + "» Дайте ребёнку время ответить своими словами.",
      "Если ребёнок затрудняется, нажмите «Показать варианты» и прочитайте оба. Ребёнок может сказать ответ или указать на него.",
      "Если ответ короткий, предложите начало фразы: «" + item.stem + ", чтобы…». Если ребёнку ещё трудно, произнесите полный ответ сами.",
      "Если устный ответ подходит, нажмите «Получилось». При верном выборе на экране предмет оживёт сам."
    ]) steps.append(element("li", "", step));
    panel.replaceChildren(
      element("h3", "", "Занимайтесь вместе"),
      element("p", "skill", "Вопросы и варианты читает взрослый."),
      steps,
      element("h3", "", "Образец ответа"),
      element("p", "tip", model),
      element("h3", "", "Если ребёнок уже отвечает фразой"),
      element("p", "tip", item.follow + " " + item.extension)
    );
    panel.scrollTop = 0;
  };
  engine.order = picture => picture.t === tag ? [0] : base.order(picture);
  engine.pos = picture => picture.t === tag ? "Задание " + picture.number + " из " + total : base.pos(picture);

  document.addEventListener("click", event => {
    const entry = state.get(PICS[cur]);
    if (!entry) return;
    if (event.target.closest("#fa")) {
      for (const task of state.values()) Object.assign(task, { selected: null, revealed: false, answered: false });
    }
    if (event.target.closest("#good") && !entry.answered) {
      event.stopImmediatePropagation();
      complete(entry);
    }
  }, true);
})();
