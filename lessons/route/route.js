const $=q=>document.querySelector(q), stage=$('main'), pop=$('dialog'), key='katya.route16.v1'
const titles=['До звонка','Голосовое Сяоюй','Что ты услышала?','У школьных ворот','Три дороги','Утро по часам','Собери маршрут','Ошибка в дневнике','Поменяйтесь ролями','Твой путь домой','Снова Сяоюй','Ответ Сяоюй','Новое голосовое','Твой ответ Кэ-кэ','Мой результат']
const times=[0,5,7,10,15,20,25,30,35,40,45,49,53,55,57]
const levels=['Без оценки','Самостоятельно','После повтора','С опорой','Нужно повторить']
const fresh=()=>({i:0,practice:{},marks:{},help:{},plays:{},facts:{},labels:{}})
window.S=fresh()
try{Object.assign(S,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(S))}catch{$('#load').textContent='Прогресс только до закрытия'}}
const B=(s,fn,c='')=>'<button class="'+c+'" onclick="'+fn+'">'+s+'</button>'
function support(k,l){if(l===2&&['first','again','transfer'].includes(k))support(k+'Say',2);if(S.marks[k])return;S.help[k]=Math.max(S.help[k]||0,l);save();refresh(k)}
function refresh(k){document.querySelectorAll('[data-score="'+k+'"]').forEach(el=>el.innerHTML=marks(k))}
function marks(k){let h=S.help[k]||0;return '<strong>'+S.labels[k]+'</strong><div class="marks">'+[1,2,3,4,0].map(n=>'<button '+(n&&n<=h?'disabled':'')+' aria-pressed="'+((S.marks[k]||0)===n)+'" onclick="rate(\''+k+'\','+n+')">'+levels[n]+'</button>').join('')+'</div>'+(h?'<small>Была помощь · '+levels[h+1]+'</small>':'')}
function rate(k,n){S.marks[k]=n;save();refresh(k);if(k==='transferSay'&&$('#used'))$('#used').hidden=!n}
function assess(k,label){S.labels[k]=label;return '<section class="rate" data-score="'+k+'">'+marks(k)+'</section>'}
let voice=new Audio(),urls={},frame,playing=false
function asset(u){return urls[u]||window.pack?.[u]||u}
function stopMedia(){stopJournal();cancelAnimationFrame(frame);playing=false;voice.pause();$('video')?.pause();document.querySelectorAll('.speaking').forEach(e=>e.classList.remove('speaking'))}
function playFile(u){stopMedia();voice.muted=false;voice.playbackRate=1;voice.src=asset(u);return voice.play().catch(fail)}
function fail(){ $('#load').textContent='Ошибка звука или видео. Повтори запуск.' }
const list=[1,2,3].flatMap(i=>['story'+i+'.mp3','story'+i+'.webp']).concat([1,2,3].flatMap(n=>['mp4','mp3','webp'].map(e=>n+'.'+e)).concat(['bus','walk','bicycle'].flatMap(x=>['../media/two-days/transport-'+x+'.webp','../media/two-days/studio/'+x+'.mp3']),'../media/two-days/studio/roadq.mp3'))
async function loadMedia(){
let n=0
await Promise.all(list.map(async u=>{try{let r=await fetch(window.pack?.[u]||u+'?v=16');if(!r.ok)throw Error();let b=await r.blob();if(!b.size)throw Error();urls[u]=URL.createObjectURL(b);$('#load').textContent='Загрузка '+(++n)+' / '+list.length}catch{}}))
$('#load').innerHTML=n===list.length?'Все материалы загружены':B('Догрузить материалы','loadMedia()')
}
function jump(i,story=false){S.journalOpen=story;if(showPy)togglePy();if(pop.open)pop.close();S.i=Math.max(0,Math.min(14,i));render();stage.scrollTop=0}
function dialog(s,py=true){pop.innerHTML='<div class="row">'+B('Закрыть','popup.close()')+'</div><br>'+s;if(py){annotate(pop);pop.classList.add("guidePy")}else pop.classList.remove("guidePy");pop.showModal();pop.scrollTop=0}
function menu(){stopMedia();dialog('<h2>Главы</h2><div class="list">'+titles.map((t,i)=>(isStop(i)?B((i+1)+' · Слушать — '+journals[i-7].title,'openStop('+i+')',i===S.i&&inJournal()?'hot':''):'')+B((i+1)+' · '+t,'jump('+i+')',i===S.i&&!inJournal()?'hot':'')).join('')+B('Начать заново',"if(confirm(\'Стереть результаты этого урока?\')){window.S=fresh();jump(0)}")+(window.pack?'':'<a href="../../index.html#home">В кабинет</a>')+'</div>')}
function teacher(){dialog('<h2>План на час</h2><p>Катя говорит, вы нажимаете. Цель — понять время и способ поездки, ответить о себе. Отмечайте только услышанное. При внешней помощи выбирайте «С опорой».</p><p><b>0–5</b> Две фразы про своё утро. Пусть поменяет время. Проверьте порядок слов.</p><p><b>5–10</b> Слушайте без текста. Не исправляйте до первой отметки. Разделите понимание и ответ. Сначала поставьте отметку, затем откройте разбор. Если получилось сразу, попросите узнать, как подруга возвращается домой.</p><p><b>10–20</b> Интервью у школы, разбор, дубляж. Покажите разницу 坐 / 骑 / 走路. Если сложно, в речь берите один вариант.</p><p><b>20–35</b> Часы, сборка, исправление. В середине встаньте и покажите способ движения жестом. Если не успеваете, пропустите сборку.</p><p><b>35–45</b> Обмен ролями и дорога домой. Резерв — 你怎么回家？ Измените время, попросите задать встречный вопрос.</p><p><b>45–53</b> Обязательно вернитесь к сообщению. Сначала оценка, потом разбор при необходимости. Принимаются оба положения времени, 去学校 и 上学. После образца поменяйте маршрут.</p><p><b>53–57</b> Новое сообщение. Спросите, известно ли время выезда. В 6:30 Кэ-кэ завтракает. Время выезда неизвестно. После ответа поменяйте условие — теперь Катя идёт пешком и завтракает в другое время. Не показывайте текст заранее.</p><p><b>57–60</b> Две фразы о себе, сравнение и печать. Исправить отметку можно в соответствующей главе.</p>'+B('К повторной попытке','jump(10)'))}
const dic={'我':'wǒ','你':'nǐ','早上':'zǎoshang','七':'qī','点':'diǎn','六':'liù','半':'bàn','学校':'xuéxiào','骑':'qí','自行车':'zìxíngchē','吃':'chī','早饭':'zǎofàn','去':'qù','坐':'zuò','公共汽车':'gōnggòng qìchē','走路':'zǒulù','今天':'jīntiān','怎么':'zěnme','然后':'ránhòu'}
function words(z){return z.replace(new RegExp(Object.keys(dic).sort((a,b)=>b.length-a.length).join('|'),'g'),w=>'<button onclick="this.parentNode.nextElementSibling.textContent=\''+w+' · '+dic[w]+'\'">'+w+'</button>')}
let mode=0
function studio(n,k){
let d=scenes[n-1]
return '<div class="spread"><section class="screen"><video playsinline preload="auto" poster="'+asset(n+'.webp')+'" src="'+asset(n+'.mp4')+'"></video><div class="row">'+B('Слушать','movie('+n+',0)','hot')+B('Пауза','pauseMovie(this)')+B('Сначала','movie('+n+',0)')+'</div><progress style="width:100%" value="0" max="1"></progress></section><article><h2>'+titles[S.i]+'</h2><p>'+(['','Узнай, когда Сяоюй завтракает, когда отправляется в школу и как туда добирается. Что она спросила у тебя?','Ребята записывают звуковой дневник класса. Сколько разных способов добраться до школы ты услышишь?','Кэ-кэ тоже прислала запись. Когда она завтракает? Как едет в школу? Известно ли время выезда?'][n])+'</p><div id="reveal">'+(S.plays[S.i]?review(n,k):'Сначала послушай без текста.')+'</div></article></div>'}
function review(n,k){return '<p>Перескажи то, что удалось услышать.</p>'+(n===2?'':B('Отметить ответ','jump(S.i+1)','hot'))+'<details ontoggle="if(this.open) support(\''+k+'\',2)"><summary>Студия · открыть после ответа</summary><p>Нажми на слово или включи пиньинь для всей сцены.</p>'+scenes[n-1].lines.map((l,i)=>'<div class="line"><div lang="zh">'+words(l[2])+'</div><small></small><div>'+B('Слушать','movie('+n+',1,'+i+')')+B('Медленно','movie('+n+',1,'+i+',0.72)')+'</div><details><summary>Пиньинь</summary>'+l[3]+'</details><details><summary>Перевод</summary>'+l[4]+'</details></div>').join('')+B('Озвучить все реплики','movie('+n+',2)','hot')+(n===2?B('Озвучить ответы','movie(2,3)'):'')+'<p>Говори, когда строка подсветится. Затем измени маршрут и спроси Игоря, как он едет домой.</p></details>'}
function pauseMovie(b){let v=$('video');if(playing){v.pause();voice.pause();playing=false;b.textContent='Продолжить'}else if(v.currentTime&&!v.ended){playing=true;v.play();voice.play();b.textContent='Пауза'}}
function movie(n,m,i=0,speed=1){
stopMedia();let v=$('video'),ls=scenes[n-1].lines,at=S.i,k=at===1?'first':at===10?'again':at===12?'transfer':'studio'
let start=m===1?ls[i][0]:0
v.currentTime=start;voice.src=asset(n+'.mp3');voice.currentTime=start;v.playbackRate=voice.playbackRate=speed;voice.muted=m===2
if(!m&&S.started?.[at])support(k,1);(S.started??={})[at]=true;save();if(m)support(k,2)
playing=true;v.nextElementSibling.children[1].textContent='Пауза'
Promise.all([v.play(),voice.play()]).then(()=>{
function tick(){if(at!==S.i)return
let t=v.currentTime
if(m===3)voice.muted=t>2.65
if(playing&&!voice.ended&&Math.abs(t-voice.currentTime)>.18)voice.currentTime=t
$('progress').value=t/v.duration||0
document.querySelectorAll('.line').forEach((el,j)=>el.classList.toggle('speaking',ls[j][0]<=t&&t<ls[j][1]))
if(v.ended||m===1&&t>=ls[i][1]){stopMedia();if(!m&&!S.plays[at]){S.plays[at]=1;$('#py').hidden=false;$('#next').disabled=false;save();$('#reveal').innerHTML=review(n,k);annotate($('#reveal'))}return}
frame=requestAnimationFrame(tick)}
tick()}).catch(fail)
}
const facts={first:['Время завтрака','Время выезда','Способ поездки','Смысл вопроса'],transfer:['Время завтрака','Способ поездки','Что известно о выезде'],speech:['坐公共汽车','骑自行车','走路','先…然后…','Время перед действием','坐校车']}
facts.again=facts.first
function checks(k){return '<div class="checks">'+facts[k].map((s,i)=>'<label><input type="checkbox" '+(S.facts[k+i]?'checked':'')+' onchange="S.facts[\''+k+i+'\']=this.checked;save()"> '+s+'</label>').join('')+'</div>'}
function answer(k){
let source={first:1,again:10,transfer:12}[k]
if(!S.plays[source])return '<div class="report"><h2>Сначала послушай сообщение</h2>'+B('К записи','jump('+source+')','hot')+'</div>'
let final=k==='transfer',title=k==='first'?'Что удалось услышать?':final?'Теперь твой черёд':'Что теперь понятно?'
return '<div class="spread"><section><img class="poster" src="'+asset((final?3:1)+'.webp')+'"><div class="row">'+B('Вернуться к записи','jump(S.i-1)')+'</div></section><article><h2>'+title+'</h2><p>Расскажи своими словами. Вместе отметьте, что получилось понять.</p>'+checks(k)+assess(k,'Понимание на слух')+'<h3>Ответь подруге по-китайски</h3><p>Когда ты завтракаешь? Как добираешься до школы?</p>'+B('Мне нужно время',"this.textContent='Подумай. Я подожду.'")+'<details ontoggle="if(this.open)support(\''+k+'Say\',2)"><summary>Опора для ответа</summary><p lang="zh">'+words('早上 · 吃早饭 · 去学校')+'</p><small></small><details><summary>Начало фразы</summary><p lang="zh">我早上……点……。我……去学校。</p><details><summary>Пример</summary><p lang="zh">'+words('我早上八点吃早饭。我走路去学校。')+'</p><small></small><p>Измени время или способ движения и повтори без текста.</p></details></details></details>'+assess(k+'Say','Устный ответ')+(final?'<section id="used" '+(S.marks.transferSay?'':'hidden')+'><h3>Какие слова и модели прозвучали в твоём ответе?</h3>'+checks('speech')+'</section>':'')+'</article></div>'}
function summary(k){return levels[S.marks[k]||0]+(S.help[k]?' · '+(S.help[k]===1?'повтор':'подсказка'):'')}
function seen(k){return facts[k].filter((_,i)=>S.facts[k+i]).join(', ')||'Нет отметок'}
function report(){
let keys=['first','again','transfer'],names=['Сяоюй · первая попытка','Сяоюй · повторная попытка','Кэ-кэ · новая запись'],skills=['Первая запись Сяоюй','Первый ответ Сяоюй','Слух при повторной попытке','Ответ при повторной попытке','Новое сообщение','Свой маршрут']
let ids=keys.flatMap(k=>[k,k+'Say'])
let group=n=>ids.map((k,i)=>n.includes(S.marks[k])?skills[i]:'').filter(Boolean).join(', ')||'Нет отметок'
return '<article class="report"><img class="endart" src="'+asset('3.webp')+'"><h2>Катя, посмотри, что получилось</h2><p>Транспорт и распорядок дня · До звонка<br>Цель — понять голосовое о дороге в школу и рассказать о своём маршруте.</p><table><tr><th>Попытка</th><th>Слух</th><th>Ответ</th></tr>'+keys.map((k,i)=>'<tr><th>'+names[i]+'</th><td>'+summary(k)+'<br><small>'+seen(k)+'</small></td><td>'+summary(k+'Say')+'</td></tr>').join('')+'</table><h3>Что получилось самостоятельно</h3><p>'+group([1])+'</p><p>В своём рассказе · '+seen('speech')+'</p><h3>Что ещё потренировать</h3><p>'+group([2,3,4])+'</p>'+Object.keys(S.labels).filter(k=>k.startsWith('practice')&&S.marks[k]).sort().map(k=>'<div>'+S.labels[k]+' — '+summary(k)+'</div>').join('')+''+journalResults()+'<h3>На следующем занятии</h3><p>'+(S.marks.transfer===1&&S.marks.transferSay===1?'Поменять школу на кинотеатр и договориться о встрече.':'Сначала послушать короткую фразу, отделить время от действия, затем назвать свой маршрут.')+'</p><p>Учебные примеры · 我七点吃早饭。 我走路去学校。</p><p>Дома · Собери три фразы и запиши или скажи две фразы о своём утре.</p><div class="row noPrint">'+B('Печать / PDF','window.print()','hot')+B('Исправить отметки','menu()')+'</div></article>'}
function render(){
stopMedia();let i=S.i;$('#sounds').hidden=i<3||[10,12].includes(i);$('#py').hidden=[1,3,10,12].includes(i)&&!S.plays[i]
$('#part').textContent=(i+1)+' / 15 · '+titles[i]
$('#back').disabled=!i;$('#next').hidden=i===14;$('#next').disabled=[1,3,10,12].includes(i)&&!S.plays[i]
$('#next').textContent=i===0?'Начать':i===13?'Результат':'Дальше'
stage.innerHTML=inJournal()?journal():i===0?'<section class="cover" style="background-image:linear-gradient(55deg,#102f31ed,#102f318a 42%,transparent 73%),url('+asset('1.webp')+')"><article><p>Утренний дневник · 早上好</p><h1>До звонка</h1><p>Сяоюй собирает голоса для школьного дневника. Каким будет твоё сообщение?</p><p>Вспомни своё утро. Во сколько ты встаёшь и завтракаешь?</p>'+B('Открыть голосовое','jump(1)','hot')+'</article></section>':i===1?studio(1,'first'):i===2?answer('first'):i===3?studio(2,'studio'):i<10?practice(i-4):i===10?studio(1,'again'):i===11?answer('again'):i===12?studio(3,'transfer'):i===13?answer('transfer'):report()
if(inJournal()){displayTask();$('#part').textContent=(i+1)+' / 15 · Дневник Линьлинь'}else annotate(stage);stage.classList.toggle('guidePy',i===14);save()
}
let showPy=false
Object.assign(dic,{'八':'bā','四':'sì','下午':'xiàwǔ','好':'hǎo','回家':'huí jiā','先':'xiān','上学':'shàngxué','做作业':'zuò zuòyè','到':'dào','家':'jiā','不':'bù','要':'yào'})
function annotate(root){
 const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[]
 while(walk.nextNode()){
  const n=walk.currentNode
  if(/[一-龥]/.test(n.data)&&!n.parentElement.closest('ruby,small,.tripMsg'))nodes.push(n)
 }
 const re=new RegExp(Object.keys(dic).sort((a,b)=>b.length-a.length).join('|'),'g')
 for(const n of nodes){
  const frag=document.createDocumentFragment();let i=0
  for(const m of n.data.matchAll(re)){
   const z=m[0],el=document.createElement('ruby'),rt=document.createElement('rt')
   frag.append(n.data.slice(i,m.index));el.append(z);rt.textContent=dic[z];el.append(rt);frag.append(el);i=m.index+z.length
  }
  frag.append(n.data.slice(i));n.replaceWith(frag)
 }
}
function readHelp(){
 if(inJournal()){journalHelp();return}
 if(S.i>=4&&S.i<=9)support('practice'+(S.i-4),2)
}
function togglePy(){
 showPy=!showPy
 if(showPy)readHelp()
 document.body.classList.toggle('pyOn',showPy)
 $('#py').setAttribute('aria-pressed',showPy)
}
function sounds(){stopMedia();
 readHelp()
 const k=({2:'firstSay',11:'againSay',13:'transferSay'})[S.i]
 if(k)support(k,2)
 dialog(`<h2>Как звучит?</h2><p>Это приблизительные подсказки. Сначала послушай китайскую фразу, затем повтори с тем же тоном.</p>
 <h3>骑 qí · 自行车 zìxíngchē</h3>
 <p><b>q</b> · Начни с мягкого «ч» (как в «чай»). Кончик языка за нижними зубами. Добавь выдох, проверь его ладонью. В <b>qí</b> голос идёт вверх, в <b>qì</b> из 汽车 qìchē резко вниз.</p>
 <p><b>x</b> · Похоже на короткое «щ» в «щи». Кончик языка остаётся внизу. Сравни xíng и английское <i>sing</i> по окончанию <b>ng</b>. В конце нет отдельного «г».</p>
 <button onclick="playFile('../media/two-days/studio/bicycle.mp3')">Слушать про велосипед</button>
 <h3>去 qù · 学校 xuéxiào</h3><p>В qù буква u звучит как ü. Потяни <i>ee</i> в <i>see</i>, округли губы как для «у», язык оставь на месте. В xué тоже начни с округлённых губ.</p>
 <button onclick="playFile('../media/two-days/studio/roadq.mp3')">Слушать вопрос</button>
 <h3>坐 zuò · 走路 zǒulù</h3><p>Начало похоже на <i>ts</i> в конце <i>cats</i> или русское «ц». Без сильного выдоха. В автобусе слышим zuò, пешком — zǒu.</p>
 <div class="row"><button onclick="playFile('../media/two-days/studio/bus.mp3')">Автобус</button><button onclick="playFile('../media/two-days/studio/walk.mp3')">Пешком</button></div>`,false)
}

Object.assign(dic,journalWords)
if(new URLSearchParams(location.search).get('resume')==='8'||(window.pack&&!S.diary&&S.i<=7)){
 S.i=7;S.journalOpen=true
 if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+'?v=19')
}
render();loadMedia()
