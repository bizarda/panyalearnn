const CONJUGATION_VERBS=[
 {japanese:'見せる',reading:'みせる',meaning:'memperlihatkan',type:'ichidan'},
 {japanese:'食べる',reading:'たべる',meaning:'makan',type:'ichidan'},
 {japanese:'見る',reading:'みる',meaning:'melihat',type:'ichidan'},
 {japanese:'起きる',reading:'おきる',meaning:'bangun',type:'ichidan'},
 {japanese:'寝る',reading:'ねる',meaning:'tidur',type:'ichidan'},
 {japanese:'教える',reading:'おしえる',meaning:'mengajar; memberi tahu',type:'ichidan'},
 {japanese:'開ける',reading:'あける',meaning:'membuka',type:'ichidan'},
 {japanese:'閉める',reading:'しめる',meaning:'menutup',type:'ichidan'},
 {japanese:'忘れる',reading:'わすれる',meaning:'lupa',type:'ichidan'},
 {japanese:'借りる',reading:'かりる',meaning:'meminjam',type:'ichidan'},
 {japanese:'出る',reading:'でる',meaning:'keluar',type:'ichidan'},
 {japanese:'書く',reading:'かく',meaning:'menulis',type:'godan'},
 {japanese:'聞く',reading:'きく',meaning:'mendengar; bertanya',type:'godan'},
 {japanese:'話す',reading:'はなす',meaning:'berbicara',type:'godan'},
 {japanese:'待つ',reading:'まつ',meaning:'menunggu',type:'godan'},
 {japanese:'飲む',reading:'のむ',meaning:'minum',type:'godan'},
 {japanese:'読む',reading:'よむ',meaning:'membaca',type:'godan'},
 {japanese:'遊ぶ',reading:'あそぶ',meaning:'bermain',type:'godan'},
 {japanese:'帰る',reading:'かえる',meaning:'pulang',type:'godan'},
 {japanese:'走る',reading:'はしる',meaning:'berlari',type:'godan'},
 {japanese:'買う',reading:'かう',meaning:'membeli',type:'godan'},
 {japanese:'会う',reading:'あう',meaning:'bertemu',type:'godan'},
 {japanese:'使う',reading:'つかう',meaning:'menggunakan',type:'godan'},
 {japanese:'持つ',reading:'もつ',meaning:'membawa; memiliki',type:'godan'},
 {japanese:'死ぬ',reading:'しぬ',meaning:'meninggal',type:'godan'},
 {japanese:'行く',reading:'いく',meaning:'pergi',type:'godan'},
 {japanese:'する',reading:'する',meaning:'melakukan',type:'irregular'},
 {japanese:'来る',reading:'くる',meaning:'datang',type:'irregular'}
];
const CONJUGATION_FORMS=[
 {id:'negative',label:'Negatif'},
 {id:'past',label:'Masa lalu'},
 {id:'negativePast',label:'Negatif + Masa lalu'},
 {id:'te',label:'Bentuk て'}
];
const CONJUGATION_NEGATIVE_ENDINGS={う:'わ',く:'か',ぐ:'が',す:'さ',つ:'た',ぬ:'な',ぶ:'ば',む:'ま',る:'ら'};
const CONJUGATION_PAST_ENDINGS={う:'った',つ:'った',る:'った',む:'んだ',ぶ:'んだ',ぬ:'んだ',く:'いた',ぐ:'いだ',す:'した'};
const CONJUGATION_TE_ENDINGS={う:'って',つ:'って',る:'って',む:'んで',ぶ:'んで',ぬ:'んで',く:'いて',ぐ:'いで',す:'して'};
const CROSSWORD_LEVELS=['N5','N4','N3','N2','N1'];
const CROSSWORD_SIZES={
 small:{label:'Kecil',rows:6,cols:7},
 medium:{label:'Sedang',rows:7,cols:9},
 large:{label:'Besar',rows:8,cols:10},
 full:{label:'Penuh',rows:12,cols:14}
};
const CROSSWORD_MAX_SAVED=3;
const CROSSWORD_MAX_ENTRIES=23;
const MODERN_ROMAJI_RULES=[...kanjiKanaRomaji.entries()]
 .filter(([kana])=>/^[ぁ-ゖ]+$/.test(kana))
 .map(([kana,romaji])=>({kana,romaji:romaji.toLowerCase()}))
 .sort((a,b)=>b.romaji.length-a.romaji.length);

function modernRomajiToKana(value){
 const input=String(value||'').normalize('NFKC').toLowerCase()
  .replace(/[ā]/g,'aa').replace(/[ī]/g,'ii').replace(/[ū]/g,'uu').replace(/[ē]/g,'ei').replace(/[ō]/g,'ou')
  .replace(/[・.\-'\s]/g,'');
 let kana='',index=0;
 while(index<input.length){
  const letter=input[index],next=input[index+1]||'';
  if(letter===next&&/[bcdfghjklmpqrstvwxyz]/.test(letter)&&letter!=='n'){
   kana+='っ';index++;continue;
  }
  if(letter==='n'&&(!next||(!/[aiueoy]/.test(next)))){
   kana+='ん';index++;continue;
  }
  const match=MODERN_ROMAJI_RULES.find(rule=>input.startsWith(rule.romaji,index));
  if(!match)return '';
  kana+=match.kana;index+=match.romaji.length;
 }
 return kana;
}

function modernMiniGameHub(){
 modernLoadCrosswordSettings();
 const quizCount=playable().length;
 const wordCount=modernCrosswordWordBank(crosswordSettings.level,crosswordSettings.size).length;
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
    <span class="badge">${CONJUGATION_VERBS.length} kata kerja</span>
    <button data-minigame-conjugation>Mulai konjugasi</button>
   </article>
   <article class="minigame-card">
    <span class="minigame-card-icon">🧩</span>
    <h3>Teka-teki silang</h3>
    <p>Isi kotak berpotongan dengan kana atau romaji berdasarkan petunjuk arti.</p>
    <span class="badge">${wordCount} kosakata · ${esc(crosswordSettings.level)}</span>
    <button data-minigame-crossword>Mulai teka-teki silang</button>
   </article>
  </div>
  <p class="muted small minigame-note">Puzzle silang yang belum selesai tersimpan di perangkat ini.</p>
 </div>`;
}

function modernCrosswordLevel(source){
 const explicit=String(source.level||source.jlpt_level||source.jlpt||'');
 const folder=data.folders.find(item=>String(item.id)===String(source.folder_id));
 const label=`${explicit} ${folder?.name||''}`;
 return label.match(/N[1-5]/i)?.[0].toUpperCase()||null;
}

function modernCrosswordWordBank(level,sizeKey){
 const sources=[
  ...(data.vocabulary||[]).map(word=>({...word,clue:word.meaning})),
  ...(data.flashcards||[]).map(card=>({
   japanese:card.front,reading:card.reading,clue:card.back,level:card.level,
   jlpt_level:card.jlpt_level,folder_id:card.folder_id
  }))
 ];
 const seen=new Set(),words=[];
 for(const source of sources){
  const raw=String(source.reading||'').normalize('NFKC').trim();
  const kana=kanaToHiragana(raw).replace(/[・.\-\s]/g,'');
  const answer=/^[\u3041-\u3096ー]+$/.test(kana)?kana:modernRomajiToKana(raw);
  if(!/^[\u3041-\u3096ー]+$/.test(answer)||answer.length<2||seen.has(answer))continue;
  const clue=String(source.clue||'').split(/[;；|]/)[0].trim();
  if(!clue)continue;
  seen.add(answer);
  words.push({
   answer,
   romaji:kanaToRomaji(answer).replace(/'/g,'').toLowerCase(),
   clue,
   level:modernCrosswordLevel(source)
  });
 }
 const hasLevelLabels=words.some(word=>word.level);
 const byLevel=hasLevelLabels&&level?words.filter(word=>!word.level||word.level===level):words;
 const size=CROSSWORD_SIZES[sizeKey]||CROSSWORD_SIZES.medium;
 return byLevel.filter(word=>word.answer.length<=size.cols-2);
}

function modernCrosswordHasLevelLabels(){
 return modernCrosswordWordBank(null,'large').some(word=>word.level);
}

function modernCrosswordStorageKey(){
 return user?.id?`panyalearn:crossword:${user.id}`:null;
}

function modernCrosswordSettingsKey(){
 return user?.id?`panyalearn:crossword-settings:${user.id}`:null;
}

function modernLoadCrosswordSettings(){
 const owner=user?.id||'guest';
 if(crosswordSettingsUser===owner)return;
 crosswordSettingsUser=owner;
 crosswordSettings={level:'N5',size:'full',speak:true};
 const key=modernCrosswordSettingsKey();
 if(!key)return;
 try{
  const saved=JSON.parse(localStorage.getItem(key)||'null');
  if(saved&&CROSSWORD_LEVELS.includes(saved.level)&&CROSSWORD_SIZES[saved.size]){
   crosswordSettings={
    level:saved.level,
    size:saved.version===3?saved.size:'full',
    speak:saved.speak!==false
   };
   if(saved.version!==3)modernSaveCrosswordSettings();
  }
 }catch(error){
  const message=error instanceof Error?error.message:String(error);
  console.warn('crossword settings',message);
  crosswordStorageError='Pengaturan teka-teki tidak dapat dibaca dari penyimpanan perangkat.';
 }
}

function modernSaveCrosswordSettings(){
 const key=modernCrosswordSettingsKey();
 if(!key)return;
 try{
  localStorage.setItem(key,JSON.stringify({...crosswordSettings,version:3}));
  crosswordStorageError='';
 }catch(error){
  const message=error instanceof Error?error.message:String(error);
  console.warn('crossword settings',message);
  crosswordStorageError='Pengaturan tidak dapat disimpan di perangkat ini.';
 }
}

function modernValidSavedCrossword(puzzle){
 return !!puzzle&&typeof puzzle.id==='string'&&Array.isArray(puzzle.grid)&&
  puzzle.grid.length>=5&&puzzle.grid.every(row=>Array.isArray(row))&&
  Array.isArray(puzzle.entries)&&puzzle.entries.length>=3&&
  Array.isArray(puzzle.solvedEntries)&&puzzle.solvedEntries.length===puzzle.entries.length&&
  Array.isArray(puzzle.skippedEntries)&&puzzle.skippedEntries.length===puzzle.entries.length&&
  puzzle.entries.every(entry=>typeof entry.answer==='string'&&Array.isArray(entry.cells));
}

function modernReadSavedCrosswords(){
 const key=modernCrosswordStorageKey();
 if(!key)return [];
 try{
  const saved=JSON.parse(localStorage.getItem(key)||'[]');
  if(!Array.isArray(saved))throw new Error('Format daftar teka-teki tidak valid.');
  return saved.filter(modernValidSavedCrossword).filter(puzzle=>!puzzle.completed).slice(0,CROSSWORD_MAX_SAVED);
 }catch(error){
  const message=error instanceof Error?error.message:String(error);
  console.warn('crossword saves',message);
  crosswordStorageError='Puzzle tersimpan tidak dapat dibaca. Hapus data situs atau coba lagi.';
  return [];
 }
}

function modernSaveCrossword(puzzle){
 const key=modernCrosswordStorageKey();
 if(!key)return false;
 try{
  const saved=modernReadSavedCrosswords().filter(item=>item.id!==puzzle.id);
  if(!puzzle.completed)saved.unshift(puzzle);
  localStorage.setItem(key,JSON.stringify(saved.slice(0,CROSSWORD_MAX_SAVED)));
  crosswordStorageError='';
  return true;
 }catch(error){
  const message=error instanceof Error?error.message:String(error);
  console.warn('crossword save',message);
  crosswordStorageError='Puzzle belum dapat disimpan di perangkat ini.';
  return false;
 }
}

function modernRemoveSavedCrossword(id){
 const key=modernCrosswordStorageKey();
 if(!key)return;
 try{
  const saved=modernReadSavedCrosswords().filter(puzzle=>puzzle.id!==id);
  localStorage.setItem(key,JSON.stringify(saved));
  crosswordStorageError='';
 }catch(error){
  const message=error instanceof Error?error.message:String(error);
  console.warn('crossword delete',message);
  crosswordStorageError='Puzzle tersimpan tidak dapat dihapus.';
 }
}

function modernCrosswordCanPlace(grid,directions,word,direction,row,col,rows,cols){
 const dr=direction==='down'?1:0,dc=direction==='across'?1:0;
 if(row<1||col<1||row+dr*(word.answer.length-1)>rows-2||col+dc*(word.answer.length-1)>cols-2)return false;
 if(grid[row-dr][col-dc]||grid[row+dr*word.answer.length][col+dc*word.answer.length])return false;
 let intersections=0;
 for(let i=0;i<word.answer.length;i++){
  const r=row+dr*i,c=col+dc*i,current=grid[r][c];
  if(current&&(current!==word.answer[i]||directions[r][c].includes(direction)))return false;
  if(current)intersections++;
  const sides=direction==='across'?[[r-1,c],[r+1,c]]:[[r,c-1],[r,c+1]];
  if(!current&&sides.some(([sideRow,sideCol])=>grid[sideRow][sideCol]))return false;
 }
 return intersections>0;
}

function modernCreateCrossword(){
 const size=CROSSWORD_SIZES[crosswordSettings.size]||CROSSWORD_SIZES.medium;
 const words=modernCrosswordWordBank(crosswordSettings.level,crosswordSettings.size);
 if(words.length<3)return null;
 const seeds=shuffle(words).slice(0,Math.min(32,words.length));
 let best=null;
 for(const seed of seeds){
  const grid=Array.from({length:size.rows},()=>Array(size.cols).fill(''));
  const directions=Array.from({length:size.rows},()=>Array.from({length:size.cols},()=>[]));
  const placement={...seed,direction:'across',row:Math.floor(size.rows/2),col:Math.floor((size.cols-seed.answer.length)/2)};
  const placements=[placement];
  for(let i=0;i<seed.answer.length;i++){
   grid[placement.row][placement.col+i]=seed.answer[i];
   directions[placement.row][placement.col+i].push('across');
  }
  const candidates=shuffle(words.filter(word=>word.answer!==seed.answer)).sort((a,b)=>a.answer.length-b.answer.length);
  for(const word of candidates){
   if(placements.length>=CROSSWORD_MAX_ENTRIES)break;
   const options=[],seenOptions=new Set();
   for(const existing of placements){
    const direction=existing.direction==='across'?'down':'across';
    for(let oldIndex=0;oldIndex<existing.answer.length;oldIndex++){
     for(let newIndex=0;newIndex<word.answer.length;newIndex++){
      if(existing.answer[oldIndex]!==word.answer[newIndex])continue;
      const crossRow=existing.row+(existing.direction==='down'?oldIndex:0);
      const crossCol=existing.col+(existing.direction==='across'?oldIndex:0);
      const option={
       direction,
       row:crossRow-(direction==='down'?newIndex:0),
       col:crossCol-(direction==='across'?newIndex:0)
      };
      const optionKey=`${direction}:${option.row},${option.col}`;
      if(!seenOptions.has(optionKey)){seenOptions.add(optionKey);options.push(option)}
     }
    }
   }
   for(const option of shuffle(options)){
    if(!modernCrosswordCanPlace(grid,directions,word,option.direction,option.row,option.col,size.rows,size.cols))continue;
    const next={...word,...option};
    placements.push(next);
    for(let i=0;i<word.answer.length;i++){
     const row=next.row+(next.direction==='down'?i:0),col=next.col+(next.direction==='across'?i:0);
     grid[row][col]=word.answer[i];
     if(!directions[row][col].includes(next.direction))directions[row][col].push(next.direction);
    }
    break;
   }
  }
  if(!best||placements.length>best.placements.length)best={grid,placements};
  if(placements.length>=CROSSWORD_MAX_ENTRIES)break;
 }
 if(!best||best.placements.length<3)return null;
 const starts=new Map(),entries=best.placements.sort((a,b)=>a.row-b.row||a.col-b.col).map(item=>{
  const start=`${item.row},${item.col}`;
  if(!starts.has(start))starts.set(start,starts.size+1);
  const dr=item.direction==='down'?1:0,dc=item.direction==='across'?1:0;
  return {...item,number:starts.get(start),cells:Array.from({length:item.answer.length},(_,i)=>({row:item.row+dr*i,col:item.col+dc*i}))};
 });
 return {
  id:`${Date.now()}-${Math.random().toString(36).slice(2,8)}`,
  level:crosswordSettings.level,sizeKey:crosswordSettings.size,
  rows:size.rows,cols:size.cols,grid:best.grid,entries,
  numbers:Object.fromEntries([...starts.entries()]),
  activeEntry:0,currentAnswer:'',
  solvedEntries:Array(entries.length).fill(false),
  skippedEntries:Array(entries.length).fill(false),
  createdAt:Date.now(),completed:false,activityLogged:false,message:'Pilih kotak petunjuk, lalu isi jawaban.'
 };
}

function modernCrosswordEntryDone(puzzle,index){
 return puzzle.solvedEntries[index]||puzzle.skippedEntries[index];
}

function modernCrosswordNextEntry(puzzle){
 const next=puzzle.entries.findIndex((entry,index)=>!modernCrosswordEntryDone(puzzle,index));
 if(next>=0)puzzle.activeEntry=next;
}

function modernCrosswordPreview(puzzle){
 const visible=new Set();
 puzzle.entries.forEach((entry,index)=>{
  if(!modernCrosswordEntryDone(puzzle,index))return;
  entry.cells.forEach(cell=>visible.add(`${cell.row},${cell.col}`));
 });
 return Array.from({length:36},(_,index)=>{
  const row=Math.floor(index/6),col=index%6;
  const occupied=puzzle.grid[row]?.[col];
  const filled=occupied&&visible.has(`${row},${col}`);
  return `<span class="${occupied?'occupied':''}${filled?' filled':''}"></span>`;
 }).join('');
}

function modernCrosswordSetupPage(){
 modernLoadCrosswordSettings();
 const saved=modernReadSavedCrosswords();
 const count=modernCrosswordWordBank(crosswordSettings.level,crosswordSettings.size).length;
 const totalWords=modernCrosswordWordBank(null,'full').length;
 const size=CROSSWORD_SIZES[crosswordSettings.size];
 const hasLabels=modernCrosswordHasLevelLabels();
 const puzzles=saved.map(puzzle=>{
  const done=puzzle.solvedEntries.filter(Boolean).length;
  return `<article class="crossword-saved-card">
   <div class="crossword-mini-preview" aria-hidden="true">${modernCrosswordPreview(puzzle)}</div>
   <div class="crossword-saved-info"><b>${esc(puzzle.level)} · ${esc(CROSSWORD_SIZES[puzzle.sizeKey]?.label||'Sedang')}</b><span>${done}/${puzzle.entries.length} kata · ${puzzle.rows} × ${puzzle.cols}</span></div>
   <div class="crossword-saved-actions"><button data-crossword-resume="${esc(puzzle.id)}">Lanjutkan</button><button class="ghost" data-crossword-delete="${esc(puzzle.id)}" aria-label="Hapus puzzle tersimpan">✕</button></div>
  </article>`;
 }).join('');
 return `<div class="panel crossword-setup">
  <div class="row wraprow"><button class="ghost" data-minigame-hub>← Minigame</button><span class="badge">🧩 Teka-teki silang</span></div>
  <p class="muted">Baca petunjuk, ikuti arah panah, lalu isi jawaban dalam kana atau romaji. Huruf yang berpotongan akan membantu membuka kata lain.</p>
  <section class="crossword-settings-card">
   <h3>Tingkat</h3>
   <div class="crossword-choice-row">${CROSSWORD_LEVELS.map(level=>`<button class="${level===crosswordSettings.level?'':'secondary'}" data-crossword-level="${level}" aria-pressed="${level===crosswordSettings.level}">${level}</button>`).join('')}</div>
   <h3>Ukuran kotak</h3>
   <div class="crossword-size-options">${Object.entries(CROSSWORD_SIZES).map(([key,option])=>`<button class="crossword-size-option ${key===crosswordSettings.size?'selected':''}" data-crossword-size="${key}" aria-pressed="${key===crosswordSettings.size}"><b>${option.label}</b><span>${option.rows} × ${option.cols}</span></button>`).join('')}</div>
   <label class="crossword-speak-setting"><span>🔊 Ucapkan kata setelah terjawab</span><input type="checkbox" data-crossword-speak ${crosswordSettings.speak?'checked':''} ${'speechSynthesis' in window?'':'disabled'}></label>
  </section>
  ${totalWords&&!hasLabels?'<p class="notice">Kosakata belum memiliki label JLPT. Pilihan level tetap tersedia, tetapi puzzle memakai semua kosakata yang cocok.</p>':''}
  ${crosswordStorageError?`<p class="notice">${esc(crosswordStorageError)}</p>`:''}
  ${crosswordError?`<p class="notice">${esc(crosswordError)}</p>`:''}
  <div class="crossword-start-row"><span class="badge">${count} kosakata cocok · ${size.rows} × ${size.cols}</span><button data-crossword-new ${saved.length>=CROSSWORD_MAX_SAVED||count<3?'disabled':''}>Buat teka-teki</button></div>
  ${count<3?'<p class="muted small">Ukuran ini membutuhkan minimal 3 kosakata dengan bacaan yang cukup pendek. Coba ukuran yang lebih besar.</p>':''}
  ${saved.length>=CROSSWORD_MAX_SAVED?'<p class="muted small">Maksimal 3 puzzle tersimpan sekaligus. Lanjutkan atau hapus salah satunya untuk membuat puzzle baru.</p>':''}
  <section class="crossword-saved-section">
   <h3>Jaringan yang belum selesai</h3>
   ${saved.length?`<div class="crossword-saved-list">${puzzles}</div>`:'<p class="muted small">Belum ada puzzle tersimpan. Puzzle yang belum selesai akan muncul di sini.</p>'}
  </section>
 </div>`;
}

function modernCrosswordAnswerMatches(input,entry){
 const value=String(input||'').normalize('NFKC').trim().toLowerCase();
 if(!value)return false;
 if(/[ぁ-ゖァ-ヺー]/.test(value)){
  return kanaToHiragana(value).replace(/[・.\-\s]/g,'')===entry.answer;
 }
 const normalize=reading=>reading.toLowerCase().replace(/[・.\-'\s]/g,'');
 return normalize(value)===normalize(entry.romaji);
}

function modernCrosswordSpeak(reading){
 if(!crosswordSettings.speak||!('speechSynthesis' in window)||typeof SpeechSynthesisUtterance!=='function')return;
 const speech=new SpeechSynthesisUtterance(reading);
 speech.lang='ja-JP';
 speechSynthesis.cancel();
 speechSynthesis.speak(speech);
}

function modernCrosswordCompactView(puzzle){
 const occupied=[];
 puzzle.grid.forEach((row,rowIndex)=>row.forEach((letter,colIndex)=>{
  if(letter)occupied.push({row:rowIndex,col:colIndex,letter});
 }));
 if(!occupied.length)return {puzzle,offsetRow:0,offsetCol:0,clues:new Map(),spannedCells:new Set()};
 const clueSlots=new Map();
 puzzle.entries.forEach((entry,index)=>{
  const length=entry.answer.length;
  const candidates=entry.direction==='across'?
   [[entry.row,entry.col-1,'→'],[entry.row,entry.col+length,'←']]:
   [[entry.row-1,entry.col,'↓'],[entry.row+length,entry.col,'↑']];
  const slot=candidates.find(([row,col])=>!(puzzle.grid[row]&&puzzle.grid[row][col])&&!clueSlots.has(`${row},${col}`));
  if(slot)clueSlots.set(`${slot[0]},${slot[1]}`,{index,arrow:slot[2]});
 });
 const positions=occupied.concat([...clueSlots.keys()].map(key=>{
  const [row,col]=key.split(',').map(Number);
  return {row,col};
 }));
 const top=Math.min(...positions.map(cell=>cell.row));
 const bottom=Math.max(...positions.map(cell=>cell.row));
 const left=Math.min(...positions.map(cell=>cell.col));
 const right=Math.max(...positions.map(cell=>cell.col));
 const rows=bottom-top+1,cols=right-left+1;
 const grid=Array.from({length:rows},()=>Array(cols).fill(''));
 occupied.forEach(cell=>{grid[cell.row-top][cell.col-left]=cell.letter});
 const entries=puzzle.entries.map(entry=>({
  ...entry,
  row:entry.row-top,
  col:entry.col-left,
  cells:entry.cells.map(cell=>({row:cell.row-top,col:cell.col-left}))
 }));
 const numbers={};
 entries.forEach(entry=>{numbers[`${entry.row},${entry.col}`]=entry.number});
 const clues=new Map([...clueSlots.entries()].map(([key,clue])=>{
  const [row,col]=key.split(',').map(Number);
  return [`${row-top},${col-left}`,clue];
 }));
 return {
  puzzle:{
   ...puzzle,
   rows,
   cols,
   grid,
   entries,
   numbers
  },
  offsetRow:top,
  offsetCol:left,
  clues,
  spannedCells:new Set()
 };
}

function modernCrosswordBoard(puzzle,boardView){
 const view=boardView.puzzle;
 const clueLayouts=new Map();
 view.grid.forEach((row,rowIndex)=>row.forEach((letter,colIndex)=>{
  const key=`${rowIndex},${colIndex}`;
  if(!boardView.clues.has(key))return;
  const rightKey=`${rowIndex},${colIndex+1}`;
  const leftKey=`${rowIndex},${colIndex-1}`;
  if(colIndex+1<view.cols&&!row[colIndex+1]&&!boardView.clues.has(rightKey)&&!boardView.spannedCells.has(rightKey)){
   clueLayouts.set(key,{column:colIndex+1,span:2});
   boardView.spannedCells.add(rightKey);
  }else if(colIndex>0&&!row[colIndex-1]&&!boardView.clues.has(leftKey)&&!boardView.spannedCells.has(leftKey)){
   clueLayouts.set(key,{column:colIndex,span:2});
   boardView.spannedCells.add(leftKey);
  }else clueLayouts.set(key,{column:colIndex+1,span:1});
 }));
 const visible=new Map();
 view.entries.forEach((entry,index)=>{
  if(!modernCrosswordEntryDone(puzzle,index))return;
  entry.cells.forEach((cell,letterIndex)=>visible.set(`${cell.row},${cell.col}`,entry.answer[letterIndex]));
 });
 return view.grid.map((row,rowIndex)=>row.map((letter,colIndex)=>{
  const key=`${rowIndex},${colIndex}`;
  if(boardView.spannedCells.has(key))return '';
  const clueCell=boardView.clues.get(key);
  if(clueCell){
   const layout=clueLayouts.get(key);
   const entry=view.entries[clueCell.index];
   const done=modernCrosswordEntryDone(puzzle,clueCell.index);
   const selected=clueCell.index===puzzle.activeEntry;
   const background=done||selected?'var(--soft)':'var(--card)';
   const border=done?'var(--green)':selected?'var(--accent)':'var(--line)';
   return `<button type="button" class="crossword-cell crossword-clue-cell${selected?' active':''}${done?' complete':''}" data-modern-crossword-entry="${clueCell.index}" aria-label="Petunjuk ${entry.number}: ${esc(entry.clue)}" title="${esc(entry.clue)}" ${done||puzzle.completed?'disabled':''} style="grid-row:${rowIndex+1};grid-column:${layout.column}/span ${layout.span};background:${background};color:var(--ink);border-color:${border};box-shadow:none">
    <span class="crossword-clue-direction">${clueCell.arrow}</span><span class="crossword-clue-text">${esc(entry.clue)}</span>
   </button>`;
  }
  const placement=`grid-row:${rowIndex+1};grid-column:${colIndex+1}`;
  if(!letter)return `<span class="crossword-cell crossword-block" aria-hidden="true" style="${placement}"></span>`;
  const number=view.numbers[key];
  const entry=view.entries.find(item=>item.row===rowIndex&&item.col===colIndex);
  const selected=view.entries[puzzle.activeEntry]?.cells.some(cell=>cell.row===rowIndex&&cell.col===colIndex);
  const shown=visible.get(key)||'';
  const originalKey=`${rowIndex+boardView.offsetRow},${colIndex+boardView.offsetCol}`;
  return `<button type="button" class="crossword-cell${shown?' is-filled':''}${selected?' selected':''}" data-modern-crossword-cell="${originalKey}" aria-label="Kotak ${rowIndex+1}, ${colIndex+1}${shown?`: ${shown}`:''}" style="${placement}">
   ${number?`<span class="crossword-number">${number}${entry?.direction==='down'?'↓':'→'}</span>`:''}
   <span class="crossword-kana">${shown?esc(shown):''}</span>
  </button>`;
 }).join('')).join('');
}

function modernCrosswordPage(){
 if(!crosswordGame)return modernCrosswordSetupPage();
 const puzzle=crosswordGame;
 const boardView=modernCrosswordCompactView(puzzle);
 const entry=puzzle.entries[puzzle.activeEntry];
 const doneCount=puzzle.entries.filter((item,index)=>modernCrosswordEntryDone(puzzle,index)).length;
 const completed=!!puzzle.completed;
 const activeDone=!entry||modernCrosswordEntryDone(puzzle,puzzle.activeEntry);
 const feedback=puzzle.message==='Pilih petunjuk, lalu isi jawabannya.'?
  'Pilih kotak petunjuk, lalu isi jawaban.':puzzle.message||'Pilih kotak petunjuk, lalu isi jawaban.';
 return `<div class="panel crossword-play">
  <div class="crossword-play-top">
   <button class="ghost" data-crossword-back>← Puzzle</button>
   <span>${completed?'Selesai':`${Math.min(doneCount+1,puzzle.entries.length)}/${puzzle.entries.length}`}</span>
  </div>
  <div class="progress crossword-progress"><i style="width:${Math.round(doneCount/puzzle.entries.length*100)}%"></i></div>
  ${completed?`<div class="crossword-complete-banner">${puzzle.activityLogged?'🎉 Puzzle selesai! Aktivitas tercatat di Profil.':'🎉 Puzzle selesai!'}</div>`:''}
  ${crosswordStorageError?`<p class="notice">${esc(crosswordStorageError)}</p>`:''}
  ${!completed&&entry?`<div class="crossword-active-clue"><b>${esc(entry.clue)}</b></div>`:''}
  ${completed?'':
   `<div class="crossword-answer-row"><input id="modernCrosswordAnswer" value="${esc(puzzle.currentAnswer||'')}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Romaji atau kana" aria-label="Jawaban teka-teki silang" ${activeDone?'disabled':''}><button id="modernCrosswordCheck" ${activeDone?'disabled':''}>Periksa</button></div>
    <div class="crossword-answer-actions"><button class="ghost" id="modernCrosswordHint" ${activeDone?'disabled':''}>💡 Petunjuk</button><button class="ghost" id="modernCrosswordSkip" ${activeDone?'disabled':''}>Lewati</button></div>`
  }
  <p id="modernCrosswordFeedback" class="${feedback&&/Belum tepat|Huruf awal|Jawaban:/.test(feedback)?'notice':'muted small'}" role="status">${esc(feedback)}</p>
  <div class="crossword-game-layout">
   <div class="crossword-board-wrap"><div class="crossword-grid" style="--crossword-cols:${boardView.puzzle.cols};--crossword-rows:${boardView.puzzle.rows};aspect-ratio:${boardView.puzzle.cols}/${boardView.puzzle.rows}">${modernCrosswordBoard(puzzle,boardView)}</div></div>
  </div>
  ${completed?`<div class="actions"><button data-crossword-new>Mulai puzzle baru</button>${puzzle.activityLogged?'':`<button class="secondary" data-crossword-retry-log>Coba simpan ke Profil</button>`}<button class="ghost" data-crossword-back>Daftar puzzle</button></div>`:`<div class="actions"><button class="ghost" data-crossword-back>Kembali ke daftar puzzle</button></div>`}
 </div>`;
}

async function modernCompleteCrossword(puzzle){
 puzzle.completed=true;
 puzzle.currentAnswer='';
 puzzle.message='Semua petunjuk sudah selesai.';
 modernSaveCrossword(puzzle);
 if(crosswordGame===puzzle&&page==='quiz'&&minigameView==='crossword')render();
 if(!puzzle.activityLogged){
  const score=puzzle.solvedEntries.filter(Boolean).length;
  const saved=await trackLearningActivity({
   type:'crossword_completed',
   title:'Teka-teki silang selesai',
   detail:`${score}/${puzzle.entries.length} kata benar · ${puzzle.level}`,
   score,total:puzzle.entries.length
  });
  if(saved){puzzle.activityLogged=true;modernSaveCrossword(puzzle)}
 }
 if(crosswordGame===puzzle&&page==='quiz'&&minigameView==='crossword')render();
}

async function modernCheckCrossword(){
 const puzzle=crosswordGame,index=puzzle?.activeEntry,entry=puzzle?.entries[index];
 if(!entry||modernCrosswordEntryDone(puzzle,index)||puzzle.completed)return;
 if(!String(puzzle.currentAnswer||'').trim()){
  puzzle.message='Isi jawabannya dulu, atau pilih Petunjuk.';
  render();
  return;
 }
 if(!modernCrosswordAnswerMatches(puzzle.currentAnswer,entry)){
  puzzle.message='Belum tepat. Periksa lagi bacaan dan jumlah kana.';
  render();
  $('modernCrosswordAnswer')?.focus();
  return;
 }
 puzzle.solvedEntries[index]=true;
 puzzle.skippedEntries[index]=false;
 puzzle.currentAnswer='';
 puzzle.message='Benar! Kata ini sudah terisi.';
 modernCrosswordSpeak(entry.answer);
 modernCrosswordNextEntry(puzzle);
 modernSaveCrossword(puzzle);
 if(puzzle.entries.every((item,i)=>modernCrosswordEntryDone(puzzle,i)))await modernCompleteCrossword(puzzle);
 else render();
}

function modernSkipCrossword(){
 const puzzle=crosswordGame,index=puzzle?.activeEntry,entry=puzzle?.entries[index];
 if(!entry||modernCrosswordEntryDone(puzzle,index)||puzzle.completed)return;
 puzzle.skippedEntries[index]=true;
 puzzle.currentAnswer='';
 puzzle.message=`Jawaban: ${entry.answer} (${entry.romaji}).`;
 modernCrosswordNextEntry(puzzle);
 modernSaveCrossword(puzzle);
 if(puzzle.entries.every((item,i)=>modernCrosswordEntryDone(puzzle,i)))modernCompleteCrossword(puzzle);
 else render();
}

function modernHintCrossword(){
 const puzzle=crosswordGame,entry=puzzle?.entries[puzzle.activeEntry];
 if(!entry||puzzle.completed)return;
 puzzle.message=`Huruf awal: ${entry.answer[0]} · ${entry.answer.length} kana.`;
 render();
 $('modernCrosswordAnswer')?.focus();
}

function modernConjugate(verb,form){
 const reading=verb.reading;
 if(verb.type==='irregular'){
  const forms=reading==='する'
   ?{negative:'しない',past:'した',negativePast:'しなかった',te:'して'}
   :{negative:'こない',past:'きた',negativePast:'こなかった',te:'きて'};
  return forms[form];
 }
 const ending=reading.slice(-1),stem=reading.slice(0,-1);
 if(verb.type==='ichidan'){
  const base=stem;
  return form==='negative'?`${base}ない`
   :form==='past'?`${base}た`
   :form==='negativePast'?`${base}なかった`
   :`${base}て`;
 }
 const negativeStem=`${stem}${CONJUGATION_NEGATIVE_ENDINGS[ending]||''}`;
 if(form==='negative')return `${negativeStem}ない`;
 if(form==='negativePast')return `${negativeStem}なかった`;
 if(form==='past')return verb.reading==='いく'?`${stem}った`:`${stem}${CONJUGATION_PAST_ENDINGS[ending]||''}`;
 return verb.reading==='いく'?`${stem}って`:`${stem}${CONJUGATION_TE_ENDINGS[ending]||''}`;
}

function modernJapaneseAnswerMatches(input,answer){
 const value=String(input||'').normalize('NFKC').trim().toLowerCase();
 if(!value)return false;
 if(/[ぁ-ゖァ-ヺー]/.test(value))return kanaToHiragana(value).replace(/[・.\-\s]/g,'')===answer;
 const normalize=text=>text.toLowerCase().replace(/[・.\-'\s]/g,'');
 return normalize(value)===normalize(kanaToRomaji(answer));
}

function modernConjugationStart(){
 const words=shuffle(CONJUGATION_VERBS).slice(0,10);
 const forms=shuffle(CONJUGATION_FORMS);
 conjugationGame={
  questions:words.map((verb,index)=>({
   verb,
   form:index===0?CONJUGATION_FORMS.find(item=>item.id==='negativePast'):forms[index%forms.length]
  })),
  index:0,score:0,answered:false,correct:false,hintShown:false,done:false,activityLogged:false
 };
 minigameView='conjugation';
 render();
}

function modernConjugationHint(question){
 if(question.verb.type==='ichidan')return 'Buang る dari kata kerja, lalu gunakan akhiran bentuk yang diminta.';
 if(question.verb.type==='godan')return 'Perhatikan perubahan kana terakhir sesuai kelompok kata kerja godan.';
 return 'Kata kerja ini tidak mengikuti pola godan atau ichidan biasa.';
}

function modernConjugationPage(){
 if(!conjugationGame)return `<div class="panel conjugation-setup">
  <div class="row wraprow"><button class="ghost" data-minigame-hub>← Minigame</button><span class="badge">🔤 Konjugasi</span></div>
  <h2 class="title">Latihan konjugasi kata kerja</h2>
  <p class="muted">Ubah kata kerja ke bentuk yang diminta. Jawaban boleh ditulis dalam hiragana atau romaji.</p>
  <div class="conjugation-example"><b>見せる</b><span>memperlihatkan</span><strong>→ Negatif + Masa lalu</strong><small>Jawaban: みせなかった · misenakatta</small></div>
  <button data-conjugation-start>Mulai latihan · 10 soal</button>
 </div>`;
 if(conjugationGame.done)return `<div class="panel conjugation-result">
  <button class="ghost" data-minigame-hub>← Minigame</button>
  <div class="conjugation-result-icon">🏆</div><h2 class="title">Latihan selesai!</h2>
  <p class="conjugation-result-score">${conjugationGame.score}<small> / ${conjugationGame.questions.length} benar</small></p>
  <p class="muted">${conjugationGame.activityLogged?'Progres sudah dicatat di Profil.':'Pencatatan progres ke Profil belum berhasil.'}</p>
  <div class="actions"><button data-conjugation-start>Main lagi</button>${conjugationGame.activityLogged?'':`<button class="secondary" data-conjugation-retry-log>Coba simpan ke Profil</button>`}</div>
 </div>`;
 const question=conjugationGame.questions[conjugationGame.index];
 const answer=modernConjugate(question.verb,question.form.id);
 return `<div class="panel conjugation-panel">
  <div class="conjugation-top">
   <button class="ghost conjugation-exit" data-minigame-hub aria-label="Keluar dari konjugasi">✕</button>
   <div class="conjugation-progress-copy"><b>${conjugationGame.index+1} dari ${conjugationGame.questions.length}</b><span>Skor ${conjugationGame.score}/${conjugationGame.index+(conjugationGame.answered?1:0)}</span></div>
   <div class="conjugation-progress"><i style="width:${Math.round(conjugationGame.index/conjugationGame.questions.length*100)}%"></i></div>
  </div>
  <div class="conjugation-question">
   <div class="conjugation-kanji">${esc(question.verb.japanese)}</div>
   <div class="conjugation-reading">${esc(question.verb.reading)} · ${esc(kanaToRomaji(question.verb.reading))}</div>
   <div class="conjugation-meaning">${esc(question.verb.meaning)}</div>
  </div>
  <div class="conjugation-target">→ ${question.form.id==='negativePast'?'<b class="target-negative">Negatif</b><span>+</span><b class="target-past">Masa lalu</b>':`<b>${esc(question.form.label)}</b>`}</div>
  ${conjugationGame.answered?`<div class="conjugation-feedback ${conjugationGame.correct?'right':'incorrect'}" role="status">${conjugationGame.correct?'Benar!':'Belum tepat.'}<span>Jawaban: <b>${esc(answer)}</b> · ${esc(kanaToRomaji(answer))}</span></div>
   <button id="conjugationNext">${conjugationGame.index===conjugationGame.questions.length-1?'Lihat hasil':'Lanjut'}</button>`:
   `<input id="conjugationAnswer" class="conjugation-answer" placeholder="Ketik jawaban Anda di sini" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Jawaban konjugasi">
    <p class="conjugation-input-help">Ketik hiragana atau romaji.</p>
    ${conjugationGame.hintShown?`<p class="notice">${esc(modernConjugationHint(question))}</p>`:''}
    <button id="conjugationCheck" class="conjugation-check">Periksa</button>
    <div class="conjugation-actions"><button class="ghost" id="conjugationHint">Petunjuk</button><button class="ghost" id="conjugationSkip">Saya tidak tahu</button></div>`}
 </div>`;
}

async function modernSaveConjugationActivity(){
 const current=conjugationGame;
 if(!current||current.activityLogged)return;
 const saved=await trackLearningActivity({
  type:'conjugation_completed',
  title:'Latihan konjugasi selesai',
  detail:`${current.score}/${current.questions.length} jawaban benar`,
  score:current.score,
  total:current.questions.length
 });
 if(saved)current.activityLogged=true;
 if(conjugationGame===current&&page==='quiz'&&minigameView==='conjugation')render();
}

function modernCheckConjugation(){
 if(!conjugationGame||conjugationGame.answered)return;
 const question=conjugationGame.questions[conjugationGame.index];
 const answer=modernConjugate(question.verb,question.form.id);
 conjugationGame.correct=modernJapaneseAnswerMatches($('conjugationAnswer')?.value,answer);
 conjugationGame.answered=true;
 if(conjugationGame.correct)conjugationGame.score++;
 render();
}

function modernSkipConjugation(){
 if(!conjugationGame||conjugationGame.answered)return;
 conjugationGame.correct=false;
 conjugationGame.answered=true;
 render();
}

async function modernNextConjugation(){
 if(!conjugationGame||!conjugationGame.answered)return;
 if(conjugationGame.index+1<conjugationGame.questions.length){
  conjugationGame.index++;
  conjugationGame.answered=false;
  conjugationGame.correct=false;
  conjugationGame.hintShown=false;
  render();
  return;
 }
 conjugationGame.done=true;
 render();
 await modernSaveConjugationActivity();
}

async function modernRetryCrosswordLog(){
 if(!crosswordGame||!crosswordGame.completed||crosswordGame.activityLogged)return;
 const puzzle=crosswordGame;
 const score=puzzle.solvedEntries.filter(Boolean).length;
 const saved=await trackLearningActivity({
  type:'crossword_completed',
  title:'Teka-teki silang selesai',
  detail:`${score}/${puzzle.entries.length} kata benar · ${puzzle.level}`,
  score,total:puzzle.entries.length
 });
 if(saved){puzzle.activityLogged=true;modernSaveCrossword(puzzle)}
 if(crosswordGame===puzzle)render();
}

function modernBindMinigames(){
 document.querySelectorAll('[data-minigame-hub]').forEach(button=>button.onclick=()=>{
  if(crosswordGame&&!crosswordGame.completed)modernSaveCrossword(crosswordGame);
  minigameView='hub';crosswordGame=null;conjugationGame=null;game=null;rank=null;crosswordError='';render();
 });
 document.querySelectorAll('[data-minigame-quiz]').forEach(button=>button.onclick=()=>{
  minigameView='quiz';crosswordGame=null;conjugationGame=null;render();
 });
 document.querySelectorAll('[data-minigame-conjugation]').forEach(button=>button.onclick=()=>{
  minigameView='conjugation';conjugationGame=null;crosswordGame=null;render();
 });
 document.querySelectorAll('[data-minigame-crossword]').forEach(button=>button.onclick=()=>{
  minigameView='crossword';crosswordGame=null;conjugationGame=null;crosswordError='';modernLoadCrosswordSettings();render();
 });
 document.querySelectorAll('[data-crossword-level]').forEach(button=>button.onclick=()=>{
  crosswordSettings.level=button.dataset.crosswordLevel;modernSaveCrosswordSettings();render();
 });
 document.querySelectorAll('[data-crossword-size]').forEach(button=>button.onclick=()=>{
  crosswordSettings.size=button.dataset.crosswordSize;modernSaveCrosswordSettings();render();
 });
 const speak=$('[data-crossword-speak]');
 if(speak)speak.onchange=()=>{crosswordSettings.speak=speak.checked;modernSaveCrosswordSettings();render()};
 document.querySelectorAll('[data-crossword-new]').forEach(button=>button.onclick=()=>{
  const saved=modernReadSavedCrosswords();
  if(saved.length>=CROSSWORD_MAX_SAVED){crosswordError='Maksimal 3 puzzle tersimpan. Lanjutkan atau hapus puzzle lama terlebih dahulu.';render();return}
  crosswordGame=modernCreateCrossword();
  crosswordError=crosswordGame?'':'Belum berhasil membuat puzzle untuk pilihan ini. Coba ukuran lebih besar atau level lain.';
  if(crosswordGame)modernSaveCrossword(crosswordGame);
  render();
 });
 document.querySelectorAll('[data-crossword-resume]').forEach(button=>button.onclick=()=>{
  const saved=modernReadSavedCrosswords().find(puzzle=>puzzle.id===button.dataset.crosswordResume);
  if(!saved){crosswordError='Puzzle tersimpan tidak ditemukan.';render();return}
  crosswordGame=saved;crosswordSettings.level=saved.level;
  modernSaveCrosswordSettings();render();
 });
 document.querySelectorAll('[data-crossword-delete]').forEach(button=>button.onclick=()=>{
  modernRemoveSavedCrossword(button.dataset.crosswordDelete);render();
 });
 document.querySelectorAll('[data-modern-crossword-entry]').forEach(button=>button.onclick=()=>{
  if(!crosswordGame)return;
  crosswordGame.activeEntry=Number(button.dataset.modernCrosswordEntry);
  crosswordGame.currentAnswer='';
  crosswordGame.message='Pilih kotak petunjuk, lalu isi jawaban.';
  render();
  $('modernCrosswordAnswer')?.focus();
 });
 document.querySelectorAll('[data-modern-crossword-cell]').forEach(button=>button.onclick=()=>{
  if(!crosswordGame)return;
  const [row,col]=button.dataset.modernCrosswordCell.split(',').map(Number);
  const matching=crosswordGame.entries.map((entry,index)=>entry.cells.some(cell=>cell.row===row&&cell.col===col)?index:-1).filter(index=>index>=0);
  const next=matching.find(index=>!modernCrosswordEntryDone(crosswordGame,index));
  if(next===undefined)return;
  crosswordGame.activeEntry=next;crosswordGame.currentAnswer='';
  render();$('modernCrosswordAnswer')?.focus();
 });
 const answer=$('modernCrosswordAnswer');
 if(answer){
  answer.oninput=()=>{crosswordGame.currentAnswer=answer.value;modernSaveCrossword(crosswordGame)};
  answer.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();modernCheckCrossword()}};
 }
 if($('modernCrosswordCheck'))$('modernCrosswordCheck').onclick=modernCheckCrossword;
 if($('modernCrosswordHint'))$('modernCrosswordHint').onclick=modernHintCrossword;
 if($('modernCrosswordSkip'))$('modernCrosswordSkip').onclick=modernSkipCrossword;
 document.querySelectorAll('[data-crossword-back]').forEach(button=>button.onclick=()=>{
  if(crosswordGame&&!crosswordGame.completed)modernSaveCrossword(crosswordGame);
  crosswordGame=null;minigameView='crossword';render();
 });
 document.querySelectorAll('[data-crossword-retry-log]').forEach(button=>button.onclick=modernRetryCrosswordLog);
 document.querySelectorAll('[data-conjugation-start]').forEach(button=>button.onclick=modernConjugationStart);
 if($('conjugationCheck'))$('conjugationCheck').onclick=modernCheckConjugation;
 if($('conjugationAnswer'))$('conjugationAnswer').onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();modernCheckConjugation()}};
 if($('conjugationHint'))$('conjugationHint').onclick=()=>{conjugationGame.hintShown=true;render()};
 if($('conjugationSkip'))$('conjugationSkip').onclick=modernSkipConjugation;
 if($('conjugationNext'))$('conjugationNext').onclick=modernNextConjugation;
 document.querySelectorAll('[data-conjugation-retry-log]').forEach(button=>button.onclick=modernSaveConjugationActivity);
}

const quizPageBeforeModernMinigames=quizPage;
quizPage=function(){
 if(page==='quiz'&&!rank&&!game){
  if(minigameView==='hub')return modernMiniGameHub();
  if(minigameView==='crossword')return modernCrosswordPage();
  if(minigameView==='conjugation')return modernConjugationPage();
 }
 return quizPageBeforeModernMinigames();
};

const bindQuizBeforeModernMinigames=bindQuiz;
bindQuiz=function(){
 bindQuizBeforeModernMinigames();
 modernBindMinigames();
};
