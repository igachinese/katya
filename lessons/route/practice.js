(()=>{
 const ways=[['walk','走路','zǒulù','Пешком'],['bus','坐公共汽车','zuò gōnggòng qìchē','На автобусе'],['bicycle','骑自行车','qí zìxíngchē','На велосипеде']]
 const titles=['Три дороги','Утро по часам','Собери маршрут','Ошибка в дневнике','Поменяйтесь ролями','Твой путь домой']
 const labels=['Назвать способ передвижения','Связать время и действие','Порядок слов','Исправить глагол','Задать вопрос о дороге','Рассказать о возвращении']
 const images=j=>asset('../media/two-days/transport-'+ways[j][0]+'.webp')
 const button=(act,txt,attrs='')=>'<button data-trip="'+act+'" '+attrs+'>'+txt+'</button>'
 const chunk=(s,p)=>button('py',s,'lang="zh" data-sound="'+p+'"')
 const help=[
 ['Сравни начало каждой фразы.','На автобусе — 坐, на велосипеде — 骑.','我走路去学校。','Wǒ zǒulù qù xuéxiào.'],
 ['八点半 · bā diǎn bàn','我 … 去学校。','我八点半走路去学校。','Wǒ bā diǎn bàn zǒulù qù xuéxiào.'],
 ['骑 · qí · ехать верхом или на велосипеде','Кто и когда → как → куда.','我八点骑自行车去学校。','Wǒ bā diǎn qí zìxíngchē qù xuéxiào.'],
 ['公共汽车 · gōnggòng qìchē · автобус','我坐…','我坐公共汽车去学校。','Wǒ zuò gōnggòng qìchē qù xuéxiào.'],
 ['怎么 · zěnme · как','你怎么…？','你怎么去学校？','Nǐ zěnme qù xuéxiào?'],
 ['回家 · huí jiā · возвращаться домой','我下午…点…回家。','我下午四点走路回家，然后做作业。','Wǒ xiàwǔ sì diǎn zǒulù huí jiā, ránhòu zuò zuòyè.']
 ]
 const parts=[['去学校','qù xuéxiào'],['八点','bā diǎn'],['我','wǒ'],['骑自行车','qí zìxíngchē']]
 function view(i){
  const d=S.practice
  const p=d['screen'+i]??={hint:0,order:[],clock:14,route:0}
  const j=p.route
  const card=(k)=>'<img class="poster" src="'+images(k)+'" alt="'+ways[k][3]+'">'
  let picture=card([j,0,2,1,j,j][i]),body=''
  if(i===0){
   picture='<div class="tripCards">'+ways.map(([a,z,py,r],k)=>button('hear'+k,'<img alt="" src="'+images(k)+'"><span lang="zh">'+z+'</span><small>'+r+'</small>','aria-pressed="'+(p.heard===k)+'"')).join('')+'</div>'
   body='<p>Выбери картинку и повтори за диктором. Какая дорога подходит тебе?</p>'
   if(p.heard!=null)body+='<p>'+chunk(ways[p.heard][1],ways[p.heard][2])+' <small>Нажми на слово для пиньиня.</small></p><p>Добавь в конце '+chunk('去学校','qù xuéxiào')+' и расскажи, как ты добираешься до школы.</p>'
  }
  if(i===1){
   body='<p>Ты завтракаешь в восемь. Через полчаса выходишь из дома и идёшь в школу пешком. Поставь время выхода и скажи обе фразы.</p><div class="row tripTime">'+button('minus','− 30 мин')+'<b>'+String(Math.floor(p.clock/2)).padStart(2,'0')+':'+(p.clock%2?'30':'00')+'</b>'+button('plus','+ 30 мин')+'</div>'+button('time','Проверить часы')
  }
  if(i===2){
   body='<p>Сегодня ты едешь в школу на велосипеде в восемь. Сначала скажи сама, потом назови блоки по порядку.</p><div class="row">'+parts.map(([z],k)=>button('add'+k,z,'lang="zh" '+(p.order.includes(k)?'disabled':''))).join('')+'</div><div class="row tripSlots">'+(p.order.map((k,n)=>button('drop'+n,parts[k][0],'lang="zh"')).join('')||'Здесь появится твоя фраза')+'</div><div class="row">'+button('order','Проверить')+button('clear','Очистить')+'</div>'
   if(p.order.length)body+='<small>Нажми на выбранный блок, чтобы вернуть его.</small>'
  }
  if(i===3){
   body='<p>В дневнике перепутали глагол. Прочитай запись, найди ошибку и произнеси правильную фразу.</p><div class="row">'+[['我','wǒ'],['骑','qí'],['公共汽车','gōnggòng qìchē'],['去学校','qù xuéxiào']].map(([z,py])=>chunk(z,py)).join('')+'</div><p><small>Нажатие покажет пиньинь.</small></p>'+button('reveal',p.shown?'Скрыть ответ':'Сверить после ответа')
   if(p.shown)body+='<p lang="zh">我<b>坐</b>公共汽车去学校。</p><p>Теперь замени автобус школьным. Попробуй сказать целиком, затем сверь себя.</p><details><summary>Школьный автобус</summary><span lang="zh">我坐校车去学校。</span></details><p>А если поедешь на велосипеде, как изменится глагол?</p>'
  }
  if(i>=4){
   body=i===4?'<p>Спроси Игоря, как он добирается до школы. Послушай ответ и угадай картинку. Теперь ответь на его вопрос сама.</p>':'<p>Расскажи, во сколько и как ты возвращаешься домой. Что делаешь потом? Вспомни, как сказать «делать уроки».</p>'
   body+='<div class="row">'+ways.map((w,k)=>button('pick'+k,w[3],'aria-pressed="'+(j===k)+'"')).join('')+'</div>'
   if(i===4)body+=button('question','Послушать образец вопроса')
   body+=button('bonus','Ещё один поворот')
   if(p.bonus)body+='<p>'+(i===4?'Автобус не пришёл. Предложи другой способ добраться и спроси о времени выхода.':'Сегодня ты пришла на полчаса позже. Скажи новое время и поменяй порядок дел.')+'</p>'
  }
  const h=help[i]
  return '<section class="spread trip" data-id="'+i+'">'+picture+'<article><h2>'+titles[i]+'</h2>'+body+'<div role="status" class="tripMsg">'+(p.msg||'')+'</div><div class="row">'+(p.hint<4?button('hint',['Подсказка','Начало фразы','Пример ответа','Пиньинь примера'][p.hint]):'')+(p.hint?button('hide','Скрыть опоры'):'')+'</div>'+(p.hint?'<div class="tripTip">'+(p.hint<3?h[p.hint-1]:'<span lang="zh">'+h[2]+'</span>'+(p.hint===4?'<br>'+h[3]:'')+'<br>Закрой пример и измени одну деталь.')+'</div>':'')+assess('practice'+i,labels[i])+'</article></section>'
 }
 window.practice=view
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-trip]');if(!b)return
  const el=b.closest('.trip'),i=+el.dataset.id,p=S.practice['screen'+i],act=b.dataset.trip,k=+act.slice(-1)
  const hint=()=>support('practice'+i,2)
  let sound=''
  p.msg=''
  if(act==='py'){hint();p.msg=b.innerText.split(' · ')[0].replace(/[^一-鿿]/g,'')+' · '+b.dataset.sound}
  if(act.startsWith('hear')){p.listened??=[];if(p.listened.includes(k))support('practice'+i,1);else p.listened.push(k);p.heard=k;sound=ways[k][0]}
  if(act==='minus'||act==='plus')p.clock=(p.clock+(act==='minus'?47:1))%48
  if(act.startsWith('add'))p.order.push(k)
  if(act.startsWith('drop'))p.order.splice(k,1)
  if(act==='clear')p.order=[]
  if(act==='time'||act==='order'){
   const ok=i===1?p.clock===17:['2130','1230'].includes(p.order.join(''))
   if(ok)p.msg=i===1?'Время совпало. Как сказать это по-китайски?':'Порядок верный. Скажи фразу с другим временем.'
   else{p.errors=(p.errors||0)+1;p.msg=(i===1?'Нужно время выхода, через полчаса после завтрака.':'Проверь, все ли четыре части на месте и в каком порядке они стоят.')+(p.errors>=2?' Попробуй открыть подсказку.':'')}
  }
  if(act==='reveal'){p.shown=!p.shown;hint()}
  if(act.startsWith('pick'))p.route=k
  if(act==='question'){hint();sound='roadq'}
  if(act==='bonus')p.bonus=!p.bonus
  if(act==='hint'){p.hint=Math.min(4,p.hint+1);hint()}
  if(act==='hide'){p.hint=0;p.shown=false}
  save()
  const main=el.closest('main'),y=main.scrollTop
  el.outerHTML=view(i);annotate(main.querySelector(".trip"))
  main.scrollTop=y
  if(sound)playFile('../media/two-days/studio/'+sound+'.mp3')
 })
})()

