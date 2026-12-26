// Three listening stops before the original activities in chapters 8–10.
const journals=[
 {
  title:'Два времени', place:'Перед школой',
  cue:'Линьлинь прислала три записи для дневника класса. Кот прошёлся по клавиатуре и сбил время. Когда она завтракает, а когда едет в школу?',
  lines:[
   [.1,2.77,'我早上七点半吃早饭。','Wǒ zǎoshang qī diǎn bàn chī zǎofàn.','Я завтракаю в половине восьмого утра.'],
   [2.91,6.17,'八点，我坐校车去学校。','Bā diǎn, wǒ zuò xiàochē qù xuéxiào.','В восемь я еду в школу на школьном автобусе.'],
   [6.30,7.64,'你呢？','Nǐ ne?','А ты?']
  ],
  hint:'Послушай, после какого времени слышно 吃早饭. Какое время стоит перед 我坐校车?',
  question:'А как проходит твоё утро?',
  prompt:'Ответь Линьлинь двумя фразами. Назови своё время завтрака и расскажи, как ты едешь в школу.',
  start:'我早上……点吃早饭。我……点……去学校。',
  key:'Время и школьный автобус', done:'Время восстановлено. Теперь добавь свой голос в дневник.',
  answer:[15,16,2]
 },
 {
  title:'Планы изменились', place:'По дороге',
  cue:'В дневнике осталась вчерашняя подпись. Как Линьлинь добиралась до школы вчера и что изменилось сегодня?',
  lines:[
   [.1,3.63,'昨天，我骑自行车去学校。','Zuótiān, wǒ qí zìxíngchē qù xuéxiào.','Вчера я поехала в школу на велосипеде.'],
   [3.77,5.76,'今天下雨了。','Jīntiān xià yǔ le.','Сегодня пошёл дождь.'],
   [5.92,8.78,'我坐公共汽车去学校。','Wǒ zuò gōnggòng qìchē qù xuéxiào.','Я еду в школу на автобусе.']
  ],
  hint:'昨天 — вчера, 今天 — сегодня. Послушай, где звучит 骑, а где 坐.',
  question:'А если завтра дождь?',
  prompt:'Расскажи, как поедешь ты. Теперь спроси Игоря, как он добирается до школы.',
  start:'我……去学校。你怎么……？',
  key:'Вчера и сегодня',done:'Подписи на месте. Скажи, почему Линьлинь поменяла планы. Можно ответить по-русски.',
  answer:[1,0]
 },
 {
  title:'После звонка', place:'Дома',
  cue:'Последняя запись пришла без подписей. Запомни время и три дела Линьлинь. Какой вопрос она задаст тебе в конце?',
  lines:[
   [.1,3.46,'下午四点，我走路回家。','Xiàwǔ sì diǎn, wǒ zǒulù huí jiā.','В четыре часа дня я иду домой пешком.'],
   [3.58,6.70,'我先吃苹果，然后做作业。','Wǒ xiān chī píngguǒ, ránhòu zuò zuòyè.','Я сначала ем яблоко, потом делаю уроки.'],
   [6.82,9.12,'你回家以后做什么？','Nǐ huí jiā yǐhòu zuò shénme?','Что ты делаешь, когда возвращаешься домой?']
  ],
  hint:'回家 — вернуться домой. Слушай, какое дело стоит после 先, а какое после 然后.',
  question:'Твоя страница дневника',
  prompt:'Как ты возвращаешься домой? Что делаешь сначала и что потом? Поменяй хотя бы одну деталь в рассказе.',
  start:'我……回家。我先……，然后……。',
  key:'Дорога домой и порядок дел',done:'Дневник собран. Что спросила Линьлинь в конце?',
  answer:[1,2,0,1]
 }
]
const journalWords={'校车':'xiàochē','呢':'ne','昨天':'zuótiān','下雨':'xià yǔ','了':'le','苹果':'píngguǒ','以后':'yǐhòu','做':'zuò','什么':'shénme','车':'chē','听':'tīng'}
const isStop=i=>i>=7&&i<=9
function inJournal(){return isStop(S.i)&&S.journalOpen}
function entry(i=S.i){
 const store=S.diary??={}
 return store[i]??={answers:i===7?[14,14]:[],heard:0,tries:0,solved:false,view:'listen'}
}
const currentStory=()=>journals[S.i-7]
function openStop(i){jump(i,true)}
function step(direction){
 if(inJournal()&&direction===1)return jump(S.i,false)
 if(isStop(S.i)&&!inJournal()&&direction===-1)return openStop(S.i)
 jump(S.i+direction,direction===1&&isStop(S.i+direction))
}
function journalPlan(){
 stopMedia()
 dialog(`<h2>Продолжение · 60 минут</h2>
 <p>Катя отвечает вслух. Нажимайте по её указанию. Начните со свежего сообщения, даже если дома не успели потренироваться. Первую версию ответа выслушайте до текста.</p>
 <p><b>0–12 минут · 8.</b> Различите два времени, попросите ответить про свой автобус. В дневнике исправьте ошибку с глаголом. Поменяйте одно время и повторите без образца.</p>
 <p><b>12–23 · 9.</b> Вчера и сегодня. Предложите показать жестом два способа движения. Если сложно, разберите одну фразу и сократите обмен ролями.</p>
 <p><b>23–33 · 10.</b> Верните событиям порядок, дайте короткую паузу. Спросите, что Катя делает после школы. Достаточно двух простых фраз.</p>
 <p><b>33–45 · 11–12.</b> Вернитесь к сообщению Сяоюй. Сначала зафиксируйте слух и ответ отдельно. После этого откройте разбор.</p>
 <p><b>45–55 · 13–14.</b> Новая запись Кэ-кэ. Проверьте, к какому действию относится время, и попросите ответить о себе. При быстром темпе измените и время, и транспорт.</p>
 <p><b>55–60 · 15.</b> Сравните только отмеченные попытки. Печать до сброса. Для короткого занятия пропустите ролевой дубль, сохраните обе финальные записи.</p>
 <div class="row">${B('К Сяоюй','jump(10)','hot')}${B('План первой части','popup.close();teacher()')}</div>`)
}
function journal(){
 const j=currentStory(), d=entry(), n=S.i-6
 return `<section class="spread journal">
 <div class="journalMedia">
 <div class="sceneArt"><img src="${asset('story'+n+'.webp')}" alt="Линьлинь записывает сообщение"><span>Линьлинь · ${j.place}</span></div>
 <div class="deck">
 <div class="track17"><button id="listen17" class="listen17" aria-label="Слушать запись" onclick="journalToggle()">▶</button>
 <div class="signal" aria-hidden="true">${Array.from({length:56},(_,i)=>`<i style="height:${12+74*Math.abs(Math.sin(i*.62)*Math.cos(.1*i))}%"></i>`).join('')}</div>
 <output id="sec17">0:0${Math.floor(j.lines[2][1]+.5)}</output></div>
 <div class="deckControls">${B('Сначала','journalPlay(-1,1,true)')}${B('Медленнее','journalPlay(-1,.74,true)')}</div>
 </div></div><article><div class="journalHead"><span>Голосовое ${n} из 3</span><span class="thread17">${journals.map((v,k)=>`<i class="${k===n-1?'now':S.diary?.[7+k]?.solved?'ok':''}"></i>`).join('')}</span></div>
 <h2>${j.title}</h2><section id="storyTask"></section>
 <div id="playStatus" aria-live="polite"></div></article></section>`
}
const stamp=n=>String(Math.floor(n/2)).padStart(2,'0')+':'+(n%2?'30':'00')
function pickRow(label,items,index,d){
 return `<fieldset><legend>${label}</legend><div class="row">${items.map((w,k)=>`<button aria-pressed="${d.answers[index]===k}" onclick="choose17(${index},${k})">${w}</button>`).join('')}</div></fieldset>`
}
function hearingGame(d){
 if(S.i===7)return ['Завтрак','Поездка'].map((w,k)=>`<div class="time17"><strong>${w}</strong><button aria-label="${w} на полчаса раньше" onclick="clock17(${k},-1)">−</button><output>${stamp(d.answers[k])}</output><button aria-label="${w} на полчаса позже" onclick="clock17(${k},1)">+</button></div>`).join('')+pickRow('Как она едет?',['Пешком','На велосипеде','На школьном автобусе'],2,d)
 if(S.i===8)return ['Вчера','Сегодня'].map((t,i)=>pickRow(t,['Автобус','Велосипед','Пешком'],i,d)).join('')
 const events=['Делает уроки','Идёт домой','Ест яблоко']
 return pickRow('Когда она идёт домой?',['15:30','16:00','16:30'],3,d)+`<p>Нажимай по порядку. Повторный клик убирает событие.</p><div class="row">${events.map((t,i)=>{const pos=d.answers.indexOf(i);const on=pos>=0&&pos<3;return `<button aria-pressed="${on}" onclick="order17(${i})">${on?(pos+1)+'. ':''}${t}</button>`}).join('')}</div>`
}
function choose17(k,v){entry().answers[k]=v;displayTask()}
function clock17(k,offset){choose17(k,Math.max(12,Math.min(19,entry().answers[k]+offset)))}
function order17(v){
 let a=entry().answers,b=a.slice(0,3).filter(Number.isInteger)
 if(b.includes(v))b.splice(b.indexOf(v),1);else b.push(v)
 entry().answers=[b[0],b[1],b[2],a[3]]
 displayTask()
}
function check17(){
 stopMedia()
 const d=entry(),j=currentStory()
 if(j.answer.some((_,k)=>!Number.isInteger(d.answers[k])))return displayTask('Заполни все части записи.')
 d.tries++
 const errors=j.answer.map((v,k)=>v!==d.answers[k])
 if(!errors.includes(true)){
  d.solved=true;d.view='say'
  d.result=d.help?'С опорой':d.tries>1?'После исправления':d.started>1||d.slow?'После повтора или замедления':'С первого раза'
  displayTask()
 }else{
  const tip=S.i===7?(errors[0]?'Проверь время завтрака.':errors[1]?'Послушай ещё раз, когда она едет в школу.':'Вспомни, на чём она едет.') : S.i===8?'Сравни первую и последнюю фразу.':'Проверь '+(errors[3]?'время возвращения.':'порядок дел после школы.')
  displayTask(tip+(d.tries>=2?' Можно открыть подсказку или разобрать по фразам.':''))
 }
}
function journalHelp(){const d=entry();if(!d.solved)d.help=true;support('oral'+S.i,2);save()}
function openReview(){stopMedia();journalHelp();entry().view='review';displayTask()}
function journalReturn(){stopMedia();entry().view=entry().solved?'say':'listen';displayTask()}
function displayTask(msg=''){
 const box=$('#storyTask'),j=currentStory(),d=entry()
 if(!box)return
 let html=''
 if(d.view==='review'){
  html=`<div class="row">${B('Вернуться к заданию','journalReturn()')}${B('Мой дубль','journalPlay(-1,.8,true,true)','hot')}</div>
  <small>Говори вместо Линьлинь, когда строка подсветится.</small>${j.lines.map((l,i)=>`<section class="line" id="phrase${i}"><div lang="zh">${words(l[2])}</div><small></small>
  <div class="row">${B('Слушать','journalPlay('+i+')')}${B('Медленно','journalPlay('+i+',.72)')}</div>
  <details><summary>Чтение и перевод</summary>${l[3]}<br>${l[4]}</details></section>`).join('')}`
 }else if(d.solved){
  html=`<p class="solved17">${j.done}</p><h3>${j.question}</h3><p>${j.prompt}</p>
  <details ontoggle="if(this.open&&this.isConnected)journalHelp()"><summary>Подскажи начало</summary><p lang="zh">${j.start}</p></details>
  ${B('Разобрать по фразам','openReview()')}
  ${assess('oral'+S.i,'Устный ответ · отметьте вместе')}`
 }else{
  html=`<p>${j.cue}</p>`
  if(!d.heard)html+=`<p class="first17">Сначала послушай без текста и расскажи, что удалось понять.</p>${B('Слушать сообщение','journalToggle()','hot')}`
  else html+=hearingGame(d)+`<div class="row action17">${B('Проверить','check17()','hot')}${B('По фразам','openReview()')}</div>
    <div role="status" class="note">${msg}</div><details ontoggle="if(this.open&&this.isConnected)journalHelp()"><summary>Нужна подсказка?</summary>${j.hint}</details>`
 }
 box.innerHTML=html;annotate(box)
 $('#py').hidden=!d.heard
 $('#sounds').hidden=!d.heard
 $('#next').disabled=!d.solved
 $('#next').textContent=['К дневнику','К диалогу','К рассказу'][S.i-7]
 save()
}

const journalAudio=new Audio()
let journalFrame, journalRun=0, journalMode=''
function journalToggle(){
 if(!journalMode)return journalPlay()
 const [line,speed,dub]=journalMode.split(':')
 return journalPlay(Number(line),Number(speed),false,dub==='true')
}
function stopJournal(){
 cancelAnimationFrame(journalFrame);journalRun++
 journalAudio.pause();journalMode=''
 journalAudio.onended=null
 if($('#listen17')){$('#listen17').textContent='▶';$('#listen17').setAttribute('aria-label','Слушать запись')}
 $('.sceneArt')?.classList.remove('moving')
 document.querySelectorAll('.journal .speaking').forEach(el=>el.classList.remove('speaking'))
}
async function journalPlay(line=-1,speed=1,restart=false,dub=false){
 const a=journalAudio,d=entry(),j=currentStory(),main=$('#listen17')
 const mode=[line,speed,dub].join(':')
 if(!restart&&mode===journalMode&&!a.paused){
  a.pause();main.textContent='▶';main.setAttribute('aria-label','Продолжить');$('.sceneArt').classList.remove('moving');return
 }
 const resume=!restart&&journalMode===mode
 const start=resume?a.currentTime:line===-1?0:j.lines[line][0]
 stopMedia()
 const token=journalRun
 journalMode=mode
 const uri=asset('story'+(S.i-6)+'.mp3')
 if(!resume||a.src!==new URL(uri,location.href).href)a.src=uri
 a.muted=dub;a.playbackRate=speed;a.currentTime=start
 $('#playStatus').textContent='';main.textContent='Ⅱ';main.setAttribute('aria-label','Пауза')
 function finish(){
  if(token!==journalRun)return
  stopJournal()
  if(line===-1&&!dub){
   d.heard++

   if(d.heard===1)displayTask()
   save()
  }
  $('#playStatus').textContent=dub?'Теперь скажи по-своему.':''
 }
 function sync(){
  if(token!==journalRun)return
  const t=a.currentTime
  if(line>=0&&t>=j.lines[line][1]){finish();return}
  document.querySelectorAll('.signal i').forEach((el,k)=>el.classList.toggle('played',k<56*t/a.duration))
  $('#sec17').textContent='0:'+String(Math.floor(t)).padStart(2,'0')
  j.lines.forEach(([lo,hi],i)=>$('#phrase'+i)?.classList.toggle('speaking',lo<=t&&t<hi))
  if(!a.paused)journalFrame=requestAnimationFrame(sync)
 }
 a.onended=finish
 try{
  await a.play()
  if(token!==journalRun)return
  if(!resume&&!dub&&line===-1){
   d.started=(d.started||0)+1
   if(speed<1)d.slow=true
   save()
  }
  $('.sceneArt').classList.add('moving')
  sync()
 }catch{
  if(token===journalRun){stopJournal();$('#playStatus').textContent='Не удалось включить запись. Дождись загрузки и нажми «Сначала».'}
 }
}
function journalResults(){
 const rows=journals.map((j,i)=>{
  const d=S.diary?.[7+i]
  if(!d)return ''
  return `<tr><th>${j.key}</th><td>${d.result||(d.heard?'Без проверки':'Без оценки')}<br><small>Прослушано полностью · ${d.heard}</small></td><td>${summary('oral'+(7+i))}</td></tr>`
 }).join('')
 return rows?`<h3>Дневник Линьлинь</h3><table><tr><th>История</th><th>По записи</th><th>Своими словами</th></tr>${rows}</table>`:''
}
