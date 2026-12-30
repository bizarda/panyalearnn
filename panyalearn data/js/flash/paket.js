let paketAktivitas=null;

const kunciPaket=p=>`${p.no}|${p.mulai||''}`;
const bobotPenilaian=r=>r==='hard'?2:r==='easy'?0.5:r==='good'?1:2;
function ambilBerbobot(p,cards,jumlah){
 const pool=[...cards],hasil=[];
 while(pool.length&&hasil.length<jumlah){
  const total=pool.reduce((n,c)=>n+bobotPenilaian(penilaianKartuPaket(p,c)?.rating),0);
  let pilih=Math.random()*total,index=pool.length-1;
  for(let i=0;i<pool.length;i++){
   pilih-=bobotPenilaian(penilaianKartuPaket(p,pool[i])?.rating);
   if(pilih<0){index=i;break}
  }
  hasil.push(pool.splice(index,1)[0]);
 }
 return hasil;
}

function pulihkanPaketLama(arsip,current){
 const nomorTerakhir=Number(current?.no)-1;
 if(!Number.isInteger(nomorTerakhir)||nomorTerakhir<1)return [];
 const nomorTersimpan=new Set(arsip.map(p=>Number(p.no)));
 const hilang=Array.from({length:nomorTerakhir},(_,i)=>i+1).filter(no=>!nomorTersimpan.has(no));
 if(!hilang.length)return [];
 const terpakai=new Set([
  ...arsip.flatMap(p=>p.ids||[]).map(String),
  ...(current?.ids||[]).map(String)
 ]);
 const urutFolder=c=>data.folders.findIndex(f=>String(f.id)===String(c.folder_id));
 const kandidat=data.flashcards.filter(c=>!terpakai.has(String(c.id))&&latestReview(c))
  .sort((a,b)=>urutFolder(a)-urutFolder(b)||a.id-b.id);
 if(kandidat.length!==hilang.length*100)return [];
 return hilang.map((no,i)=>({
  no,mulai:'Dipulihkan dari riwayat review',
  ids:kandidat.slice(i*100,(i+1)*100).map(c=>c.id),
  selesai:true,dipulihkan:true
 }));
}

function daftarPaket(){
 const arsip=Array.isArray(user.user_metadata?.paket_riwayat)?user.user_metadata.paket_riwayat:[];
 const semua=[...arsip,...pulihkanPaketLama(arsip,paket()),paket()].filter(p=>p&&Array.isArray(p.ids));
 return [...new Map(semua.map(p=>[kunciPaket(p),p])).values()]
  .sort((a,b)=>(a.no||0)-(b.no||0));
}

function arsipPaketHilang(){
 const current=paket();
 if(!current||Number(current.no)<=1)return false;
 const arsip=Array.isArray(user.user_metadata?.paket_riwayat)?user.user_metadata.paket_riwayat:[];
 const nomorTersimpan=new Set(arsip.map(p=>Number(p.no)));
 const hilang=Array.from({length:Number(current.no)-1},(_,i)=>i+1).filter(no=>!nomorTersimpan.has(no));
 return pulihkanPaketLama(arsip,current).length<hilang.length;
}

function materiPaket(p){
 const ids=new Set((p.ids||[]).map(String));
 return data.flashcards.filter(c=>ids.has(String(c.id)));
}

function soalPaket(cards,mode){
 const field=mode==='reading'?'reading':'back';
 const nilai=[...new Set(cards.map(c=>String(c[field]||'').trim()).filter(Boolean))];
 return cards.filter(c=>{
  const jawaban=String(c[field]||'').trim();
  return jawaban&&nilai.some(v=>v!==jawaban);
 });
}

function renderDaftarPaket(){
 const daftar=daftarPaket();
 if(!daftar.length){
  return `<div class="panel"><h2 class="title">📦 Paket</h2><p class="empty">Belum ada paket belajar.</p><button id="paketMulai">🎯 Pilih hari & mulai paket 100 kartu</button></div>`;
 }
 return `<div class="panel">
  <h2 class="title">📦 Paket belajar</h2>
  <p class="muted small">Paket aktif dan paket yang sudah selesai. Ulangi pintar, permainan, dan kuis tidak mengubah jadwal review.</p>
  ${arsipPaketHilang()?'<div class="notice">Sebagian paket lama tidak tercatat di arsip. Materi review tetap tersimpan; paket hanya dipulihkan otomatis jika jumlah kartu cocok tepat 100 per paket.</div>':''}
  ${daftar.map(p=>{
   const cards=materiPaket(p),stats=ringkasPenilaianPaket(p);
   const done=Boolean(p.selesai)||paketMemenuhiSyarat(p);
   const key=esc(kunciPaket(p));
   const translationCount=soalPaket(cards,'translation').length;
   const readingCount=soalPaket(cards,'reading').length;
   return `<article class="item">
    <div class="row"><h3>Paket ${esc(p.no)}</h3><span class="badge">${done?'Selesai':'Aktif'}</span></div>
    <p class="muted small">${esc(p.mulai||'')}${p.dipulihkan?' · paket dipulihkan dari riwayat review':''} · ${cards.length} materi · ${stats.dinilai} dinilai · <span style="color:var(--accent)">Ingat ${stats.nempel}</span> · <span style="color:var(--red)">Lupa ${stats.sulit}</span></p>
    ${barPenilaianPaket(stats)}
    <div class="actions">
     <button class="secondary" data-paket-action="repeat" data-paket-key="${key}" data-paket-count="10" ${cards.length?'':'disabled'}>🔁 Ulangi pintar 10</button>
     <button class="secondary" data-paket-action="repeat" data-paket-key="${key}" data-paket-count="20" ${cards.length?'':'disabled'}>Ulangi pintar 20</button>
     <button data-paket-action="match" data-paket-key="${key}" ${cards.length>1?'':'disabled'}>🎮 Cocokkan terjemahan</button>
    </div>
    <details class="item">
     <summary>✍️ Kuis paket</summary>
     <p class="muted small">Soal dibuat dari materi paket ini. Kartu tanpa bacaan tidak masuk kuis furigana.</p>
     <div class="actions">
      ${['10','20','all'].map(n=>`<button class="secondary" data-paket-action="quiz" data-paket-mode="translation" data-paket-limit="${n}" data-paket-key="${key}" ${translationCount?'':'disabled'}>Terjemahan ${n==='all'?'semua':n}</button>`).join('')}
      ${['10','20','all'].map(n=>`<button class="secondary" data-paket-action="quiz" data-paket-mode="reading" data-paket-limit="${n}" data-paket-key="${key}" ${readingCount?'':'disabled'}>Furigana ${n==='all'?'semua':n}</button>`).join('')}
     </div>
     <p class="muted small">Soal tersedia: terjemahan ${translationCount} · furigana ${readingCount}</p>
    </details>
    <details class="item">
     <summary>📚 Lihat materi (${cards.length})</summary>
     ${cards.length?cards.map((c,i)=>`<article class="item"><b>${i+1}.</b> <span class="jp">${esc(c.front)}</span>${c.reading?`<div class="muted">${esc(c.reading)}</div>`:''}<b>${flashcardBackMarkup(c)}</b>${c.example?`<p class="muted small">${esc(c.example)}</p>`:''}</article>`).join(''):'<p class="empty">Materi paket tidak ditemukan.</p>'}
    </details>
   </article>`;
  }).join('')}
 </div>`;
}

function renderUlangiPintar(a){
 if(a.index>=a.cards.length){
  return `<div class="panel"><button class="ghost" data-paket-back>← Kembali ke paket</button><h2 class="title">Sesi selesai</h2><p>Ingat ${a.results.ingat} · Lupa ${a.results.lupa}</p><p class="muted small">Penilaian ini hanya untuk progres paket dan tidak mengubah jadwal SRS.</p><button data-paket-back>Kembali ke paket</button></div>`;
 }
 const c=a.cards[a.index];
 return `<div class="panel">
  <button class="ghost" data-paket-back ${a.saving?'disabled':''}>← Kembali ke paket</button>
  <h2 class="title">🔁 Ulangi pintar · Paket ${esc(a.pack.no)}</h2>
  <p class="muted small">Kartu ${a.index+1}/${a.cards.length} · acak · tidak mengubah jadwal review</p>
  <div class="card flash"><span class="badge">${a.back?'Jawaban':'Pertanyaan'}</span><div class="jp" style="margin:18px 0">${a.back?flashcardBackMarkup(c):esc(c.front)}</div>${a.back&&c.reading?`<div>${esc(c.reading)}</div>`:''}${a.back&&c.example?`<p class="muted">${esc(c.example)}</p>`:''}</div>
  <button class="secondary" data-paket-flip style="width:100%;margin-top:10px" ${a.saving?'disabled':''}>${a.back?'Lihat pertanyaan':'Tampilkan jawaban'}</button>
  <div class="actions"><button class="danger" data-paket-rating="lupa" ${a.saving?'disabled':''}>😕 Lupa</button><button class="good" data-paket-rating="ingat" ${a.saving?'disabled':''}>✓ Ingat</button></div>
  <div class="actions"><button class="ghost" data-paket-prev ${a.index&&!a.saving?'':'disabled'}>Sebelumnya</button><button data-paket-next ${a.saving?'disabled':''}>${a.index===a.cards.length-1?'Selesai':'Berikutnya'}</button></div>
 </div>`;
}

function renderCocokkan(a){
 const selesai=a.matched.size===a.cards.length;
 const kolom=(cards,side,pick)=>`<div class="stack">${cards.map(c=>{
  const id=String(c.id),done=a.matched.has(id),selected=pick===id;
  return `<button class="${done?'good':selected?'':'secondary'}" data-paket-match-side="${side}" data-paket-match-id="${esc(id)}" ${done||selesai?'disabled':''}>${side==='left'?esc(c.front):flashcardBackMarkup(c)}</button>`;
 }).join('')}</div>`;
 return `<div class="panel">
  <button class="ghost" data-paket-back>← Kembali ke paket</button>
  <h2 class="title">🎮 Cocokkan terjemahan · Paket ${esc(a.pack.no)}</h2>
  <p class="muted small">Pasangkan kata Jepang dengan artinya. Tidak mengubah jadwal review.</p>
  <p>${a.matched.size}/${a.cards.length} pasangan · Percobaan: ${a.moves}</p>
  ${a.message?`<p class="notice">${esc(a.message)}</p>`:''}
  <div class="grid">${kolom(a.left,'left',a.leftPick)}${kolom(a.right,'right',a.rightPick)}</div>
  ${selesai?'<div class="notice">🎉 Semua pasangan cocok!</div><button data-paket-back>Kembali ke paket</button>':''}
 </div>`;
}

function renderKuisPaket(a){
 if(a.index>=a.questions.length){
  return `<div class="panel"><button class="ghost" data-paket-back>← Kembali ke paket</button><h2 class="title">🏆 Kuis selesai</h2><p>Benar ${a.score} dari ${a.questions.length} (${Math.round(a.score/a.questions.length*100)}%).</p><button data-paket-back>Kembali ke paket</button></div>`;
 }
 const q=a.questions[a.index],answerIndex=q.options.indexOf(q.answer);
 return `<div class="panel">
  <button class="ghost" data-paket-back>← Kembali ke paket</button>
  <h2 class="title">✍️ Kuis ${a.mode==='reading'?'Furigana':'Terjemahan'} · Paket ${esc(a.pack.no)}</h2>
  <p class="muted small">Soal ${a.index+1}/${a.questions.length} · Benar ${a.score} · tidak mengubah jadwal review</p>
  <div class="card"><div class="jp">${esc(q.card.front)}</div>${a.mode==='reading'?'<p>Pilih cara baca yang benar.</p>':'<p>Pilih arti yang benar.</p>'}</div>
  <div class="stack" style="margin-top:10px">${q.options.map((o,i)=>{
   const cls=!a.answered?'secondary':i===answerIndex?'good':i===a.selected?'danger':'secondary';
   return `<button class="${cls}" data-paket-answer="${i}" ${a.answered?'disabled':''}>${esc(o)}</button>`;
  }).join('')}</div>
  ${a.answered?`<p class="notice">${a.selected===answerIndex?'Benar!':'Belum tepat. Jawaban: '+esc(q.answer)}</p><button data-paket-next>${a.index===a.questions.length-1?'Lihat hasil':'Soal berikutnya'}</button>`:''}
 </div>`;
}

function paketPage(){
 if(!paketAktivitas)return renderDaftarPaket();
 if(paketAktivitas.type==='repeat')return renderUlangiPintar(paketAktivitas);
 if(paketAktivitas.type==='match')return renderCocokkan(paketAktivitas);
 return renderKuisPaket(paketAktivitas);
}

function mulaiKuisPaket(pack,mode,limit){
 const cards=materiPaket(pack),eligible=soalPaket(cards,mode);
 if(!eligible.length){alert(mode==='reading'?'Paket ini belum memiliki bacaan furigana yang cukup.':'Paket ini belum memiliki pilihan arti yang cukup.');return}
 const field=mode==='reading'?'reading':'back';
 const values=[...new Set(cards.map(c=>String(c[field]||'').trim()).filter(Boolean))];
 const selected=limit==='all'?shuffle(eligible):ambilBerbobot(pack,eligible,Number(limit));
 const questions=selected.map(card=>{
  const answer=String(card[field]).trim();
  const wrong=shuffle(values.filter(v=>v!==answer)).slice(0,3);
  return {card,answer,options:shuffle([answer,...wrong])};
 });
 paketAktivitas={type:'quiz',pack,mode,questions,index:0,score:0,answered:false,selected:null};
 render();
}

function mulaiAktivitasPaket(button){
 const pack=daftarPaket().find(p=>kunciPaket(p)===button.dataset.paketKey);
 if(!pack){alert('Paket tidak ditemukan. Muat ulang halaman lalu coba lagi.');return}
 const cards=materiPaket(pack);
 if(button.dataset.paketAction==='repeat'){
  const amount=Number(button.dataset.paketCount);
  paketAktivitas={type:'repeat',pack,packKey:kunciPaket(pack),cards:shuffle(cards).slice(0,amount),index:0,back:false,saving:false,results:{ingat:0,lupa:0}};
 }else if(button.dataset.paketAction==='match'){
  const frontSeen=new Set(),backSeen=new Set(),unique=shuffle(cards).filter(c=>{
   const front=String(c.front||'').trim(),back=String(c.back||'').trim();
   if(!front||!back||frontSeen.has(front)||backSeen.has(back))return false;
   frontSeen.add(front);backSeen.add(back);return true;
  });
  const selected=ambilBerbobot(pack,unique,10);
  if(selected.length<2){alert('Permainan cocokkan memerlukan minimal 2 kartu.');return}
  paketAktivitas={type:'match',pack,cards:selected,left:shuffle(selected),right:shuffle(selected),matched:new Set(),leftPick:null,rightPick:null,moves:0,message:''};
 }else{
  mulaiKuisPaket(pack,button.dataset.paketMode,button.dataset.paketLimit);
  return;
 }
 render();
}

async function simpanPenilaianPaket(packKey,cardId,rating){
 const pack=daftarPaket().find(p=>kunciPaket(p)===packKey);
 if(!pack){alert('Paket tidak ditemukan.');return false}
 const updated={...pack,penilaian:{
  ...(pack.penilaian||{}),
  [String(cardId)]:{rating,at:new Date().toISOString()}
 }};
 catatProgresPaket(updated);
 if(paketMemenuhiSyarat(updated))updated.selesai=true;
 const current=paket(),history=Array.isArray(user.user_metadata?.paket_riwayat)?[...user.user_metadata.paket_riwayat]:[];
 let updatedCurrent=current;
 if(current&&kunciPaket(current)===packKey)updatedCurrent=updated;
 else{
  const index=history.findIndex(p=>kunciPaket(p)===packKey);
  if(index<0)history.push(updated);else history[index]=updated;
 }
 const changes={paket_riwayat:history};
 if(updatedCurrent)changes.paket=updatedCurrent;
 const result=await db.auth.updateUser({data:changes});
 if(result.error){alert('Penilaian paket gagal disimpan: '+result.error.message);return false}
 user=result.data.user;
 return true;
}

async function pilihPasangan(side,id){
 const a=paketAktivitas;
 if(!a||a.type!=='match'||a.matched.has(id))return;
 a[side==='left'?'leftPick':'rightPick']=id;
 if(a.leftPick&&a.rightPick){
  a.moves++;
  if(a.leftPick===a.rightPick){a.matched.add(id);a.message='Cocok!'}
  else a.message='Belum cocok, coba lagi.';
  a.leftPick=null;a.rightPick=null;
 }
 render();
 if(a.matched.size===a.cards.length&&!a.activityLogged){
  a.activityLogged=true;
  await trackLearningActivity({
   type:'package_match',
   title:`Paket ${a.pack.no} · Cocokkan terjemahan`,
   detail:`${a.cards.length} pasangan · ${a.moves} percobaan`,
   score:a.cards.length,
   total:a.cards.length
  });
 }
}

function bindPaket(){
 document.querySelectorAll('[data-paket-action]').forEach(b=>b.onclick=()=>mulaiAktivitasPaket(b));
 document.querySelectorAll('[data-paket-back]').forEach(b=>b.onclick=()=>{if(paketAktivitas?.saving)return;paketAktivitas=null;render()});
 document.querySelectorAll('[data-paket-flip]').forEach(b=>b.onclick=()=>{if(paketAktivitas?.saving)return;paketAktivitas.back=!paketAktivitas.back;render()});
 document.querySelectorAll('[data-paket-rating]').forEach(b=>b.onclick=async()=>{
  const a=paketAktivitas;
  if(!a||a.type!=='repeat'||a.saving)return;
  a.saving=true;render();
  const pilihan=b.dataset.paketRating,rating=pilihan==='lupa'?'hard':'good';
  try{
   const saved=await simpanPenilaianPaket(a.packKey,a.cards[a.index].id,rating);
   a.saving=false;
   if(saved){
    a.results[pilihan]++;a.index++;a.back=false;
    if(a.index===a.cards.length)await trackLearningActivity({
     type:'package_repeat',
     title:`Paket ${a.pack.no} · Ulangi pintar`,
     detail:`${a.cards.length} kartu · Ingat ${a.results.ingat}, lupa ${a.results.lupa}`,
     score:a.results.ingat,
     total:a.cards.length
    });
   }
   render();
  }catch(e){a.saving=false;alert('Penilaian paket gagal disimpan: '+(e?.message||e));render()}
 });
 document.querySelectorAll('[data-paket-prev]').forEach(b=>b.onclick=()=>{if(!paketAktivitas||paketAktivitas.saving)return;paketAktivitas.index--;paketAktivitas.back=false;render()});
 document.querySelectorAll('[data-paket-next]').forEach(b=>b.onclick=async()=>{
  if(!paketAktivitas||paketAktivitas.saving)return;
  if(paketAktivitas.type==='repeat'){
   if(paketAktivitas.index===paketAktivitas.cards.length-1){paketAktivitas=null}
   else{paketAktivitas.index++;paketAktivitas.back=false}
  }else if(paketAktivitas.type==='quiz'){
   if(paketAktivitas.index===paketAktivitas.questions.length-1&&!paketAktivitas.activityLogged){
    paketAktivitas.activityLogged=true;
    await trackLearningActivity({
     type:'package_quiz',
     title:`Paket ${paketAktivitas.pack.no} · Kuis ${paketAktivitas.mode==='reading'?'Furigana':'Terjemahan'}`,
     detail:`${paketAktivitas.questions.length} soal · ${paketAktivitas.score} benar`,
     score:paketAktivitas.score,
     total:paketAktivitas.questions.length
    });
   }
   paketAktivitas.index++;paketAktivitas.answered=false;paketAktivitas.selected=null;
  }
  render();
 });
 document.querySelectorAll('[data-paket-match-id]').forEach(b=>b.onclick=async()=>pilihPasangan(b.dataset.paketMatchSide,b.dataset.paketMatchId));
 document.querySelectorAll('[data-paket-answer]').forEach(b=>b.onclick=()=>{
  const a=paketAktivitas;
  if(!a||a.answered)return;
  a.selected=Number(b.dataset.paketAnswer);
  a.answered=true;
  if(a.questions[a.index].options[a.selected]===a.questions[a.index].answer)a.score++;
  render();
 });
}
