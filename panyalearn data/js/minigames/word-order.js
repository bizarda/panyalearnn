(function(){
const WORD_ORDER_LEVELS=['N5','N4','N3','N2','N1','Kasual'];
const WORD_ORDER_FLASHCARDS=window.PanyaWordOrderFlashcards;
if(!Array.isArray(WORD_ORDER_FLASHCARDS))throw new Error('Word-order flashcard data failed to load');
const WORD_ORDER_ROUND_SIZES=[5,10,15,20];
const WORD_ORDER_MAX_SAVED=5;
const WORD_ORDER_DIRECTIONS=[
 ['ja-to-id','Jepang → Indonesia'],['id-to-ja','Indonesia → Jepang'],['mixed','Gabungan (campur dua arah)']
];
const WORD_ORDER_JAPANESE_SEGMENTER=typeof Intl.Segmenter==='function'
 ?new Intl.Segmenter('ja',{granularity:'word'}):null;
const WORD_ORDER_JAPANESE_PARTICLES=new Set([
 'は','が','を','に','へ','で','と','も','の','や','か','ね','よ','から','まで','より','だけ','しか','ほど','など','って',
 'には','では','へは','とは','にも','でも','からは','までは','ので','のに','ても','たら','ながら','たり','なら',
 'です','でした','だ','だった','でしょう','ます','ました','ません','ませんでした','ましょう','ください'
]);
const WORD_ORDER_REGISTER_OPTIONS=[
 ['all','Semua ragam'],['formal','Sopan (です・ます)'],['casual','Kasual (bentuk biasa)']
];
const WORD_ORDER_FOCUS_OPTIONS=[
 ['all','Semua pola'],['conjunction','Penghubung / konjungsi'],['question','Kalimat tanya'],
 ['negative','Kalimat negatif'],['past','Bentuk lampau']
];
const WORD_ORDER_LENGTH_OPTIONS=[
 ['all','Semua panjang'],['short','Pendek · 2–4 kartu'],['medium','Sedang · 5–7 kartu'],['long','Panjang · 8+ kartu']
];
let wordOrderLevel='N5';
let wordOrderRegister='all';
let wordOrderFocus='all';
let wordOrderLength='all';
let wordOrderDirection='ja-to-id';
let wordOrderRoundSize=10;
let wordOrderShowKanji=true;
let wordOrderShowRomaji=true;
let wordOrderSession=null;
let wordOrderStorageError='';

function wordOrderRegisterOf(japanese,source=''){
 const explicit=String(source||'').toLowerCase();
 if(/formal|polite|sopan|keigo|丁寧|敬語/.test(explicit))return 'formal';
 if(/casual|informal|nonformal|kasual|plain|普通体|常体/.test(explicit))return 'casual';
 const sentence=String(japanese||'').replace(/[。.!！?？」』\s]+$/g,'');
 return /(?:です|ます|でした|ました|ませんでした|ません|でしょう|ましょう|ください|ございます|ではありません|じゃありません)(?:か)?$/.test(sentence)
  ?'formal':'casual';
}

function wordOrderCategories(patterns,japanese,source=''){
 const pattern=patterns.join(' ');
 const text=`${pattern} ${japanese} ${source}`.toLowerCase();
 const categories=[];
 if(/(?:そして|しかし|だから|それで|それから|それに|それとも|または|けれども|けれど|けど|ところが|そのため|つまり|ただし|なお|ので|のに|ても|たら|ながら|ために|一方|penghubung|konjungsi)/.test(text))categories.push('conjunction');
 if(/[?？]|か[。.!！?？」』]*$/.test(japanese.trim()))categories.push('question');
 if(/(?:ませんでした|ません|ではありません|じゃありません|なかった|なくて|ないで|ではない|じゃない|ない)/.test(japanese))categories.push('negative');
 if(/(?:でした|ました|だった|なかった|かった|た)[。.!！?？」』]*$/.test(japanese.trim()))categories.push('past');
 return categories;
}

function wordOrderReading(question){
 const supplied=String(question.reading||'').trim();
 if(supplied&&!/[一-龯々]/.test(supplied))return supplied;
 const annotated=question.japanese.replace(/([一-龯々]+)\[([ぁ-ゖー]+)\]/g,'$2');
 if(annotated!==question.japanese&&!/[一-龯々]/.test(annotated))return annotated;
 return /[一-龯々]/.test(question.japanese)?'':question.japanese;
}

function wordOrderRomaji(question){
 const supplied=String(question.romaji||'').trim();
 if(supplied)return supplied;
 const reading=wordOrderReading(question);
 if(!reading||typeof kanaToRomaji!=='function')return '';
 return kanaToRomaji(reading).replace(/、/g,',').replace(/。/g,'.');
}

function wordOrderJapaneseWords(sentence){
 const text=String(sentence||'').replace(/([一-龯々]+)\[([ぁ-ゖー]+)\]/g,'$1');
 const parts=WORD_ORDER_JAPANESE_SEGMENTER
  ?Array.from(WORD_ORDER_JAPANESE_SEGMENTER.segment(text),part=>part.segment.trim())
  :text.match(/[\u3400-\u9fff々〆ヶ]+[ぁ-ゖー]*|[ぁ-ゖー]+|[ァ-ヺー]+|[a-zA-Z0-9]+|[^\s]/g)||[];
 const words=[];
 for(const part of parts.filter(Boolean)){
  const previous=words[words.length-1];
  if(previous&&/[\u3400-\u9fff々〆ヶ]/.test(previous)&&/^[ぁ-ゖー]+$/.test(part)&&!WORD_ORDER_JAPANESE_PARTICLES.has(part)){
   words[words.length-1]+=part;
  }else words.push(part);
 }
 return words;
}

function wordOrderBank(level,direction=wordOrderDirection){
 const bank=[],seen=new Map();
 const add=(lesson,japanese,translation,pattern='',registerSource='',reading='',romaji='')=>{
  const prompt=String(japanese||'').trim(),meaning=String(translation||'').trim();
  const japaneseWords=wordOrderJapaneseWords(prompt),translationWords=meaning.split(/\s+/).filter(Boolean);
  const words=direction==='id-to-ja'?japaneseWords:translationWords;
  const playable=items=>items.length>=2&&items.length<=14;
  const key=`${prompt}\u0000${meaning}`;
  if(!prompt||(direction==='mixed'?!playable(japaneseWords)&&!playable(translationWords):!playable(words)))return;
  const patternText=String(pattern||'').trim();
  const explicitRegister=String(registerSource||lesson.register||lesson.formality||lesson.content?.register||'');
  const readingText=String(reading||'').trim();
  const romajiText=String(romaji||'').trim();
  const existing=seen.get(key);
  if(existing){
   if(patternText&&!existing.patterns.includes(patternText))existing.patterns.push(patternText);
   if(explicitRegister&&!existing.registerSource)existing.registerSource=explicitRegister;
   if(readingText&&!existing.reading)existing.reading=readingText;
   if(romajiText&&!existing.romaji)existing.romaji=romajiText;
   return;
  }
  const question={lesson:lesson.title,pattern:patternText,patterns:patternText?[patternText]:[],japanese:prompt,translation:meaning,words,japaneseWords,translationWords,registerSource:explicitRegister,reading:readingText,romaji:romajiText};
  seen.set(key,question);
  bank.push(question);
 };
 const lessons=level==='Kasual'?[]:data.lessons.filter(lesson=>String(lesson.level||'').toUpperCase()===level);
 const lessonById=new Map(lessons.map(lesson=>[String(lesson.id),lesson]));
 for(const lesson of lessons){
  for(const entry of lesson.content?.g||[]){
   if(!Array.isArray(entry))continue;
   const [pattern,,japanese,translation,,more=[]]=entry;
   add(lesson,japanese,translation,pattern);
   if(Array.isArray(more)){
    for(const example of more){
     if(Array.isArray(example))add(lesson,example[0],example[1],pattern);
    }
   }
  }
 }
 for(const vocabulary of data.vocabulary){
  const lesson=lessonById.get(String(vocabulary.lesson_id));
  if(lesson)add(lesson,vocabulary.example_japanese,vocabulary.example_meaning,vocabulary.word_type,vocabulary.register||vocabulary.formality,vocabulary.example_reading);
 }
 for(const grammar of data.grammar){
  const lesson=lessonById.get(String(grammar.lesson_id));
  if(lesson)add(lesson,grammar.example_japanese,grammar.example_meaning,grammar.pattern,grammar.register||grammar.formality,grammar.example_reading);
 }
 if(level==='Kasual'){
  for(const card of WORD_ORDER_FLASHCARDS){
   add({title:card.deck_name||'Flashcard kasual'},card.front,card.back,'','','',card.reading);
  }
 }
 const lengthMatches=words=>words.length>=2&&words.length<=14&&(
  wordOrderLength==='all'||
  (wordOrderLength==='short'&&words.length<=4)||
  (wordOrderLength==='medium'&&words.length>=5&&words.length<=7)||
  (wordOrderLength==='long'&&words.length>=8)
 );
 return bank.map(question=>{
  question.pattern=question.patterns.join(' · ');
  question.register=wordOrderRegisterOf(question.japanese,question.registerSource);
  question.categories=wordOrderCategories(question.patterns,question.japanese,question.lesson);
  return question;
 }).filter(question=>
  (wordOrderRegister==='all'||question.register===wordOrderRegister)&&
  (wordOrderFocus==='all'||question.categories.includes(wordOrderFocus))&&
  (direction==='mixed'
   ?lengthMatches(question.japaneseWords)||lengthMatches(question.translationWords)
   :lengthMatches(question.words))
 );
}

function wordOrderShuffle(items){
 const shuffled=[...items];
 for(let index=shuffled.length-1;index>0;index--){
  const swap=Math.floor(Math.random()*(index+1));
  [shuffled[index],shuffled[swap]]=[shuffled[swap],shuffled[index]];
 }
 if(shuffled.length>1&&shuffled.every((item,index)=>item.id===index)){
  [shuffled[0],shuffled[shuffled.length-1]]=[shuffled[shuffled.length-1],shuffled[0]];
 }
 return shuffled;
}

function wordOrderOwner(){
 return typeof user!=='undefined'&&user?.id?String(user.id):'guest';
}

function wordOrderStorageKey(owner=wordOrderOwner()){
 return `panyalearn:word-order:${owner}`;
}

function wordOrderSettingsSnapshot(){
 return {
  register:wordOrderRegister,focus:wordOrderFocus,length:wordOrderLength,direction:wordOrderDirection,
  roundSize:wordOrderRoundSize,showKanji:wordOrderShowKanji,showRomaji:wordOrderShowRomaji
 };
}

function wordOrderApplySettings(settings={}){
 wordOrderRegister=WORD_ORDER_REGISTER_OPTIONS.some(([value])=>value===settings.register)?settings.register:'all';
 wordOrderFocus=WORD_ORDER_FOCUS_OPTIONS.some(([value])=>value===settings.focus)?settings.focus:'all';
 wordOrderLength=WORD_ORDER_LENGTH_OPTIONS.some(([value])=>value===settings.length)?settings.length:'all';
 wordOrderDirection=WORD_ORDER_DIRECTIONS.some(([value])=>value===settings.direction)?settings.direction:'ja-to-id';
 const roundSize=Number(settings.roundSize);
 wordOrderRoundSize=WORD_ORDER_ROUND_SIZES.includes(roundSize)?roundSize:10;
 wordOrderShowKanji=settings.showKanji!==false;
 wordOrderShowRomaji=settings.showRomaji!==false;
}

function wordOrderValidSavedSession(session){
 if(!session||typeof session.id!=='string'||typeof session.owner!=='string'||
  session.status!=='playing'||!WORD_ORDER_LEVELS.includes(session.level)||
  !Array.isArray(session.questions)||session.questions.length<1||session.questions.length>20||
  !Number.isInteger(session.index)||session.index<0||session.index>=session.questions.length||
  !Number.isInteger(session.score)||session.score<0||session.score>session.questions.length||
  !Array.isArray(session.selected)||typeof session.correct!=='boolean'||
  typeof session.feedback!=='string'||!session.settings||typeof session.settings!=='object')return false;
 if(session.settings.direction!==undefined&&!WORD_ORDER_DIRECTIONS.some(([value])=>value===session.settings.direction))return false;
 const validQuestions=session.questions.every(question=>
  question&&typeof question.lesson==='string'&&typeof question.pattern==='string'&&
  typeof question.japanese==='string'&&typeof question.translation==='string'&&
  (question.direction===undefined||question.direction==='ja-to-id'||question.direction==='id-to-ja')&&
  typeof question.reading==='string'&&typeof question.romaji==='string'&&
  Array.isArray(question.patterns)&&question.patterns.every(pattern=>typeof pattern==='string')&&
  typeof question.register==='string'&&
  Array.isArray(question.words)&&question.words.length>=2&&question.words.every(word=>typeof word==='string')&&
  Array.isArray(question.tiles)&&question.tiles.length===question.words.length&&
  question.tiles.every(tile=>tile&&Number.isInteger(tile.id)&&tile.id>=0&&tile.id<question.words.length&&typeof tile.text==='string')&&
  new Set(question.tiles.map(tile=>tile.id)).size===question.words.length
 );
 if(!validQuestions)return false;
 const current= session.questions[session.index];
 return session.selected.length<=current.words.length&&session.selected.every((id,index)=>
  Number.isInteger(id)&&id>=0&&id<current.words.length&&session.selected.indexOf(id)===index
 );
}

function wordOrderReadSavedSessions(owner=wordOrderOwner()){
 try{
  const saved=JSON.parse(localStorage.getItem(wordOrderStorageKey(owner))||'[]');
  if(!Array.isArray(saved))throw new Error('Saved word-order sessions must be an array');
  return saved.filter(wordOrderValidSavedSession).slice(0,WORD_ORDER_MAX_SAVED);
 }catch(error){
  console.error('Unable to read saved word-order sessions',error);
  wordOrderStorageError='Sesi tersimpan tidak dapat dibaca di perangkat ini.';
  return null;
 }
}

function wordOrderWriteSavedSessions(sessions,owner){
 try{
  localStorage.setItem(wordOrderStorageKey(owner),JSON.stringify(sessions.slice(0,WORD_ORDER_MAX_SAVED)));
  wordOrderStorageError='';
  return true;
 }catch(error){
  console.error('Unable to save word-order sessions',error);
  wordOrderStorageError='Sesi permainan tidak dapat disimpan di perangkat ini.';
  return false;
 }
}

function wordOrderSaveCurrentSession(){
 if(!wordOrderSession)return true;
 const saved=wordOrderReadSavedSessions(wordOrderSession.owner);
 if(!saved)return false;
 const remaining=saved.filter(session=>session.id!==wordOrderSession.id);
 if(wordOrderSession.status==='playing'){
  if(remaining.length>=WORD_ORDER_MAX_SAVED)return false;
  wordOrderSession.elapsedMs=wordOrderElapsedMs(wordOrderSession);
  wordOrderSession.activeSince=Date.now();
  remaining.unshift({...wordOrderSession,activeSince:null,settings:wordOrderSettingsSnapshot()});
 }
 return wordOrderWriteSavedSessions(remaining,wordOrderSession.owner);
}

function wordOrderElapsedMs(session){
 return Math.max(0,Number(session.elapsedMs)||0)+(session.activeSince?Math.max(0,Date.now()-session.activeSince):0);
}

function wordOrderRankingVariant(session){
 const direction={'ja-to-id':'Jepang→Indonesia','id-to-ja':'Indonesia→Jepang',mixed:'Campur'}[session.settings.direction]||'Jepang→Indonesia';
 const register={all:'Semua ragam',formal:'Sopan',casual:'Kasual'}[session.settings.register]||'Semua ragam';
 const focus={all:'Semua pola',conjunction:'Penghubung',question:'Tanya',negative:'Negatif',past:'Lampau'}[session.settings.focus]||'Semua pola';
 const length={all:'Semua panjang',short:'Pendek',medium:'Sedang',long:'Panjang'}[session.settings.length]||'Semua panjang';
 return `${session.level} · ${direction} · ${session.questions.length} soal · ${register} · ${focus} · ${length}`;
}

function wordOrderResumeSession(id){
 const sessions=wordOrderReadSavedSessions();
 if(!sessions)return;
 const session=sessions.find(saved=>saved.id===id);
 if(!session)return;
 wordOrderLevel=session.level;
 wordOrderApplySettings(session.settings);
 wordOrderSession={
  ...session,leaderboardEligible:Number.isFinite(Number(session.elapsedMs)),
  elapsedMs:Math.max(0,Number(session.elapsedMs)||0),activeSince:Date.now(),logging:false,logged:false
 };
 render();
}

function wordOrderDeleteSavedSession(id){
 const saved=wordOrderReadSavedSessions();
 if(!saved)return;
 if(wordOrderWriteSavedSessions(saved.filter(session=>session.id!==id)))render();
}

function wordOrderBeforeExit(){
 if(wordOrderSession?.status==='playing'&&!wordOrderSaveCurrentSession())return false;
 wordOrderSession=null;
 return true;
}

function wordOrderReturnToOptions(){
 if(!wordOrderBeforeExit()){render();return}
 render();
}

function wordOrderPage(){
 if(wordOrderSession?.status==='playing')return wordOrderQuestionPage();
 if(wordOrderSession?.status==='complete')return wordOrderResultPage();
 const saved=wordOrderReadSavedSessions()||[];
 const counts=Object.fromEntries(WORD_ORDER_LEVELS.map(level=>[level,wordOrderBank(level).length]));
 const available=counts[wordOrderLevel]||0;
 const savedCards=saved.map(session=>{
  const current=session.questions[session.index];
  const direction=WORD_ORDER_DIRECTIONS.find(([value])=>value===session.settings?.direction)?.[1]||WORD_ORDER_DIRECTIONS[0][1];
  return `<article class="word-order-saved-card">
   <div class="word-order-saved-info"><b>${esc(session.level)} · ${esc(direction)} · Soal ${session.index+1}/${session.questions.length}</b><span>${session.score} benar · ${esc(current.lesson||'')}</span></div>
   <div class="word-order-saved-actions"><button data-word-order-resume="${esc(session.id)}">Lanjutkan</button><button class="ghost" data-word-order-delete="${esc(session.id)}" aria-label="Hapus sesi">✕</button></div>
  </article>`;
 }).join('');
 return `<section class="panel word-order-panel minigame-options-page">
  <div class="row wraprow minigame-options-header"><button class="ghost" data-minigame-hub>← Minigame</button><span class="badge">🧩 Susun Kalimat</span></div>
  <h2 class="title">Susun kalimat</h2>
  <p class="muted">Susun kalimat dari kartu kata. Kamu bisa berlatih dari Jepang ke Indonesia atau sebaliknya.</p>
  <section class="minigame-option-group"><h3>Pilih level atau koleksi</h3>
   <div class="word-order-levels">
    ${WORD_ORDER_LEVELS.map(level=>`<button type="button" class="word-order-level${wordOrderLevel===level?' active':''}" data-word-order-level="${level}" aria-pressed="${wordOrderLevel===level}">${level}<small>${counts[level]} contoh</small></button>`).join('')}
   </div>
  </section>
  ${wordOrderStorageError?`<p class="notice" role="alert">${esc(wordOrderStorageError)}</p>`:''}
  <section class="minigame-option-group"><h3>Opsi latihan</h3>
   <div class="word-order-settings">
    <label>Arah latihan
     <select data-word-order-direction>${WORD_ORDER_DIRECTIONS.map(([value,label])=>`<option value="${value}" ${wordOrderDirection===value?'selected':''}>${label}</option>`).join('')}</select>
    </label>
    <label>Ragam kalimat
     <select data-word-order-register>${WORD_ORDER_REGISTER_OPTIONS.map(([value,label])=>`<option value="${value}" ${wordOrderRegister===value?'selected':''}>${label}</option>`).join('')}</select>
    </label>
    <label>Fokus pola
     <select data-word-order-focus>${WORD_ORDER_FOCUS_OPTIONS.map(([value,label])=>`<option value="${value}" ${wordOrderFocus===value?'selected':''}>${label}</option>`).join('')}</select>
    </label>
    <label>Panjang susunan
     <select data-word-order-length>${WORD_ORDER_LENGTH_OPTIONS.map(([value,label])=>`<option value="${value}" ${wordOrderLength===value?'selected':''}>${label}</option>`).join('')}</select>
    </label>
    <label>Jumlah soal
     <select data-word-order-round-size>${WORD_ORDER_ROUND_SIZES.map(size=>`<option value="${size}" ${wordOrderRoundSize===size?'selected':''}>${size} soal</option>`).join('')}</select>
    </label>
   </div>
  </section>
  <p class="muted small">Contoh yang cocok: ${available}. Soal dan kartu kata diacak setiap sesi.</p>
  <p class="muted small">Koleksi Kasual berasal dari flashcard dan tidak memiliki label JLPT.</p>
  ${wordOrderDirection!=='id-to-ja'?'<p class="muted small">Pengaturan kanji dan romaji berlaku untuk soal Jepang → Indonesia.</p>':''}
  ${available
   ?`<p class="muted small">Sesi ini berisi ${Math.min(wordOrderRoundSize,available)} soal ${wordOrderLevel}.</p><button class="minigame-option-start" data-word-order-start ${saved.length>=WORD_ORDER_MAX_SAVED?'disabled':''}>Mulai latihan</button>${saved.length>=WORD_ORDER_MAX_SAVED?'<p class="muted small">Maksimal 5 sesi tersimpan. Lanjutkan atau hapus sesi lama untuk mulai yang baru.</p>':''}`
   :`<div class="empty">Belum ada contoh yang cocok. Coba ubah level atau opsi filter.</div>`}
  <section class="word-order-saved-section">
   <h3>Lanjutkan permainan</h3>
   ${saved.length?`<div class="word-order-saved-list">${savedCards}</div>`:'<p class="muted small">Belum ada sesi tersimpan.</p>'}
  </section>
 </section>`;
}

function wordOrderQuestionPage(){
 const session=wordOrderSession,question=session.questions[session.index];
 const direction=question.direction||(session.settings.direction==='id-to-ja'?'id-to-ja':'ja-to-id');
 const selectedWords=session.selected.map(id=>question.words[id]);
 const reverse=direction==='id-to-ja';
 const reading=wordOrderReading(question);
 const romaji=wordOrderRomaji(question);
 const prompt=reverse?question.translation:wordOrderShowKanji?question.japanese:(reading||(wordOrderShowRomaji?romaji:''));
 const promptIsRomaji=!wordOrderShowKanji&&!reading&&Boolean(prompt);
 const promptLanguage=reverse?'id':wordOrderShowKanji||reading?'ja':'ja-Latn';
 const promptUnavailable=romaji
  ?'Aktifkan kanji atau romaji untuk melihat kalimat.'
  :'Bacaan kana tidak tersedia untuk contoh ini. Aktifkan kanji untuk melihat kalimat.';
 const feedback=session.feedback
  ?`<p class="word-order-feedback ${session.correct?'is-correct':'is-wrong'}" role="status" aria-live="polite">${esc(session.feedback)}</p>`:'';
 const directionLabel=WORD_ORDER_DIRECTIONS.find(([value])=>value===direction)?.[1]||WORD_ORDER_DIRECTIONS[0][1];
 const directionBadge=session.settings.direction==='mixed'?`Gabungan · ${directionLabel}`:directionLabel;
 return `<section class="panel word-order-panel">
  <div class="row wraprow"><button class="ghost" data-word-order-options>← Opsi Susun Kalimat</button><span class="badge">${esc(directionBadge)} · ${wordOrderLevel}</span></div>
  <div class="word-order-progress"><span>Soal ${session.index+1}/${session.questions.length}</span><b>⭐ ${session.score}</b></div>
  <div class="progress"><span style="width:${(session.index/session.questions.length)*100}%"></span></div>
  <p class="muted small">Materi: ${PanyaI18n.mark(question.lesson,'auto')}</p>
  ${question.pattern?`<p class="word-order-pattern">${PanyaI18n.mark(question.pattern,'auto')}</p>`:''}
  ${reverse?'':`<div class="word-order-display-settings">
   <label><input type="checkbox" data-word-order-kanji ${wordOrderShowKanji?'checked':''}> Tampilkan kanji</label>
   <label><input type="checkbox" data-word-order-romaji ${wordOrderShowRomaji?'checked':''}> Tampilkan romaji</label>
  </div>`}
  ${wordOrderStorageError?`<p class="notice" role="alert">${esc(wordOrderStorageError)}</p>`:''}
  ${prompt?`<h2 class="word-order-prompt" lang="${promptLanguage}">${esc(prompt)}</h2>`:`<p class="word-order-reading-unavailable" role="status">${promptUnavailable}</p>`}
  ${!reverse&&wordOrderShowRomaji&&!promptIsRomaji?`<p class="word-order-romaji" lang="ja-Latn">${romaji?esc(romaji):'Romaji belum tersedia untuk kalimat ini.'}</p>`:''}
  <p class="muted">${reverse?'Susun kartu Jepang agar membentuk kalimat yang sesuai dengan artinya.':'Ketuk kata-kata di bawah sesuai urutan arti kalimatnya.'}</p>
  <div class="word-order-answer" aria-label="Susunan jawaban">
   ${selectedWords.length?selectedWords.map((word,index)=>`<button type="button" class="word-order-tile is-selected" data-word-order-remove="${session.selected[index]}">${esc(word)}</button>`).join(''):'<span class="word-order-placeholder">Ketuk kartu untuk menyusun jawaban</span>'}
  </div>
  <div class="word-order-bank" aria-label="Kata yang tersedia">
   ${question.tiles.map(tile=>`<button type="button" class="word-order-tile" data-word-order-pick="${tile.id}" ${session.selected.includes(tile.id)?'disabled':''}>${esc(tile.text)}</button>`).join('')}
  </div>
  ${feedback}
  <div class="actions word-order-actions">
   ${session.correct?`<button data-word-order-next>${session.index+1===session.questions.length?'Lihat hasil':'Lanjut'}</button>`:`<button data-word-order-check ${session.selected.length!==question.words.length?'disabled':''}>Periksa</button><button type="button" class="secondary" data-word-order-clear>Hapus susunan</button>`}
  </div>
 </section>`;
}

function wordOrderResultPage(){
 const session=wordOrderSession;
 const saved=wordOrderReadSavedSessions();
 const hasRoom=!saved||saved.length<WORD_ORDER_MAX_SAVED;
 return `<section class="panel word-order-panel word-order-result">
  <div class="row wraprow"><button class="ghost" data-word-order-options>← Opsi Susun Kalimat</button><span class="badge">${esc(WORD_ORDER_DIRECTIONS.find(([value])=>value===wordOrderDirection)?.[1]||WORD_ORDER_DIRECTIONS[0][1])} · ${wordOrderLevel}</span></div>
  <div class="word-order-result-icon">🎉</div>
  <h2 class="title">Latihan selesai!</h2>
  <p class="word-order-score">⭐ ${session.score}<small> / ${session.questions.length} benar</small></p>
  ${session.leaderboardStatus?`<p class="muted small" role="status">${esc(session.leaderboardStatus)}</p>`:''}
  <button class="secondary" data-game-ranking="word_order" data-game-variant="${esc(wordOrderRankingVariant(session))}" ${session.leaderboardStatus==='Menyimpan rekor…'?'disabled':''}>🏆 Lihat ranking</button>
  <p>${session.score===session.questions.length?'Mantap! Semua susunan kalimat tepat.':'Bagus, terus latihan agar makin terbiasa dengan pola kalimat.'}</p>
  ${wordOrderStorageError?`<p class="notice" role="alert">${esc(wordOrderStorageError)}</p>`:''}
  <p class="muted small" role="status">${session.logging?'Menyimpan hasil ke aktivitas belajar…':session.logged?'Hasil tersimpan di aktivitas belajar.':'Hasil sesi ini belum tersimpan.'}</p>
  <div class="actions"><button data-word-order-start ${hasRoom?'':'disabled'}>Main lagi</button><button class="secondary" data-word-order-level-menu>Pilih level</button></div>
  ${hasRoom?'':'<p class="muted small">Maksimal 5 sesi tersimpan. Hapus sesi lama sebelum bermain lagi.</p>'}
 </section>`;
}

function wordOrderStart(){
 const saved=wordOrderReadSavedSessions();
 if(saved&&saved.length>=WORD_ORDER_MAX_SAVED){render();return}
 let bank;
 if(wordOrderDirection==='mixed'){
  const directions=wordOrderShuffle(['ja-to-id','id-to-ja']);
  const pools=Object.fromEntries(directions.map(direction=>[
   direction,wordOrderShuffle(wordOrderBank(wordOrderLevel,direction))
  ]));
  const used=new Set();
  bank=[];
  const target=Math.min(wordOrderRoundSize,wordOrderBank(wordOrderLevel,'mixed').length);
  while(bank.length<target){
   const preferred=directions[bank.length%2],alternate=directions[(bank.length+1)%2];
   let selected=null;
   for(const direction of [preferred,alternate]){
    const question=pools[direction].find(item=>!used.has(`${item.japanese}\u0000${item.translation}`));
    if(question){selected={...question,direction};used.add(`${question.japanese}\u0000${question.translation}`);break}
   }
   if(!selected)break;
   const {japaneseWords,translationWords,...question}=selected;
   bank.push(question);
  }
 }else{
  bank=wordOrderShuffle(wordOrderBank(wordOrderLevel,wordOrderDirection)).slice(0,wordOrderRoundSize).map(question=>{
   const {japaneseWords,translationWords,...rest}=question;
   return {...rest,direction:wordOrderDirection};
  });
 }
 const questions=bank.map(question=>({
  ...question,
  tiles:wordOrderShuffle(question.words.map((text,id)=>({id,text})))
 }));
 if(!questions.length)return;
 wordOrderSession={
  id:`${Date.now()}-${Math.random().toString(36).slice(2,8)}`,owner:wordOrderOwner(),level:wordOrderLevel,
  status:'playing',settings:wordOrderSettingsSnapshot(),questions,index:0,score:0,selected:[],correct:false,feedback:'',
  elapsedMs:0,activeSince:Date.now(),
  leaderboardEligible:true,logging:false,logged:false
 };
 wordOrderSaveCurrentSession();
 render();
}

function wordOrderPick(index){
 const session=wordOrderSession;
 if(!session||session.correct||session.selected.includes(index))return;
 session.selected.push(index);session.feedback='';
 wordOrderSaveCurrentSession();
 render();
}

function wordOrderRemove(index){
 const session=wordOrderSession;
 if(!session||session.correct)return;
 session.selected=session.selected.filter(item=>item!==index);
 session.feedback='';
 wordOrderSaveCurrentSession();
 render();
}

function wordOrderCheck(){
 const session=wordOrderSession;
 if(!session||session.correct)return;
 if(session.selected.length!==session.questions[session.index].words.length)return;
 const direction=session.questions[session.index].direction||(session.settings.direction==='id-to-ja'?'id-to-ja':'ja-to-id');
 session.correct=session.selected.every((id,index)=>id===index);
 if(session.correct){
  session.score++;
  session.feedback=direction==='id-to-ja'?'Benar! Susunan bahasa Jepangnya sesuai.':'Benar! Terjemahannya sesuai.';
 }else session.feedback='Belum tepat. Ketuk kartu yang sudah dipilih untuk mengubah urutannya.';
 wordOrderSaveCurrentSession();
 render();
}

async function wordOrderFinish(){
 const session=wordOrderSession;
 if(!session||session.logging)return;
 session.elapsedMs=wordOrderElapsedMs(session);
 session.activeSince=null;
 session.status='complete';session.logging=true;
 session.leaderboardStatus='Menyimpan rekor…';
 wordOrderSaveCurrentSession();
 render();
 if(!session.leaderboardEligible)session.leaderboardStatus='Sesi lama tanpa catatan waktu aktif; tidak masuk ranking.';
 else{
  const ranking=await window.PanyaLeaderboard.recordScore({
   gameId:'word_order',variant:wordOrderRankingVariant(session),
   score:session.score,total:session.questions.length,
   elapsedMs:session.elapsedMs,accuracy:Math.round(session.score/session.questions.length*100)
  });
  session.leaderboardStatus=ranking.ok
   ?ranking.recorded?'Rekor tersimpan.':'Rekor terbaikmu masih tersimpan.'
   :`Rekor ranking gagal disimpan: ${ranking.error}`;
 }
 render();
 try{
  const direction=WORD_ORDER_DIRECTIONS.find(([value])=>value===wordOrderDirection)?.[1]||WORD_ORDER_DIRECTIONS[0][1];
  session.logged=await trackLearningActivity({
   type:'word_order_completed',
   title:`Susun Kalimat ${wordOrderLevel}`,
   detail:`${session.score}/${session.questions.length} susunan benar · ${direction}`,
   score:session.score,total:session.questions.length
  });
 }catch(error){
  console.error('Unable to save word-order game result',error);
  session.logged=false;
 }
 session.logging=false;
 render();
}

function wordOrderNext(){
 const session=wordOrderSession;
 if(!session?.correct)return;
 if(session.index+1>=session.questions.length){wordOrderFinish();return}
 session.index++;session.selected=[];session.correct=false;session.feedback='';
 wordOrderSaveCurrentSession();
 render();
}

function wordOrderBind(){
 document.querySelectorAll('[data-word-order-level]').forEach(button=>button.onclick=()=>{
  wordOrderLevel=button.dataset.wordOrderLevel;
  wordOrderSession=null;
  render();
 });
 document.querySelectorAll('[data-word-order-register]').forEach(select=>select.onchange=()=>{
  wordOrderRegister=select.value;
  render();
 });
 document.querySelectorAll('[data-word-order-direction]').forEach(select=>select.onchange=()=>{
  wordOrderDirection=WORD_ORDER_DIRECTIONS.some(([value])=>value===select.value)?select.value:'ja-to-id';
  render();
 });
 document.querySelectorAll('[data-word-order-focus]').forEach(select=>select.onchange=()=>{
  wordOrderFocus=select.value;
  render();
 });
 document.querySelectorAll('[data-word-order-length]').forEach(select=>select.onchange=()=>{
  wordOrderLength=select.value;
  render();
 });
 document.querySelectorAll('[data-word-order-round-size]').forEach(select=>select.onchange=()=>{
  const size=Number(select.value);
  if(WORD_ORDER_ROUND_SIZES.includes(size))wordOrderRoundSize=size;
  render();
 });
 document.querySelectorAll('[data-word-order-kanji]').forEach(input=>input.onchange=()=>{
  wordOrderShowKanji=input.checked;
  wordOrderSaveCurrentSession();
  render();
 });
 document.querySelectorAll('[data-word-order-romaji]').forEach(input=>input.onchange=()=>{
  wordOrderShowRomaji=input.checked;
  wordOrderSaveCurrentSession();
  render();
 });
 document.querySelectorAll('[data-word-order-resume]').forEach(button=>button.onclick=()=>wordOrderResumeSession(button.dataset.wordOrderResume));
 document.querySelectorAll('[data-word-order-delete]').forEach(button=>button.onclick=()=>wordOrderDeleteSavedSession(button.dataset.wordOrderDelete));
 document.querySelectorAll('[data-word-order-options]').forEach(button=>button.onclick=wordOrderReturnToOptions);
 document.querySelectorAll('[data-word-order-start]').forEach(button=>button.onclick=wordOrderStart);
 document.querySelectorAll('[data-word-order-pick]').forEach(button=>button.onclick=()=>wordOrderPick(Number(button.dataset.wordOrderPick)));
 document.querySelectorAll('[data-word-order-remove]').forEach(button=>button.onclick=()=>wordOrderRemove(Number(button.dataset.wordOrderRemove)));
 document.querySelectorAll('[data-word-order-check]').forEach(button=>button.onclick=wordOrderCheck);
 document.querySelectorAll('[data-word-order-clear]').forEach(button=>button.onclick=()=>{
  if(!wordOrderSession)return;
  wordOrderSession.selected=[];wordOrderSession.feedback='';
  wordOrderSaveCurrentSession();
  render();
 });
 document.querySelectorAll('[data-word-order-next]').forEach(button=>button.onclick=wordOrderNext);
 document.querySelectorAll('[data-word-order-level-menu]').forEach(button=>button.onclick=()=>{
  wordOrderSession=null;render();
 });
}

window.PanyaMiniGames=window.PanyaMiniGames||{};
window.PanyaMiniGames['word-order']={page:wordOrderPage,bind:wordOrderBind,beforeExit:wordOrderBeforeExit};
})();
