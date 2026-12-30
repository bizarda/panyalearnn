/* Sesi belajar: nilai ditampung dulu, disimpan sekaligus di halaman ringkasan.
   Pasang tepat setelah review.js. */
let lihatRingkasan=false,menyimpanSesi=false,antrian=[],selectedScheduledCompletedIds=new Set();
const kunciSesi=()=>'antrian-review-'+user.id;
const kunciIdSesi=()=>'id-sesi-review-'+user.id;
const kunciKartuTerjadwal=()=>'antrian-kartu-terjadwal-'+user.id;
function bacaSesi(){try{return JSON.parse(localStorage.getItem(kunciSesi()))||[]}catch{return []}}
function bacaKartuTerjadwal(){
 try{
  const tersimpan=JSON.parse(localStorage.getItem(kunciKartuTerjadwal())||'[]');
  const ids=Array.isArray(tersimpan)?tersimpan:tersimpan.ids;
  return new Set(Array.isArray(ids)?ids.map(String):[]);
 }catch(e){console.warn('antrian-kartu-terjadwal',e);return new Set()}
}
function bacaKartuTerjadwalSelesai(){
 try{
  const tersimpan=JSON.parse(localStorage.getItem(kunciKartuTerjadwal())||'[]');
  return new Set(!Array.isArray(tersimpan)&&Array.isArray(tersimpan.completed)?tersimpan.completed.map(String):[]);
 }catch(e){console.warn('antrian-kartu-terjadwal',e);return new Set()}
}
function simpanKartuTerjadwal(){
 try{
  localStorage.setItem(kunciKartuTerjadwal(),JSON.stringify({
   ids:[...selectedScheduledIds],completed:[...selectedScheduledCompletedIds]
  }));
  return true;
 }
 catch(e){console.warn('antrian-kartu-terjadwal',e);alert('Pilihan kartu terjadwal tidak bisa disimpan di perangkat ini.');return false}
}
function bersihkanKartuTerjadwal(){
 selectedScheduledIds.clear();selectedScheduledCompletedIds.clear();
 try{localStorage.removeItem(kunciKartuTerjadwal())}
 catch(e){console.warn('antrian-kartu-terjadwal',e);alert('Pilihan kartu terjadwal tidak bisa dibersihkan dari perangkat ini.')}
}
function buatIdSesi(){
 if(typeof crypto!=='undefined'&&crypto.randomUUID)return crypto.randomUUID();
 return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{
  const r=Math.random()*16|0;
  return (c==='x'?r:(r&3|8)).toString(16);
 });
}
let idSesi=null;
function pastikanIdSesi(){
 if(!idSesi){idSesi=buatIdSesi();localStorage.setItem(kunciIdSesi(),idSesi)}
 return idSesi;
}
function tulisSesi(){
 try{
  localStorage.setItem(kunciSesi(),JSON.stringify(antrian));
  if(antrian.length)pastikanIdSesi();
  else{localStorage.removeItem(kunciIdSesi());idSesi=null}
 }catch{alert('Nilai tidak bisa ditampung di perangkat ini. Jangan tutup halaman sebelum disimpan.')}
}

function buatMateriKuisFlash(kartu){
 const jenisSoal=kartu.map(c=>{
  const jenis=[
   {field:'back',question:`Apa arti kosakata Jepang “${c.front}”?`},
   {field:'front',question:`Kosakata Jepang apa yang berarti “${c.back}”?`}
  ];
  if(c.reading){
   jenis.push(
    {field:'reading',question:`Bagaimana cara membaca “${c.front}”?`},
    {field:'front',question:`Kosakata Jepang mana yang dibaca “${c.reading}”?`}
   );
  }
  return jenis;
 });
 return kartu.map((c,index)=>{
  const tipe=jenisSoal[index][index%jenisSoal[index].length];
  const benar=String(c[tipe.field]||'').trim();
  if(!benar)return null;
  const pengecoh=[...new Set(kartu
   .filter(x=>String(x.id)!==String(c.id))
   .map(x=>String(x[tipe.field]||'').trim())
   .filter(x=>x&&x!==benar))].slice(0,3);
  if(!pengecoh.length)pengecoh.push('Belum ingat');
  const opsi=shuffle([benar,...pengecoh])
   .map(text=>({text,is_correct:text===benar}));
  return {
   flashcard_id:c.id,
   question:tipe.question,
   options:opsi,
   explanation:`Jawaban: ${benar}${c.reading?` · Bacaan: ${c.reading}`:''}`
  };
 }).filter(Boolean);
}

function mulaiKartuTerjadwal(){
 const pool=scheduledExtraCards(),dipilih=[],terpakai=new Set();
 const kuota=[['hard',6],['easy',6],['good',2]];
 kuota.forEach(([rating,jumlah])=>{
  shuffle(pool.filter(c=>latestReview(c)?.rating===rating&&!terpakai.has(String(c.id))))
   .slice(0,jumlah)
   .forEach(c=>{dipilih.push(c);terpakai.add(String(c.id))});
 });
 shuffle(pool.filter(c=>!terpakai.has(String(c.id))))
  .slice(0,Math.max(0,14-dipilih.length))
  .forEach(c=>{dipilih.push(c);terpakai.add(String(c.id))});
 if(!dipilih.length){alert('Tidak ada kartu terjadwal yang bisa ditambahkan.');return}
 selectedScheduledIds=new Set(shuffle(dipilih).map(c=>String(c.id)));
 selectedScheduledCompletedIds.clear();
 if(!simpanKartuTerjadwal()){selectedScheduledIds.clear();return}
 reviewMode='scheduled';cardIndex=0;retryIndex=0;allReviewIndex=0;showBack=false;
 render();
}

rateCard=function(rating,cardId){
 const c=data.flashcards.find(x=>String(x.id)===String(cardId));
 if(!c)return;
 const h=latestReview(c);
 const lama=h&&h.rating!=='again'?Math.round((new Date(h.next_review_at)-new Date(h.reviewed_at))/86400000):0;
 const hari=Math.min(365,rating==='again'?5/1440
  :rating==='hard'?Math.max(1,Math.round(lama*1.2))
  :rating==='good'?(lama<1?1:lama<6?6:Math.round(lama*2.5))
  :(lama<1?4:Math.max(10,Math.round(lama*3.5))));
 const catatan={user_id:user.id,flashcard_id:c.id,rating,hari,
  reviewed_at:new Date().toISOString(),next_review_at:new Date(Date.now()+hari*86400000).toISOString()};
 antrian.push(catatan);tulisSesi();
 data.reviews.unshift(catatan); // supaya antrean kartu langsung ikut berubah
 if(reviewMode==='scheduled'){
  selectedScheduledCompletedIds.add(String(c.id));
  simpanKartuTerjadwal();
 }
 showBack=false;
 if(reviewMode==='all')allReviewIndex++;
 render();
 if(typeof Maskot!=='undefined'){
  if(rating==='good'||rating==='easy')Maskot.tampil('すごい！ Ingatanmu mantap!','senang');
  else Maskot.tampil('がんばって！ Kita ulang lagi nanti ya.','salah');
 }
};

// Sebar jadwal ke hari belajar yang paling sepi.
function bagiJadwal(){
 const aktif=paket()?.hari?.length?paket().hari:[0,1,2,3,4,5,6];
 const terakhir=new Map();
 antrian.forEach(a=>terakhir.set(String(a.flashcard_id),a));
 const beban={};
 const tambah=d=>{const k=tgl(d);beban[k]=(beban[k]||0)+1};
 for(const c of data.flashcards){
  if(terakhir.has(String(c.id)))continue;
  const h=latestReview(c);
  if(h?.next_review_at)tambah(h.next_review_at);
 }
 const urutan={hard:0,good:1,easy:2};
 const jadwal=new Map();
 [...terakhir.values()].filter(a=>a.rating!=='again').sort((a,b)=>urutan[a.rating]-urutan[b.rating]).forEach(a=>{
  const d=new Date(a.reviewed_at);d.setHours(0,0,0,0);d.setDate(d.getDate()+a.hari);
  // Sulit: hari belajar terdekat. Lainnya boleh digeser supaya rata.
  const pilihan=a.rating==='hard'?1:a.hari<=4?2:3;
  const calon=[];
  while(calon.length<pilihan){if(aktif.includes(d.getDay()))calon.push(new Date(d));d.setDate(d.getDate()+1)}
  const pilih=calon.reduce((x,y)=>(beban[tgl(y)]||0)<(beban[tgl(x)]||0)?y:x);
  tambah(pilih);
  jadwal.set(a,pilih.toISOString());
 });
 return {jadwal,beban,aktif};
}

function ringkasanSesi(){
 const {beban,aktif}=bagiJadwal();
 const hari=[],d=new Date();d.setHours(0,0,0,0);
 while(hari.length<5){d.setDate(d.getDate()+1);if(aktif.includes(d.getDay()))hari.push(new Date(d))}
 return `<div class="panel">
  <h2 class="title">📋 Hasil belajar</h2>
  <p>${Object.entries(NILAI).map(([r,n])=>`${n}: <b>${antrian.filter(a=>a.rating===r).length}</b>`).join(' &nbsp; ')}</p>
  <p class="muted small">Jadwal 5 hari belajar berikutnya</p>
  ${hari.map(x=>`<div class="item row"><span>${tanggalPanjang(x)}</span><b>${beban[tgl(x)]||0} kartu</b></div>`).join('')}
  <p class="muted small">Nilai baru ada di perangkat ini sampai kamu simpan.</p>
  <button id="simpanSesi" style="width:100%" ${menyimpanSesi?'disabled':''}>${menyimpanSesi?'Menyimpan...':'Simpan jadwal'}</button>
  <button class="ghost" id="kembaliSesi" style="width:100%;margin-top:8px">Kembali belajar</button>
 </div>`;
}

async function simpanSesi(){
 if(menyimpanSesi||!antrian.length)return;
 menyimpanSesi=true;render();
 try{
  const {jadwal}=bagiJadwal();
  const baris=antrian.map(a=>{
   const {hari,...isi}=a;
   return {...isi,next_review_at:jadwal.get(a)||a.next_review_at};
  });
  const hariIni=tgl(new Date());
  const kartuSesi=[...new Map(antrian
   .filter(a=>tgl(a.reviewed_at)===hariIni)
   .map(a=>[String(a.flashcard_id),data.flashcards.find(c=>String(c.id)===String(a.flashcard_id))])).values()].filter(Boolean);
  const materi=buatMateriKuisFlash(kartuSesi);
  if(materi.length!==kartuSesi.length){alert('Sebagian materi kartu tidak dapat disiapkan untuk Kuis Flash.');return}
  const r=await db.rpc('complete_flashcard_quiz_session',{
   p_session_id:pastikanIdSesi(),
   p_study_date:hariIni,
   p_reviews:baris.map(({flashcard_id,rating,reviewed_at,next_review_at})=>({flashcard_id,rating,reviewed_at,next_review_at})),
   p_items:materi
  });
  if(r.error){alert('Gagal menyimpan: '+r.error.message);return}
  antrian=[];tulisSesi();lihatRingkasan=false;bersihkanKartuTerjadwal();reviewMode='due';
  if(typeof syncStreak==='function'){await syncStreak();showFlame()}
  else if(typeof updateStreak==='function')await updateStreak();
  await loadData();
  await tandaiPaketSelesai();
  page='home';
 }catch(e){
  alert('Terjadi kesalahan saat menyimpan: '+(e?.message||e));
 }finally{
  menyimpanSesi=false;render();
 }
}

const reviewAsli=reviewPage;
reviewPage=()=>{
 const html=reviewAsli();
 if(!antrian.length)return html;
 const sisa=activeReviewCards().length;
 const habis=reviewMode==='scheduled'?sisa===0:reviewMode!=='all'&&!dueReviewCards().length&&!waitingReviewCards().length;
 const adaKartuBaru=reviewMode==='due'&&!reviewFolderId&&kartuPaket().some(c=>!latestReview(c));
 const adaKartuTerjadwal=reviewMode==='due'&&!dueReviewCards().length&&scheduledExtraCards().length>0;
 if(lihatRingkasan||(habis&&!adaKartuBaru&&!adaKartuTerjadwal))return ringkasanSesi();
 if((reviewMode==='due'&&dueReviewCards().length)||(reviewMode==='scheduled'&&sisa))return html;
 return html+`<button id="selesaiSesi" style="width:100%;margin-top:12px">Selesai belajar (${antrian.length} nilai)</button>`;
};

const muatSebelumSesi=loadData;
loadData=async function(){
 await muatSebelumSesi();
 await migrasiPenilaianPaket();
 antrian=bacaSesi();
 selectedScheduledIds=bacaKartuTerjadwal();
 selectedScheduledCompletedIds=bacaKartuTerjadwalSelesai();
 if(selectedScheduledIds.size)reviewMode='scheduled';
 idSesi=antrian.length?localStorage.getItem(kunciIdSesi()):null;
 if(antrian.length)pastikanIdSesi();
 data.reviews.unshift(...[...antrian].reverse()); // nilai yang belum disimpan
 const hasil=await db.from('flashcard_quiz_items')
  .select('id,session_id,flashcard_id,question,options,explanation')
  .eq('user_id',user.id)
  .eq('study_date',tgl(new Date()))
  .order('id');
 if(hasil.error){
  data.flashQuizItems=[];
  data.flashQuizError=hasil.error.message;
  console.warn('flashcard_quiz_items',hasil.error.message);
 }else{
  data.flashQuizItems=hasil.data||[];
  data.flashQuizError=null;
 }
 if(!antrian.length)await tandaiPaketSelesai();
};

document.addEventListener('click',e=>{
 const id=e.target.closest('button')?.id;
 if(id==='tambahTerjadwal')mulaiKartuTerjadwal();
 if(id==='showDue'||id==='showRetry'||id==='showAll')bersihkanKartuTerjadwal();
 if(id==='selesaiSesi'){lihatRingkasan=true;render()}
 if(id==='kembaliSesi'){lihatRingkasan=false;reviewMode='due';bersihkanKartuTerjadwal();cardIndex=0;render()}
 if(id==='simpanSesi')simpanSesi();
});
