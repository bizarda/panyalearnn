function savedPage(){
 let lessonFav=data.favorites.filter(f=>f.lesson_id);
 let wordFav=data.favorites.filter(f=>f.vocabulary_id);
 return `<div class="panel">
 <h2 class="title">Favorit & Catatan</h2>
 <h3>Favorit pelajaran</h3>
 ${lessonFav.map(f=>{
  let l=data.lessons.find(x=>x.id===f.lesson_id);
  return l?`<article class="item">${esc(l.title)} <button class="danger" data-unfav="${f.id}">Hapus</button></article>`:'';
 }).join('')||'<p class="muted">Belum ada.</p>'}
 <h3>Favorit kosakata</h3>
 ${wordFav.map(f=>{
  let w=data.vocabulary.find(x=>x.id===f.vocabulary_id);
  return w?`<article class="item"><b>${esc(w.japanese)}</b> — ${esc(w.meaning)} <button class="danger" data-unfav="${f.id}">Hapus</button></article>`:'';
 }).join('')||'<p class="muted">Belum ada.</p>'}
 <h3>Catatan saya</h3>
 ${data.notes.map(n=>`<article class="item"><b>${esc(data.vocabulary.find(v=>v.id===n.vocabulary_id)?.japanese||'')}</b><p>${esc(n.note)}</p><div class="actions"><button class="danger" data-del="user_notes:${n.id}">Hapus</button></div></article>`).join('')||'<p class="muted">Belum ada catatan.</p>'}
 </div>`;
}

function isFav(k,id){
 return data.favorites.some(f=>String(f[k])===String(id));
}

async function favorite(ref){
 let exists=data.favorites.find(f=>Object.entries(ref).every(([k,v])=>String(f[k])===String(v)));
 if(exists){await deleteRow('favorites',exists.id);return}
 let r=await db.from('favorites').insert({user_id:user.id,...ref});
 if(r.error){alert(r.error.message);return}
 const lesson=ref.lesson_id&&data.lessons.find(x=>String(x.id)===String(ref.lesson_id));
 const word=ref.vocabulary_id&&data.vocabulary.find(x=>String(x.id)===String(ref.vocabulary_id));
 await trackLearningActivity({
  type:'favorite_added',
  title:'Favorit ditambahkan',
  detail:lesson?.title||word?.japanese||'Item ditambahkan ke favorit'
 });
 await loadData();render();
}

function noteForm(ref={}){
 modal('Tambah catatan',`<form id="form">
 <label>Catatan</label><textarea name="note" required></textarea>
 <button style="width:100%;margin-top:12px">Simpan catatan</button>
 </form>`);
 $('form').onsubmit=async e=>{
  e.preventDefault();
  let note=new FormData(e.target).get('note');
  await save('user_notes',{user_id:user.id,note,...ref});
 };
}

function bindSaved(){
 document.querySelectorAll('[data-unfav]').forEach(b=>b.onclick=()=>deleteRow('favorites',b.dataset.unfav));
}
