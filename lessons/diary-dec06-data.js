const warmWords = [
  ["中午", "полдень", "zhōngwǔ", "noon"],
  ["回家", "возвращаться домой", "huí jiā", "return"],
  ["做作业", "делать домашку", "zuò zuòyè", "homework"],
  ["睡觉", "ложиться спать", "shuìjiào", "sleep"],
  ["午睡", "спать днём", "wǔshuì", "nap"],
  ["不要", "не хочу", "bú yào", "refuse"],
];

const mealChoices = ["吃午饭", "吃晚饭", "吃早饭"];
const mealScenes = [
  ["早上 · 07:30", "notebook-morning", "吃早饭"],
  ["中午 · 12:00", "notebook-noon", "吃午饭"],
  ["晚上 · 18:30", "notebook-evening", "吃晚饭"],
];
const mealDrills = [
  ["你吃了吗？", "Ты уже поела. Ответь.", ["我没吃", "我吃了", "我没吃了"], "我吃了", "Частица 了 (le) показывает, что действие уже произошло."],
  ["你吃了吗？", "Ты ещё не ела. Ответь.", ["我没吃了", "我吃了", "我没吃"], "我没吃", "После 没吃 (méi chī) частица 了 (le) здесь не нужна."],
  ["", "Ты не хочешь обедать. Как ответишь?", ["我要吃午饭", "我不要吃午饭"], "我不要吃午饭", "不要 (bú yào) означает «не хочу». Перед четвёртым тоном 不 (bù) звучит вторым тоном (bú)."],
];

const diaries = [
  {
    name: "Кэ-кэ", day: "понедельник", prefix: "keke",
    clips: [
      ["am", "起床", "06:00", ["06:30", "08:30"], "早上六点起床，六点半吃早饭。", "Zǎoshang liù diǎn qǐchuáng, liù diǎn bàn chī zǎofàn."],
      ["noon", "吃午饭", "12:00", ["11:30", "12:30"], "中午十二点吃午饭。", "Zhōngwǔ shí’èr diǎn chī wǔfàn."],
      ["pm", "回家", "14:30", ["15:00", "16:00"], "下午两点半回家，四点做作业。", "Xiàwǔ liǎng diǎn bàn huí jiā, sì diǎn zuò zuòyè."],
      ["night", "睡觉", "22:30", ["18:00", "22:00"], "晚上六点吃晚饭，十点半睡觉。", "Wǎnshang liù diǎn chī wǎnfàn, shí diǎn bàn shuìjiào."],
    ],
  },
  {
    name: "Сяоюй", day: "суббота", prefix: "xiaoyu",
    clips: [
      ["am", "起床", "08:30", ["08:00", "09:00"], "早上八点半起床，九点吃早饭。", "Zǎoshang bā diǎn bàn qǐchuáng, jiǔ diǎn chī zǎofàn."],
      ["noon", "吃午饭", "12:30", ["12:00", "13:00"], "中午十二点半吃午饭。", "Zhōngwǔ shí’èr diǎn bàn chī wǔfàn."],
      ["pm", "回家", "15:00", ["14:30", "15:30"], "下午三点回家。", "Xiàwǔ sān diǎn huí jiā."],
      ["night", "睡觉", "22:00", ["19:00", "22:30"], "晚上七点吃晚饭，十点睡觉。", "Wǎnshang qī diǎn chī wǎnfàn, shí diǎn shuìjiào."],
    ],
  },
];

const actions = [
  ["起床", "qǐchuáng"], ["吃早饭", "chī zǎofàn"], ["吃午饭", "chī wǔfàn"],
  ["午睡", "wǔshuì"], ["回家", "huí jiā"], ["做作业", "zuò zuòyè"],
  ["吃晚饭", "chī wǎnfàn"], ["睡觉", "shuìjiào"],
];
const readings = new Map([
  ...warmWords.map(([word, , pinyin]) => [word, pinyin]),
  ...actions,
  ["早上", "zǎoshang"], ["下午", "xiàwǔ"], ["晚上", "wǎnshang"],
  ["你吃了吗？", "Nǐ chī le ma?"],
  ["我吃了", "wǒ chī le"], ["我没吃", "wǒ méi chī"], ["我没吃了", "wǒ méi chī le"],
  ["我要吃午饭", "wǒ yào chī wǔfàn"], ["我不要吃午饭", "wǒ bú yào chī wǔfàn"],
]);
function wordChoice(word) {
  return [word, word + " — " + readings.get(word)];
}
const clockNames = [
  ["十二", "shí’èr"], ["一", "yī"], ["两", "liǎng"], ["三", "sān"], ["四", "sì"], ["五", "wǔ"],
  ["六", "liù"], ["七", "qī"], ["八", "bā"], ["九", "jiǔ"], ["十", "shí"], ["十一", "shíyī"],
];
function clockPhrase(value) {
  const hour = Math.floor(value / 2);
  const half = value % 2;
  const [part, pyPart] = hour < 12 ? ["早上","zǎoshang"] : hour === 12 ? ["中午","zhōngwǔ"]
    : hour < 18 ? ["下午","xiàwǔ"] : ["晚上","wǎnshang"];
  const [number, pinyin] = clockNames[hour % 12];
  return {zh:part + number + "点" + (half ? "半" : ""), py:pyPart + " " + pinyin + " diǎn" + (half ? " bàn" : "")};
}
function timeChoice(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return [time, time + " — " + clockPhrase(hours * 2 + minutes / 30).py];
}
