/* Tab "Video Shun": pemutar YouTube + subtitle interaktif. Cukup dimuat setelah core.js. */

const SHUN_VIDEOS=[
 ['GC8s8fuDziY','My First Vlog: perkenalan diri','N5','Vlog pertama Shun dalam bahasa Jepang mudah.','Perkenalan diri, salam'],
 ['4t4EMn26CLk','Jalan-jalan di Ohara, Kyoto','N5','Shun pergi ke Kyoto bersama keluarganya.','Tempat, perjalanan, keluarga'],
 ['iQSP-aZt1jU','Rutinitas harian di Chile','N5-N4','Shun merekam kegiatan sehari-harinya.','Kata kerja harian, waktu'],
 ['RBlQCeMl5J8','Rumah baru','N5-N4','Shun bercerita tentang rumah barunya.','Rumah, benda, kata sifat'],
 ['X9g7ZImLUg8','Hidup di New Zealand','N5-N4','Cerita kehidupan di New Zealand.','Kehidupan sehari-hari, negara'],
 ['RYZYNZlf25c','Ski di Nagano','N5-N4','Vlog perjalanan ski di Nagano.','Musim dingin, olahraga, perjalanan'],
 ['l_jxFp1G5R0','Mendaki dan bermalam','N5-N4','Shun mendaki gunung sambil menginap.','Alam, cuaca, kegiatan'],
 ['VI44EvFkQ7w','Wawancara di jalan','N4-N3','Tanya jawab dengan orang di jalan.','Bertanya dan menjawab, percakapan']
].map(([youtube_id,title,level,description,lessons])=>({youtube_id,title,level,description,lessons,lines:''}));

let shunRows=[],shunOpen=null,shunPlayer=null,shunTimer=null,shunShow=true,shunLoggedVideo=null;

const shunList=()=>{
 const map=new Map(SHUN_VIDEOS.map(v=>[v.youtube_id,v]));
 shunRows.forEach(r=>map.set(r.youtube_id,{...map.get(r.youtube_id),...r}));
 return [...map.values()];
};
// Format baris: 0:05 | kalimat Jepang | cara baca | arti
const shunLines=text=>String(text||'').split('\n').map(row=>{
 const [time,jp,reading,meaning]=row.split('|').map(x=>(x||'').trim());
 if(!jp||!/^\d+(:\d{1,2})+$/.test(time))return null;
 return {time,seconds:time.split(':').reduce((a,b)=>a*60+Number(b),0),jp,reading,meaning};
}).filter(Boolean).sort((a,b)=>a.seconds-b.seconds);

async function loadShun(){
 const r=await db.from('videos').select('*');
 if(r.error)console.warn('videos',r.error.message);
 shunRows=r.data||[];
 if(page==='shun')render();
}

function shunPage(){
 const v=shunList().find(x=>x.youtube_id===shunOpen);
 if(!v)return `<div class="panel">
  <div class="row wraprow"><h2 class="title">🎬 Japanese with Shun</h2>${admin()?'<button id="shunAdd">+ Video</button>':''}</div>
  <p class="muted">Vlog berbahasa Jepang mudah dari channel <a style="color:var(--accent)" href="https://www.youtube.com/@JapanesewithShun" target="_blank" rel="noopener">Japanese with Shun</a>.</p>
  ${shunList().map(x=>`<article class="item" data-video="${esc(x.youtube_id)}" style="cursor:pointer">
   <img src="https://i.ytimg.com/vi/${esc(x.youtube_id)}/mqdefault.jpg" alt="" loading="lazy" style="width:100%;max-width:320px;border-radius:12px">
   <h3>${PanyaI18n.mark(x.title,'auto')}</h3><span class="badge">${esc(x.level||'')}</span>
   <p>${PanyaI18n.mark(x.description||'','auto')}</p><p class="muted small">Latihan: ${PanyaI18n.mark(x.lessons||'-','auto')}</p>
  </article>`).join('')}</div>`;
 const lines=shunLines(v.lines);
 return `<div class="panel">
  <button class="ghost" id="shunBack">← Semua video</button>
  <h2 class="title">${PanyaI18n.mark(v.title,'auto')}</h2>
  <div style="aspect-ratio:16/9"><div id="shunPlayer"></div></div>
  <p>${PanyaI18n.mark(v.description||'','auto')}</p><p class="muted small">Latihan: ${PanyaI18n.mark(v.lessons||'-','auto')}</p>
  <div class="actions"><button class="secondary" id="shunToggle">${shunShow?'Sembunyikan':'Tampilkan'} arti</button></div>
  <div style="max-height:380px;overflow:auto">
  ${lines.length?lines.map((l,i)=>`<div class="item" data-line="${l.seconds}">
   <span class="badge">${esc(l.time)}</span><div class="jp">${esc(l.jp)}</div>
   ${shunShow?`<div class="muted">${esc(l.reading||'')}</div><b>${PanyaI18n.mark(l.meaning||'','auto')}</b>`:''}
   <div class="actions"><button class="ghost" data-card="${i}">+ Flashcard</button></div></div>`).join('')
   :'<div class="empty">belum ada duit jadi liat di yt aja langsung cc nya</div>'}
  </div>
  ${admin()?`<h3>Edit subtitle dan info</h3>
   <label>Judul</label><input id="shunTitle" value="${esc(v.title)}">
   <label>Deskripsi</label><textarea id="shunDesc">${esc(v.description||'')}</textarea>
   <label>Pelajaran</label><input id="shunLessons" value="${esc(v.lessons||'')}">
   <label>Baris: waktu | Jepang | cara baca | arti</label>
   <textarea id="shunText" style="min-height:180px">${esc(v.lines||'')}</textarea>
   <div class="actions"><button class="secondary" id="shunStamp">⏱ Catat waktu sekarang</button><button id="shunSave">Simpan</button></div>`:''}
 </div>`;
}

function mountShunPlayer(){
 if(!window.YT?.Player){
  window.onYouTubeIframeAPIReady=()=>{if(page==='shun'&&shunOpen)mountShunPlayer()};
  if(!$('ytApi')){const s=document.createElement('script');s.id='ytApi';s.src='https://www.youtube.com/iframe_api';document.head.appendChild(s)}
  return;
 }
 if(!$('shunPlayer'))return;
 shunPlayer=new YT.Player('shunPlayer',{width:'100%',height:'100%',videoId:shunOpen,
  playerVars:{cc_load_policy:1,cc_lang_pref:'ja',hl:window.PanyaI18n?.getLanguage()||'id',playsinline:1,rel:0},
  events:{onStateChange:async event=>{
   if(event.data!==YT.PlayerState.PLAYING||shunLoggedVideo===shunOpen)return;
   shunLoggedVideo=shunOpen;
   const video=shunList().find(row=>row.youtube_id===shunOpen);
   await trackLearningActivity({
    type:'video_started',
    title:`Video dimulai · ${video?.title||'Video Shun'}`,
    detail:`Level ${video?.level||'tidak ditentukan'}`
   });
  }}
 });
 // Sorot baris yang sedang diucapkan.
 shunTimer=setInterval(()=>{
  const t=shunPlayer?.getCurrentTime?.();
  if(t===undefined)return;
  const rows=[...document.querySelectorAll('[data-line]')];
  const now=rows.filter(r=>Number(r.dataset.line)<=t).pop();
  rows.forEach(r=>r.style.outline=r===now?'2px solid var(--accent)':'');
 },400);
}

function bindShun(){
 document.querySelectorAll('[data-video]').forEach(b=>b.onclick=()=>{shunOpen=b.dataset.video;shunLoggedVideo=null;render();window.scrollTo(0,0)});
 if($('shunAdd'))$('shunAdd').onclick=()=>{
  const id=(prompt('Tempel link video YouTube:')||'').match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/)?.[1];
  if(!id)return;
  if(!shunList().some(x=>x.youtube_id===id))shunRows.push({youtube_id:id,title:'Video baru',lines:''});
  shunOpen=id;shunLoggedVideo=null;render();
 };
 if(!shunOpen)return;
 const v=shunList().find(x=>x.youtube_id===shunOpen);
 $('shunBack').onclick=()=>{shunOpen=null;render()};
 $('shunToggle').onclick=()=>{
  // Ubah daftar saja agar video tidak mulai dari awal.
  shunShow=!shunShow;
  document.querySelectorAll('[data-line] .muted, [data-line] > b').forEach(e=>e.style.display=shunShow?'':'none');
  $('shunToggle').textContent=(shunShow?'Sembunyikan':'Tampilkan')+' arti';
 };
 document.querySelectorAll('[data-line]').forEach(row=>row.onclick=e=>{
  if(e.target.closest('button'))return;
  shunPlayer?.seekTo?.(Number(row.dataset.line),true);shunPlayer?.playVideo?.();
 });
 const lines=shunLines(v.lines);
 document.querySelectorAll('[data-card]').forEach(b=>b.onclick=()=>{
  const l=lines[b.dataset.card];
  shunPlayer?.pauseVideo?.();
  cardForm({japanese:l.jp,reading:l.reading,meaning:l.meaning});
 });
 if($('shunStamp'))$('shunStamp').onclick=()=>{
  const t=Math.floor(shunPlayer?.getCurrentTime?.()||0),box=$('shunText');
  box.value+=(box.value&&!box.value.endsWith('\n')?'\n':'')+`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')} |  |  | `;
  box.focus();
 };
 if($('shunSave'))$('shunSave').onclick=async()=>{
  const r=await db.from('videos').upsert({youtube_id:v.youtube_id,title:$('shunTitle').value,level:v.level||null,
   description:$('shunDesc').value,lessons:$('shunLessons').value,lines:$('shunText').value},{onConflict:'youtube_id'});
  if(r.error){alert('Gagal menyimpan: '+r.error.message);return}
  await loadShun();
 };
 mountShunPlayer();
}

// Sambungkan ke aplikasi tanpa mengubah core.js.
const renderApp=render;
render=function(){
 clearInterval(shunTimer);shunPlayer=null;
 if(page!=='shun')return renderApp();
 nav();
 $('page').innerHTML=shunPage();
 bindShun();
};
document.querySelector('[data-page="shun"]').addEventListener('click',()=>{shunOpen=null;render();loadShun()});
