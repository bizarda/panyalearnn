function vocabPage(){
 return `<div class="panel">
 <div class="row wraprow"><h2 class="title">Kosakata</h2>${admin()?'<div class="actions"><button id="newWord">+ Kosakata</button><button class="secondary" id="importWords">⬆ Import CSV</button></div>':''}</div>
 <input id="searchWord" placeholder="Cari kata Jepang, bacaan, atau arti...">
 <div id="wordResults">${wordList(data.vocabulary)}</div>
 </div>`;
}

function wordList(list){
 return list.length?list.map(w=>`<article class="item">
 <div class="jp">${esc(w.japanese)}</div>
 <div class="muted">${esc(w.reading||'')}</div>
 <b>${esc(w.meaning)}</b>
 ${w.example_japanese?`<p>${esc(w.example_japanese)}<br><span class="muted">${esc(w.example_meaning||'')}</span></p>`:''}
 <div class="actions">
 <button data-card-from="${w.id}">+ Buat flashcard</button>
 ${isFav('vocabulary_id',w.id)?'<span class="badge">★ Favorit</span>':`<button class="ghost" data-fav-word="${w.id}">☆ Favorit</button>`}
 <button class="ghost" data-note-word="${w.id}">Catatan</button>
 ${admin()?`<button class="ghost" data-edit-word="${w.id}">Edit</button><button class="danger" data-del="vocabulary:${w.id}">Hapus</button>`:''}
 </div></article>`).join(''):'<div class="empty">Kosakata belum tersedia.</div>';
}

function wordForm(w={}){
 modal(w.id?'Edit kosakata':'Tambah kosakata',`<form id="form">
 <label>Kata Jepang</label><input name="japanese" required value="${esc(w.japanese||'')}">
 <label>Bacaan</label><input name="reading" value="${esc(w.reading||'')}">
 <label>Arti Indonesia</label><input name="meaning" required value="${esc(w.meaning||'')}">
 <label>Contoh Jepang</label><input name="example_japanese" value="${esc(w.example_japanese||'')}">
 <label>Bacaan contoh</label><input name="example_reading" value="${esc(w.example_reading||'')}">
 <label>Arti contoh</label><input name="example_meaning" value="${esc(w.example_meaning||'')}">
 <label>Jenis kata</label><input name="word_type" value="${esc(w.word_type||'')}">
 <label>Formal</label>
 <select name="is_formal">
 <option value="">Tidak ditentukan</option>
 <option value="true" ${w.is_formal===true?'selected':''}>Formal</option>
 <option value="false" ${w.is_formal===false?'selected':''}>Informal</option>
 </select>
 <label>Pelajaran</label><select name="lesson_id">
 <option value="">Tanpa pelajaran</option>
 ${data.lessons.map(l=>`<option value="${l.id}" ${w.lesson_id==l.id?'selected':''}>${esc(l.title)}</option>`).join('')}
 </select>
 <button style="width:100%;margin-top:12px">Simpan</button>
 </form>`);
 $('form').onsubmit=async e=>{
  e.preventDefault();let f=new FormData(e.target);
  await save('vocabulary',{
   japanese:f.get('japanese'),reading:f.get('reading')||null,
   meaning:f.get('meaning'),example_japanese:f.get('example_japanese')||null,
   example_reading:f.get('example_reading')||null,
   example_meaning:f.get('example_meaning')||null,
   word_type:f.get('word_type')||null,
   is_formal:f.get('is_formal')===''?null:f.get('is_formal')==='true',
   lesson_id:f.get('lesson_id')?+f.get('lesson_id'):null
  },w.id);
 };
}

function bindVocabulary(){
 if($('searchWord'))$('searchWord').oninput=e=>{
  setTimeout(bind); // pasang ulang tombol pada hasil pencarian
  $('wordResults').innerHTML=wordList(data.vocabulary.filter(w=>
   [w.japanese,w.reading,w.meaning].some(x=>(x||'').toLowerCase().includes(e.target.value.toLowerCase()))
  ));
 };

 document.querySelectorAll('[data-fav-word]').forEach(b=>b.onclick=()=>favorite({vocabulary_id:+b.dataset.favWord}));
 document.querySelectorAll('[data-note-word]').forEach(b=>b.onclick=()=>noteForm({vocabulary_id:+b.dataset.noteWord}));
 document.querySelectorAll('[data-edit-word]').forEach(b=>b.onclick=()=>wordForm(data.vocabulary.find(x=>x.id==b.dataset.editWord)));
}
