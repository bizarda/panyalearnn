/* Review Flash: paket 100 kartu, jadwal, dan 4 tombol nilai. */
let latihanPaket=false,retryTimer=null,ekstra={tgl:'',n:0},selectedScheduledIds=new Set();
const NILAI={again:'Ulangi',hard:'Sulit',good:'Ingat',easy:'Mudah'};
const tgl=d=>new Date(d).toLocaleDateString('en-CA');
const tanggalPanjang=d=>d.toLocaleDateString(window.PanyaI18n?.getLanguage()==='en'?'en-US':'id-ID',{weekday:'long',day:'numeric',month:'short'});

/* ---------- Data ---------- */
const riwayat=c=>data.reviews.filter(r=>String(r.flashcard_id)===String(c.id)); // terbaru dulu
const latestReview=c=>data.reviews.find(r=>String(r.flashcard_id)===String(c.id));
const jatuhTempo=h=>!h?.next_review_at||new Date(h.next_review_at)<=new Date();
const todayReviewedIds=()=>new Set(data.reviews.filter(r=>tgl(r.reviewed_at)===tgl(new Date())).map(r=>String(r.flashcard_id)));
const tunggakan=()=>data.flashcards.filter(c=>{const h=latestReview(c);return h&&h.rating!=='again'&&jatuhTempo(h)});
const getDailyReviewLimit=()=>100; // jaga-jaga kalau file lain masih memanggilnya

/* ---------- Paket 100 kartu ---------- */
const paket=()=>user?.user_metadata?.paket;
function kartuPaket(){
 const ids=new Set((paket()?.ids||[]).map(String));
 return data.flashcards.filter(c=>ids.has(String(c.id)));
}
function penilaianKartuPaket(p,c){
 return p?.penilaian?.[String(c.id)]||null;
}
function ringkasPenilaianPaket(p){
 const ids=new Set((p?.ids||[]).map(String));
 const cards=data.flashcards.filter(c=>ids.has(String(c.id)));
 const nilai=cards.map(c=>penilaianKartuPaket(p,c)?.rating);
 const sulit=nilai.filter(r=>r==='hard').length;
 const ingat=nilai.filter(r=>r==='good').length;
 const mudah=nilai.filter(r=>r==='easy').length;
 const dinilai=sulit+ingat+mudah;
 return {cards,dinilai,sulit,ingat,mudah,nempel:ingat+mudah,persen:cards.length?Math.round((ingat+mudah)/cards.length*100):0};
}
function barPenilaianPaket(stats){
 const total=stats.cards.length;
 const ingat=total?stats.nempel/total*100:0,lupa=total?stats.sulit/total*100:0;
 return `<div class="progress" role="img" aria-label="Ingat ${stats.nempel}, Lupa ${stats.sulit}" style="display:flex;overflow:hidden">
  <span aria-hidden="true" style="flex:none;width:${ingat}%;background:var(--accent);border-radius:20px 0 0 20px"></span><span aria-hidden="true" style="flex:none;width:${lupa}%;background:var(--red);border-radius:0 20px 20px 0"></span>
 </div>`;
}
function paketMemenuhiSyarat(p){
 if(!p)return false;
 const stats=ringkasPenilaianPaket(p);
 return stats.cards.length>0&&stats.dinilai===stats.cards.length&&stats.nempel>=Math.ceil(stats.cards.length*0.9);
}
function catatProgresPaket(p){
 const hari=tgl(new Date()),riwayat=Array.isArray(p.progres_harian)?[...p.progres_harian]:[];
 const entry={tanggal:hari,persen:ringkasPenilaianPaket(p).persen};
 const index=riwayat.findIndex(x=>x.tanggal===hari);
 if(index>=0)riwayat[index]=entry;else riwayat.push(entry);
 p.progres_harian=riwayat.sort((a,b)=>a.tanggal.localeCompare(b.tanggal)).slice(-90);
}
async function migrasiPenilaianPaket(){
 const active=paket(),current=active?{...active}:null;
 const history=Array.isArray(user.user_metadata?.paket_riwayat)?user.user_metadata.paket_riwayat.map(p=>({...p})):[];
 const restored=typeof pulihkanPaketLama==='function'?pulihkanPaketLama(history,current):[];
 let changed=false;
 restored.forEach(p=>{
  if(!history.some(x=>x.no===p.no&&x.mulai===p.mulai)){history.push(p);changed=true}
 });
 const packages=[...history,current].filter(Boolean);
 packages.forEach(p=>{
  if(!Object.prototype.hasOwnProperty.call(p,'penilaian')){
   p.penilaian={};
   const ids=new Set((p.ids||[]).map(String));
   data.flashcards.filter(c=>ids.has(String(c.id))).forEach(c=>{
    const h=latestReview(c),rating=h?.rating==='again'?'hard':h?.rating;
    if(['hard','good','easy'].includes(rating))p.penilaian[String(c.id)]={rating,at:h.reviewed_at};
   });
   changed=true;
  }
  if(!Array.isArray(p.progres_harian)){
   p.progres_harian=[{tanggal:tgl(new Date()),persen:ringkasPenilaianPaket(p).persen}];
   changed=true;
  }
 });
 if(!changed)return true;
 const r=await db.auth.updateUser({data:{...(current?{paket:current}:{}),paket_riwayat:history}});
 if(r.error){alert('Penilaian paket lama gagal disiapkan: '+r.error.message);return false}
 user=r.data.user;
 return true;
}
const baruHariIni=()=>kartuPaket().filter(c=>{const h=riwayat(c);return h.length&&tgl(h[h.length-1].reviewed_at)===tgl(new Date())}).length;

function jatahBaru(){
 const p=paket();
 if(!p)return 0;
 const belum=kartuPaket().filter(c=>!latestReview(c)).length,tadi=baruHariIni();
 let target=0;
 if(p.hari.includes(new Date().getDay())&&tunggakan().length<=30){
  const akhir=new Date(p.mulai+'T00:00');akhir.setDate(akhir.getDate()+20); // 3 minggu
  let sisaHari=0;
  for(const d=new Date(tgl(new Date())+'T00:00');d<=akhir;d.setDate(d.getDate()+1))if(p.hari.includes(d.getDay()))sisaHari++;
  target=sisaHari?Math.min(15,Math.ceil((belum+tadi)/sisaHari)):7;
  if(data.reviews.slice(0,30).filter(r=>r.rating==='again'||r.rating==='hard').length>12)target=Math.ceil(target/2);
 }
 if(ekstra.tgl===tgl(new Date()))target=Math.max(target,ekstra.n);
 return Math.max(0,Math.min(belum,target-tadi));
}

async function mulaiPaket(hari){
 const urut=c=>data.folders.findIndex(f=>String(f.id)===String(c.folder_id));
 const ids=data.flashcards.filter(c=>!latestReview(c)).sort((a,b)=>urut(a)-urut(b)||a.id-b.id).slice(0,100).map(c=>c.id);
 if(!ids.length){alert('Semua kartu sudah pernah dipelajari 🎉');return}
 const paketLama=paket(),paketRiwayat=Array.isArray(user.user_metadata?.paket_riwayat)?[...user.user_metadata.paket_riwayat]:[];
 if(paketLama&&(paketLama.selesai||paketMemenuhiSyarat(paketLama))&&!paketRiwayat.some(p=>p.no===paketLama.no&&p.mulai===paketLama.mulai)){
  paketRiwayat.push({...paketLama,selesai:true});
 }
 const mulai=tgl(new Date());
 const r=await db.auth.updateUser({data:{
  paket:{no:(paket()?.no||0)+1,mulai,hari,ids,penilaian:{},progres_harian:[{tanggal:mulai,persen:0}]},
  paket_riwayat:paketRiwayat
 }});
 if(r.error){alert('Gagal menyimpan paket: '+r.error.message);return}
 user=r.data.user;closeModal();render();
}

function pilihHari(){
 const nama=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'],awal=paket()?.hari||[1,2,3,4,5];
 modal('Pilih hari belajar',`<form id="form">${nama.map((n,i)=>`<label><input type="checkbox" name="h" value="${i}" style="width:auto" ${awal.includes(i)?'checked':''}> ${n}</label>`).join('')}
  <button style="width:100%;margin-top:12px">Mulai paket</button></form>`);
 $('form').onsubmit=async e=>{
  e.preventDefault();
  const hari=new FormData(e.target).getAll('h').map(Number);
  if(hari.length)await mulaiPaket(hari);else alert('Pilih minimal 1 hari.');
 };
}

/* ---------- Antrean ---------- */
const reviewFolderCards=()=>data.flashcards.filter(c=>!reviewFolderId||String(c.folder_id)===String(reviewFolderId));
const scheduledExtraCards=()=>{
 return reviewFolderCards().filter(c=>{
  const h=latestReview(c);
  return h?.next_review_at&&['easy','hard','good'].includes(h.rating);
 });
};

function dueReviewCards(){
 const due=reviewFolderCards().filter(c=>jatuhTempo(latestReview(c)));
 const ulang=due.filter(c=>latestReview(c)?.rating==='again');
 const lama=due.filter(c=>latestReview(c)&&latestReview(c).rating!=='again')
  .sort((a,b)=>new Date(latestReview(a).next_review_at)-new Date(latestReview(b).next_review_at));
 let baru=due.filter(c=>!latestReview(c)).sort((a,b)=>a.id-b.id);
 if(!reviewFolderId){ // semua folder: ikut paket
  const ids=new Set((paket()?.ids||[]).map(String));
  baru=baru.filter(c=>ids.has(String(c.id))).slice(0,jatahBaru());
 }
 return [...ulang,...lama,...baru];
}

const waitingReviewCards=()=>reviewFolderCards().filter(c=>latestReview(c)?.rating==='again'&&!jatuhTempo(latestReview(c)))
 .sort((a,b)=>new Date(latestReview(a).next_review_at)-new Date(latestReview(b).next_review_at));
const allReviewCards=()=>latihanPaket?kartuPaket():reviewFolderCards();
const activeReviewCards=()=>{
 if(reviewMode==='retry')return waitingReviewCards();
 if(reviewMode==='all')return allReviewCards();
 if(reviewMode==='scheduled'){
  return [...selectedScheduledIds].map(id=>data.flashcards.find(c=>String(c.id)===id))
  .filter(c=>c&&(!reviewFolderId||String(c.folder_id)===String(reviewFolderId))&&!selectedScheduledCompletedIds.has(String(c.id)));
 }
 return dueReviewCards();
};
const currentReviewIndex=()=>reviewMode==='retry'?retryIndex:reviewMode==='all'?allReviewIndex:cardIndex;
function setCurrentReviewIndex(v){
 if(reviewMode==='retry')retryIndex=v;else if(reviewMode==='all')allReviewIndex=v;else cardIndex=v;
}

/* ---------- Tampilan ---------- */
function progresPaket(){
 if(!paket())return `<div class="notice">Belum ada paket.</div><button id="paketMulai">🎯 Pilih hari & mulai paket 100 kartu</button>`;
 const stats=ringkasPenilaianPaket(paket());
 return `<p>Paket ${paket().no} · Dinilai ${stats.dinilai}/${stats.cards.length}</p>${barPenilaianPaket(stats)}<p><span style="color:var(--accent)">Ingat ${stats.nempel}</span> · <span style="color:var(--red)">Lupa ${stats.sulit}</span></p>`;
}

function reviewCardMarkup(c,index,total){
 const h=latestReview(c),id=esc(c.id);
 const q=encodeURIComponent(`Jelaskan kata/kalimat bahasa Jepang "${c.front}"${c.reading?` (${c.reading})`:''}, artinya "${c.back}". Beri 2 contoh kalimat sederhana beserta artinya, dalam bahasa Indonesia.`);
 const tombol=(r,kelas,teks)=>`<button class="${kelas}" data-rate="${r}" data-rate-card="${id}">${teks}</button>`;
 return `<div class="card flash"><div>
  <span class="badge">${showBack?'Jawaban':'Pertanyaan'}</span>
  <div class="jp" style="margin:18px 0">${showBack?flashcardBackMarkup(c):esc(c.front)}</div>
  ${showBack&&c.reading?`<div>${esc(c.reading)}</div>`:''}
  ${showBack&&c.example?`<p class="muted">${esc(c.example)}</p>`:''}
 </div></div>
 <p class="muted small">${esc(data.folders.find(f=>String(f.id)===String(c.folder_id))?.name||'Tanpa folder')} · ${h?'Terakhir: '+NILAI[h.rating]:'Belum pernah direview'}</p>
 <button id="flip" class="secondary" style="width:100%">${showBack?'Lihat pertanyaan':'Tampilkan jawaban'}</button>
 ${showBack?`<div class="ask-ai"><span>💬 Tanya AI</span><a href="https://chatgpt.com/?q=${q}" target="_blank" rel="noopener">ChatGPT</a><a href="https://claude.ai/new?q=${q}" target="_blank" rel="noopener">Claude</a></div>`:''}
 <div class="row" style="margin-top:10px"><button class="ghost" id="prev">Sebelumnya</button><span class="small">${index+1}/${total}</span><button class="ghost" id="next">Berikutnya</button></div>
 ${reviewMode!=='all'?`<div class="actions">${tombol('again','danger','🔁 Ulangi')}${tombol('hard','secondary','😓 Sulit')}${tombol('good','good','✓ Ingat')}${tombol('easy','ghost','⚡ Mudah')}</div>`:''}`;
}

function reviewPage(){
 if(reviewMode!=='all')latihanPaket=false;
 const list=activeReviewCards(),index=Math.min(currentReviewIndex(),Math.max(0,list.length-1));
 setCurrentReviewIndex(index);
 const waiting=waitingReviewCards().length;
 const bisaTambah=reviewMode==='due'&&!reviewFolderId&&!list.length&&kartuPaket().some(c=>!latestReview(c));
 const scheduledCount=reviewMode==='due'&&!list.length?Math.min(14,scheduledExtraCards().length):0;
 // Muat ulang otomatis saat kartu "Ulangi" waktunya tiba.
 clearTimeout(retryTimer);
 const next=data.flashcards.map(latestReview).filter(h=>h?.rating==='again'&&!jatuhTempo(h)).map(h=>new Date(h.next_review_at)-Date.now());
 if(next.length)retryTimer=setTimeout(()=>{if(page==='review')render()},Math.min(...next)+500);
 return `<div class="panel">
  <h2 class="title">🔁 Review Flash</h2>
  <label for="reviewFolder">Folder yang direview</label>
  <select id="reviewFolder"><option value="">Semua folder</option>${data.folders.map(f=>`<option value="${esc(f.id)}" ${String(f.id)===String(reviewFolderId)?'selected':''}>${esc(f.name)}</option>`).join('')}</select>
  ${reviewFolderId?'':progresPaket()}
  <p class="muted small">${list.length} kartu${waiting?` · ${waiting} menunggu diulang`:''}</p>
  ${list[index]?reviewCardMarkup(list[index],index,list.length):'<div class="empty">Tidak ada kartu untuk saat ini. 🎉</div>'}
  <div class="actions">
  ${bisaTambah?'<button id="tambahKartu">➕ Tambah 10 kartu baru</button>':''}
  ${scheduledCount?`<button class="secondary" id="tambahTerjadwal">➕ Tambah ${scheduledCount} kartu terjadwal</button>`:''}
  ${reviewMode!=='retry'&&waiting?`<button class="secondary" id="showRetry">🔁 Ulangi sekarang (${waiting})</button>`:''}
  ${reviewMode!=='due'?'<button class="secondary" id="showDue">← Review terjadwal</button>':'<button class="ghost" id="showAll">Latihan semua kartu</button>'}
  </div>
  ${reviewMode==='due'&&!list.length?`<p class="muted small">${scheduledCount
   ?'Kartu terjadwal bisa dipilih meski sudah direview hari ini. Nilai baru akan memperbarui jadwal berikutnya.'
   :'Tidak ada kartu terjadwal dalam kategori Sulit, Mudah, atau Ingat saat ini.'}</p>`:''}
  </div>`;
}


/* ---------- Beranda ---------- */
function paketPanel(){
 if(!paket())return `<div class="panel" style="margin-top:14px">${progresPaket()}</div>`;
 const stats=ringkasPenilaianPaket(paket()),k=stats.cards,dipelajari=stats.dinilai,nempel=stats.nempel;
 const targetNempel=Math.ceil(k.length*0.9);
 const selesai=Boolean(paket().selesai)||paketMemenuhiSyarat(paket());
 const reviewStats=failedTables.has('review_history')||failedTables.has('flashcards')
  ?null:reviewFlashActivePackageSummary();
 const reviewCounts=reviewStats?.counts;
 const reviewTotal=reviewStats?.total||0;
 const reviewPositive=reviewCounts?reviewCounts.good+reviewCounts.easy:0;
 const reviewNegative=reviewCounts?reviewCounts.hard+reviewCounts.again:0;
 const reviewCount=reviewPositive+reviewNegative;
 const reviewBar=!reviewStats
  ?'<p class="muted small">Data Review Flash belum tersedia.</p>'
  :reviewTotal?`<p><b>Review Flash ${reviewCount}/${reviewTotal}</b></p>
   <div class="progress" role="img" aria-label="Review Flash: Ingat ${reviewCounts.good}, Mudah ${reviewCounts.easy}, Sulit ${reviewCounts.hard}, Ulangi ${reviewCounts.again}, dari ${reviewTotal} kartu" style="display:flex;overflow:hidden">
    <span aria-hidden="true" style="flex:none;width:${reviewPositive/reviewTotal*100}%;background:var(--accent);border-radius:20px 0 0 20px"></span>
    <span aria-hidden="true" style="flex:none;width:${reviewNegative/reviewTotal*100}%;background:var(--red);border-radius:0 20px 20px 0"></span>
   </div>
   <p class="small"><span style="color:var(--accent)">Ingat ${reviewCounts.good} · Mudah ${reviewCounts.easy}</span> · <span style="color:var(--red)">Sulit ${reviewCounts.hard} · Ulangi ${reviewCounts.again}</span></p>`
  :'<p class="muted small">Kartu aktif tidak ditemukan di Flashcard.</p>';
 return `<div class="panel" style="margin-top:14px">
  <h2 class="title">🎯 Paket ${paket().no}</h2>
  <p>Dinilai: <b>${dipelajari}/${k.length} kartu</b></p>
  ${barPenilaianPaket(stats)}
  <p><span style="color:var(--accent)">Ingat ${nempel} (${stats.persen}%)</span> · <span style="color:var(--red)">Lupa ${stats.sulit}</span> · Target 90% (${targetNempel}/${k.length})</p>
  ${reviewBar}
  <p class="muted small">Hari ini: ${jatahBaru()} kartu baru · ${tunggakan().length} ulangan jatuh tempo</p>
  ${selesai?'<div class="notice">🎉 Paket selesai!</div><div class="actions"><button class="secondary" id="paketUlang">🔁 Ulangi</button><button id="paketLanjut">➡️ Lanjut</button></div>':''}
 </div>`;
}

async function tandaiPaketSelesai(){
 const p=paket();
 if(!p||p.selesai)return true;
 if(!paketMemenuhiSyarat(p))return false;
 const r=await db.auth.updateUser({data:{paket:{...p,selesai:true}}});
 if(r.error){alert('Paket selesai, tetapi statusnya gagal disimpan: '+r.error.message);return false}
 user=r.data.user;
 return true;
}

function jadwalPanel(){
 const awal=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()),hariIni=awal(new Date());
 const hari=Array.from({length:14},(_,i)=>{const t=new Date(hariIni);t.setDate(t.getDate()+i);return {t,kartu:[]}});
 for(const c of data.flashcards){
  const h=latestReview(c);
  if(!h?.next_review_at)continue;
  const i=Math.max(0,Math.round((awal(new Date(h.next_review_at))-hariIni)/86400000));
  if(i<14)hari[i].kartu.push(c);
 }
 return `<div class="panel" style="margin-top:14px"><h2 class="title">📅 Jadwal review</h2>
  <div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px">${hari.map(x=>`<div style="border:1px solid ${x.kartu.length?'var(--accent)':'var(--line)'};border-radius:10px;padding:6px 2px;text-align:center;font-size:11px;opacity:${paket()&&!paket().hari.includes(x.t.getDay())?.5:1}">
   <div>${x.t.toLocaleDateString(window.PanyaI18n?.getLanguage()==='en'?'en-US':'id-ID',{weekday:'short'})}</div><div>${x.t.getDate()}</div><b>${x.kartu.length||'·'}</b></div>`).join('')}</div>
  ${hari.filter(x=>x.kartu.length).map(x=>`<details class="item"><summary><b>${tanggalPanjang(x.t)}</b> · ${x.kartu.length} kartu</summary>${x.kartu.slice(0,50).map(c=>`<p>${esc(c.front)} <span class="muted">${flashcardBackMarkup(c)}</span></p>`).join('')}</details>`).join('')}
 </div>`;
}

const berandaAsli=homePage;
homePage=()=>berandaAsli()+paketPanel()+jadwalPanel();

// Ambil data paket terbaru supaya HP dan laptop sama.
const muatAsli=loadData;
loadData=async function(){
 const r=await db.auth.getUser();
 if(r.data?.user)user=r.data.user;
 await muatAsli();
};

document.addEventListener('click',e=>{
 const id=e.target.closest('button')?.id;
 if(id==='paketMulai')pilihHari();
 if(id==='tambahKartu'){ekstra={tgl:tgl(new Date()),n:baruHariIni()+10};cardIndex=0;render()}
 if(id==='paketUlang'){latihanPaket=true;page='review';reviewMode='all';reviewFolderId=null;allReviewIndex=0;showBack=false;render()}
 if(id==='paketLanjut'&&(tunggakan().length<=30||confirm('Ulanganmu masih banyak. Tetap lanjut?')))pilihHari();
});
