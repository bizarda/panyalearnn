(function(){
const WOW_LEVELS=['N5','N4','N3','N2','N1'];
let wowLevel='N5';
let wowView='setup';
let wowOwner='';
let wowGame=null;
let wowLoading=false;
let wowProgress=0;
let wowSwipe=null;
let wowRequest=0;
let wowError='';
let wowStorageError='';

function wowCurrentOwner(){
 return typeof user!=='undefined'&&user?.id?String(user.id):'guest';
}

function wowStorageKey(owner=wowCurrentOwner()){
 return `panyalearn:wow:${owner}`;
}

function wowValidSavedGame(game){
 const puzzle=game?.puzzle;
 return !!game&&typeof game.id==='string'&&WOW_LEVELS.includes(game.level)&&
  puzzle&&Number.isInteger(puzzle.rows)&&Number.isInteger(puzzle.cols)&&
  Array.isArray(puzzle.grid)&&puzzle.grid.length===puzzle.rows&&
  puzzle.grid.every(row=>Array.isArray(row)&&row.length===puzzle.cols)&&
  Array.isArray(puzzle.clueCells)&&puzzle.clueCells.length===puzzle.rows&&
  puzzle.clueCells.every(row=>Array.isArray(row)&&row.length===puzzle.cols)&&
  Array.isArray(puzzle.entries)&&puzzle.entries.length>=3&&
  puzzle.entries.every(entry=>entry&&typeof entry.answer==='string'&&Array.isArray(entry.cells)&&entry.cells.length===Array.from(entry.answer).length)&&
  Array.isArray(game.wheel)&&game.wheel.length>=2&&game.wheel.length<=16&&
  game.wheel.every(letter=>typeof letter==='string'&&/^[ぁ-ゖー]$/.test(letter))&&
  Array.isArray(game.solved)&&game.solved.length===puzzle.entries.length&&game.solved.every(value=>typeof value==='boolean')&&
  Array.isArray(game.selected)&&game.selected.every((index,position)=>Number.isInteger(index)&&index>=0&&index<game.wheel.length&&game.selected.indexOf(index)===position)&&
  Number.isInteger(game.activeEntry)&&game.activeEntry>=0&&game.activeEntry<puzzle.entries.length&&
  typeof game.completed==='boolean';
}

function wowEnsureLoaded(){
 const owner=wowCurrentOwner();
 if(wowOwner===owner)return;
 wowOwner=owner;wowGame=null;wowView='setup';wowStorageError='';
 try{
  const saved=JSON.parse(localStorage.getItem(wowStorageKey(owner))||'null');
  if(saved!==null){
   if(!wowValidSavedGame(saved))throw new Error('Saved WOW game is invalid');
   wowGame={
    ...saved,leaderboardEligible:Number.isFinite(Number(saved.elapsedMs)),
    elapsedMs:Math.max(0,Number(saved.elapsedMs)||0),activeSince:null
   };
   wowLevel=saved.level;
  }
 }catch(error){
  console.error('Unable to read saved WOW game',error);
  wowStorageError='Puzzle WOW tersimpan tidak dapat dibaca di perangkat ini.';
 }
}

function wowSave(){
 if(!wowGame)return true;
 const wasActive=Boolean(wowGame.activeSince);
 wowGame.elapsedMs=wowElapsedMs(wowGame);
 try{
  localStorage.setItem(wowStorageKey(wowOwner||wowCurrentOwner()),JSON.stringify({...wowGame,activeSince:null}));
  wowGame.activeSince=wasActive&&!wowGame.completed?Date.now():null;
  wowStorageError='';
  return true;
 }catch(error){
  console.error('Unable to save WOW game',error);
  wowStorageError='Progres WOW tidak dapat disimpan di perangkat ini.';
  return false;
 }
}

function wowElapsedMs(game){
 return Math.max(0,Number(game.elapsedMs)||0)+(game.activeSince?Math.max(0,Date.now()-game.activeSince):0);
}

function wowPause(game){
 game.elapsedMs=wowElapsedMs(game);
 game.activeSince=null;
}

function wowBuildWheel(entries){
 const maximumCounts=new Map();
 for(const entry of entries){
  const counts=new Map();
  for(const letter of Array.from(entry.answer))counts.set(letter,(counts.get(letter)||0)+1);
  for(const [letter,count] of counts)maximumCounts.set(letter,Math.max(maximumCounts.get(letter)||0,count));
 }
 return [...maximumCounts.entries()]
  .sort(([left],[right])=>left.codePointAt(0)-right.codePointAt(0))
  .flatMap(([letter,count])=>Array(count).fill(letter));
}

function wowSetupPage(){
 const savedProgress=wowGame
  ?`${wowGame.solved.filter(Boolean).length}/${wowGame.puzzle.entries.length} kata${wowGame.completed?' · selesai':''}`
  :'';
 const canStart=!wowGame||wowGame.completed;
 return `<section class="panel wow-panel wow-setup">
  <div class="row wraprow minigame-options-header"><button class="ghost" data-minigame-hub>← Minigame</button><span class="badge">🌏 WOW: Roda Kana</span></div>
  <h2 class="title">WOW: Roda Kana</h2>
  <p class="muted">Hubungkan kana dari roda untuk menemukan kosakata Jepang dan membuka kotak silang.</p>
  <section class="minigame-option-group">
   <h3>Pilih tingkat JLPT</h3>
   <div class="wow-levels">${WOW_LEVELS.map(level=>`<button class="${wowLevel===level?'active':''}" data-wow-level="${level}" aria-pressed="${wowLevel===level}">${level}</button>`).join('')}</div>
  </section>
  ${wowStorageError?`<p class="notice" role="alert">${esc(wowStorageError)}</p>`:''}
  ${wowError?`<p class="notice" role="alert">${esc(wowError)}</p>`:''}
  ${wowGame?`<section class="wow-saved-card"><b>Puzzle tersimpan · ${esc(wowGame.level)} · ${savedProgress}</b><div class="actions"><button data-wow-resume>${wowGame.completed?'Lihat hasil':'Lanjutkan'}</button><button class="ghost" data-wow-delete>Hapus</button></div></section>`:''}
  ${wowGame&&!wowGame.completed?'<p class="muted small">Hapus puzzle tersimpan jika ingin memulai puzzle baru.</p>':''}
  <button class="minigame-option-start" data-wow-start ${wowLoading||!canStart?'disabled':''}>${wowGame?'Buat puzzle baru':'Mulai permainan'}</button>
 </section>`;
}

function wowBoard(game){
 const puzzle=game.puzzle,shown=new Set(),numbers=new Map();
 puzzle.entries.forEach((entry,index)=>{
  numbers.set(`${entry.row},${entry.col}`,entry.number);
  if(game.solved[index])entry.cells.forEach(cell=>shown.add(`${cell.row},${cell.col}`));
 });
 const cells=puzzle.grid.map((row,rowIndex)=>row.map((letter,colIndex)=>{
  const key=`${rowIndex},${colIndex}`,clues=puzzle.clueCells[rowIndex][colIndex];
  if(clues.length){
   const labels=clues.map(clue=>puzzle.entries[clue.index]?.number).filter(Boolean).join('/');
   return `<div class="wow-cell wow-clue-cell" aria-label="Petunjuk ${esc(labels)}">${esc(labels)}</div>`;
  }
  if(!letter)return '<div class="wow-cell wow-empty-cell"></div>';
  const isShown=shown.has(key),number=numbers.get(key);
  return `<div class="wow-cell wow-letter-cell ${isShown?'is-open':''}">${number?`<small>${number}</small>`:''}<b>${isShown?esc(letter):''}</b></div>`;
 }).join('')).join('');
 return `<div class="wow-board" style="--wow-rows:${puzzle.rows};--wow-cols:${puzzle.cols}" role="img" aria-label="Papan teka-teki silang">${cells}</div>`;
}

function wowWheel(game){
 const count=game.wheel.length;
 const buttonSize=count>=14?40:44;
 const letters=game.wheel.map((letter,index)=>{
  const angle=(Math.PI*2*index/count)-(Math.PI/2);
  const left=50+Math.cos(angle)*37,top=50+Math.sin(angle)*37;
  const selected=game.selected.includes(index);
  return `<button type="button" class="wow-wheel-letter ${selected?'is-selected':''}" style="left:${left}%;top:${top}%" data-wow-letter="${index}" aria-label="Pilih kana ${esc(letter)}" aria-pressed="${selected}">${esc(letter)}</button>`;
 }).join('');
 const trail=wowWheelTrailPoints(game);
 const selected=game.selected.map(index=>game.wheel[index]).join('');
 return `<div class="wow-wheel" style="--wow-wheel-letter-size:${buttonSize}px" role="group" aria-label="Seret kana untuk menyusun kata, atau pilih satu per satu"><svg class="wow-wheel-trail" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><polyline points="${trail}"></polyline></svg>${letters}<div class="wow-wheel-center"><b>${selected?esc(selected):'＋'}</b><small>${selected?'Susunan kana':'Seret kana'}</small></div></div>`;
}

function wowWheelTrailPoints(game){
 const count=game.wheel.length;
 return game.selected.map(index=>{
  const angle=(Math.PI*2*index/count)-(Math.PI/2);
  return `${50+Math.cos(angle)*37},${50+Math.sin(angle)*37}`;
 }).join(' ');
}

function wowUpdateWheelTrail(game,wheel=document.querySelector('.wow-wheel')){
 if(!wheel)return;
 game.wheel.forEach((_,index)=>{
  const button=wheel.querySelector(`[data-wow-letter="${index}"]`);
  const selected=game.selected.includes(index);
  button?.classList.toggle('is-selected',selected);
  button?.setAttribute('aria-pressed',String(selected));
 });
 const trail=wheel.querySelector('.wow-wheel-trail');
 if(trail)trail.innerHTML=`<polyline points="${wowWheelTrailPoints(game)}"></polyline>`;
 const selected=game.selected.map(index=>game.wheel[index]).join('');
 const center=wheel.querySelector('.wow-wheel-center b');
 if(center)center.textContent=selected||'＋';
 const hint=wheel.querySelector('.wow-wheel-center small');
 if(hint)hint.textContent=selected?'Susunan kana':'Seret kana';
}

function wowUpdateFeedback(game){
 const feedback=document.querySelector('.wow-message');
 if(!feedback)return;
 feedback.textContent=game.message||'';
 feedback.classList.toggle('hidden',!game.message);
 feedback.classList.toggle('is-wrong',game.messageType==='wrong');
}

function wowRenderPreservingScroll(){
 const {scrollX,scrollY}=window;
 render();
 window.scrollTo(scrollX,scrollY);
}

function wowAppendSwipeLetter(index){
 const swipe=wowSwipe,game=swipe?.game;
 if(!game||wowGame!==game||game.completed||game.selected.includes(index))return;
 game.selected.push(index);game.message='';game.messageType='';
 wowUpdateWheelTrail(game,swipe.wheel);
 wowUpdateFeedback(game);
}

function wowStartSwipe(event,button){
 if(!wowGame||wowGame.completed||wowSwipe||event.isPrimary===false||
  (event.pointerType==='mouse'&&event.button!==0))return;
 event.preventDefault();
 wowSwipe={pointerId:event.pointerId,game:wowGame,wheel:button.closest('.wow-wheel')};
 wowAppendSwipeLetter(Number(button.dataset.wowLetter));
}

function wowTrackSwipe(event){
 const swipe=wowSwipe;
 if(!swipe||event.pointerId!==swipe.pointerId)return;
 event.preventDefault();
 const target=document.elementFromPoint(event.clientX,event.clientY);
 const button=target?.closest?.('[data-wow-letter]');
 if(button&&button.closest('.wow-wheel')===swipe.wheel){
  wowAppendSwipeLetter(Number(button.dataset.wowLetter));
 }
}

function wowEndSwipe(event){
 const swipe=wowSwipe;
 if(!swipe||event.pointerId!==swipe.pointerId)return;
 wowTrackSwipe(event);
 wowSwipe=null;
 if(wowGame!==swipe.game)return;
 if(swipe.game.selected.length>1)wowCheckWord();
 else wowSave();
}

function wowCancelSwipe(event){
 const swipe=wowSwipe;
 if(!swipe||event.pointerId!==swipe.pointerId)return;
 wowSwipe=null;
 if(wowGame===swipe.game)wowSave();
}

function wowPlayPage(){
 const game=wowGame,puzzle=game.puzzle,active=puzzle.entries[game.activeEntry];
 const done=game.solved.filter(Boolean).length;
 const clues=puzzle.entries.map((entry,index)=>{
  const solved=game.solved[index],selected=index===game.activeEntry;
  return `<button type="button" class="wow-clue ${selected?'is-active':''} ${solved?'is-solved':''}" data-wow-entry="${index}" aria-pressed="${selected}" ${solved?'disabled':''}><b>${entry.number}</b><span>${esc(entry.clue||entry.sourceClue||'Arti belum tersedia')}</span><small>${Array.from(entry.answer).length} kana</small></button>`;
 }).join('');
 const status=game.logging?'Menyimpan hasil ke aktivitas belajar…':game.activityLogged?'Hasil tersimpan di aktivitas belajar.':game.completed?'Puzzle selesai. Hasil belum tersimpan ke aktivitas belajar.':'';
 return `<section class="panel wow-panel wow-play">
  <div class="wow-play-top"><button class="ghost" data-wow-options>← Opsi WOW</button><span class="badge">${esc(game.level)} · Roda Kana</span><span>${done}/${puzzle.entries.length}</span></div>
  <div class="progress wow-progress"><span style="width:${done/puzzle.entries.length*100}%"></span></div>
  ${game.completed?'<div class="wow-complete-banner">🎉 Semua kata ditemukan!</div>':`<div class="wow-active-clue"><small>Petunjuk ${active.number} · ${Array.from(active.answer).length} kana</small><b>${esc(active.clue||active.sourceClue||'Arti belum tersedia')}</b></div>`}
  ${wowStorageError?`<p class="notice" role="alert">${esc(wowStorageError)}</p>`:''}
  <div class="wow-play-layout">
   <div class="wow-board-wrap">${wowBoard(game)}</div>
   <aside class="wow-side">
    <div class="wow-clue-list" aria-label="Daftar kata">${clues}</div>
    ${game.completed?'':`${wowWheel(game)}
    <div class="wow-answer-actions"><button class="secondary" data-wow-hint>Petunjuk</button></div>`}
   </aside>
  </div>
  <p class="wow-message ${game.messageType==='wrong'?'is-wrong':''} ${game.message?'':'hidden'}" role="status" aria-live="polite">${esc(game.message||'')}</p>
  ${status?`<p class="muted small" role="status">${esc(status)}</p>`:''}
  ${game.completed&&game.leaderboardStatus?`<p class="muted small" role="status">${esc(game.leaderboardStatus)}</p>`:''}
  ${game.completed?`<button class="secondary" data-game-ranking="wow" data-game-variant="${esc(game.level)}" ${game.leaderboardStatus==='Menyimpan rekor…'?'disabled':''}>🏆 Lihat ranking</button>`:''}
  ${game.completed&&(!game.activityLogged||!game.leaderboardLogged)&&!game.logging?'<button class="secondary" data-wow-retry-log>Coba simpan hasil</button>':''}
  ${game.completed?'<button data-wow-new>Puzzle baru</button>':''}
 </section>`;
}

function wowLoadingPage(){
 const progress=Math.max(0,Math.min(100,wowProgress));
 return `<section class="panel minigame-loading-page wow-loading-page" role="status" aria-live="polite" aria-busy="true"><span class="minigame-loading-spinner" aria-hidden="true"></span><h2>Menyiapkan WOW: Roda Kana…</h2><p class="muted">Menyusun papan dan roda kana.</p><div class="minigame-loading-track" aria-label="Progres ${progress}%"><span style="width:${progress}%"></span></div><p class="muted small">${progress}%</p><button class="ghost" data-wow-cancel>Batalkan dan kembali ke opsi</button></section>`;
}

function wowPage(){
 wowEnsureLoaded();
 if(wowLoading)return wowLoadingPage();
 return wowView==='game'&&wowGame?wowPlayPage():wowSetupPage();
}

async function wowStart(){
 wowEnsureLoaded();
 if(wowLoading)return;
 wowLoading=true;wowProgress=0;wowError='';
 const request=++wowRequest,level=wowLevel;
 render();
 try{
  const crossword=await PanyaMiniGames.load('crossword');
  if(request!==wowRequest)return;
  const puzzle=await crossword.createWowPuzzle(
   level,
   progress=>{
    if(request!==wowRequest)return;
    wowProgress=Math.max(wowProgress,Math.min(100,progress));
    render();
   },
   ()=>request!==wowRequest
  );
  if(request!==wowRequest)return;
  if(!puzzle){wowError=`Belum cukup kosakata ${level} untuk membuat papan. Coba tingkat lain.`;return}
  const wheel=wowBuildWheel(puzzle.entries);
  if(wheel.length>16){wowError='Puzzle ini memerlukan terlalu banyak kana untuk roda. Coba buat puzzle lagi.';return}
  wowGame={
   id:puzzle.id,level,puzzle,wheel,solved:puzzle.entries.map(()=>false),
   selected:[],activeEntry:0,completed:false,activityLogged:false,leaderboardLogged:false,
   leaderboardEligible:true,elapsedMs:0,activeSince:Date.now(),logging:false,message:'',messageType:''
  };
  wowView='game';
  wowSave();
 }catch(error){
  console.error('Unable to create WOW kana puzzle',error);
  if(request===wowRequest)wowError='Puzzle WOW gagal dibuat. Periksa data kosakata lalu coba lagi.';
 }finally{
  if(request===wowRequest){wowLoading=false;wowProgress=0;render()}
 }
}

function wowResume(){
 wowEnsureLoaded();
 if(!wowGame)return;
 wowLevel=wowGame.level;wowGame.activeSince=wowGame.completed?null:Date.now();wowView='game';wowError='';render();
}

function wowSetActive(index){
 if(!wowGame||wowGame.solved[index])return;
 wowGame.activeEntry=index;wowGame.selected=[];wowGame.message='';wowGame.messageType='';
 wowSave();wowRenderPreservingScroll();
}

function wowPickLetter(index){
 if(!wowGame||wowGame.completed||wowGame.selected.includes(index))return;
 const game=wowGame;
 game.selected.push(index);game.message='';game.messageType='';
 const answer=game.selected.map(selected=>game.wheel[selected]).join('');
 const canContinue=game.puzzle.entries.some((entry,entryIndex)=>
  !game.solved[entryIndex]&&entry.answer.startsWith(answer)
 );
 if(!canContinue){
  if(game.selected.length>1)wowCheckWord();
  else{
   game.selected=[];game.message='Kana ini tidak memulai kata di papan.';game.messageType='wrong';
   wowUpdateWheelTrail(game);wowUpdateFeedback(game);wowSave();
  }
  return;
 }
 if(game.puzzle.entries.some((entry,entryIndex)=>!game.solved[entryIndex]&&entry.answer===answer)){
  wowCheckWord();return;
 }
 wowUpdateWheelTrail(game);wowUpdateFeedback(game);wowSave();
}

function wowCheckWord(){
 const game=wowGame;
 if(!game||game.completed||game.selected.length<2)return;
 const answer=game.selected.map(index=>game.wheel[index]).join('');
 const found=game.puzzle.entries.findIndex((entry,index)=>entry.answer===answer&&!game.solved[index]);
 if(found>=0){
  game.solved[found]=true;game.selected=[];game.activeEntry=game.solved.findIndex(value=>!value);
  game.message=`Benar! ${answer} masuk ke papan.`;game.messageType='correct';
  if(game.activeEntry<0){
   game.activeEntry=0;
   game.elapsedMs=wowElapsedMs(game);
   game.activeSince=null;
   game.completed=true;
   game.leaderboardStatus=game.leaderboardEligible?'Menyimpan rekor…':'Sesi lama tanpa catatan waktu aktif; tidak masuk ranking.';
  }
  wowSave();wowRenderPreservingScroll();
  if(game.completed)wowLogCompleted(game);
  return;
 }
 const alreadyFound=game.puzzle.entries.some((entry,index)=>entry.answer===answer&&game.solved[index]);
 game.selected=[];game.message=alreadyFound?'Kata itu sudah ditemukan.':'Belum cocok dengan kata di papan. Coba susun kana lain.';
 game.messageType='wrong';wowSave();wowRenderPreservingScroll();
}

async function wowLogCompleted(game){
 if(!game||game.logging||(game.activityLogged&&game.leaderboardLogged))return;
 game.logging=true;wowSave();wowRenderPreservingScroll();
 try{
  const score=game.solved.filter(Boolean).length,total=game.puzzle.entries.length;
  if(!game.leaderboardLogged){
   if(!game.leaderboardEligible){
    game.leaderboardLogged=true;
    game.leaderboardStatus='Sesi lama tanpa catatan waktu aktif; tidak masuk ranking.';
   }else{
    game.leaderboardStatus='Menyimpan rekor…';
    const ranking=await window.PanyaLeaderboard.recordScore({
     gameId:'wow',variant:game.level,score,total,elapsedMs:game.elapsedMs,
     accuracy:Math.round(score/total*100)
    });
    game.leaderboardLogged=ranking.ok;
    game.leaderboardStatus=ranking.ok
     ?ranking.recorded?'Rekor tersimpan.':'Rekor terbaikmu masih tersimpan.'
     :`Rekor ranking gagal disimpan: ${ranking.error}`;
   }
  }
  if(!game.activityLogged){
   game.activityLogged=await trackLearningActivity({
    type:'wow_completed',title:`WOW: Roda Kana ${game.level}`,
    detail:`${score}/${total} kata ditemukan`,score,total
   });
  }
 }catch(error){
  console.error('Unable to save WOW game result',error);
  game.leaderboardStatus=`Hasil gagal disimpan: ${error instanceof Error?error.message:String(error)}`;
 }
 game.logging=false;wowSave();
 if(wowGame===game&&wowView==='game')wowRenderPreservingScroll();
}

function wowBind(){
 document.querySelectorAll('[data-wow-level]').forEach(button=>button.onclick=()=>{
  wowLevel=button.dataset.wowLevel;wowError='';render();
 });
 document.querySelectorAll('[data-wow-start]').forEach(button=>button.onclick=wowStart);
 document.querySelectorAll('[data-wow-cancel]').forEach(button=>button.onclick=()=>{
  wowRequest++;wowLoading=false;wowProgress=0;wowError='';render();
 });
 document.querySelectorAll('[data-wow-resume]').forEach(button=>button.onclick=wowResume);
 document.querySelectorAll('[data-wow-delete]').forEach(button=>button.onclick=()=>{
  try{localStorage.removeItem(wowStorageKey());wowGame=null;wowStorageError='';render()}
  catch(error){console.error('Unable to delete saved WOW game',error);wowStorageError='Puzzle tersimpan tidak dapat dihapus.';render()}
 });
 document.querySelectorAll('[data-wow-options]').forEach(button=>button.onclick=()=>{
  if(wowGame&&!wowGame.completed)wowPause(wowGame);
  wowView='setup';wowSave();render();
 });
 document.querySelectorAll('[data-wow-entry]').forEach(button=>button.onclick=()=>wowSetActive(Number(button.dataset.wowEntry)));
 document.querySelectorAll('[data-wow-letter]').forEach(button=>{
  button.onpointerdown=event=>wowStartSwipe(event,button);
  button.onclick=event=>{
   if(event.detail>0){event.preventDefault();return}
   wowPickLetter(Number(button.dataset.wowLetter));
  };
 });
 document.querySelectorAll('[data-wow-hint]').forEach(button=>button.onclick=()=>{
  if(!wowGame)return;
  const entry=wowGame.puzzle.entries[wowGame.activeEntry];
  wowGame.message=`Kata ini dimulai dengan ${Array.from(entry.answer)[0]} dan terdiri dari ${Array.from(entry.answer).length} kana.`;
  wowGame.messageType='';render();
 });
 document.querySelectorAll('[data-wow-new]').forEach(button=>button.onclick=()=>{
  wowView='setup';wowLevel=wowGame?.level||wowLevel;render();
 });
 document.querySelectorAll('[data-wow-retry-log]').forEach(button=>button.onclick=()=>wowLogCompleted(wowGame));
}

window.PanyaMiniGames=window.PanyaMiniGames||{};
document.addEventListener('pointermove',wowTrackSwipe);
document.addEventListener('pointerup',wowEndSwipe);
document.addEventListener('pointercancel',wowCancelSwipe);

window.PanyaMiniGames.wow={page:wowPage,bind:wowBind,beforeExit:()=>{
 wowRequest++;wowLoading=false;wowProgress=0;wowSwipe=null;
 if(wowGame&&!wowGame.completed)wowPause(wowGame);
 return wowSave();
}};
})();
