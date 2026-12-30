(function(){
window.PanyaMiniGames=window.PanyaMiniGames||{};
const modulePaths={
 crossword:'panyalearn%20data/js/minigames/crossword/crossword.js?v=21',
 conjugation:'panyalearn%20data/js/minigames/conjugation/conjugation.js?v=10'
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
    <span class="minigame-card-icon">🧩</span>
    <h3>Teka-teki silang</h3>
    <p>Isi kotak berpotongan dengan kana atau romaji berdasarkan petunjuk arti.</p>
    <span class="badge">Latihan kosakata</span>
    <button data-minigame-crossword>Mulai teka-teki silang</button>
   </article>
  </div>
  <p class="muted small minigame-note">Game dimuat saat dipilih agar halaman awal lebih ringan.</p>
 </div>`;
}

function miniGameModulePage(name){
 const module=window.PanyaMiniGames[name];
 if(module)return module.page();
 if(moduleErrors[name]){
  return `<div class="panel"><p class="notice" role="alert">${esc(moduleErrors[name])}</p><button data-minigame-retry="${name}">Coba lagi</button></div>`;
 }
 requestMiniGame(name);
 return '<div class="panel muted" role="status">Memuat minigame…</div>';
}

function modernMiniGamePage(){
 if(page==='quiz'&&!rank&&!game){
  if(minigameView==='hub')return modernMiniGameHub();
  if(minigameView==='crossword'||minigameView==='conjugation')return miniGameModulePage(minigameView);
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
 document.querySelectorAll('[data-minigame-crossword]').forEach(button=>button.onclick=()=>{
  leaveCurrentMiniGame();
  minigameView='crossword';game=null;rank=null;crosswordError='';render();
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
