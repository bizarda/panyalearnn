function grammarPage(){
 return `<div class="panel">
 <div class="row wraprow"><h2 class="title">Tata bahasa</h2>${admin()?'<button id="newGrammar">+ Pola</button>':''}</div>
 ${data.grammar.length?data.grammar.map(g=>`<article class="item">
 <h3>${PanyaI18n.mark(g.title,'auto')}</h3>
 <div class="jp">${PanyaI18n.mark(g.pattern,'auto')}</div>
 <p>${PanyaI18n.mark(g.explanation,'auto')}</p>
 ${g.example_japanese?`<p>${esc(g.example_japanese)}<br><span class="muted">${esc(g.example_reading||'')} · ${PanyaI18n.mark(g.example_meaning||'','auto')}</span></p>`:''}
 ${admin()?`<button class="danger" data-del="grammar:${g.id}">Hapus</button>`:''}
 </article>`).join(''):'<div class="empty">Materi tata bahasa belum tersedia.</div>'}
 </div>`;
}

function grammarForm(){
 modal('Tambah tata bahasa',`<form id="form">
 <label>Judul</label><input name="title" required>
 <label>Pola</label><input name="pattern" required>
 <label>Penjelasan</label><textarea name="explanation" required></textarea>
 <label>Contoh Jepang</label><input name="example_japanese">
 <label>Bacaan contoh</label><input name="example_reading">
 <label>Arti contoh</label><input name="example_meaning">
 <label>Pelajaran</label>
 <select name="lesson_id">
 <option value="">Tanpa pelajaran</option>
 ${data.lessons.map(l=>`<option value="${l.id}">${esc(l.title)}</option>`).join('')}
 </select>
 <button style="width:100%;margin-top:12px">Simpan</button>
 </form>`);

 $('form').onsubmit=async e=>{
  e.preventDefault();
  let f=new FormData(e.target);
  await save('grammar',{
   title:f.get('title'),
   pattern:f.get('pattern'),
   explanation:f.get('explanation'),
   example_japanese:f.get('example_japanese')||null,
   example_reading:f.get('example_reading')||null,
   example_meaning:f.get('example_meaning')||null,
   lesson_id:f.get('lesson_id')?+f.get('lesson_id'):null
  });
 };
}
