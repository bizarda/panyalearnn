(function(){
const CROSSWORD_LEVELS=['N5','N4','N3','N2','N1'];
const CROSSWORD_SIZES={
 small:{label:'Kecil',rows:6,cols:7},
 medium:{label:'Sedang',rows:7,cols:9},
 large:{label:'Besar',rows:8,cols:10},
 full:{label:'Penuh',rows:12,cols:14}
};
const CROSSWORD_MAX_SAVED=3;
let crosswordTranslationRequest=0;
let crosswordTranslationPending=false;
let crosswordGenerationRequest=0;
let crosswordGenerationPending=false;
let crosswordGenerationProgress=0;
let crosswordGenerationMessage='Menyusun papan teka-teki silang…';
let crosswordCorrectFlash=null;
let crosswordCorrectFlashTimer=null;
let crosswordWrongFlashTimer=null;
const MODERN_ROMAJI_RULES=[...kanjiKanaRomaji.entries()]
 .filter(([kana])=>/^[ぁ-ゖ]+$/.test(kana))
 .map(([kana,romaji])=>({kana,romaji:romaji.toLowerCase()}))
 .sort((a,b)=>b.romaji.length-a.romaji.length);
const longVowels=v=>v.replace(/[ā]/g,'aa').replace(/[ī]/g,'ii').replace(/[ū]/g,'uu').replace(/[ē]/g,'ei').replace(/[ō]/g,'ou');

function modernCrosswordRomajiInput(value,finalize=false){
 const input=longVowels(String(value||'').normalize('NFKC').toLowerCase()).replace(/[・.\s]/g,'');
 let kana='',index=0;
 while(index<input.length){
  const letter=input[index],next=input[index+1]||'',afterNext=input[index+2]||'';
  if(letter==='-'){kana+='ー';index++;continue}
  if(letter==="'"||letter==='’'){index++;continue}
  if(/[ぁ-ゖァ-ヺー]/.test(letter)){kana+=kanaToHiragana(letter);index++;continue}
  if((letter===next&&/[bcdfghjklmpqrstvwxyz]/.test(letter))||(letter==='t'&&next==='c'&&afterNext==='h')){
   kana+='っ';index++;continue;
  }
  if(letter==='n'){
   if(next==="'"||next==='’'){kana+='ん';index+=2;continue}
   if(next==='n'&&index+2===input.length){
    if(finalize){kana+='ん';index+=2;continue}
    kana+='nn';break;
   }
   if(next==='n'&&/[aiueo]/.test(afterNext)){kana+='ん';index++;continue}
   if(next&&!/[aiueoy]/.test(next)){kana+='ん';index++;continue}
   if(!next){kana+=finalize?'ん':'n';index++;continue}
  }
  const match=MODERN_ROMAJI_RULES.find(rule=>input.startsWith(rule.romaji,index));
  if(match){kana+=match.kana;index+=match.romaji.length;continue}
  const remaining=input.slice(index);
  if(!finalize&&MODERN_ROMAJI_RULES.some(rule=>rule.romaji.startsWith(remaining))){kana+=remaining;break}
  kana+=letter;index++;
 }
 return kana;
}

function modernCrosswordLevel(source){
 const explicit=String(source.level||source.jlpt_level||source.jlpt||'');
 const folder=data.folders.find(item=>String(item.id)===String(source.folder_id));
 return `${explicit} ${folder?.name||''}`.match(/N[1-5]/i)?.[0].toUpperCase()||null;
}

function modernCrosswordBuildWordBank(sources){
 const seen=new Set(),words=[];
 for(const source of sources){
  const raw=String(source.reading||'').normalize('NFKC').trim();
  const kana=kanaToHiragana(raw).replace(/[・.\-\s]/g,'');
  const answer=/^[\u3041-\u3096ー]+$/.test(kana)?kana:modernCrosswordRomajiInput(raw,true);
  if(!/^[\u3041-\u3096ー]+$/.test(answer)||answer.length<2||seen.has(answer))continue;
  const clue=String(source.clue||'').split(/[;；|]/)[0].trim();
  if(!clue)continue;
  seen.add(answer);
  words.push({
   answer,romaji:kanaToRomaji(answer).replace(/'/g,'').toLowerCase(),
   clue,sourceClue:clue,builtin:source.builtin===true,level:modernCrosswordLevel(source)
  });
 }
 return words;
}

function modernCrosswordFilterWordBank(words,level,sizeKey){
 const labeled=words.some(word=>word.level);
 const byLevel=labeled&&level?words.filter(word=>!word.level||word.level===level):words;
 const size=CROSSWORD_SIZES[sizeKey]||CROSSWORD_SIZES.medium;
 return byLevel.filter(word=>word.answer.length<=size.cols-2);
}

function modernCrosswordWordBank(level,sizeKey,includeBuiltin=true,forceBuiltin=false){
 const sources=[
  ...(data.vocabulary||[]).map(word=>({...word,clue:word.meaning})),
  ...(data.flashcards||[]).map(card=>({reading:card.reading,clue:card.back,level:card.level,jlpt_level:card.jlpt_level,folder_id:card.folder_id}))
 ];
 const own=modernCrosswordFilterWordBank(modernCrosswordBuildWordBank(sources),level,sizeKey);
 if(!includeBuiltin||(!forceBuiltin&&own.length>=3)||typeof KANJI_VOCAB_DATA==='undefined')return own;
 const builtin=KANJI_VOCAB_DATA.map(word=>({reading:word.readings?.[0],clue:word.meanings?.[0],level:word.level,builtin:true}));
 return modernCrosswordFilterWordBank(modernCrosswordBuildWordBank([...sources,...builtin]),level,sizeKey);
}

const modernCrosswordStorageKey=()=>user?.id?`panyalearn:crossword:${user.id}`:null;
const modernCrosswordSettingsKey=()=>user?.id?`panyalearn:crossword-settings:${user.id}`:null;

function modernLoadCrosswordSettings(){
 const owner=user?.id||'guest';
 if(crosswordSettingsUser===owner)return;
 crosswordSettingsUser=owner;
 crosswordSettings={level:'N5',size:'medium',speak:true};
 const key=modernCrosswordSettingsKey();
 if(!key)return;
 try{
  const saved=JSON.parse(localStorage.getItem(key)||'null');
  if(saved&&CROSSWORD_LEVELS.includes(saved.level)&&CROSSWORD_SIZES[saved.size]){
   crosswordSettings={level:saved.level,size:saved.size,speak:saved.speak!==false};
  }
 }catch(error){crosswordStorageError='Pengaturan teka-teki tidak dapat dibaca.'}
}

function modernSaveCrosswordSettings(){
 const key=modernCrosswordSettingsKey();
 if(!key)return;
 try{localStorage.setItem(key,JSON.stringify({...crosswordSettings,version:3}))}
 catch(error){crosswordStorageError='Pengaturan tidak dapat disimpan di perangkat ini.'}
}

function modernReadSavedCrosswords(){
 const key=modernCrosswordStorageKey();
 if(!key)return [];
 try{
  const saved=JSON.parse(localStorage.getItem(key)||'[]');
  return saved.filter(modernValidSavedCrossword).filter(p=>!p.completed)
   .map(p=>({...p,leaderboardEligible:Number.isFinite(Number(p.elapsedMs)),elapsedMs:Math.max(0,Number(p.elapsedMs)||0),activeSince:null}))
   .slice(0,CROSSWORD_MAX_SAVED);
 }catch(error){crosswordStorageError='Puzzle tersimpan tidak dapat dibaca.';return []}
}

function modernWriteCrosswords(list){
 const key=modernCrosswordStorageKey();
 if(!key)return false;
 try{localStorage.setItem(key,JSON.stringify(list.slice(0,CROSSWORD_MAX_SAVED)));crosswordStorageError='';return true}
 catch(error){crosswordStorageError='Puzzle belum dapat disimpan di perangkat ini.';return false}
}

function modernSaveCrossword(puzzle){
 const list=modernReadSavedCrosswords().filter(p=>p.id!==puzzle.id);
 const wasActive=Boolean(puzzle.activeSince);
 puzzle.elapsedMs=modernCrosswordElapsedMs(puzzle);
 if(!puzzle.completed)list.unshift({...puzzle,activeSince:null});
 puzzle.activeSince=wasActive&&!puzzle.completed?Date.now():null;
 return modernWriteCrosswords(list);
}

function modernCrosswordElapsedMs(puzzle){
 return Math.max(0,Number(puzzle.elapsedMs)||0)+(puzzle.activeSince?Math.max(0,Date.now()-puzzle.activeSince):0);
}

function modernPauseCrossword(puzzle){
 puzzle.elapsedMs=modernCrosswordElapsedMs(puzzle);
 puzzle.activeSince=null;
}

const modernCrosswordEntryDone=(p,i)=>p.solvedEntries[i]||p.skippedEntries[i]||p.givenEntries?.[i];

function modernCrosswordNextEntry(p){
 const next=p.entries.findIndex((e,i)=>!modernCrosswordEntryDone(p,i));
 if(next>=0)p.activeEntry=next;
}

function modernCrosswordSetupPage(){
 modernLoadCrosswordSettings();
 const saved=modernReadSavedCrosswords();
 const count=modernCrosswordWordBank(crosswordSettings.level,crosswordSettings.size,true,true).length;
 const puzzles=saved.map(p=>`<article class="crossword-saved-card">
  <div class="crossword-saved-info"><b>${esc(p.level)} · ${esc(CROSSWORD_SIZES[p.sizeKey]?.label||'Sedang')}</b><span>${p.solvedEntries.filter(Boolean).length}/${p.entries.length} kata</span></div>
  <div class="crossword-saved-actions"><button data-crossword-resume="${esc(p.id)}">Lanjutkan</button><button class="ghost" data-crossword-delete="${esc(p.id)}" aria-label="Hapus puzzle">✕</button></div>
 </article>`).join('');
 return `<div class="panel crossword-setup minigame-options-page">
  <div class="row wraprow minigame-options-header"><button class="ghost" data-minigame-hub>← Minigame</button><span class="badge">🧩 Teka-teki silang</span></div>
  <h2 class="title">Atur teka-teki silang</h2>
  <p class="muted">Pilih tingkat dan ukuran papan. Progres puzzle yang belum selesai bisa dilanjutkan nanti.</p>
  <section class="crossword-settings-card minigame-option-group">
   <h3>Tingkat</h3>
   <div class="crossword-choice-row" role="group" aria-label="Pilih tingkat JLPT">${CROSSWORD_LEVELS.map(level=>`<button class="${level===crosswordSettings.level?'selected':'secondary'}" data-crossword-level="${level}" aria-pressed="${level===crosswordSettings.level}">${level}</button>`).join('')}</div>
   <h3>Ukuran kotak</h3>
   <div class="crossword-size-options" role="group" aria-label="Pilih ukuran papan">${Object.entries(CROSSWORD_SIZES).map(([key,o])=>`<button class="crossword-size-option ${key===crosswordSettings.size?'selected':''}" data-crossword-size="${key}" aria-pressed="${key===crosswordSettings.size}"><b>${o.label}</b><span>${Math.min(o.rows,o.cols)} × ${Math.max(o.rows,o.cols)}</span></button>`).join('')}</div>
   <label class="crossword-speak-setting"><span>🔊 Ucapkan kata setelah terjawab</span><input type="checkbox" data-crossword-speak ${crosswordSettings.speak?'checked':''}></label>
  </section>
  ${crosswordStorageError?`<p class="notice">${esc(crosswordStorageError)}</p>`:''}
  ${crosswordError?`<p class="notice">${esc(crosswordError)}</p>`:''}
  <div class="crossword-start-row"><span class="badge">${count} kosakata cocok</span><button class="minigame-option-start" data-crossword-new ${saved.length>=CROSSWORD_MAX_SAVED||count<3||crosswordTranslationPending||crosswordGenerationPending?'disabled':''}>${crosswordTranslationPending?'Menerjemahkan petunjuk…':'Buat teka-teki'}</button></div>
  <section class="crossword-saved-section"><h3>Belum selesai</h3>
   ${saved.length?`<div class="crossword-saved-list">${puzzles}</div>`:'<p class="muted small">Belum ada puzzle tersimpan.</p>'}
  </section>
 </div>`;
}

function modernCrosswordAnswerMatches(input,entry){
 const value=String(input||'').normalize('NFKC').trim().toLowerCase();
 if(!value)return false;
 if(/[ぁ-ゖァ-ヺー]/.test(value))return kanaToHiragana(value).replace(/[・.\-\s]/g,'')===entry.answer;
 const clean=v=>v.toLowerCase().replace(/[・.\-'\s]/g,'');
 return clean(value)===clean(entry.romaji);
}

function modernCrosswordHasPendingRomaji(value){
 const input=longVowels(String(value||'').normalize('NFKC').toLowerCase()).replace(/[・.\s]/g,'');
 for(let length=1;length<=3&&length<=input.length;length++){
  const suffix=input.slice(-length);
  if(MODERN_ROMAJI_RULES.some(rule=>rule.romaji.startsWith(suffix)&&rule.romaji!==suffix))return true;
 }
 return false;
}

function modernCrosswordRejectAnswer(p,entry,message){
 p.currentAnswer='';p.currentAnswerStatus='';p.message=message;
 const input=$('modernCrosswordAnswer');
 if(input){
  input.value='';input.classList.remove('answer-wrong');
  void input.offsetWidth;
  input.classList.add('answer-wrong');
 }
 const selected=new Set(entry.cells.map(cell=>`${cell.row},${cell.col}`));
 document.querySelectorAll('[data-modern-crossword-cell]').forEach(cell=>{
  if(!selected.has(cell.dataset.modernCrosswordCell))return;
  cell.classList.remove('answer-wrong');
  void cell.offsetWidth;
  cell.classList.add('answer-wrong');
 });
 entry.cells.forEach((cell,index)=>{
  const target=document.querySelector(`[data-crossword-draft="${cell.row},${cell.col}"]`);
  if(!target)return;
  const solved=p.entries.some((other,i)=>modernCrosswordEntryDone(p,i)&&other.cells.some(otherCell=>otherCell.row===cell.row&&otherCell.col===cell.col));
  target.textContent=solved?p.grid[cell.row][cell.col]:'';
 });
 const status=document.querySelector('.crossword-play [role="status"]');
 if(status)status.textContent=message;
 modernSaveCrossword(p);
 clearTimeout(crosswordWrongFlashTimer);
 crosswordWrongFlashTimer=setTimeout(()=>{
  if(crosswordGame===p){
   $('modernCrosswordAnswer')?.classList.remove('answer-wrong');
   document.querySelectorAll('.tts-grid .answer-wrong').forEach(cell=>cell.classList.remove('answer-wrong'));
  }
  modernSaveCrossword(p);
 },900);
}

function modernCrosswordSpeak(reading){
 if(!crosswordSettings.speak||!('speechSynthesis' in window))return;
 const speech=new SpeechSynthesisUtterance(reading);
 speech.lang='ja-JP';speechSynthesis.cancel();speechSynthesis.speak(speech);
}

async function modernLogCrossword(p){
 if(!p)return;
 const score=p.solvedEntries.filter(Boolean).length;
 if(!p.leaderboardLogged){
  if(!p.leaderboardEligible){
   p.leaderboardLogged=true;
   p.leaderboardStatus='Sesi lama tanpa catatan waktu aktif; tidak masuk ranking.';
  }else{
   const ranking=await window.PanyaLeaderboard.recordScore({
    gameId:'crossword',variant:`${p.level} · ${CROSSWORD_SIZES[p.sizeKey]?.label||'Sedang'}`,
    score,total:p.entries.length,elapsedMs:p.elapsedMs,accuracy:Math.round(score/p.entries.length*100)
   });
   p.leaderboardLogged=ranking.ok;
   p.leaderboardStatus=ranking.ok
    ?ranking.recorded?'Rekor tersimpan.':'Rekor terbaikmu masih tersimpan.'
    :`Rekor ranking gagal disimpan: ${ranking.error}`;
  }
 }
 if(!p.activityLogged){
  const saved=await trackLearningActivity({type:'crossword_completed',title:'Teka-teki silang selesai',
   detail:`${score}/${p.entries.length} kata benar · ${p.level}`,score,total:p.entries.length});
  if(saved)p.activityLogged=true;
 }
 if(p.completed)modernSaveCrossword(p);
 if(crosswordGame===p&&page==='quiz'&&minigameView==='crossword')render();
}

async function modernCheckCrossword(){
 const p=crosswordGame,i=p?.activeEntry,entry=p?.entries[i];
 if(!entry||p.completed||modernCrosswordEntryDone(p,i))return;
 const input=$('modernCrosswordAnswer');
 if(input?.value)p.currentAnswer=modernCrosswordRomajiInput(input.value,true);
 const answer=modernCrosswordRomajiInput(p.currentAnswer,true);
 if(Array.from(answer).length>entry.cells.length){
  modernCrosswordRejectAnswer(p,entry,`Terlalu banyak huruf. Maksimal ${entry.cells.length} kana.`);
  input?.focus();return;
 }
 if(Array.from(answer).length!==entry.cells.length||!modernCrosswordAnswerMatches(answer,entry)){
  modernCrosswordRejectAnswer(p,entry,'Belum tepat. Periksa lagi bacaannya.');
  input?.focus();return;
 }
 p.solvedEntries[i]=true;p.currentAnswer='';p.currentAnswerStatus='';p.message='';
 crosswordCorrectFlash={puzzle:p,entryIndex:i};
 clearTimeout(crosswordCorrectFlashTimer);
 crosswordCorrectFlashTimer=setTimeout(()=>{
  crosswordCorrectFlash=null;
  document.querySelectorAll('.tts-grid .answer-correct').forEach(cell=>cell.classList.remove('answer-correct'));
 },1100);
 modernCrosswordSpeak(entry.answer);
 modernCrosswordNextEntry(p);
 p.completed=p.entries.every((e,n)=>modernCrosswordEntryDone(p,n));
 if(p.completed){
  modernPauseCrossword(p);
  p.leaderboardStatus=p.leaderboardEligible?'Menyimpan rekor…':'Sesi lama tanpa catatan waktu aktif; tidak masuk ranking.';
 }
 modernSaveCrossword(p);
 render();
 if(p.completed)await modernLogCrossword(p);
}

function modernHintCrossword(){
 const p=crosswordGame,entry=p?.entries[p.activeEntry];
 if(!entry||p.completed)return;
 p.message=`Huruf awal: ${entry.answer[0]} · ${entry.answer.length} kana.`;
 render();$('modernCrosswordAnswer')?.focus();
}


document.head.insertAdjacentHTML('beforeend',`<style>
.tts{max-width:1040px;margin:auto;color:var(--ink)}
.tts-top,.tts-clue,.tts-input{display:flex;align-items:center;gap:10px}
.tts button{font:inherit;margin:0;box-shadow:none;cursor:pointer}
.tts-icon{background:transparent;border:0;color:var(--muted);font-size:26px;padding:4px 8px}
.tts-bar{flex:1;height:10px;border-radius:9px;background:var(--line);overflow:hidden}
.tts-bar i{display:block;height:100%;background:var(--accent)}
.tts-clue{background:color-mix(in srgb,var(--card) 82%,var(--soft) 18%);padding:12px;margin:14px 0 0;text-align:center;border:1px solid var(--line);border-radius:14px}
.tts-clue div{flex:1;min-width:0}.tts-clue b{display:block;font-size:24px}.tts-clue small{color:var(--muted);font-size:16px}
.tts-input{background:color-mix(in srgb,var(--card) 82%,var(--soft) 18%);margin:0 0 12px;padding:8px;border:1px solid var(--line);border-top:0;border-radius:0 0 14px 14px}
.tts-input input{flex:1;min-width:0;height:64px;margin:0;text-align:center;font-size:22px;background:color-mix(in srgb,var(--box,var(--card)) 82%,var(--soft) 18%);color:var(--ink);border:1px solid var(--line);border-radius:12px}
.tts-input input.answer-wrong{animation:crossword-wrong-flash 900ms ease-out both}
.tts-hint{width:64px;height:64px;border:0;border-radius:12px;background:color-mix(in srgb,var(--soft) 82%,var(--card) 18%);color:var(--accent);font-size:24px}
.tts-grid{display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));gap:2px;width:min(100%,560px);margin:14px auto;background:color-mix(in srgb,var(--accent) 72%,var(--line) 28%);border:2px solid color-mix(in srgb,var(--accent) 72%,var(--line) 28%);border-radius:14px;overflow:hidden}
.tts .tts-cell{position:relative;aspect-ratio:1;min-width:0;min-height:0;padding:0;border:0;border-radius:0;background:color-mix(in srgb,var(--card) 82%,var(--soft) 18%);color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:min(7.5vw,36px);font-weight:700}
.tts .tts-cell.on{background:color-mix(in srgb,var(--soft) 82%,var(--card) 18%)}
.tts .tts-cell.cur{box-shadow:inset 0 0 0 2px var(--accent)}
.tts .tts-grid button.tts-cell{background:color-mix(in srgb,var(--card) 82%,var(--soft) 18%);color:var(--ink);box-shadow:none}
.tts .tts-grid button.tts-cell.on{background:color-mix(in srgb,var(--soft) 82%,var(--card) 18%)}
.tts .tts-grid button.tts-cell.cur{box-shadow:inset 0 0 0 2px var(--accent)}
.tts .tts-grid button.tts-cell.answer-wrong{border-radius:3px;animation:crossword-wrong-flash 900ms ease-out both}
.tts .tts-grid button.tts-cell.answer-correct{border-radius:3px;animation:crossword-correct-flash 1100ms ease-out both}
@keyframes crossword-wrong-flash{
 0%,35%{border-color:var(--red);box-shadow:inset 0 0 0 2px var(--red),0 0 12px color-mix(in srgb,var(--red) 80%,transparent),inset 0 0 12px color-mix(in srgb,var(--red) 45%,transparent)}
 100%{border-color:transparent;box-shadow:none}
}
@keyframes crossword-correct-flash{
 0%,45%{border-color:var(--green);box-shadow:inset 0 0 0 2px var(--green),0 0 14px color-mix(in srgb,var(--green) 82%,transparent),inset 0 0 14px color-mix(in srgb,var(--green) 45%,transparent)}
 100%{border-color:transparent;box-shadow:none}
}
.tts-cell.void{background:color-mix(in srgb,var(--card) 45%,var(--soft) 55%)}
.tts .tts-q{flex:1;width:100%;border:0;border-radius:0;background:color-mix(in srgb,var(--card) 82%,var(--soft) 18%);color:var(--ink);padding:1px;font-size:clamp(8px,2.7vw,13px);line-height:1;overflow:hidden;overflow-wrap:anywhere}
.tts .tts-q+.tts-q{border-top:1px solid color-mix(in srgb,var(--line) 55%,var(--accent) 45%)}
.tts .tts-q.on{background:color-mix(in srgb,var(--accent) 72%,var(--card) 28%);color:var(--ink)}.tts .tts-q.done{color:var(--muted)}
.tts .tts-grid button.tts-q{background:color-mix(in srgb,var(--card) 82%,var(--soft) 18%);color:var(--ink);border:0;border-radius:0;box-shadow:none}
.tts .tts-grid button.tts-q.on{background:color-mix(in srgb,var(--accent) 72%,var(--card) 28%);color:var(--ink)}
.tts .tts-grid button.tts-q.done{color:var(--muted)}
.tts.crossword-play{max-width:760px;padding:10px clamp(8px,2vw,16px) 18px;border:1px solid color-mix(in srgb,var(--accent) 24%,var(--line));background:color-mix(in srgb,var(--card) 96%,var(--accent) 4%);box-shadow:0 12px 30px color-mix(in srgb,var(--accent) 10%,transparent)}
.tts.crossword-play .tts-top{padding:8px 6px}
.tts.crossword-play .tts-clue{margin:8px 0 0;border-color:color-mix(in srgb,var(--accent) 24%,var(--line));background:color-mix(in srgb,var(--card) 88%,var(--soft) 12%)}
.tts.crossword-play .tts-input{margin:0;padding:8px 0 4px;border:0;background:transparent}
.tts.crossword-play .tts-grid{margin:10px auto 0;box-shadow:0 6px 20px color-mix(in srgb,var(--accent) 10%,transparent)}
.tts.crossword-play .tts-grid button.tts-cell.on{background:color-mix(in srgb,var(--accent) 14%,var(--card));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--accent) 52%,var(--line))}
.tts.crossword-play .tts-grid button.tts-cell.on.cur{box-shadow:inset 0 0 0 2px var(--accent),0 0 8px color-mix(in srgb,var(--accent) 35%,transparent)}
.tts.crossword-play .tts-grid .tts-cell.void{background:#070910}
.tts.crossword-play .tts-grid button.tts-cell.solved{color:color-mix(in srgb,var(--green) 82%,var(--ink) 18%)}
.tts.crossword-play .tts-grid button.tts-q{padding:2px 3px;border-radius:5px;font-weight:650}
.tts.crossword-play .tts-grid button.tts-q.on{background:color-mix(in srgb,var(--accent) 22%,var(--card));color:var(--ink)}
.tts-arrow{position:absolute;display:grid;place-items:center;width:12px;height:12px;color:var(--accent);font-size:11px;font-weight:800;line-height:1;text-shadow:0 0 4px color-mix(in srgb,var(--accent) 38%,transparent);pointer-events:none;z-index:2}
</style>`);

/* ---------- Penyusun grid penuh dengan kotak petunjuk ---------- */
function modernCrosswordFill(words,rows,cols){
 const make=value=>Array.from({length:rows},()=>Array.from({length:cols},value));
 const grid=make(()=>''),used=make(()=>({})),clues=make(()=>[]),stop=make(()=>false);
 const inside=(r,c)=>r>=0&&c>=0&&r<rows&&c<cols;
 const entries=[];
 let crossings=0;
 for(const word of words){
  const length=word.answer.length;
  let best=null;
  for(const direction of ['across','down']){
   const dr=direction==='down'?1:0,dc=1-dr;
   for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    if(!inside(r+dr*(length-1),c+dc*(length-1)))continue;
    const ends=[[r-dr,c-dc],[r+dr*length,c+dc*length]].filter(([y,x])=>inside(y,x));
    if(ends.some(([y,x])=>grid[y][x]))continue;
    let cross=0,ok=true;
    for(let i=0;i<length&&ok;i++){
     const y=r+dr*i,x=c+dc*i;
     if(clues[y][x].length||stop[y][x]||used[y][x][direction]||(grid[y][x]&&grid[y][x]!==word.answer[i]))ok=false;
     else if(grid[y][x])cross++;
    }
    if(!ok||cross===length||(entries.length>0&&cross===0))continue;
    const spots=direction==='across'?[[r,c-1,0],[r-1,c,1]]:[[r-1,c,2],[r,c-1,3]];
    for(const [y,x,arrow] of spots){
     if(!inside(y,x)||grid[y][x]||clues[y][x].length>1)continue;
     const centerDistance=Math.abs(r+dr*(length-1)/2-(rows-1)/2)+Math.abs(c+dc*(length-1)/2-(cols-1)/2);
     const addedCells=length-cross+(clues[y][x].length?0:1);
     const score=addedCells*100+cross*10+(arrow%2?0:2)+(entries.length===0?-centerDistance:0)+Math.random();
     if(!best||score>best.score)best={score,direction,r,c,dr,dc,y,x,arrow,ends,cross};
    }
   }
  }
  if(!best)continue;
  const {direction,r,c,dr,dc,y,x,arrow,ends}=best;
  const cells=[];
  for(let i=0;i<length;i++){
   const row=r+dr*i,col=c+dc*i;
   grid[row][col]=word.answer[i];
   used[row][col][direction]=true;
   cells.push({row,col});
  }
  ends.forEach(([row,col])=>{stop[row][col]=true});
  crossings+=best.cross;
  clues[y][x].push({index:entries.length,arrow});
  entries.push({...word,direction,row:r,col:c,cells,number:entries.length+1});
 }
 const filled=grid.reduce((n,row,r)=>n+row.filter((v,c)=>v||clues[r][c].length).length,0);
 return {grid,clues,entries,filled,crossings};
}

function modernCrosswordYieldToUi(){
 return new Promise(resolve=>{
  if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>resolve());
  else setTimeout(resolve,0);
 });
}

async function modernCreateCrossword(level=crosswordSettings.level,sizeKey=crosswordSettings.size,onProgress=()=>{},isCancelled=()=>false){
 const size=CROSSWORD_SIZES[sizeKey]||CROSSWORD_SIZES.medium;
 const rows=Math.max(size.rows,size.cols),cols=Math.min(size.rows,size.cols); // potret
 const bank=modernCrosswordWordBank(level,sizeKey,true,true).filter(w=>w.answer.length<cols);
 let attemptLimit={small:600,medium:300,large:180,full:100}[sizeKey]||300;
 const estimatedAttempts=sizeKey==='small'?1200:attemptLimit;
 const maxVoidCells=Math.max(3,Math.ceil(rows*cols*.05));
 let best=null;
 let lastProgress=0;
 for(let attempt=0;attempt<attemptLimit;attempt++){
  const candidates=shuffle([...bank]).slice(0,280).sort((a,b)=>b.answer.length-a.answer.length);
  const result=modernCrosswordFill(candidates,rows,cols);
  if(!best){best=result;continue}
  const resultWithinTarget=rows*cols-result.filled<=maxVoidCells;
  const bestWithinTarget=best&&rows*cols-best.filled<=maxVoidCells;
  const betterTarget=resultWithinTarget&&!bestWithinTarget;
  const sameTarget=resultWithinTarget===bestWithinTarget;
  const betterTargetLayout=resultWithinTarget&&sameTarget&&(
   result.entries.length>best.entries.length||
   (result.entries.length===best.entries.length&&result.filled>best.filled)||
   (result.entries.length===best.entries.length&&result.filled===best.filled&&result.crossings>best.crossings)
  );
  const betterFallback=!resultWithinTarget&&!bestWithinTarget&&(
   result.filled>best.filled||
   (result.filled===best.filled&&result.entries.length>best.entries.length)||
   (result.filled===best.filled&&result.entries.length===best.entries.length&&result.crossings>best.crossings)
  );
  if(betterTarget||betterTargetLayout||betterFallback)best=result;
  if(sizeKey==='small'&&attempt===attemptLimit-1&&rows*cols-best.filled>maxVoidCells)attemptLimit+=600;
  if((attempt+1)%8===0){
   const progress=Math.min(90,Math.floor((attempt+1)/estimatedAttempts*90));
   if(progress>=lastProgress+5){lastProgress=progress;onProgress(progress)}
   await modernCrosswordYieldToUi();
   if(isCancelled())return null;
  }
 }
 if(isCancelled())return null;
 onProgress(90);
 if(!best||best.entries.length<3)return null;
 const givenIndex=Math.floor(Math.random()*best.entries.length);
 const givenEntries=best.entries.map((entry,index)=>index===givenIndex);
 const activeEntry=best.entries.findIndex((entry,index)=>!givenEntries[index]);
 return {
  id:`${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
  level,sizeKey,rows,cols,grid:best.grid,clueCells:best.clues,entries:best.entries,givenEntries,
  numbers:{},layoutVersion:3,mixedLevels:false,activeEntry:activeEntry<0?givenIndex:activeEntry,currentAnswer:'',currentAnswerStatus:'',
  solvedEntries:best.entries.map(()=>false),skippedEntries:best.entries.map(()=>false),
  createdAt:Date.now(),completed:false,activityLogged:false,leaderboardLogged:false,leaderboardEligible:true,leaderboardEligible:true,
  elapsedMs:0,activeSince:null,message:'Satu kata awal sudah diisi sebagai pembuka.'
 };
}

async function modernCreateWowPuzzle(level,onProgress=()=>{},isCancelled=()=>false){
 const puzzle=await modernCreateCrossword(level,'small',onProgress,isCancelled);
 if(isCancelled())return null;
 if(!puzzle)return null;
 let compactLayout=null;
 for(const targetCount of [5,4,3]){
  for(let start=0;start<=puzzle.entries.length-targetCount;start++){
   const words=puzzle.entries.slice(start,start+targetCount);
   const maximumCounts=new Map();
   for(const entry of words){
    const counts=new Map();
    for(const letter of Array.from(entry.answer))counts.set(letter,(counts.get(letter)||0)+1);
    for(const [letter,count] of counts)maximumCounts.set(letter,Math.max(maximumCounts.get(letter)||0,count));
   }
   const wheelSize=[...maximumCounts.values()].reduce((total,count)=>total+count,0);
   if(wheelSize>16)continue;
   const layout=modernCrosswordFill(words,puzzle.rows,puzzle.cols);
   if(layout.entries.length<3)continue;
   if(!compactLayout||layout.entries.length>compactLayout.entries.length)compactLayout=layout;
   if(layout.entries.length===targetCount)break;
  }
  if(compactLayout?.entries.length===targetCount)break;
 }
 if(!compactLayout)return null;
 onProgress(94);
 if(isCancelled())return null;
 puzzle.grid=compactLayout.grid;
 puzzle.clueCells=compactLayout.clues;
 puzzle.entries=compactLayout.entries;
 puzzle.givenEntries=puzzle.entries.map(()=>false);
 puzzle.solvedEntries=puzzle.entries.map(()=>false);
 puzzle.skippedEntries=puzzle.entries.map(()=>false);
 puzzle.activeEntry=0;
 puzzle.currentAnswer='';
 puzzle.currentAnswerStatus='';
 puzzle.completed=false;
 puzzle.activityLogged=false;
 puzzle.leaderboardLogged=false;
 puzzle.elapsedMs=0;
 puzzle.activeSince=null;
 puzzle.message='';
 await modernTranslateCrosswordEntries(puzzle);
 if(isCancelled())return null;
 onProgress(100);
 return puzzle;
}

async function modernTranslateCrosswordEntries(puzzle){
 const entries=[...new Map(puzzle.entries
  .filter(entry=>entry.builtin&&entry.sourceClue)
  .map(entry=>[entry.sourceClue,entry])).values()];
 const targetLanguage=window.PanyaI18n?.getLanguage()||'id';
 const request=(puzzle.translationRequest||0)+1;
 puzzle.translationRequest=request;
 puzzle.translationLanguage=targetLanguage;
 entries.forEach(entry=>{entry.clue=entry.sourceClue});
 const intro=puzzle.givenEntries?.some(Boolean)?'Satu kata awal sudah diisi sebagai pembuka.':'';
 if(targetLanguage==='en'){puzzle.message=intro;return}
 try{
  const translated=await window.PanyaI18n.translateBuiltInTexts(entries.map(entry=>entry.sourceClue),'en',targetLanguage);
  if(puzzle.translationRequest!==request||window.PanyaI18n.getLanguage()!==targetLanguage)return;
  entries.forEach((entry,index)=>{entry.clue=translated[index]});
  puzzle.message=intro;
 }catch(error){
  console.warn('Unable to translate built-in crossword clues',error);
  if(puzzle.translationRequest===request&&window.PanyaI18n.getLanguage()===targetLanguage){
   puzzle.message=[intro,'Petunjuk tetap dalam bahasa aslinya karena terjemahan otomatis gagal. Coba lagi nanti.'].filter(Boolean).join(' ');
  }
 }
}

// Puzzle format lama tidak punya kotak petunjuk, jadi tidak ditampilkan lagi.
function modernValidSavedCrossword(p){
 return !!p&&typeof p.id==='string'&&Array.isArray(p.grid)&&Array.isArray(p.clueCells)&&
  Array.isArray(p.entries)&&Array.isArray(p.solvedEntries)&&Array.isArray(p.skippedEntries);
}

/* ---------- Tampilan ---------- */
function modernCrosswordLoadingPage(){
 const progress=Math.max(0,Math.min(100,crosswordGenerationProgress));
 return `<section class="panel minigame-loading-page" role="status" aria-live="polite" aria-busy="true"><span class="minigame-loading-spinner" aria-hidden="true"></span><h2>Menyiapkan teka-teki silang…</h2><p class="muted">${esc(crosswordGenerationMessage)}</p><div class="minigame-loading-track" aria-label="Progres ${progress}%"><span style="width:${progress}%"></span></div><p class="muted small">${progress}%</p><button class="ghost" data-crossword-cancel>Batalkan dan kembali ke opsi</button></section>`;
}

function modernCrosswordPage(){
 if(crosswordGenerationPending)return modernCrosswordLoadingPage();
 if(!crosswordGame)return modernCrosswordSetupPage();
 const p=crosswordGame,targetLanguage=window.PanyaI18n?.getLanguage()||'id';
 if(p.translationLanguage!==targetLanguage&&p.entries.some(entry=>entry.builtin&&entry.sourceClue)){
  const request=++crosswordTranslationRequest;
  crosswordTranslationPending=true;
  p.message='Menerjemahkan petunjuk…';
  modernTranslateCrosswordEntries(p).then(()=>{
   if(request===crosswordTranslationRequest&&crosswordGame===p)modernSaveCrossword(p);
  }).catch(error=>{
   console.error('Unable to refresh crossword clue language',error);
   if(request===crosswordTranslationRequest&&crosswordGame===p)p.message='Petunjuk gagal diterjemahkan. Periksa koneksi internet.';
  }).finally(()=>{
   if(request!==crosswordTranslationRequest)return;
   crosswordTranslationPending=false;
   if(crosswordGame===p)render();
  });
  return '<div class="panel" role="status">Menyiapkan bahasa petunjuk…</div>';
 }
 const active=p.entries[p.activeEntry];
 const done=p.entries.filter((e,i)=>modernCrosswordEntryDone(p,i)).length;
 const shown=new Set();
 p.entries.forEach((e,i)=>{if(modernCrosswordEntryDone(p,i))e.cells.forEach(c=>shown.add(`${c.row},${c.col}`))});
 const selected=new Set(p.completed?[]:active.cells.map(c=>`${c.row},${c.col}`));
 const draft=Array.from(modernCrosswordRomajiInput(p.currentAnswer||'',true));
 const firstEmpty=[...selected].find(key=>!shown.has(key));
 const arrowGlyphs=['→','→','↓','↓'];
 const arrowsByCell=new Map();
 p.clueCells.forEach(row=>row.forEach(list=>list.forEach(({index,arrow},slot)=>{
  const start=p.entries[index]?.cells?.[0];
  if(!start)return;
  const key=`${start.row},${start.col}`;
  const marks=arrowsByCell.get(key)||[];
  marks.push({arrow,slot,total:list.length});
  arrowsByCell.set(key,marks);
 })));
 const cells=p.grid.map((row,r)=>row.map((letter,c)=>{
  const key=`${r},${c}`;
  if(p.clueCells[r][c].length)return `<div class="tts-cell">${p.clueCells[r][c].map(({index})=>{
   const entry=p.entries[index],state=modernCrosswordEntryDone(p,index)?'done':index===p.activeEntry?'on':'';
   const directionLabel=entry.direction==='across'?'Mendatar':'Menurun';
   return `<button type="button" class="tts-q ${state}" data-modern-crossword-entry="${index}" aria-label="${directionLabel}: ${esc(entry.clue)}" ${state==='done'?'disabled':''}>${esc(entry.clue)}</button>`;
  }).join('')}</div>`;
  if(!letter)return '<div class="tts-cell void"></div>';
  const draftIndex=active.cells.findIndex(cell=>cell.row===r&&cell.col===c);
  const visibleLetter=shown.has(key)?letter:draftIndex>=0?(draft[draftIndex]||''):'';
  const flashEntry=crosswordCorrectFlash?.puzzle===p?p.entries[crosswordCorrectFlash.entryIndex]:null;
  const flashing=flashEntry?.cells.some(cell=>cell.row===r&&cell.col===c);
  const answerState=flashing?' answer-correct':selected.has(key)&&p.currentAnswerStatus==='wrong'?' answer-wrong':'';
  const solved=p.entries.some((entry,index)=>modernCrosswordEntryDone(p,index)&&entry.cells.some(cell=>cell.row===r&&cell.col===c));
  const arrows=(arrowsByCell.get(key)||[]).map(mark=>{
   let position;
   if(mark.arrow===1||mark.arrow===2){
    const sameSide=(arrowsByCell.get(key)||[]).filter(item=>item.arrow===1||item.arrow===2);
    const x=sameSide.length>1?(sameSide.indexOf(mark)===0?24:74):50;
    position=`top:3%;left:${x}%;transform:translateX(-50%)`;
   }else{
    const y=mark.total>1?(mark.slot?75:25):50;
    position=`left:3%;top:${y}%;transform:translateY(-50%)`;
   }
   return `<span class="tts-arrow" style="${position}" aria-hidden="true">${arrowGlyphs[mark.arrow]||'→'}</span>`;
  }).join('');
  return `<button type="button" class="tts-cell${selected.has(key)?' on':''}${key===firstEmpty?' cur':''}${solved?' solved':''}${answerState}" data-modern-crossword-cell="${key}">${arrows}<span data-crossword-draft="${key}">${esc(visibleLetter)}</span></button>`;
 }).join('')).join('');
 return `<div class="tts panel crossword-play">
  <div class="tts-top"><button class="tts-icon crossword-back" data-crossword-back aria-label="Kembali ke opsi teka-teki silang">← Opsi Silang</button>
   <div class="tts-bar"><i style="width:${done/p.entries.length*100}%"></i></div>
   <span>${done}/${p.entries.length}</span></div>
  ${p.completed?`<div class="tts-clue"><div><b>🎉 Puzzle selesai!</b></div></div>
   ${p.leaderboardStatus?`<p class="muted small" role="status">${esc(p.leaderboardStatus)}</p>`:''}
   <div class="actions"><button data-crossword-new>Mulai puzzle baru</button><button class="secondary" data-game-ranking="crossword" data-game-variant="${esc(`${p.level} · ${CROSSWORD_SIZES[p.sizeKey]?.label||'Sedang'}`)}" ${p.leaderboardStatus==='Menyimpan rekor…'?'disabled':''}>🏆 Lihat ranking</button>${!p.activityLogged||!p.leaderboardLogged?'<button class="secondary" data-crossword-retry-log>Coba simpan hasil</button>':''}</div>`:
  `<div class="tts-clue"><button class="tts-icon" data-tts-nav="-1" aria-label="Sebelumnya">‹</button>
    <div><b>${esc(active.clue)}</b><small>${active.direction==='across'?'→':'↓'} ${active.answer.length} kana · ${active.cells.length} kotak</small></div>
    <button class="tts-icon" data-tts-nav="1" aria-label="Berikutnya">›</button></div>
   <div class="tts-input"><input id="modernCrosswordAnswer" class="${p.currentAnswerStatus==='wrong'?'answer-wrong':''}" value="${esc(p.currentAnswer||'')}" placeholder="Romaji atau kana" autocomplete="off" autocapitalize="off" spellcheck="false">
    <button class="tts-hint" id="modernCrosswordHint" aria-label="Petunjuk">💡</button></div>`}
  <p class="muted small" role="status">${esc(p.message||'')}</p>
  <div class="tts-grid" style="--c:${p.cols}">${cells}</div>
 </div>`;
}

// Jawaban yang sudah benar langsung diterima (tanpa tombol Periksa).
function modernCrosswordUpdateAnswerInput(input,finalize=false){
 if(!crosswordGame)return;
 clearTimeout(crosswordWrongFlashTimer);crosswordWrongFlashTimer=null;
 const pendingRomaji=modernCrosswordHasPendingRomaji(input.value);
 const value=modernCrosswordRomajiInput(input.value,finalize);
 if(value!==input.value)input.value=value;
 crosswordGame.currentAnswer=value;
 const entry=crosswordGame.entries[crosswordGame.activeEntry];
 const draft=Array.from(modernCrosswordRomajiInput(value,true));
 if(entry&&draft.length>entry.answer.length&&!pendingRomaji){
  modernCrosswordRejectAnswer(crosswordGame,entry,`Terlalu banyak huruf. Maksimal ${entry.answer.length} kana.`);
  return;
 }
 if(entry&&draft.length===entry.answer.length&&!pendingRomaji&&!modernCrosswordAnswerMatches(value,entry)){
  modernCrosswordRejectAnswer(crosswordGame,entry,'Belum tepat. Periksa lagi bacaannya.');
  return;
 }
 crosswordGame.currentAnswerStatus='';crosswordGame.message='';
 input.classList.remove('answer-wrong');
 const status=document.querySelector('.crossword-play [role="status"]');
 if(status)status.textContent=crosswordGame.message||'';
 document.querySelectorAll('.tts-grid .answer-wrong').forEach(cell=>cell.classList.remove('answer-wrong'));
 entry?.cells.forEach((cell,index)=>{
  const key=`${cell.row},${cell.col}`;
  const target=document.querySelector(`[data-crossword-draft="${key}"]`);
  if(!target)return;
  const solved=crosswordGame.entries.some((other,i)=>modernCrosswordEntryDone(crosswordGame,i)&&other.cells.some(otherCell=>otherCell.row===cell.row&&otherCell.col===cell.col));
  target.textContent=solved?crosswordGame.grid[cell.row][cell.col]:(draft[index]||'');
 });
 modernSaveCrossword(crosswordGame);
 if(!finalize&&entry&&modernCrosswordAnswerMatches(modernCrosswordRomajiInput(value,true),entry)){
  modernCheckCrossword().then(()=>$('modernCrosswordAnswer')?.focus());
 }
}

document.addEventListener('click',event=>{
 const button=event.target.closest('[data-tts-nav]'),p=crosswordGame;
 if(!button||!p)return;
 const step=Number(button.dataset.ttsNav),total=p.entries.length;
 for(let i=1;i<=total;i++){
  const index=(p.activeEntry+step*i+total*i)%total;
  if(!modernCrosswordEntryDone(p,index)){p.activeEntry=index;break}
 }
 p.currentAnswer='';p.currentAnswerStatus='';p.message='';
 render();
});

function modernBindCrossword(){
 const each=(selector,handler)=>document.querySelectorAll(selector).forEach(el=>el.onclick=()=>handler(el));
 const settings=()=>{modernSaveCrosswordSettings();render()};
 each('[data-crossword-level]',b=>{crosswordSettings.level=b.dataset.crosswordLevel;settings()});
 each('[data-crossword-size]',b=>{crosswordSettings.size=b.dataset.crosswordSize;settings()});
 const speak=document.querySelector('[data-crossword-speak]');
 if(speak)speak.onchange=()=>{crosswordSettings.speak=speak.checked;settings()};
 each('[data-crossword-new]',button=>{
  if(crosswordTranslationPending||crosswordGenerationPending)return;
  const request=++crosswordGenerationRequest;
  crosswordGenerationPending=true;
  crosswordGenerationProgress=0;
  crosswordGenerationMessage='Menyusun papan teka-teki silang…';
  crosswordError='';
  render();
  (async()=>{
   const puzzle=await modernCreateCrossword(
    crosswordSettings.level,
    crosswordSettings.size,
    progress=>{
     if(request!==crosswordGenerationRequest)return;
     crosswordGenerationProgress=progress;
     if(progress>=90)crosswordGenerationMessage='Menyiapkan petunjuk…';
     render();
    },
    ()=>request!==crosswordGenerationRequest
   );
   if(request!==crosswordGenerationRequest)return;
   if(!puzzle){
    crosswordError='Belum berhasil membuat puzzle. Coba ukuran atau level lain.';
    if(crosswordGame)crosswordGame.message=crosswordError;
    return;
   }
   crosswordGenerationProgress=95;
   crosswordGenerationMessage='Menerjemahkan petunjuk…';
   render();
   await modernTranslateCrosswordEntries(puzzle);
   if(request!==crosswordGenerationRequest)return;
   puzzle.activeSince=Date.now();
   crosswordGame=puzzle;
   modernSaveCrossword(puzzle);
  })().catch(error=>{
   console.error('Unable to prepare crossword clues',error);
   if(request===crosswordGenerationRequest){
    crosswordError='Petunjuk tidak dapat disiapkan. Coba buat puzzle lagi.';
    if(crosswordGame)crosswordGame.message=crosswordError;
   }
  }).finally(()=>{
   if(request!==crosswordGenerationRequest)return;
   crosswordGenerationPending=false;
   crosswordGenerationProgress=0;
   crosswordGenerationMessage='Menyusun papan teka-teki silang…';
   render();
  });
 });
 each('[data-crossword-cancel]',()=>{
  crosswordGenerationRequest++;
  crosswordTranslationRequest++;
  crosswordGenerationPending=false;
  crosswordTranslationPending=false;
  crosswordGenerationProgress=0;
  crosswordError='';
  crosswordGame=null;
  render();
 });
 each('[data-crossword-resume]',b=>{
  crosswordGame=modernReadSavedCrosswords().find(p=>p.id===b.dataset.crosswordResume)||null;
  const puzzle=crosswordGame;
  if(puzzle?.entries.some(entry=>entry.builtin&&entry.sourceClue)){
   const request=++crosswordTranslationRequest;
   crosswordTranslationPending=true;
   puzzle.message='Menerjemahkan petunjuk…';
   render();
   modernTranslateCrosswordEntries(puzzle).then(()=>{
    if(request===crosswordTranslationRequest){
     puzzle.activeSince=Date.now();
     modernSaveCrossword(puzzle);
    }
   }).catch(error=>{
    console.warn('Unable to translate saved crossword clues',error);
    if(request===crosswordTranslationRequest)puzzle.message='Petunjuk gagal diterjemahkan. Periksa koneksi internet.';
   }).finally(()=>{
    if(request!==crosswordTranslationRequest)return;
    crosswordTranslationPending=false;
    render();
   });
   return;
  }
  if(puzzle)puzzle.activeSince=Date.now();
  render();
 });
 each('[data-crossword-delete]',b=>{
  modernWriteCrosswords(modernReadSavedCrosswords().filter(p=>p.id!==b.dataset.crosswordDelete));
  render();
 });
 const pick=index=>{
  crosswordGame.activeEntry=index;crosswordGame.currentAnswer='';crosswordGame.currentAnswerStatus='';crosswordGame.message='';
  render();$('modernCrosswordAnswer')?.focus();
 };
 each('[data-modern-crossword-entry]',b=>pick(Number(b.dataset.modernCrosswordEntry)));
 each('[data-modern-crossword-cell]',b=>{
  const [r,c]=b.dataset.modernCrosswordCell.split(',').map(Number),p=crosswordGame;
  const open=p.entries.map((e,i)=>e.cells.some(x=>x.row===r&&x.col===c)&&!modernCrosswordEntryDone(p,i)?i:-1).filter(i=>i>=0);
  if(open.length)pick(open[(open.indexOf(p.activeEntry)+1)%open.length]);
 });
 const answer=$('modernCrosswordAnswer');
 if(answer){
  let composing=false;
  answer.oncompositionstart=()=>{composing=true};
  answer.oncompositionend=()=>{composing=false;modernCrosswordUpdateAnswerInput(answer)};
  answer.oninput=event=>{if(!composing&&!event.isComposing)modernCrosswordUpdateAnswerInput(answer)};
  answer.onkeydown=event=>{
   if(event.key!=='Enter'||composing||event.isComposing||event.keyCode===229)return;
   event.preventDefault();event.stopPropagation();modernCheckCrossword();
  };
 }
 if($('modernCrosswordHint'))$('modernCrosswordHint').onclick=modernHintCrossword;
 each('[data-crossword-back]',()=>{
  if(crosswordGame&&!crosswordGame.completed){
   modernPauseCrossword(crosswordGame);
   modernSaveCrossword(crosswordGame);
  }
  crosswordGame=null;minigameView='crossword';render();
 });
 each('[data-crossword-retry-log]',()=>modernLogCrossword(crosswordGame));
}

window.PanyaMiniGames=window.PanyaMiniGames||{};
window.PanyaMiniGames.crossword={
 page:modernCrosswordPage,
 bind:modernBindCrossword,
 createWowPuzzle:modernCreateWowPuzzle,
 beforeExit:()=>{
  crosswordGenerationRequest++;
  crosswordTranslationRequest++;
  crosswordGenerationPending=false;
  crosswordTranslationPending=false;
  crosswordGenerationProgress=0;
  if(crosswordGame&&!crosswordGame.completed){
   modernPauseCrossword(crosswordGame);
   modernSaveCrossword(crosswordGame);
  }
 }
};
})();
