(function(){
window.PanyaMiniGames=window.PanyaMiniGames||{};
const modulePaths={
 crossword:'panyalearn%20data/js/minigames/crossword/crossword.js?v=53',
 conjugation:'panyalearn%20data/js/minigames/conjugation/conjugation.js?v=17',
 'word-order':'panyalearn%20data/js/minigames/word-order.js?v=19',
 wow:'panyalearn%20data/js/minigames/wow.js?v=15'
};
const modulePromises=new Map();
const moduleErrors={};

function loadMiniGame(name){
 const loaded=window.PanyaMiniGames[name];
 if(loaded)return Promise.resolve(loaded);
 if(modulePromises.has(name))return modulePromises.get(name);
 const path=modulePaths[name];
 if(!path)return Promise.reject(new Error(`Unknown minigame module: ${name}`));
 const script=document.createElement('script');
 script.src=path;
 script.async=true;
 const request=new Promise((resolve,reject)=>{
  script.onload=()=>{
   const module=window.PanyaMiniGames[name];
   if(!module){reject(new Error(`Minigame module did not register: ${name}`));return}
   resolve(module);
  };
  script.onerror=()=>reject(new Error(`Failed to load minigame module: ${name}`));
 });
 modulePromises.set(name,request);
 request.catch(()=>{
  if(modulePromises.get(name)===request)modulePromises.delete(name);
 });
 document.head.appendChild(script);
 return request;
}

window.PanyaMiniGames.load=loadMiniGame;

function requestMiniGame(name){
 if(window.PanyaMiniGames[name]||modulePromises.has(name))return;
 loadMiniGame(name).then(()=>{
  delete moduleErrors[name];
  if(page==='quiz'&&minigameView===name)render();
 }).catch(error=>{
  console.error(`Unable to load ${name} minigame`,error);
  moduleErrors[name]='Game gagal dimuat. Periksa koneksi lalu coba lagi.';
  if(page==='quiz'&&minigameView===name)render();
 });
}

function modernMiniGameHub(){
 const quizCount=playable().length;
 return `<div class="panel minigame-hub">
  <div class="minigame-heading"><span class="minigame-heading-icon">🎮</span><div><h2 class="title">Minigame</h2><p class="muted">Belajar bahasa Jepang lewat permainan singkat.</p></div></div>
  <div class="minigame-grid">
   <article class="minigame-card">
    <span class="minigame-card-icon">🎯</span>
    <h3>Kuis pilihan ganda</h3>
    <p>Jawab soal dengan pilihan ganda, atur level, waktu, dan nyawa.</p>
    <span class="badge">${quizCount} soal tersedia</span>
    <button data-minigame-quiz>Mulai kuis</button>
   </article>
   <article class="minigame-card minigame-card-featured">
    <span class="minigame-card-icon">🔤</span>
    <h3>Konjugasi kata kerja</h3>
    <p>Latih perubahan kata kerja ke bentuk negatif, lampau, dan bentuk て.</p>
    <span class="badge">Latihan tata bahasa</span>
    <button data-minigame-conjugation>Mulai konjugasi</button>
   </article>
   <article class="minigame-card">
    <span class="minigame-card-icon">あ</span>
    <h3>Sprint Hiragana &amp; Katakana</h3>
    <p>Latih pengenalan kana dan romaji dalam permainan berbatas waktu.</p>
    <span class="badge">Latihan kana</span>
    <button data-minigame-kana>Mulai sprint kana</button>
   </article>
   <article class="minigame-card">
    <span class="minigame-card-icon">漢</span>
    <h3>Kanji Sprint</h3>
    <p>Latih bacaan kanji dan kosakata sesuai level JLPT.</p>
    <span class="badge">Latihan kanji</span>
    <button data-minigame-kanji>Mulai sprint kanji</button>
   </article>
   <article class="minigame-card">
    <span class="minigame-card-icon">🧩</span>
    <h3>Teka-teki silang</h3>
    <p>Isi kotak berpotongan dengan kana atau romaji berdasarkan petunjuk arti.</p>
    <span class="badge">Latihan kosakata</span>
    <button data-minigame-crossword>Mulai teka-teki silang</button>
   </article>
   <article class="minigame-card minigame-card-featured">
    <span class="minigame-card-icon">🌏</span>
    <h3>WOW: Roda Kana</h3>
    <p>Rangkai kana dari roda untuk menemukan kosakata dan mengisi kotak silang.</p>
    <span class="badge">Teka kata Jepang</span>
    <button data-minigame-wow>Mulai WOW</button>
   </article>
   <article class="minigame-card minigame-card-featured">
    <span class="minigame-card-icon">🧩</span>
    <h3>Susun Kalimat</h3>
    <p>Susun kalimat dengan petunjuk Indonesia atau Jepang, sesuai arah latihan.</p>
    <span class="badge">Latihan dua arah · N5–N1</span>
    <button data-minigame-word-order>Mulai susun kata</button>
   </article>
  </div>
  <p class="muted small minigame-note">Game dimuat saat dipilih agar halaman awal lebih ringan.</p>
 </div>`;
}

function miniGameModulePage(name){
 const module=window.PanyaMiniGames[name];
 if(module)return module.page();
 if(moduleErrors[name]){
  return `<section class="panel minigame-loading-page"><p class="notice" role="alert">${esc(moduleErrors[name])}</p><div class="actions"><button data-minigame-retry="${name}">Coba lagi</button><button class="ghost" data-minigame-hub>← Minigame</button></div></section>`;
 }
 requestMiniGame(name);
 const titles={crossword:'Teka-teki silang',conjugation:'Konjugasi', 'word-order':'Susun Kalimat',wow:'WOW: Roda Kana'};
 return `<section class="panel minigame-loading-page" role="status" aria-live="polite" aria-busy="true"><span class="minigame-loading-spinner" aria-hidden="true"></span><h2>Memuat ${esc(titles[name]||'minigame')}…</h2><p class="muted">Menyiapkan permainan di halaman ini.</p><button class="ghost" data-minigame-hub>← Kembali ke Minigame</button></section>`;
}

function modernMiniGamePage(){
 if(page==='quiz'&&!rank&&!game){
  if(minigameView==='hub')return modernMiniGameHub();
  if(minigameView==='kana'||minigameView==='kanji')return window.PanyaMiniGames[minigameView].page();
  if(minigameView==='crossword'||minigameView==='conjugation'||minigameView==='word-order'||minigameView==='wow')return miniGameModulePage(minigameView);
 }
 return quizPageBeforeModernMinigames();
}

function leaveCurrentMiniGame(){
 const active=window.PanyaMiniGames[minigameView];
 active?.beforeExit?.();
 crosswordGame=null;
 conjugationGame=null;
}

function modernBindMinigames(){
 document.querySelectorAll('[data-minigame-hub]').forEach(button=>button.onclick=()=>{
  leaveCurrentMiniGame();
  minigameView='hub';game=null;rank=null;crosswordError='';render();
 });
 document.querySelectorAll('[data-minigame-quiz]').forEach(button=>button.onclick=()=>{
  leaveCurrentMiniGame();
  minigameView='quiz';game=null;rank=null;render();
 });
 document.querySelectorAll('[data-minigame-conjugation]').forEach(button=>button.onclick=()=>{
  leaveCurrentMiniGame();
  minigameView='conjugation';game=null;rank=null;render();
 });
 document.querySelectorAll('[data-minigame-kana],[data-minigame-kanji]').forEach(button=>button.onclick=()=>{
  leaveCurrentMiniGame();
  window.PanyaMiniGames.kana.beforeExit();
  minigameView=button.hasAttribute('data-minigame-kanji')?'kanji':'kana';
  game=null;rank=null;render();
 });
 document.querySelectorAll('[data-minigame-crossword]').forEach(button=>button.onclick=()=>{
  leaveCurrentMiniGame();
  minigameView='crossword';game=null;rank=null;crosswordError='';render();
 });
 document.querySelectorAll('[data-minigame-word-order]').forEach(button=>button.onclick=()=>{
  leaveCurrentMiniGame();
  minigameView='word-order';game=null;rank=null;
  const activityGroup=document.querySelector('[data-nav-group="activity"]');
  if(activityGroup)activityGroup.open=false;
  render();
 });
 document.querySelectorAll('[data-minigame-wow]').forEach(button=>button.onclick=()=>{
  leaveCurrentMiniGame();
  minigameView='wow';game=null;rank=null;
  const activityGroup=document.querySelector('[data-nav-group="activity"]');
  if(activityGroup)activityGroup.open=false;
  render();
 });
 document.querySelectorAll('[data-minigame-retry]').forEach(button=>button.onclick=()=>{
  delete moduleErrors[button.dataset.minigameRetry];
  render();
 });
 window.PanyaMiniGames[minigameView]?.bind?.();
}

const quizPageBeforeModernMinigames=quizPage;
quizPage=modernMiniGamePage;
const bindQuizBeforeModernMinigames=bindQuiz;
bindQuiz=function(){
 bindQuizBeforeModernMinigames();
 modernBindMinigames();
};
})();
