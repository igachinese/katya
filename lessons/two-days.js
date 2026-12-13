import {setupLessonRoute} from './lesson-route.js';

const unit = 'two-days';
let player;
const notice = document.querySelector('#lesson-audio-status');
function speak(clip) {
  film.pause(); player?.pause();
  const current = new Audio(`media/${clip.startsWith("short-")?"diary-dec06/"+clip.slice(6):unit+"/studio/"+clip}.mp3`);
  player = current;
  notice.textContent = '';
  current.play().catch(error => {
    if (player === current && error.name !== 'AbortError') notice.textContent = 'Запись не загрузилась. Открой текст рядом с заданием.';
  });
}
window.addEventListener('pagehide', () => player?.pause());
const recordings = [
  {"id": "schoolday", "title": "Кэ-кэ · понедельник", "text": "星期一，我早上六点起床，六点半吃早饭。中午十二点吃午饭。下午两点半回家，四点做作业。晚上六点吃晚饭，十点半睡觉。"},
  {"id": "saturday", "title": "Сяоюй · суббота", "text": "星期六，我早上八点半起床，九点吃早饭。中午十二点半吃午饭。下午三点回家。晚上七点吃晚饭，十点睡觉。"}
];
document.querySelector('#diary-sources').innerHTML = recordings.map(({id,title,text}) =>
  `<article class="lesson-cell"><h3>${title}</h3>
    <div class="actions">
      <button class="btn" type="button" data-clip="${id}">Слушать</button>
      <button class="btn secondary" type="button" data-clip="${id}-slow">Медленнее</button>
    </div>
    <details class="hint"><summary>Текст записи</summary><p class="listen-line" lang="zh">${text}</p></details></article>`).join('');

const rows = [
  ["起床", "Подъём", "06:00", "08:30", ["06:30", "08:00"]],
  ["吃午饭", "Обед", "12:00", "12:30", ["11:30", "13:00"]],
  ["回家", "Возвращение домой", "14:30", "15:00", ["14:00", "16:00"]],
  ["睡觉", "Сон", "22:30", "22:00", ["21:30", "23:00"]]
];
const form = document.querySelector('#schedule-check');
const days = ['понедельник','суббота'];
form.querySelector('tbody').innerHTML = rows.map(([zh,ru,mon,sat,distractors]) => {
  const choices = [mon,sat,...distractors].sort();
  return `<tr><th scope="row"><b lang="zh">${zh}</b><span>${ru}</span></th>
    ${[mon,sat].map((answer,i) => `<td><select aria-label="${ru}, ${days[i]}" data-answer="${answer}">
      <option value="">—</option>${choices.map(time => `<option>${time}</option>`).join('')}
      </select></td>`).join('')}</tr>`;
}).join('');
const scheduleStatus = document.querySelector('#schedule-status');
const timings = [...form.querySelectorAll('select')];
form.addEventListener('submit', event => {
  event.preventDefault();
  let correct = 0;
  let missing = 0;
  for (const choice of timings) {
    const matches = choice.value === choice.dataset.answer;
    if (matches) correct++;
    if (!choice.value) missing++;
    choice.toggleAttribute('data-correct', matches);
    choice.toggleAttribute('data-retry', !!choice.value && !matches);
  }
  scheduleStatus.textContent = correct === timings.length ? 'Всё совпало. Назови два отличия между днями полными фразами.' :
    'Совпало ' + correct + ' из ' + timings.length + '. ' + (missing ? 'Заполни пустые поля и переслушай спорные места.' : 'Переслушай отмеченные строки.');
});
form.addEventListener('change', event => {
  event.target.removeAttribute('data-correct');
  event.target.removeAttribute('data-retry');
  scheduleStatus.textContent = '';
});
const routes = {bus:'坐公共汽车',bicycle:'骑自行车',walk:'走路'};
const routeButtons = [...document.querySelectorAll('[data-route]')];
const breakfast = document.querySelector('#route-breakfast');
const combined = document.querySelector('#route-combined');
const routePlaceholder = document.querySelector('#route-placeholder');
let selectedRoute;
function drawRoute() {
  const route = routes[selectedRoute];
  const ready = !!(route && breakfast.value);
  combined.hidden = !ready;
  routePlaceholder.hidden = ready;
  combined.textContent = ready ? '我早上'+breakfast.value+'先吃早饭，然后'+route+'去学校。' : '';
}
breakfast.addEventListener('change',drawRoute);
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.clip) speak(button.dataset.clip);
  if (button.dataset.route) {
    selectedRoute = button.dataset.route;
    for (const item of routeButtons) item.setAttribute('aria-pressed', String(item === button));
    document.querySelector('#route-phrase').textContent = '我'+routes[selectedRoute]+'去学校。';
    drawRoute();
    speak(selectedRoute);
  }
});

const routineArt = 'media/daily-routine/studio/';
const moments = [
  {id:'sleep', ru:'Лечь спать', img:routineArt + 'sleep.webp'},
  {id:'wake', ru:'Встать', img:routineArt + 'wake.webp'},
  {id:'lunch', ru:'Пообедать', img:'media/homework-daily-routine/notebook-noon.webp'},
  {id:'breakfast', ru:'Позавтракать', img:routineArt + 'breakfast.webp'},
];
const expectedOrder = ['wake','breakfast','lunch','sleep'];
const chosenOrder = [];
const list = document.querySelector('#sequence-track');
const checkpoint = document.querySelector('#sequence-status');
const checkOrder = document.querySelector('#sequence-check');
const undo = document.querySelector('#sequence-undo');
const momentHolder = document.querySelector('#sequence-cards');
momentHolder.innerHTML = moments.map(moment => `<button class="photo-choice" type="button" data-moment="${moment.id}">
  <img src="${moment.img}" alt="" width="384" height="384"><span>${moment.ru}</span></button>`).join('');
const momentButtons = [...momentHolder.querySelectorAll('button')];
function drawSequence() {
  list.innerHTML = chosenOrder.map(id => `<li>${moments.find(moment => moment.id === id).ru}</li>`).join('');
  for (const moment of momentButtons) moment.disabled = chosenOrder.includes(moment.dataset.moment);
  checkOrder.disabled = chosenOrder.length !== expectedOrder.length;
  undo.disabled = !chosenOrder.length;
}
for (const button of momentButtons) button.addEventListener('click', () => {
  chosenOrder.push(button.dataset.moment);
  checkpoint.textContent = '';
  drawSequence();
  (momentButtons.find(moment => !moment.disabled) || checkOrder).focus({preventScroll:true});
});
undo.addEventListener('click', () => {
  const removed = chosenOrder.pop();
  checkpoint.textContent = '';
  drawSequence();
  momentButtons.find(moment => moment.dataset.moment === removed)?.focus({preventScroll:true});
});
checkOrder.addEventListener('click', () => {
  const firstWrong = expectedOrder.findIndex((id,index) => id !== chosenOrder[index]);
  checkpoint.textContent = firstWrong === -1
    ? 'Верно! Перескажи этот день. Начни с xiān и продолжи ránhòu.'
    : 'Переслушай запись и проверь порядок с шага ' + (firstWrong + 1) + '.';
});
drawSequence();

const transport = [
  ['bus','Автобус'],
  ['bicycle','Велосипед'],
  ['walk','Пешком'],
];
const transportHolder = document.querySelector('#transport-picks');
transportHolder.innerHTML = transport.map(([id,title]) => `<button type="button" class="photo-choice" data-transport="${id}">
  <img src="media/two-days/transport-${id}.webp" alt="" width="384" height="384"><span>${title}</span></button>`).join('');
const transportFeedback = document.querySelector('#transport-status');
transportHolder.addEventListener('click', event => {
  const picked = event.target.closest('[data-transport]');
  if (!picked) return;
  const correct = picked.dataset.transport === 'bicycle';
  transportFeedback.textContent = correct
    ? 'На велосипеде. 骑自行车 (qí zìxíngchē) — ехать на велосипеде. А как добираешься ты?'
    : 'Переслушай фразу после 七点半 (qī diǎn bàn) и сравни её с подсказкой.';
  if (correct) {
    picked.dataset.correct = '';
    picked.closest('.route-task').querySelector('details').open = true;
    for (const option of transportHolder.querySelectorAll('button')) option.disabled = true;
  }
});

document.querySelector('#diary-gist').addEventListener('click', event => {
  const choice = event.target.closest('[data-gist]');
  if (!choice) return;
  const correct = choice.dataset.gist === 'keke';
  document.querySelector('#diary-gist-status').textContent = correct
    ? 'Верно. Теперь найди точное время в обеих записях.'
    : 'Переслушай начало двух дневников и сравни время подъёма.';
  for (const button of event.currentTarget.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button === choice));
  }
});

function checkTwo(formId, fields, statusId, success) {
  const form = document.querySelector(formId);
  const status = document.querySelector(statusId);
  const responses = fields.map(([selector, answer, hint]) => [document.querySelector(selector), answer, hint]);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const missing = responses.find(([field]) => !field.value);
    if (missing) {
      status.textContent = 'Заполни оба поля.';
      missing[0].focus();
      return;
    }
    const wrong = [];
    for (const [field, answer, hint] of responses) {
      const correct = field.value === answer;
      field.toggleAttribute('data-correct',correct);
      field.toggleAttribute('data-retry',!correct);
      field.setAttribute('aria-invalid',String(!correct));
      if (!correct) wrong.push(hint);
    }
    status.textContent = wrong.length ? 'Совпало '+(responses.length-wrong.length)+' из 2. '+wrong[0] : success;
  });
  form.addEventListener('change', event => {
    for (const attribute of ['data-correct','data-retry','aria-invalid']) event.target.removeAttribute(attribute);
    status.textContent = '';
  });
}

checkTwo('#correct-report', [
  ['#correct-wake','06:00','В дневнике время подъёма звучит перед 起床 (qǐchuáng).'],
  ['#correct-home','14:30','В дневнике время возвращения звучит перед 回家 (huí jiā).'],
], '#correct-report-status', 'Обе детали верны. Теперь передай исправления по-китайски.');
checkTwo('#katya-exit', [
  ['#exit-time','07:30','Прочитай, какое время стоит перед 吃早饭 (chī zǎofàn).'],
  ['#exit-route','walk','Найди действие после 然后 (ránhòu).'],
], '#katya-exit-status', 'Оба ответа верны. Теперь придумай свою версию и скажи её вслух.');


const get=s=>document.querySelector(s)
const goal='Скажи, во сколько ты завтракаешь и как потом добираешься до школы.'
get('#morning-title').insertAdjacentHTML('afterend',`<div class="take"><b>Первая попытка · 20 секунд</b><p>${goal} Если забыла слово, покажи жестом. В конце попробуем ещё раз.</p><div id="mix"></div></div>`)
const pairs=[
 ['Полдень · 12:00','zhōngwǔ','xiàwǔ','short-noon','中午'],
 ['Делаю уроки','zuò zuòyè','huí jiā','short-homework','做作业'],
 ['Ложусь спать','shuìjiào','wǎnshang','short-sleep','睡觉'],
 ['Возвращаюсь домой','huí jiā','zuò zuòyè','short-return','回家']
]
function mix(i){
 const box=get('#mix')
 if(i===4){box.innerHTML='<b>Теперь соедини два действия</b><p class="py">Wǒ xiān huí jiā, ránhòu zuò zuòyè.</p>Сначала я возвращаюсь домой, потом делаю уроки. А у тебя так же?';return}
 const [ru,a,b,file,zh]=pairs[i]
 box.innerHTML=`<b>Перед выходом · ${i+1}/4</b><p>${ru} · Скажи и выбери</p><div class="options">${(i===0||i===3?[b,a]:[a,b]).map(x=>'<button>'+x+'</button>').join('')}</div><div role="status"></div>`
 box.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
 const status=box.querySelector('[role=status]')
 if(btn.textContent!==a){status.textContent=['Xiàwǔ — после полудня. Как сказать «полдень»?','Huí jiā — вернуться домой. Ищи действие с zuò.','Wǎnshang — вечер. Нужно действие.','Zuò zuòyè — делать уроки. Как вернуться домой?'][i];return}
 speak(file);box.querySelectorAll('button').forEach(x=>x.disabled=true)
 status.innerHTML=`<strong>${zh} · ${a}</strong> <button>Дальше →</button>`
 status.querySelector('button').onclick=()=>mix(i+1)
 })
}
mix(0)
document.querySelectorAll('#diary-sources article').forEach((el,i)=>{
 el.querySelector('details').insertAdjacentHTML('beforebegin','<div class="chunks">'+['am','noon','pm','night'].map((x,j)=>`<button data-clip="short-${i?'xiaoyu':'keke'}-${x}">▶ ${['Утро','Обед','После обеда','Вечер'][j]}</button>`).join('')+'</div>')
})
get('#interview-title').insertAdjacentHTML('afterend',`<div class="take"><b>Кинопроба · Другое утро</b><p>Посмотри один раз. Запомни время завтрака и транспорт.</p><video playsinline controls preload="metadata" aria-label="Утро школьницы" src="media/two-days/morning.mp4"></video><button id="dub">Озвучить самой · без звука</button> <button id="original">▶ С голосом</button>
<details><summary>Сверить реплику</summary><p lang="zh">我早上六点半吃早饭，然后坐公共汽车去学校。</p></details>
<p>А теперь измени одну деталь. Пусть Игорь угадает, что изменилось.</p></div>`)
const film=get('.take video')
film.onplay=()=>player?.pause()
for(const id of ['dub','original'])get('#'+id).onclick=()=>{film.muted=id==='dub';film.currentTime=0;film.play().catch(()=>notice.textContent='Нажми ▶ на видео.')}
get('#review').insertAdjacentHTML('beforeend',`<div class="take"><b>Вторая попытка · Закрой образец</b><p>${goal} Соедини действия словами «сначала» и «потом». Задай Игорю встречный вопрос.</p>
<details><summary>Нужна опора</summary><p>Wǒ zǎoshang … xiān …, ránhòu … qù xuéxiào. Nǐ ne?</p></details>
<p>Что получилось без помощи?</p>${['Назвала время завтрака','Связала два действия','Сказала, как еду или иду в школу','Спросила собеседника'].map(x=>'<label><input type="checkbox"> '+x+'</label>').join('')}<div role="status" id="reflect"></div></div>`)
get('#review').onchange=()=>{const n=document.querySelectorAll('#review input:checked').length;get('#reflect').textContent=n===4?'Попробуй ещё раз с другим временем.':n?'Выбери один оставшийся пункт и попробуй ещё раз.':''}
const vocab='坐公共汽车:zuò gōnggòng qìchē|骑自行车:qí zìxíngchē|去学校:qù xuéxiào|走路:zǒulù|星期一:xīngqīyī|星期六:xīngqīliù|今天:jīntiān|可可:Kěkě|小雨:Xiǎoyǔ|早上:zǎoshang|中午:zhōngwǔ|下午:xiàwǔ|晚上:wǎnshang|起床:qǐchuáng|吃早饭:chī zǎofàn|吃午饭:chī wǔfàn|吃晚饭:chī wǎnfàn|回家:huí jiā|做作业:zuò zuòyè|睡觉:shuìjiào|然后:ránhòu|怎么:zěnme|十二:shí’èr|十:shí|两:liǎng|三:sān|四:sì|六:liù|七:qī|八:bā|九:jiǔ|点:diǎn|半:bàn|几:jǐ|我:wǒ|你:nǐ|先:xiān|坐:zuò|骑:qí'.split('|').map(v=>v.split(':'))
function py(str){for(const [zh,p] of vocab)str=str.replaceAll(zh,p+' ');return str.replace(/ *，/g,', ').replace(/ *。/g,'. ').replace(/ *？/g,'? ').trim()}
document.querySelectorAll('p[lang=zh],span[lang=zh],th b[lang=zh]').forEach(el=>{
 const hint=document.createElement(el.tagName==='SPAN'?'span':'small');hint.className='py';hint.lang='zh-Latn';el.after(hint)
 const update=()=>{hint.textContent=' '+py(el.textContent);hint.hidden=!el.textContent}
 update();new MutationObserver(update).observe(el,{childList:true})
})
get('#pyToggle').onclick=e=>{const off=document.body.classList.toggle('no-py');e.currentTarget.textContent=off?'Показать пиньинь':'Пиньинь ✓';e.currentTarget.setAttribute('aria-pressed',String(!off))}
setupLessonRoute({stopAudio:()=>{player?.pause();film.pause()}})
