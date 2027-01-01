let activeLevel=null;
const LEVELS=['N5','N4','N3','N2','N1'];
const levelOf=l=>LEVELS.includes(l.level)?l.level:'Lainnya';

let openLesson=null;
let lessonSpeakAfterCorrect=true;
let lessonSpeakSettingsOwner=null;
let lessonSpeakSettingsError='';
const findLesson=id=>data.lessons.find(l=>String(l.id)===String(id));

function lessonSpeakSettingsKey(){
 return user?.id?`panyalearn:lesson-audio:${user.id}`:null;
}

function loadLessonSpeakSettings(){
 const owner=user?.id||'guest';
 if(lessonSpeakSettingsOwner===owner)return;
 lessonSpeakSettingsOwner=owner;
 lessonSpeakAfterCorrect=true;
 lessonSpeakSettingsError='';
 const key=lessonSpeakSettingsKey();
 if(!key)return;
 try{
  const saved=JSON.parse(localStorage.getItem(key)||'null');
  if(typeof saved?.speak==='boolean')lessonSpeakAfterCorrect=saved.speak;
 }catch(error){
  lessonSpeakSettingsError='Pengaturan suara tidak dapat dibaca.';
  console.warn('Unable to read lesson audio settings',error);
 }
}

function saveLessonSpeakSettings(){
 const key=lessonSpeakSettingsKey();
 if(!key)return;
 try{
  localStorage.setItem(key,JSON.stringify({speak:lessonSpeakAfterCorrect}));
  lessonSpeakSettingsError='';
 }catch(error){
  lessonSpeakSettingsError='Pengaturan suara tidak dapat disimpan di perangkat ini.';
  console.warn('Unable to save lesson audio settings',error);
 }
}

function lessonExamples(l){
 const examples=[];
 for(const entry of l.content?.g||[]){
  if(!Array.isArray(entry))continue;
  const [,,japanese,meaning,,more=[]]=entry;
  if(japanese&&meaning)examples.push({japanese:String(japanese),meaning:String(meaning)});
  if(Array.isArray(more)){
   for(const example of more){
    if(Array.isArray(example)&&example[0]&&example[1]){
     examples.push({japanese:String(example[0]),meaning:String(example[1])});
    }
   }
  }
 }
 return [...new Map(examples.map(example=>[`${example.japanese}\u0000${example.meaning}`,example])).values()];
}

function lessonComprehensionItems(l){
 const examples=lessonExamples(l);
 return examples.slice(0,Math.min(3,examples.length)).map((example,index)=>{
  const distractors=examples
   .filter(item=>item.meaning!==example.meaning)
   .map(item=>item.meaning)
   .filter((meaning,position,all)=>all.indexOf(meaning)===position)
   .slice(0,2);
  const correct=index%(distractors.length+1);
  const choices=[...distractors];
  choices.splice(correct,0,example.meaning);
  return {...example,choices,correct};
 });
}

function lessonKanji(l){
 if(typeof KANJI_DATA==='undefined')return [];
 const words=(l.content?.v||[]).map(entry=>String(entry[0]||'')).join('');
 return KANJI_DATA
  .filter(item=>item.level===l.level&&words.includes(item.character))
  .slice(0,10);
}

function lessonDetail(l){
 loadLessonSpeakSettings();
 const c=l.content;
 const practice=lessonComprehensionItems(l);
 const relatedKanji=lessonKanji(l);
 return `<div class="panel">
 <button class="ghost" id="backN5">← Daftar pelajaran</button>
 <h2 class="title">${PanyaI18n.mark(l.title,'auto')}</h2>
 <h3>1. Pola kalimat</h3>
 ${(c.g||[]).map(([p,a,x,t,d,more=[]])=>`<article class="item">
  <b>${esc(p)}</b> — ${PanyaI18n.mark(a,'auto')}
  ${d?`<p class="small">${PanyaI18n.mark(d,'auto')}</p>`:''}
  ${[[x,t],...more].map(([jp,arti])=>`<div class="jp">${esc(jp)}</div><span class="muted small">${PanyaI18n.mark(arti,'auto')}</span>`).join('')}
 </article>`).join('')}
 <h3>2. Kosakata</h3>
 ${(c.v||[]).map(([k,b,a])=>`<article class="item"><span class="jp">${esc(k)}</span> <span class="muted">${esc(b)}</span> · ${PanyaI18n.mark(a,'auto')}</article>`).join('')}
 <h3>3. Kanji terkait</h3>
 ${relatedKanji.length?`<article class="item">
  <div class="row wraprow"><span class="muted small">Kanji dari kosakata bab ini</span><button type="button" class="secondary" data-lesson-kanji="${esc(l.level)}">Latihan kanji &amp; kosakata ${esc(l.level)}</button></div>
  <div class="row wraprow">${relatedKanji.map(item=>`<span class="badge"><ruby>${esc(item.character)}<rt>${esc(kanjiFurigana(item))}</rt></ruby> · ${PanyaI18n.mark(kanjiPlainMeaning(item),'auto')}</span>`).join('')}</div>
 </article>`:'<p class="muted small">Belum ada kanji khusus yang cocok dengan kosakata bab ini.</p>'}
 <h3>4. Latihan membaca</h3>
 <p class="muted small">Baca kalimat Jepang dari materi bab ini, lalu pilih terjemahan Indonesianya.</p>
 ${practice.length?practice.map((item,n)=>`<article class="item">
  <p class="jp" lang="ja">${esc(item.japanese)}</p>
  <p class="small">Pilih arti kalimat yang tepat:</p>
  ${item.choices.map((choice,j)=>`<label style="display:block"><input type="radio" name="reading${n}" value="${j}" style="width:auto"> ${PanyaI18n.mark(choice,'auto')}</label>`).join('')}
 </article>`).join(''):'<p class="muted small">Contoh kalimat belum tersedia untuk latihan ini.</p>'}
 <h3>5. Latihan menyimak · suara sintetis</h3>
 <p class="muted small">Tekan putar untuk mendengar kalimat Jepang dari materi bab ini, lalu pilih artinya. Audio dibuat browser; tidak memakai rekaman eksternal.</p>
 <label class="item"><input type="checkbox" data-lesson-auto-speak style="width:auto" ${lessonSpeakAfterCorrect?'checked':''}> 🔊 Ucapkan kalimat setelah jawaban benar</label>
 ${lessonSpeakSettingsError?`<p class="notice">${esc(lessonSpeakSettingsError)}</p>`:''}
 ${practice.length?practice.map((item,n)=>`<article class="item">
  <button type="button" class="secondary" data-lesson-speak="${n}">🔊 Putar kalimat ${n+1}</button>
  <p class="small">Pilih arti kalimat yang kamu dengar:</p>
  ${item.choices.map((choice,j)=>`<label style="display:block"><input type="radio" name="listening${n}" value="${j}" style="width:auto"> ${PanyaI18n.mark(choice,'auto')}</label>`).join('')}
 </article>`).join(''):'<p class="muted small">Audio belum tersedia untuk bab ini.</p>'}
 <p id="lessonAudioStatus" class="status small" role="status" aria-live="polite"></p>
 <h3>6. Latihan tata bahasa dan kosakata</h3>
 ${(c.q||[]).map(([s,o],n)=>`<article class="item"><p>${n+1}. ${PanyaI18n.mark(s,'auto')}</p>${o.map((x,j)=>`<label style="display:block"><input type="radio" name="q${n}" value="${j}" style="width:auto"> ${PanyaI18n.mark(x,'auto')}</label>`).join('')}</article>`).join('')}
 <p id="n5Result" class="status"></p>
 <button id="checkN5" style="width:100%">Periksa jawaban</button>
 </div>`;
}

async function checkN5(){
 const l=findLesson(openLesson);
 const quiz=l.content.q||[];
 const practice=lessonComprehensionItems(l);
 const questions=[
  ...quiz.map((question,index)=>({name:`q${index}`,answer:question[2]})),
  ...practice.map((question,index)=>({name:`reading${index}`,answer:question.correct})),
  ...practice.map((question,index)=>({name:`listening${index}`,answer:question.correct}))
 ];
 const right=questions.filter(question=>document.querySelector(`input[name="${question.name}"]:checked`)?.value===String(question.answer)).length;
 if(right<questions.length){status('n5Result',`Benar ${right} dari ${questions.length}. Coba lagi ya.`);return}
 await markLesson(l.id);
 status('n5Result','Semua benar! Pelajaran selesai 🎉');
}

function lessonSpeak(index){
 const item=lessonComprehensionItems(findLesson(openLesson))[index];
 if(!item)return;
 const audioStatus=$('lessonAudioStatus');
 if(!('speechSynthesis' in window)||typeof window.SpeechSynthesisUtterance==='undefined'){
  audioStatus.textContent=PanyaI18n.text('Browser ini tidak mendukung suara otomatis.');
  return;
 }
 audioStatus.textContent='';
 const synthesis=window.speechSynthesis;
 const utterance=new window.SpeechSynthesisUtterance(item.japanese);
 utterance.lang='ja-JP';
 utterance.onerror=()=>{
  const currentStatus=$('lessonAudioStatus');
  if(currentStatus)currentStatus.textContent=PanyaI18n.text('Suara gagal diputar. Pastikan suara Jepang tersedia dan volume perangkat aktif.');
 };
 synthesis.cancel();
 synthesis.speak(utterance);
}

function lessonPage(){
 const opened=openLesson!==null&&findLesson(openLesson);
 if(opened?.content)return lessonDetail(opened);
 const add=admin()?'<button id="newLesson">+ Pelajaran</button>':'';
 const isDone=l=>data.progress.some(x=>x.lesson_id===l.id&&x.status==='completed');

 // Daftar folder level.
 if(!activeLevel){
  const names=data.lessons.some(l=>levelOf(l)==='Lainnya')?[...LEVELS,'Lainnya']:LEVELS;
  return `<div class="panel">
  <div class="row wraprow"><h2 class="title">Pelajaran</h2>${add}</div>
  ${names.map(n=>{
   const list=data.lessons.filter(l=>levelOf(l)===n);
   return `<article class="item"><div class="row wraprow">
   <div><h3>📁 ${n}</h3><span class="muted small">${list.filter(isDone).length}/${list.length} selesai</span></div>
   <button data-level="${n}">Buka</button>
   </div></article>`;
  }).join('')}
  </div>`;
 }

 // Isi satu folder.
 const list=data.lessons.filter(l=>levelOf(l)===activeLevel);
 return `<div class="panel">
 <button class="ghost" id="backLevels">← Semua level</button>
 <div class="row wraprow"><h2 class="title">📁 ${activeLevel}</h2>${add}</div>
 ${list.length?list.map(l=>{
  const p=data.progress.find(x=>x.lesson_id===l.id);
  return `<article class="item">
  <h3>${PanyaI18n.mark(l.title,'auto')}</h3>
  <p>${PanyaI18n.mark(l.description||'','auto')}</p>
  <div class="progress"><span style="width:${Number(p?.progress_percent)||0}%"></span></div>
  <div class="actions">
  ${l.content?`<button data-n5="${l.id}">${isDone(l)?'✓ Ulangi':'▶ Mulai'}</button>`:isDone(l)?'<span class="badge">✓ Selesai</span>':`<button data-progress="${l.id}">Tandai selesai</button>`}
  ${isFav('lesson_id',l.id)?'<span class="badge">★ Favorit</span>':`<button class="ghost" data-fav-lesson="${l.id}">☆ Favorit</button>`}
  ${admin()?`<button class="ghost" data-edit-lesson="${l.id}">Edit</button><button class="danger" data-del="lessons:${l.id}">Hapus</button>`:''}
  </div></article>`;
 }).join(''):'<div class="empty">Belum ada pelajaran di level ini.</div>'}
 </div>`;
}

async function markLesson(id){
 const r=await db.from('user_progress').upsert({
  user_id:user.id,lesson_id:id,status:'completed',progress_percent:100,
  updated_at:new Date().toISOString()
 },{onConflict:'user_id,lesson_id'});
 if(r.error){alert(r.error.message);return}
 await syncStreak();showFlame();
 await loadData();render();
}

function categoryForm(){
 modal('Tambah kategori',`<form id="form">
 <label>Nama kategori</label><input name="name" required>
 <label>Deskripsi</label><textarea name="description"></textarea>
 <label>Urutan</label><input name="sort_order" type="number" value="0">
 <button style="width:100%;margin-top:12px">Simpan</button>
 </form>`);
 $('form').onsubmit=async e=>{
  e.preventDefault();let f=new FormData(e.target);
  await save('categories',{name:f.get('name'),description:f.get('description'),sort_order:+f.get('sort_order')});
 };
}

function lessonForm(l={}){
 modal(l.id?'Edit pelajaran':'Tambah pelajaran',`<form id="form">
 <label>Judul</label><input name="title" required value="${esc(l.title||'')}">
 <label>Deskripsi</label><textarea name="description">${esc(l.description||'')}</textarea>
 <label>Kategori</label><select name="category_id">
 <option value="">Tanpa kategori</option>
 ${data.categories.map(c=>`<option value="${c.id}" ${l.category_id==c.id?'selected':''}>${esc(c.name)}</option>`).join('')}
 </select>
 <div class="two">
 <div><label>Level</label><select name="level">${LEVELS.map(x=>`<option ${(l.level||activeLevel)===x?'selected':''}>${x}</option>`).join('')}</select></div>
 <div><label>Urutan</label><input name="sort_order" type="number" value="${l.sort_order||0}"></div>
 </div>
 <label><input type="checkbox" name="is_published" style="width:auto" ${l.is_published?'checked':''}> Publikasikan</label>
 <button style="width:100%;margin-top:12px">Simpan</button>
 </form>`);
 $('form').onsubmit=async e=>{
  e.preventDefault();let f=new FormData(e.target);
  await save('lessons',{
   title:f.get('title'),description:f.get('description'),
   category_id:f.get('category_id')?+f.get('category_id'):null,
   level:f.get('level'),sort_order:+f.get('sort_order'),
   is_published:f.has('is_published')
  },l.id);
 };
}

function bindLessons(){
 document.querySelectorAll('[data-n5]').forEach(b=>b.onclick=()=>{openLesson=b.dataset.n5;render();window.scrollTo(0,0)});
 if($('backN5'))$('backN5').onclick=()=>{openLesson=null;render()};
 if($('checkN5'))$('checkN5').onclick=checkN5;
 document.querySelectorAll('[data-lesson-speak]').forEach(b=>b.onclick=()=>lessonSpeak(Number(b.dataset.lessonSpeak)));
 const autoSpeak=document.querySelector('[data-lesson-auto-speak]');
 if(autoSpeak)autoSpeak.onchange=()=>{
  lessonSpeakAfterCorrect=autoSpeak.checked;
  saveLessonSpeakSettings();
  if(lessonSpeakSettingsError)status('lessonAudioStatus',lessonSpeakSettingsError);
 };
 document.querySelectorAll('input[name^="listening"]').forEach(input=>input.onchange=()=>{
  if(!lessonSpeakAfterCorrect)return;
  const index=Number(input.name.slice('listening'.length));
  const item=lessonComprehensionItems(findLesson(openLesson))[index];
  if(item&&Number(input.value)===item.correct)lessonSpeak(index);
 });
 document.querySelectorAll('[data-lesson-kanji]').forEach(b=>b.onclick=()=>{
  kanjiLevel=b.dataset.lessonKanji;
  kanjiLearnDefaults.group=kanjiLevel;
  kanjiLearnDefaults.material='vocab';
  kanaSubject='kanji';
  kanaView='learn';
  kanaPractice=null;
  page='kanji';render();window.scrollTo(0,0);
 });
 document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{activeLevel=b.dataset.level;render()});
 if($('backLevels'))$('backLevels').onclick=()=>{activeLevel=null;render()};
 document.querySelectorAll('[data-progress]').forEach(b=>b.onclick=()=>markLesson(+b.dataset.progress));
 document.querySelectorAll('[data-fav-lesson]').forEach(b=>b.onclick=()=>favorite({lesson_id:+b.dataset.favLesson}));
 document.querySelectorAll('[data-edit-lesson]').forEach(b=>b.onclick=()=>lessonForm(data.lessons.find(x=>x.id==b.dataset.editLesson)));
}
