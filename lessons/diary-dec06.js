"use strict";

const key = "chinese-homework:katya:task-diaries-dec06";
const progressKey = key + ":progress-v1";
const defaults = { page: 0, rate: .7, matched: [], answers: {}, checked: {}, first: {}, draft: {}, built: false };
let state;
try { state = { ...defaults, ...JSON.parse(localStorage.getItem(progressKey)) }; }
catch { state = { ...defaults }; }
if (!Number.isInteger(state.page) || state.page < 0 || state.page > 4) state.page = 0;
const board = document.querySelector("#step");
const route = document.querySelector("#route");
const notice = document.querySelector("#audio-status");
const next = document.querySelector("#next");
const back = document.querySelector("#back");
const stageNames = ["Слова", "Приёмы пищи", "Дневники", "Мой день"];
const checks = [
  warmWords.map(([zh]) => "word-" + zh),
  [...mealScenes.map((_, i) => "meal-" + i), ...mealDrills.map((_, i) => "drill-" + i)],
  diaries.flatMap(diary => diary.clips.map(([id]) => diary.prefix + "-" + id)),
];
const audio = new Audio();
const audioDirectory = "media/diary-dec06/";
const phraseBuffers = new Map();
let phraseContext;
let phraseSources = [];
let playing = null;
let audioToken = 0;

function save() {
  try { localStorage.setItem(progressKey, JSON.stringify(state)); } catch {}
}
function node(tag, parent, value = "", cls = "") {
  const item = document.createElement(tag);
  item.textContent = value;
  if (cls) item.className = cls;
  parent.append(item);
  return item;
}
function zh(tag, parent, value, cls) {
  const item = node(tag, parent, value, cls);
  item.lang = "zh-CN";
  return item;
}
function reading(parent, value) {
  const ruby = zh("ruby", parent, value, "reading");
  const phonetic = node("rt", ruby, readings.get(value));
  phonetic.lang = "zh-Latn";
}
function button(parent, label, action, cls = "secondary") {
  const item = node("button", parent, label, cls);
  item.type = "button";
  item.addEventListener("click", action);
  return item;
}
function status(parent) {
  const item = node("p", parent, "", "status");
  item.setAttribute("role", "status");
  return item;
}
function hint(parent, label, hanzi, pinyin, explanation) {
  const details = node("details", parent);
  node("summary", details, label);
  if (hanzi) zh("p", details, hanzi, "chinese");
  if (pinyin) node("p", details, pinyin, "pinyin");
  if (explanation) node("p", details, explanation);
}
function stop() {
  audioToken++;
  audio.pause();
  for (const source of phraseSources) {
    source.onended = null;
    source.stop();
    source.disconnect();
  }
  phraseSources = [];
  playing?.setAttribute("aria-pressed", "false");
  playing = null;
  notice.textContent = "";
}
audio.addEventListener("ended", stop);
window.addEventListener("pagehide", stop);

async function clip(file, control = null, rate = state.rate === 1 ? 1 : .7) {
  if (control && playing === control) { stop(); return; }
  stop();
  const token = audioToken;
  playing = control;
  playing?.setAttribute("aria-pressed", "true");
  audio.src = audioDirectory + file + ".mp3?v=studio";
  audio.playbackRate = rate;
  try { await audio.play(); }
  catch {
    if (token !== audioToken) return;
    stop();
    notice.textContent = "Аудио не загрузилось. Попробуй ещё раз или открой подсказку.";
  }
}
function clipButton(parent, file, label = "Слушать", rate) {
  const control = button(parent, label, () => clip(file, control, rate));
  control.setAttribute("aria-pressed", "false");
  return control;
}
function loadPhrasePart(file) {
  if (!phraseBuffers.has(file)) {
    const request = fetch(audioDirectory + file + ".mp3").then(response => {
      if (!response.ok) throw new Error("Audio unavailable");
      return response.arrayBuffer();
    }).then(data => phraseContext.decodeAudioData(data)).catch(error => {
      phraseBuffers.delete(file);
      throw error;
    });
    phraseBuffers.set(file, request);
  }
  return phraseBuffers.get(file);
}
async function playDay(lines, control) {
  if (playing === control) { stop(); return; }
  stop();
  const token = audioToken;
  playing = control;
  control.setAttribute("aria-pressed", "true");
  notice.textContent = "Готовим запись…";
  try {
    phraseContext ??= new AudioContext();
    const [, buffers] = await Promise.all([
      phraseContext.resume(),
      Promise.all(lines.map(line => Promise.all(line.map(loadPhrasePart)))),
    ]);
    if (token !== audioToken) return;
    notice.textContent = "";
    let at = phraseContext.currentTime + .06;
    for (const line of buffers) {
      line.forEach((buffer, index) => {
        const source = phraseContext.createBufferSource();
        source.buffer = buffer;
        source.connect(phraseContext.destination);
        source.start(at);
        phraseSources.push(source);
        at += buffer.duration + (index === line.length - 1 ? .33 : .035);
      });
    }
    phraseSources.at(-1).onended = stop;
  } catch {
    if (token !== audioToken) return;
    stop();
    notice.textContent = "Запись не загрузилась. Попробуй ещё раз.";
  }
}
function stageReady(i) {
  if (i === 3) return state.built;
  return checks[i].every(id => state.checked[id] === true);
}
function refreshTabs() {
  route.querySelectorAll("button").forEach((tab, i) => {
    tab.toggleAttribute("data-done", stageReady(i));
    if (state.page === i) tab.setAttribute("aria-current", "step");
    else tab.removeAttribute("aria-current");
  });
}
function score(id, correct) {
  if (!(id in state.first)) state.first[id] = correct;
  state.checked[id] = correct;
  save();
  refreshTabs();
}
function heading(title, lead) {
  node("h2", board, title);
  node("p", board, lead, "note");
}
function navigate(page, focus = true) {
  stop();
  state.page = page;
  save();
  render();
  if (focus) {
    board.focus({preventScroll:true});
    board.scrollIntoView({block:"start"});
  }
}
function match() {
  heading("Быстрая разминка", "Прочитай слово с пиньинем, затем найди его значение. При верном ответе слово прозвучит.");
  const grid = node("div", board, "", "grid match-grid");
  const chinese = node("div", grid, "", "grid");
  const russian = node("div", grid, "", "grid");
  chinese.setAttribute("aria-label", "Слова");
  russian.setAttribute("aria-label", "Значения");
  const message = status(board);
  let picked = "";
  const wordButtons = new Map();
  const meaningButtons = new Map();
  warmWords.forEach(([word, , , file]) => {
    const control = button(chinese, "", () => {
      if (state.matched.includes(word)) { clip(file, null, .7); return; }
      picked = picked === word ? "" : word;
      message.textContent = picked ? "Найди значение выбранного слова." : "";
      update();
    }, "secondary word");
    control.dataset.word = word;
    reading(control, word);
    wordButtons.set(word, control);
  });
  [4,2,5,0,3,1].forEach(i => {
    const [word, ru, pinyin, file] = warmWords[i];
    const control = button(russian, ru, () => {
      if (!picked) { message.textContent = "Выбери китайское слово слева."; return; }
      if (picked !== word) {
        score("word-" + picked, false);
        message.textContent = "Пока не пара. Сравни знаки и попробуй ещё раз.";
        return;
      }
      state.matched.push(word);
      score("word-" + word, true);
      picked = "";
      update();
      message.textContent = word + " — " + pinyin + " — " + ru + ".";
      clip(file, null, .7);
    });
    meaningButtons.set(word, control);
  });
  function update() {
    for (const [word, control] of wordButtons) {
      const solved = state.matched.includes(word);
      control.setAttribute("aria-pressed", String(picked === word));
      control.classList.toggle("solved", solved);
      meaningButtons.get(word).disabled = solved;
      meaningButtons.get(word).classList.toggle("solved", solved);
    }
  }
  update();
  hint(board, "Вспомнить похожие слова", "中午 · 下午　/　晚上 · 睡觉　/　做 + 作业",
    "zhōngwǔ · xiàwǔ / wǎnshang · shuìjiào / zuò + zuòyè",
    "中午 — полдень, 下午 — после полудня. 晚上 — вечер, 睡觉 — действие. В 做作业: 做 — делать, 作业 — домашнее задание.");
}
function selectField(parent, id, label, options) {
  const field = node("select", parent);
  field.setAttribute("aria-label", label);
  const placeholder = node("option", field, "Выбери");
  placeholder.value = "";
  for (const choice of options) {
    const [value, title] = Array.isArray(choice) ? choice : [choice, choice];
    const opt = node("option", field, title);
    opt.value = value;
  }
  field.id = id;
  return field;
}
function questionGroup(parent, ids, label, message) {
  const controls = [];
  function apply(control) {
    const correct = state.checked[control.id];
    if (correct === undefined) delete control.element.dataset.result;
    else control.element.dataset.result = correct ? "ok" : "retry";
    if (control.explanation) control.explanation.hidden = correct === undefined;
  }
  function choose(id, value) {
    const control = controls.find(item => item.id === id);
    if (state.answers[id] === value) return;
    state.answers[id] = value;
    delete state.checked[id];
    message.textContent = "";
    apply(control);
    save();
    refreshTabs();
  }
  function add(control) {
    controls.push(control);
    apply(control);
  }
  button(parent, label, () => {
    let count = 0;
    for (const control of controls) {
      if (state.answers[control.id]) {
        const correct = state.answers[control.id] === control.expected;
        score(control.id, correct);
        if (correct) count++;
      }
      apply(control);
    }
    message.textContent = "Верно: " + count + " из " + ids.length + ". " +
      (count === ids.length ? "Готово." : "Заполни пропуски и проверь отмеченные ответы.");
  }, "");
  return { add, choose };
}
function meals() {
  heading("Завтрак, обед или ужин?", "Собери три фразы, затем ответь на вопрос в двух ситуациях.");
  const grid = node("div", board, "", "grid meals");
  const grammar = node("div", board);
  const footer = node("div", board, "", "actions");
  const message = status(board);
  const group = questionGroup(footer, checks[1], "Проверить", message);
  mealScenes.forEach(([time, image, expected], i) => {
    const id = "meal-" + i;
    const label = node("label", grid);
    const art = node("img", label);
    art.alt = "";
    art.src = "media/homework-daily-routine/" + image + ".webp";
    const [dayPart, clock] = time.split(" · ");
    const moment = node("b", label);
    reading(moment, dayPart);
    moment.append(" · " + clock);
    const select = selectField(label, id, time + ", выбери приём пищи", mealChoices.map(wordChoice));
    select.lang = "zh-CN";
    select.value = state.answers[id] || "";
    group.add({id, element: select, expected});
    select.addEventListener("change", () => group.choose(id, select.value));
  });
  mealDrills.forEach(([question, context, choices, expected, why], i) => {
    const id = "drill-" + i;
    const block = node("div", grammar, "", "drill");
    if (question) {
      const ask = node("p", block, "", "chinese");
      reading(ask, question);
      clipButton(block, "question", "Послушать вопрос", .7);
      ask.style.display = "inline-block";
      ask.style.marginRight = "8px";
    }
    node("p", block, context);
    const options = node("div", block, "", "options");
    const explanation = node("p", block, why, "note");
    const controls = choices.map(value => {
      const control = button(options, "", () => {
        group.choose(id, value);
        controls.forEach(item => item.setAttribute("aria-pressed", String(item === control)));
      });
      control.dataset.word = value;
      reading(control, value);
      control.setAttribute("aria-pressed", String(state.answers[id] === value));
      return control;
    });
    group.add({id, element:block, expected, explanation});
  });
}
function recordings() {
  heading("Дневники Кэ-кэ и Сяоюй", "Послушай короткие записи и выбери, когда каждая девочка встаёт, обедает, возвращается домой и ложится спать.");
  const audioControls = node("div", board, "", "actions");
  const slow = button(audioControls, "0,7× · медленно", () => change(.7));
  const normal = button(audioControls, "1,0× · обычно", () => change(1));
  function change(rate) {
    state.rate = rate;
    audio.playbackRate = rate;
    slow.setAttribute("aria-pressed", String(rate === .7));
    normal.setAttribute("aria-pressed", String(rate === 1));
    save();
  }
  change(state.rate === 1 ? 1 : .7);
  const grid = node("div", board, "", "grid dailies");
  const footer = node("div", board, "", "actions");
  const message = status(board);
  const group = questionGroup(footer, checks[2], "Проверить время", message);
  diaries.forEach(({name, day, prefix, clips}) => {
    const diary = node("section", grid);
    node("h3", diary, name);
    node("p", diary, day, "note");
    clips.forEach(([clipId, action, expected, distractors, hanzi, pinyin]) => {
      const id = prefix + "-" + clipId;
      const episode = node("div", diary, "", "episode");
      clipButton(episode, id);
      hint(episode, "Подсказка", hanzi, pinyin);
      const label = node("label", episode, "", "time");
      reading(node("b", label), action);
      const select = selectField(label, id, name + ", " + action, [expected, ...distractors].sort().map(timeChoice));
      select.value = state.answers[id] || "";
      group.add({id, element:select, expected});
      select.addEventListener("change", () => group.choose(id, select.value));
    });
  });
}
function personal() {
  heading("Мой день в трёх фразах", "Выбери три действия и время по порядку. Прочитай готовые фразы вслух или запиши голосовое Игорю.");
  const grid = node("div", board, "", "grid builder");
  const times = Array.from({length: 38}, (_, i) => {
    const n = i + 10;
    const label = String(Math.floor(n / 2)).padStart(2, "0") + (n % 2 ? ":30" : ":00");
    return [String(n), label + " — " + clockPhrase(n).py];
  });
  const result = node("div", board, "", "model");
  const message = status(board);
  const controls = node("div", board, "", "actions");
  let prepared = [];
  const play = button(controls, "Послушать мой день", () => playDay(prepared, play));
  play.setAttribute("aria-pressed", "false");
  const done = button(controls, "Я прочитала · к итогу", () => {
    state.built = true;
    save();
    navigate(4);
  }, "");
  for (let i = 0; i < 3; i++) {
    const cell = node("div", grid, "", "grid");
    node("h3", cell, "Фраза " + (i + 1));
    for (const [kind, title, opts] of [
      ["time", "Время", times],
      ["action", "Действие", actions.map(([value]) => wordChoice(value))],
    ]) {
      const id = kind + "-" + i;
      const label = node("label", cell, title);
      const select = selectField(label, id, title + ", фраза " + (i + 1), opts);
      if (kind === "action") select.lang = "zh-CN";
      select.value = state.draft[id] || "";
      select.addEventListener("change", () => {
        stop();
        state.draft[id] = select.value;
        state.built = false;
        save();
        refreshTabs();
        show();
      });
    }
  }
  function show() {
    result.replaceChildren();
    prepared = [];
    play.disabled = done.disabled = true;
    message.textContent = "";
    const rows = [0,1,2].map(i => [Number(state.draft["time-" + i]), actions.find(([zh]) => zh === state.draft["action-" + i])]);
    if (rows.some(([n,a]) => !n || !a)) {
      zh("p", result, "我……先……，然后我……。");
      node("p", result, "Wǒ… xiān…, ránhòu wǒ…", "pinyin");
      return;
    }
    if (rows[1][0] < rows[0][0] || rows[2][0] < rows[1][0]) {
      message.textContent = "Поставь время от более раннего к более позднему.";
      return;
    }
    rows.forEach(([time, action], i) => {
      const clock = clockPhrase(time);
      const hanzi = (i === 1 ? "然后我" : "我") + clock.zh + (i === 0 ? "先" : "") + action[0] + "。";
      const pinyin = (i === 1 ? "Ránhòu wǒ " : "Wǒ ") + clock.py + (i === 0 ? " xiān " : " ") + action[1] + ".";
      zh("p", result, hanzi, "chinese");
      node("p", result, pinyin, "pinyin");
      prepared.push([i === 1 ? "builder-then" : "builder-i", "time-" + time,
        (i === 0 ? "first-" : "action-") + actions.indexOf(action)]);
    });
    play.disabled = done.disabled = false;
  }
  show();
}
function summary() {
  heading("Итог домашней работы", "Эту страницу можно сфотографировать или отправить скриншотом Игорю в WhatsApp.");
  const result = node("div", board, "", "result-sheet");
  const all = checks.flat();
  const attempted = all.filter(id => id in state.first);
  node("p", result, "Катя · Дневники · к 13 декабря");
  node("p", result, "С первой попытки: " + attempted.filter(id => state.first[id]).length + " из " + all.length + ".");
  node("p", result, "После повторной проверки: " + all.filter(id => state.checked[id]).length + " из " + all.length + ".");
  if (state.built) node("p", result, "Три фразы о своём дне готовы.");
  const missing = stageNames.flatMap((name, i) => stageReady(i) ? [] : [i]);
  if (missing.length) {
    node("p", result, "Доделай: " + missing.map(i => stageNames[i]).join(", ") + ".");
    button(result, "Продолжить домашку", () => navigate(missing[0]), "");
    return;
  }
  try { localStorage.setItem(key, "true"); } catch {}
  node("p", result, "Все четыре шага пройдены.");
  const home = node("a", result, "Вернуться в кабинет", "action-link");
  home.href = "../index.html#homework";
}
function render() {
  board.replaceChildren();
  notice.textContent = "";
  [match, meals, recordings, personal, summary][state.page]();
  refreshTabs();
  back.disabled = state.page === 0;
  next.disabled = state.page === 4;
  next.textContent = state.page === 3 ? "Посмотреть итог" : "Дальше";
  document.querySelector("#position").textContent = state.page === 4 ? "Итог" : "Шаг " + (state.page + 1) + " из 4";
}
stageNames.forEach((name, index) => button(route, name, () => navigate(index)));
back.addEventListener("click", () => navigate(state.page - 1));
next.addEventListener("click", () => navigate(state.page + 1));
render();
