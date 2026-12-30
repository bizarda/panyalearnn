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
  return saved.filter(modernValidSavedCrossword).filter(p=>!p.completed).slice(0,CROSSWORD_MAX_SAVED);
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
 if(!puzzle.completed)list.unshift(puzzle);
 return modernWriteCrosswords(list);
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
 return `<div class="panel crossword-setup">
  <div class="row wraprow"><button class="ghost" data-minigame-hub>← Minigame</button><span class="badge">🧩 Teka-teki silang</span></div>
  <section class="crossword-settings-card">
   <h3>Tingkat</h3>
   <div class="crossword-choice-row">${CROSSWORD_LEVELS.map(level=>`<button class="${level===crosswordSettings.level?'':'secondary'}" data-crossword-level="${level}">${level}</button>`).join('')}</div>
   <h3>Ukuran kotak</h3>
   <div class="crossword-size-options">${Object.entries(CROSSWORD_SIZES).map(([key,o])=>`<button class="crossword-size-option ${key===crosswordSettings.size?'selected':''}" data-crossword-size="${key}"><b>${o.label}</b><span>${Math.min(o.rows,o.cols)} × ${Math.max(o.rows,o.cols)}</span></button>`).join('')}</div>
   <label class="crossword-speak-setting"><span>🔊 Ucapkan kata setelah terjawab</span><input type="checkbox" data-crossword-speak ${crosswordSettings.speak?'checked':''}></label>
  </section>
  ${crosswordStorageError?`<p class="notice">${esc(crosswordStorageError)}</p>`:''}
  ${crosswordError?`<p class="notice">${esc(crosswordError)}</p>`:''}
  <div class="crossword-start-row"><span class="badge">${count} kosakata cocok</span><button data-crossword-new ${saved.length>=CROSSWORD_MAX_SAVED||count<3||crosswordTranslationPending?'disabled':''}>${crosswordTranslationPending?'Menerjemahkan petunjuk…':'Buat teka-teki'}</button></div>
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

function modernCrosswordSpeak(reading){
 if(!crosswordSettings.speak||!('speechSynthesis' in window))return;
 const speech=new SpeechSynthesisUtterance(reading);
 speech.lang='ja-JP';speechSynthesis.cancel();speechSynthesis.speak(speech);
}

async function modernLogCrossword(p){
 if(p.activityLogged)return;
 const score=p.solvedEntries.filter(Boolean).length;
 const saved=await trackLearningActivity({type:'crossword_completed',title:'Teka-teki silang selesai',
  detail:`${score}/${p.entries.length} kata benar · ${p.level}`,score,total:p.entries.length});
 if(saved){p.activityLogged=true;modernSaveCrossword(p)}
 if(crosswordGame===p&&page==='quiz'&&minigameView==='crossword')render();
}

async function modernCheckCrossword(){
 const p=crosswordGame,i=p?.activeEntry,entry=p?.entries[i];
 if(!entry||p.completed||modernCrosswordEntryDone(p,i))return;
 const input=$('modernCrosswordAnswer');
 if(input?.value)p.currentAnswer=modernCrosswordRomajiInput(input.value,true);
 if(!modernCrosswordAnswerMatches(p.currentAnswer,entry)){
  p.message='Belum tepat. Periksa lagi bacaannya.';
  render();$('modernCrosswordAnswer')?.focus();return;
 }
 p.solvedEntries[i]=true;p.currentAnswer='';p.message='Benar!';
 modernCrosswordSpeak(entry.answer);
 modernCrosswordNextEntry(p);
 p.completed=p.entries.every((e,n)=>modernCrosswordEntryDone(p,n));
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
.tts-hint{width:64px;height:64px;border:0;border-radius:12px;background:color-mix(in srgb,var(--soft) 82%,var(--card) 18%);color:var(--accent);font-size:24px}
.tts-grid{display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));gap:2px;width:min(100%,560px);margin:14px auto;background:color-mix(in srgb,var(--accent) 72%,var(--line) 28%);border:2px solid color-mix(in srgb,var(--accent) 72%,var(--line) 28%);border-radius:14px;overflow:hidden}
.tts .tts-cell{position:relative;aspect-ratio:1;min-width:0;min-height:0;padding:0;border:0;border-radius:0;background:color-mix(in srgb,var(--card) 82%,var(--soft) 18%);color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:min(7.5vw,36px);font-weight:700}
.tts .tts-cell.on{background:color-mix(in srgb,var(--soft) 82%,var(--card) 18%)}
.tts .tts-cell.cur{box-shadow:inset 0 0 0 2px var(--accent)}
.tts .tts-grid button.tts-cell{background:color-mix(in srgb,var(--card) 82%,var(--soft) 18%);color:var(--ink);box-shadow:none}
.tts .tts-grid button.tts-cell.on{background:color-mix(in srgb,var(--soft) 82%,var(--card) 18%)}
.tts .tts-grid button.tts-cell.cur{box-shadow:inset 0 0 0 2px var(--accent)}
.tts-cell.void{background:color-mix(in srgb,var(--card) 45%,var(--soft) 55%)}
.tts .tts-q{flex:1;width:100%;border:0;border-radius:0;background:color-mix(in srgb,var(--card) 82%,var(--soft) 18%);color:var(--ink);padding:1px;font-size:clamp(8px,2.7vw,13px);line-height:1;overflow:hidden;overflow-wrap:anywhere}
.tts .tts-q+.tts-q{border-top:1px solid color-mix(in srgb,var(--line) 55%,var(--accent) 45%)}
.tts .tts-q.on{background:color-mix(in srgb,var(--accent) 72%,var(--card) 28%);color:var(--ink)}.tts .tts-q.done{color:var(--muted)}
.tts .tts-grid button.tts-q{background:color-mix(in srgb,var(--card) 82%,var(--soft) 18%);color:var(--ink);border:0;border-radius:0;box-shadow:none}
.tts .tts-grid button.tts-q.on{background:color-mix(in srgb,var(--accent) 72%,var(--card) 28%);color:var(--ink)}
.tts .tts-grid button.tts-q.done{color:var(--muted)}
.tts-ar{position:absolute;color:var(--accent);font-size:12px;line-height:1;pointer-events:none;font-style:normal;z-index:1}
.tts-ar.a0{left:1px;top:42%}.tts-ar.a1{left:14%;top:2px}.tts-ar.a2{left:56%;top:2px}.tts-ar.a3{left:1px;top:62%}
</style>`);

/* ---------- Penyusun grid penuh dengan kotak petunjuk ---------- */
function modernCrosswordFill(words,rows,cols){
 const make=value=>Array.from({length:rows},()=>Array.from({length:cols},value));
 const grid=make(()=>''),used=make(()=>({})),clues=make(()=>[]),stop=make(()=>false);
 const inside=(r,c)=>r>=0&&c>=0&&r<rows&&c<cols;
 const entries=[];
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
    if(!ok||cross===length)continue;
    const spots=direction==='across'?[[r,c-1,0],[r-1,c,1]]:[[r-1,c,2],[r,c-1,3]];
    for(const [y,x,arrow] of spots){
     if(!inside(y,x)||grid[y][x]||clues[y][x].length>1)continue;
     const score=cross*10+(clues[y][x].length?3:0)+(arrow%2?0:2)+Math.random();
     if(!best||score>best.score)best={score,direction,r,c,dr,dc,y,x,arrow,ends};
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
  clues[y][x].push({index:entries.length,arrow});
  entries.push({...word,direction,row:r,col:c,cells,number:entries.length+1});
 }
 const filled=grid.reduce((n,row,r)=>n+row.filter((v,c)=>v||clues[r][c].length).length,0);
 return {grid,clues,entries,filled};
}

function modernCreateCrossword(level=crosswordSettings.level,sizeKey=crosswordSettings.size){
 const size=CROSSWORD_SIZES[sizeKey]||CROSSWORD_SIZES.medium;
 const rows=Math.max(size.rows,size.cols),cols=Math.min(size.rows,size.cols); // potret
 const bank=modernCrosswordWordBank(level,sizeKey,true,true).filter(w=>w.answer.length<cols);
 let best=null;
 for(let attempt=0;attempt<40;attempt++){
  const result=modernCrosswordFill(shuffle([...bank]).slice(0,280),rows,cols);
  if(!best||result.entries.length>best.entries.length||
   (result.entries.length===best.entries.length&&result.filled>best.filled))best=result;
 }
 if(!best||best.entries.length<3)return null;
 const givenIndex=Math.floor(Math.random()*best.entries.length);
 const givenEntries=best.entries.map((entry,index)=>index===givenIndex);
 const activeEntry=best.entries.findIndex((entry,index)=>!givenEntries[index]);
 return {
  id:`${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
  level,sizeKey,rows,cols,grid:best.grid,clueCells:best.clues,entries:best.entries,givenEntries,
  numbers:{},layoutVersion:3,mixedLevels:false,activeEntry:activeEntry<0?givenIndex:activeEntry,currentAnswer:'',
  solvedEntries:best.entries.map(()=>false),skippedEntries:best.entries.map(()=>false),
  createdAt:Date.now(),completed:false,activityLogged:false,message:'Satu kata awal sudah diisi sebagai pembuka.'
 };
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
function modernCrosswordPage(){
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
 const firstEmpty=[...selected].find(key=>!shown.has(key));
 const arrows=['▶','↳','▼','↴'];
 const cells=p.grid.map((row,r)=>row.map((letter,c)=>{
  const key=`${r},${c}`;
  if(p.clueCells[r][c].length)return `<div class="tts-cell">${p.clueCells[r][c].map(({index})=>{
   const state=modernCrosswordEntryDone(p,index)?'done':index===p.activeEntry?'on':'';
   return `<button type="button" class="tts-q ${state}" data-modern-crossword-entry="${index}" ${state==='done'?'disabled':''}>${esc(p.entries[index].clue)}</button>`;
  }).join('')}</div>`;
  if(!letter)return '<div class="tts-cell void"></div>';
  // Panah digambar di kotak huruf pertama, dekat petunjuknya.
  const marks=p.clueCells.flatMap((line,y)=>line.flatMap((list,x)=>list.filter(({index})=>{
   const e=p.entries[index];return e.row===r&&e.col===c;
  }))).map(({arrow})=>`<i class="tts-ar a${arrow}">${arrows[arrow]}</i>`).join('');
  return `<button type="button" class="tts-cell${selected.has(key)?' on':''}${key===firstEmpty?' cur':''}" data-modern-crossword-cell="${key}">${marks}${shown.has(key)?esc(letter):''}</button>`;
 }).join('')).join('');
 return `<div class="tts panel crossword-play">
  <div class="tts-top"><button class="tts-icon" data-crossword-back aria-label="Kembali">←</button>
   <div class="tts-bar"><i style="width:${done/p.entries.length*100}%"></i></div>
   <span>${done}/${p.entries.length}</span><button class="tts-icon" data-crossword-back aria-label="Daftar puzzle">▦</button></div>
  ${p.completed?`<div class="tts-clue"><div><b>🎉 Puzzle selesai!</b></div></div>
   <div class="actions"><button data-crossword-new>Mulai puzzle baru</button>${p.activityLogged?'':'<button data-crossword-retry-log>Coba simpan ke Profil</button>'}</div>`:
  `<div class="tts-clue"><button class="tts-icon" data-tts-nav="-1" aria-label="Sebelumnya">‹</button>
    <div><b>${esc(active.clue)}</b><small>${active.direction==='across'?'→':'↓'} ${active.answer.length} kana</small></div>
    <button class="tts-icon" data-tts-nav="1" aria-label="Berikutnya">›</button></div>
   <div class="tts-input"><input id="modernCrosswordAnswer" value="${esc(p.currentAnswer||'')}" placeholder="Romaji atau kana" autocomplete="off" autocapitalize="off" spellcheck="false">
    <button class="tts-hint" id="modernCrosswordHint" aria-label="Petunjuk">💡</button></div>`}
  <p class="muted small" role="status">${esc(p.message||'')}</p>
  <div class="tts-grid" style="--c:${p.cols}">${cells}</div>
 </div>`;
}

// Jawaban yang sudah benar langsung diterima (tanpa tombol Periksa).
function modernCrosswordUpdateAnswerInput(input,finalize=false){
 if(!crosswordGame)return;
 const value=modernCrosswordRomajiInput(input.value,finalize);
 if(value!==input.value)input.value=value;
 crosswordGame.currentAnswer=value;
 modernSaveCrossword(crosswordGame);
 const entry=crosswordGame.entries[crosswordGame.activeEntry];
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
 p.currentAnswer='';p.message='';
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
  if(crosswordTranslationPending)return;
  const puzzle=modernCreateCrossword(crosswordSettings.level,crosswordSettings.size);
  if(!puzzle){crosswordError='Belum berhasil membuat puzzle. Coba ukuran atau level lain.';render();return}
  const request=++crosswordTranslationRequest;
  crosswordTranslationPending=true;
  crosswordError='';
  button.disabled=true;
  button.textContent='Menerjemahkan petunjuk…';
  document.querySelectorAll('[data-crossword-level],[data-crossword-size],[data-crossword-speak]').forEach(control=>control.disabled=true);
  modernTranslateCrosswordEntries(puzzle).then(()=>{
   if(request!==crosswordTranslationRequest)return;
   crosswordGame=puzzle;
   modernSaveCrossword(puzzle);
  }).catch(error=>{
   console.error('Unable to prepare crossword clues',error);
   if(request===crosswordTranslationRequest)crosswordError='Petunjuk tidak dapat disiapkan. Coba buat puzzle lagi.';
  }).finally(()=>{
   if(request!==crosswordTranslationRequest)return;
   crosswordTranslationPending=false;
   render();
  });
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
    if(request===crosswordTranslationRequest)modernSaveCrossword(puzzle);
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
  render();
 });
 each('[data-crossword-delete]',b=>{
  modernWriteCrosswords(modernReadSavedCrosswords().filter(p=>p.id!==b.dataset.crosswordDelete));
  render();
 });
 const pick=index=>{
  crosswordGame.activeEntry=index;crosswordGame.currentAnswer='';crosswordGame.message='';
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
  answer.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();modernCheckCrossword()}};
 }
 if($('modernCrosswordHint'))$('modernCrosswordHint').onclick=modernHintCrossword;
 each('[data-crossword-back]',()=>{
  if(crosswordGame&&!crosswordGame.completed)modernSaveCrossword(crosswordGame);
  crosswordGame=null;minigameView='crossword';render();
 });
 each('[data-crossword-retry-log]',()=>modernLogCrossword(crosswordGame));
}

window.PanyaMiniGames=window.PanyaMiniGames||{};
window.PanyaMiniGames.crossword={
 page:modernCrosswordPage,
 bind:modernBindCrossword,
 beforeExit:()=>{
  crosswordTranslationRequest++;
  crosswordTranslationPending=false;
  if(crosswordGame&&!crosswordGame.completed)modernSaveCrossword(crosswordGame);
 }
};
})();
