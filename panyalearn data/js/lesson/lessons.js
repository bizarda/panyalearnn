let activeLevel=null;
const LEVELS=['N5','N4','N3','N2','N1'];
const levelOf=l=>LEVELS.includes(l.level)?l.level:'Lainnya';

let openLesson=null;
const findLesson=id=>data.lessons.find(l=>String(l.id)===String(id));

function lessonDetail(l){
 const c=l.content;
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
 <h3>3. Latihan</h3>
 ${(c.q||[]).map(([s,o],n)=>`<article class="item"><p>${n+1}. ${PanyaI18n.mark(s,'auto')}</p>${o.map((x,j)=>`<label style="display:block"><input type="radio" name="q${n}" value="${j}" style="width:auto"> ${PanyaI18n.mark(x,'auto')}</label>`).join('')}</article>`).join('')}
 <p id="n5Result" class="status"></p>
 <button id="checkN5" style="width:100%">Periksa jawaban</button>
 </div>`;
}

async function checkN5(){
 const l=findLesson(openLesson);
 const quiz=l.content.q||[];
 const right=quiz.filter((q,n)=>document.querySelector(`input[name="q${n}"]:checked`)?.value===String(q[2])).length;
 if(right<quiz.length){status('n5Result',`Benar ${right} dari ${quiz.length}. Coba lagi ya.`);return}
 await markLesson(l.id);
 status('n5Result','Semua benar! Pelajaran selesai 🎉');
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
 document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{activeLevel=b.dataset.level;render()});
 if($('backLevels'))$('backLevels').onclick=()=>{activeLevel=null;render()};
 document.querySelectorAll('[data-progress]').forEach(b=>b.onclick=()=>markLesson(+b.dataset.progress));
 document.querySelectorAll('[data-fav-lesson]').forEach(b=>b.onclick=()=>favorite({lesson_id:+b.dataset.favLesson}));
 document.querySelectorAll('[data-edit-lesson]').forEach(b=>b.onclick=()=>lessonForm(data.lessons.find(x=>x.id==b.dataset.editLesson)));
}
