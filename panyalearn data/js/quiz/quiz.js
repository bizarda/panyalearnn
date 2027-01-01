/* Kuis bergaya permainan: satu soal per layar, waktu, skor, combo, dan level N5–N1. */

const QUIZ_SECONDS=20;
const QUIZ_LEVELS=['N5','N4','N3','N2','N1'];
const QUIZ_TYPES=[['arti','Arti'],['kanji','Kanji'],['furigana','Furigana']];
const RANKED_QUIZ_MODES=['klasik','santai','kilat'];
let game=null,quizTimer=null,quizLevel=''; // quizLevel kosong = semua level
let quizSource='all';
let quizLives=null;
let quizType='campur';
let minigameView='hub',crosswordGame=null,crosswordError='',crosswordStorageError='';
let crosswordSettings={level:'N5',size:'large',speak:true},crosswordSettingsUser=null;
let conjugationGame=null;

const shuffle=list=>{
 const a=[...list];
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a;
};
const flashQuizAsPlayable=item=>({
 id:`flashcard-${item.id}`,
 question:item.question,
 explanation:item.explanation,
 level:null,
 flashcardGenerated:true,
 quiz_options:(item.options||[]).map((o,i)=>({
  id:`flashcard-${item.id}-${i}`,
  option_text:o.text,
  is_correct:o.is_correct,
  sort_order:i
 }))
});
const playable=()=>data.quizzes.filter(q=>q.quiz_options?.length>1&&q.quiz_options.some(o=>o.is_correct));
const quizQuestionList=(level,type)=>playable().filter(q=>(!level||q.level===level)&&(type==='campur'||q.question_type===type));
const quizLevelList=level=>quizQuestionList(level,quizType);

function startQuiz(limit){
 const source=quizSource;
 quizSource='all';
 const pool=source==='flash'?(data.flashQuizItems||[]).map(flashQuizAsPlayable):quizLevelList(quizLevel);
 const list=shuffle(pool).slice(0,limit).map(q=>({...q,quiz_options:shuffle(q.quiz_options)}));
 if(!list.length)return;
 const level=quizLevel||null,mode=quizMode;
 game={owner:user.id,source,level,mode,questionType:quizType,lives:quizLives,rankable:source!=='flash'&&quizType==='campur'&&quizLives===null&&QUIZ_LEVELS.includes(level)&&RANKED_QUIZ_MODES.includes(mode)&&[5,10].includes(list.length),startedAt:Date.now(),list,index:0,score:0,combo:0,best:0,right:0,wrong:[],answerSavePromises:[]};
 nextQuestion();
}

function nextQuestion(){
 Object.assign(game,{answered:false,picked:null,points:0,start:Date.now()});
 clearTimeout(quizTimer);
 quizTimer=setTimeout(()=>answerQuiz(null),QUIZ_SECONDS*1000);
 render();
}

function answerQuiz(optionId){
 const g=game;
 if(!g||g.answered)return;
 clearTimeout(quizTimer);
 const q=g.list[g.index],o=q.quiz_options.find(x=>String(x.id)===String(optionId));
 g.answered=true;g.picked=optionId;
 if(o?.is_correct){
  g.combo++;g.right++;g.best=Math.max(g.best,g.combo);
  g.points=1;
  g.score+=1;
 }else{g.combo=0;g.wrong.push(q)}
 if(o&&!q.flashcardGenerated)g.answerSavePromises.push(
  db.from('user_answers').insert({user_id:user.id,quiz_id:q.id,selected_option_id:o.id,is_correct:o.is_correct})
   .then(r=>{if(r.error)console.warn('user_answers',r.error.message)})
 );
 if(page==='quiz')render();
}

async function advanceQuiz(){
 const g=game;
 if(!g||!g.answered||g.done)return;
 clearTimeout(quizTimer);
 g.index++;
 if(g.index<g.list.length){nextQuestion();return}
 g.done=true;
 g.leaderboardStatus='Menyimpan rekor…';
 render();
 await Promise.all(g.answerSavePromises);await saveScore(g);await syncStreak();showFlame();await loadData();
}

let rank=null;

async function saveScore(g){
 const source=g.source==='flash'?'Flashcard':'Kuis utama';
 const type=g.questionType==='campur'?'Campur':QUIZ_TYPES.find(([value])=>value===g.questionType)?.[1]||g.questionType;
 const lives=g.lives===null?'tanpa nyawa':g.lives===Infinity?'nyawa bebas':`${g.lives} nyawa`;
 const variant=`${source} · ${g.level||'Semua level'} · ${QUIZ_MODES[g.mode][0]} · ${g.list.length} soal · ${type} · ${lives}`;
 const leaderboard=await window.PanyaLeaderboard.recordScore({
  gameId:'quiz',variant,score:g.right,total:g.list.length,
  elapsedMs:Date.now()-g.startedAt,accuracy:Math.round(g.right/g.list.length*100)
 });
 if(!leaderboard.ok)alert('Skor tidak masuk ranking minigame: '+leaderboard.error);
 g.leaderboardStatus=leaderboard.ok
  ?leaderboard.recorded?'Rekor tersimpan.':'Rekor terbaikmu masih tersimpan.'
  :`Rekor ranking gagal disimpan: ${leaderboard.error}`;
 if(page==='quiz'&&game===g)render();
 if(!g.rankable)return;
 const r=await db.from('quiz_scores').insert({
  user_id:user.id,name:(profile.display_name||'Pengguna').slice(0,40),
  total:g.list.length,correct:g.right,score:g.score,level:g.level,mode:g.mode
 });
 if(r.error)alert('Skor tidak masuk ranking: '+r.error.message);
}

async function loadRank(total,week,level='N5',mode='klasik'){
 const mine=rank={total,week,level,mode,rows:null};
 render();
 let q=db.from('quiz_scores').select('user_id,name,score,correct,total,level,mode,created_at')
  .eq('total',total).eq('level',level).eq('mode',mode);
 if(week){
  const monday=new Date();monday.setHours(0,0,0,0);
  monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
  q=q.gte('created_at',monday.toISOString());
 }
 const r=await q.order('score',{ascending:false}).order('correct',{ascending:false}).order('created_at',{ascending:true}).limit(1000);
 if(rank!==mine)return;
 const seen=new Set();
 // Satu baris per pengguna dalam level dan mode yang dipilih.
 mine.rows=(r.data||[]).filter(x=>!seen.has(x.user_id)&&seen.add(x.user_id));
 mine.error=r.error?.message;
 if(page==='quiz'||page==='ranking')render();
}

function rankPage(){
 const rows=rank.rows||[],me=rows.findIndex(x=>x.user_id===user.id);
 const line=(x,i)=>`<div class="row item" style="${x.user_id===user.id?'outline:2px solid #864cbf':''}">
  <span>${['🥇','🥈','🥉'][i]||i+1+'.'} ${esc(x.name)} <span class="muted small">${x.correct}/${x.total} benar</span></span><b>${x.score} poin</b></div>`;
 const tab=(label,total=rank.total,week=rank.week,level=rank.level,mode=rank.mode)=>{
  const active=rank.total===total&&rank.week===week&&rank.level===level&&rank.mode===mode;
  return `<button class="${active?'':'secondary'}" data-rank="${total}:${week?1:0}:${level}:${mode}">${label}</button>`;
 };
 const gap=me>0?rows[me-1].score-rows[me].score:0;
 return `<div class="panel">
  <h2 class="title">🏆 Ranking</h2>
  <p class="muted small">${rank.level} · ${QUIZ_MODES[rank.mode][0]} · hanya soal Kuis utama</p>
  <div class="actions">${QUIZ_LEVELS.map(level=>tab(level,rank.total,rank.week,level,rank.mode)).join('')}</div>
  <div class="actions">${RANKED_QUIZ_MODES.map(mode=>tab(QUIZ_MODES[mode][0],rank.total,rank.week,rank.level,mode)).join('')}</div>
  <div class="actions">${tab('5 soal',5)}${tab('10 soal',10)}</div>
  <div class="actions">${tab('Minggu ini',rank.total,true)}${tab('Sepanjang masa',rank.total,false)}</div>
  ${rank.error?`<p>Gagal memuat: ${esc(rank.error)}</p>`:!rank.rows?'<p>Memuat...</p>':!rows.length?'<div class="empty">Belum ada skor. Jadilah yang pertama!</div>':
   rows.slice(0,10).map(line).join('')+(me>=10?'<p>…</p>'+line(rows[me],me):'')}
  ${me>0?`<p>Kurang <b>${gap+1}</b> poin untuk naik satu peringkat.</p>`:''}
  <button class="ghost" id="closeRank">← Kembali</button>
 </div>`;
}

function quizPage(){
 if(rank)return rankPage();
 if(game&&game.owner!==user.id)game=null;
 if(!game)return quizMenu();
 if(game.done)return quizResult();
 const q=game.list[game.index],left=(Date.now()-game.start)/1000;
 const correct=q.quiz_options.find(o=>o.is_correct);
 return `<style>
  @keyframes quizbar{from{width:100%}to{width:0}}
  @keyframes quizCorrectGlow{0%,100%{box-shadow:0 0 4px #22c55e55}50%{box-shadow:0 0 11px #22c55eaa}}
  @keyframes quizWrongGlow{0%,100%{box-shadow:0 0 4px #ef444455}50%{box-shadow:0 0 11px #ef4444aa}}
  .quiz-option-correct{animation:quizCorrectGlow 1.2s ease-in-out infinite;box-shadow:0 0 6px #22c55e88}
  .quiz-option-wrong{animation:quizWrongGlow 1.2s ease-in-out infinite;box-shadow:0 0 6px #ef444488}
  @media(prefers-reduced-motion:reduce){.quiz-option-correct,.quiz-option-wrong{animation:none}}
 </style>
 <div class="panel" style="text-align:center">
  <div class="row wraprow minigame-options-header"><button class="ghost" id="quitQuiz">← Opsi Kuis</button><span class="badge">${QUIZ_MODES[game.mode][0]}</span></div>
  <div class="row"><span>Soal ${game.index+1}/${game.list.length} · ${QUIZ_MODES[game.mode][0]}${game.lives===null?'':` · ${game.lives===Infinity?'♾️ Nyawa bebas':`❤️ ${Math.max(0,game.lives-game.wrong.length)} tersisa`}`}</span><b>⭐ ${game.score}</b><span>${game.combo>1?'🔥 '+game.combo+'x':''}</span></div>
  ${game.answered?'':`<div style="height:10px;background:#ddd;border-radius:9px;margin:10px 0;overflow:hidden"><div style="height:100%;background:#864cbf;animation:quizbar ${QUIZ_SECONDS}s linear -${left}s forwards"></div></div>`}
  <h2 style="margin:28px 0">${PanyaI18n.mark(q.question,'auto')}</h2>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px">
  ${q.quiz_options.map((o,i)=>{
   const dipilih=String(o.id)===String(game.picked);
   const benar=game.answered&&o.is_correct,salah=game.answered&&dipilih&&!o.is_correct;
   const mark=!game.answered?'':o.is_correct?'✅ ':dipilih?'❌ ':'';
   const style=benar
    ?'background:rgba(34,197,94,.2);color:var(--ink,#fff);border:1px solid #22c55e;min-height:90px;font-size:18px'
    :salah
     ?'background:rgba(239,68,68,.2);color:var(--ink,#fff);border:1px solid #ef4444;min-height:90px;font-size:18px'
     :`background:transparent;color:var(--ink,#fff);border:1px solid var(--line,#64748b);box-shadow:none;min-height:90px;font-size:18px;opacity:${game.answered?0.45:1}`;
   return `<button class="quiz-option${benar?' quiz-option-correct':salah?' quiz-option-wrong':''}" data-answer="${esc(o.id)}" ${game.answered?'disabled':''} style="${style}">${mark}${PanyaI18n.mark(o.option_text,'auto')}</button>`;
  }).join('')}
  </div>
  ${game.answered?`<h3>${game.points?'Benar! +'+game.points:(game.picked===null?'Waktu habis!':'Belum tepat.')}</h3>
   <p>${game.points?'':`Jawaban: <b>${PanyaI18n.mark(correct.option_text,'auto')}</b>. `}${PanyaI18n.mark(q.explanation||'','auto')}</p>
   <button id="nextQuizQuestion">${game.index===game.list.length-1?'Lihat hasil':'Lanjut ke soal berikutnya →'}</button>`:''}
 </div>`;
}

function quizResult(){
 const total=game.list.length;
 return `<div class="panel minigame-options-page quiz-result" style="text-align:center">
  <div class="row wraprow minigame-options-header"><button class="ghost" id="quitQuiz">← Opsi Kuis</button><span class="badge">🏆 Hasil</span></div>
  <h2 class="title">🏆 Selesai!</h2>
  <h1>⭐ ${game.score}</h1>
  <p>Benar ${game.right} dari ${total} (${Math.round(game.right/total*100)}%) · combo terbaik ${game.best}x</p>
  ${game.wrong.map(q=>`<div class="item"><b>${PanyaI18n.mark(q.question,'auto')}</b><br>✅ ${PanyaI18n.mark(q.quiz_options.find(o=>o.is_correct).option_text,'auto')}</div>`).join('')}
  ${game.leaderboardStatus?`<p class="muted small" role="status">${esc(game.leaderboardStatus)}</p>`:''}
  <button class="secondary" data-game-ranking="quiz" data-game-variant="${esc(`${game.source==='flash'?'Flashcard':'Kuis utama'} · ${game.level||'Semua level'} · ${QUIZ_MODES[game.mode][0]} · ${total} soal · ${game.questionType==='campur'?'Campur':QUIZ_TYPES.find(([value])=>value===game.questionType)?.[1]||game.questionType} · ${game.lives===null?'tanpa nyawa':game.lives===Infinity?'nyawa bebas':`${game.lives} nyawa`}`)}" ${game.leaderboardStatus==='Menyimpan rekor…'?'disabled':''}>🏆 Lihat ranking</button>
  ${game.rankable?`<button class="ghost" data-rank="${total}:1:${game.level}:${game.mode}">Ranking skor kuis</button>`:''}
  <div class="actions"><button ${game.source==='flash'?'data-start-flash="1"':`data-start="${total}"`}>Main lagi</button></div>
 </div>`;
}

function quizMenu(){
 const n=quizLevelList(quizLevel).length;
 const tab=(value,label)=>`<button class="${quizLevel===value?'selected':'secondary'}" aria-pressed="${quizLevel===value}" data-qlevel="${value}">${label} (${quizLevelList(value).length})</button>`;
 const typeButtons=[['campur','Campur',quizQuestionList(quizLevel,'campur').length],...QUIZ_TYPES.map(([type,label])=>[type,label,quizQuestionList(quizLevel,type).length])]
  .map(([type,label,count])=>`<button class="${quizType===type?'selected':'secondary'}" aria-pressed="${quizType===type}" data-qtype="${type}">${label} (${count})</button>`).join('');
 const options=q=>['',...QUIZ_LEVELS].map(l=>`<option value="${l}" ${(q.level||'')===l?'selected':''}>${l||'Tanpa level'}</option>`).join('');
 const typeOptions=selected=>QUIZ_TYPES.map(([type,label])=>`<option value="${type}" ${selected===type?'selected':''}>${label}</option>`).join('');
 const modeButtons=list=>list.map(k=>`<button class="${quizMode===k?'selected':'secondary'}" aria-pressed="${quizMode===k}" data-qmode="${k}">${QUIZ_MODES[k][0]}</button>`).join('');
 const lifeChoice=quizLives===null?'off':quizLives===Infinity?'unlimited':String(quizLives);
 const lifeButtons=[['off','🛡️ Tanpa nyawa'],['1','💔 1 nyawa'],['2','🧡 2 nyawa'],['3','❤️ 3 nyawa'],['unlimited','♾️ Nyawa bebas']]
  .map(([value,label])=>`<button class="${lifeChoice===value?'selected':'secondary'}" aria-pressed="${lifeChoice===value}" data-qlives="${value}">${label}</button>`).join('');
 const challengeMode=quizLives!==null;
 const sizeButtons=[5,10,20].filter(size=>size<=n).map(size=>`<button class="secondary" data-start="${size}">Main ${size} soal</button>`);
 if(!sizeButtons.length||![5,10,20].includes(n))sizeButtons.push(`<button class="secondary" data-start="${n}">Main semua ${n} soal</button>`);
 return `<div class="panel minigame-options-page quiz-options">
 <div class="row wraprow minigame-options-header"><button class="ghost" data-minigame-hub>← Minigame</button><span class="badge">🎯 Kuis pilihan ganda</span></div>
 <h2 class="title">Atur sesi kuis</h2>
 <p class="muted">Pilih mode, nyawa, level, dan jenis soal sebelum mulai.</p>
 <section class="minigame-option-group"><h3>Mode waktu</h3><div class="minigame-option-buttons">${modeButtons(RANKED_QUIZ_MODES)}</div></section>
 <section class="minigame-option-group"><h3>Nyawa</h3><p class="muted small">Mode nyawa tidak masuk ranking.</p><div class="minigame-option-buttons">${lifeButtons}</div></section>
 <section class="minigame-option-group"><h3>Level JLPT</h3><div class="minigame-option-buttons">${tab('','Semua')}${QUIZ_LEVELS.map(l=>tab(l,l)).join('')}</div></section>
 <section class="minigame-option-group"><h3>Kategori soal</h3><div class="minigame-option-buttons">${typeButtons}</div></section>
 <p class="muted small quiz-ranking-note">Ranking dipisah sesuai pengaturan sesi.</p>
 ${challengeMode?'<p class="muted small">Pilih jumlah soal untuk sesi ini.</p>':''}
 ${n?`<section class="minigame-option-group quiz-start-group"><h3>Jumlah soal</h3><p class="muted small">${n} soal tersedia · ${QUIZ_SECONDS} detik per soal</p>
  <div class="minigame-option-buttons quiz-count-options">${sizeButtons.join('')}</div></section>`
  :`<div class="empty">${quizType==='campur'?'Belum ada soal di level ini.':'Belum ada soal kategori ini. Admin dapat mengatur kategori di Kelola soal.'}</div>`}
 ${admin()?`<h3>Kelola soal</h3>
  <button id="newQuiz">+ Tambah kuis</button> <button class="secondary" id="importQuiz">⬆ Import CSV</button>
  ${data.quizzes.map(q=>`<div class="row item"><span>${PanyaI18n.mark(q.question,'auto')}</span><span class="row"><select data-qsetlevel="${q.id}" style="width:auto">${options(q)}</select><select data-qsettype="${q.id}" style="width:auto">${typeOptions(q.question_type)}</select><button class="secondary" data-qedit="${q.id}">Edit</button><button class="danger" data-del="quizzes:${q.id}">Hapus</button></span></div>`).join('')}`:''}
 </div>`;
}

function quizForm(){
 modal('Tambah kuis',`<form id="form">
 <label>Pelajaran</label>
 <select name="lesson_id">
 <option value="">Tanpa pelajaran</option>
 ${data.lessons.map(l=>`<option value="${l.id}">${esc(l.title)}</option>`).join('')}
 </select>
 <label>Kategori soal</label><select name="question_type">${QUIZ_TYPES.map(([type,label])=>`<option value="${type}" ${type==='arti'?'selected':''}>${label}</option>`).join('')}</select>
 <label>Pertanyaan</label><textarea name="question" required></textarea>
 <p class="muted small">Furigana: tulis kanji lalu bacaannya dalam kurung siku, contoh 水[みず].</p>
 <label>Penjelasan</label><textarea name="explanation"></textarea>
 <label>Opsi (satu per baris)</label><textarea name="options" required></textarea>
 <label>Nomor jawaban benar</label><input name="correct" type="number" min="1" value="1" required>
 <button style="width:100%;margin-top:12px">Simpan</button>
 </form>`);

 $('form').onsubmit=async e=>{
  e.preventDefault();
  let f=new FormData(e.target);
  let opts=String(f.get('options')).split('\n').map(x=>x.trim()).filter(Boolean);
  let correct=+f.get('correct');

  if(opts.length<2||!Number.isInteger(correct)||correct<1||correct>opts.length){
   alert('Isi minimal 2 pilihan dan nomor jawaban yang benar.');
   return;
  }
  const btn=e.submitter;
  btn.disabled=true;

  let ins=await db.from('quizzes').insert({
   lesson_id:f.get('lesson_id')?+f.get('lesson_id'):null,
   question:f.get('question'),
   explanation:f.get('explanation')||null,
   question_type:f.get('question_type')
  }).select().single();

  if(ins.error){btn.disabled=false;alert(ins.error.message);return}

  let rows=opts.map((option_text,i)=>({
   quiz_id:ins.data.id,
   option_text,
   is_correct:i+1===correct,
   sort_order:i
  }));

  let r=await db.from('quiz_options').insert(rows);
  if(r.error){
   await db.from('quizzes').delete().eq('id',ins.data.id);
   btn.disabled=false;
   alert('Gagal menyimpan pilihan: '+r.error.message);
   return;
  }

  closeModal();
  await loadData();
  render();
 };
}

function bindQuiz(){
 document.querySelectorAll('[data-qlevel]').forEach(b=>b.onclick=()=>{quizLevel=b.dataset.qlevel;render()});
 document.querySelectorAll('[data-qtype]').forEach(b=>b.onclick=()=>{quizType=b.dataset.qtype;render()});
 document.querySelectorAll('[data-qsetlevel]').forEach(s=>s.onchange=async()=>{
  const r=await db.from('quizzes').update({level:s.value||null}).eq('id',s.dataset.qsetlevel).select();
  if(r.error||!r.data.length)alert('Level gagal disimpan: '+(r.error?.message||'cek izin update (RLS) di Supabase'));
  await loadData();
  render();
 });
 document.querySelectorAll('[data-qsettype]').forEach(s=>s.onchange=async()=>{
  const r=await db.from('quizzes').update({question_type:s.value}).eq('id',s.dataset.qsettype).select();
  if(r.error||!r.data.length)alert('Kategori soal gagal disimpan: '+(r.error?.message||'cek izin update (RLS) di Supabase'));
  await loadData();
  render();
 });
 document.querySelectorAll('[data-rank]').forEach(b=>b.onclick=()=>{
  const [total,week,level,mode]=b.dataset.rank.split(':');
  loadRank(Number(total),week==='1',level,mode);
 });
 if($('closeRank'))$('closeRank').onclick=()=>{rank=null;if(page==='ranking')page='quiz';render()};
 document.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>startQuiz(+b.dataset.start));
 document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>answerQuiz(b.dataset.answer));
 if($('nextQuizQuestion'))$('nextQuizQuestion').onclick=advanceQuiz;
 if($('quitQuiz'))$('quitQuiz').onclick=()=>{clearTimeout(quizTimer);game=null;render()};
 // Lanjutkan permainan yang tertunda karena pindah halaman.
 if(page==='quiz'&&game?.paused){game.paused=false;game.index++;nextQuestion()}
}
/* ===== MODE MAIN + EDIT SOAL (ADMIN) ===== */
const QUIZ_MODES={klasik:['⏱ Klasik',20],santai:['🧘 Santai',0],kilat:['⚡ Kilat',7]};
let quizMode='klasik';

const quizNextAsli=nextQuestion;
nextQuestion=function(){
 game.mode=game.mode||quizMode;
 quizNextAsli();
 clearTimeout(quizTimer);
 const detik=QUIZ_MODES[game.mode][1];
 if(detik)quizTimer=setTimeout(()=>answerQuiz(null),detik*1000);
};

const quizAnswerAsli=answerQuiz;
answerQuiz=function(id){
 quizAnswerAsli(id);
 if(Number.isFinite(game?.lives)&&game.wrong.length>=game.lives)game.list=game.list.slice(0,game.index+1);
};

const quizPageAsli=quizPage;
quizPage=function(){
 let html=quizPageAsli();
 if(!game||game.done||rank)return html;
 const detik=QUIZ_MODES[game.mode][1];
 if(!detik)return html.replace('height:10px;background:#ddd','display:none;background:#ddd');
 return html.replace(`quizbar ${QUIZ_SECONDS}s`,`quizbar ${detik}s`);
};

const quizMenuAsli=quizMenu;
quizMenu=function(){
 const detik=QUIZ_MODES[quizMode][1];
 return quizMenuAsli()
  .replace(`${QUIZ_SECONDS} detik per soal`,detik?`${detik} detik per soal`:'tanpa batas waktu');
};

function quizEdit(id){
 const q=data.quizzes.find(x=>String(x.id)===id);
 const opsi=[...q.quiz_options].sort((a,b)=>a.sort_order-b.sort_order);
 modal('Edit soal',`<form id="form">
 <label>Pertanyaan</label><textarea name="question" required>${esc(q.question)}</textarea>
 <p class="muted small">Furigana: tulis kanji lalu bacaannya dalam kurung siku, contoh 水[みず].</p>
 <label>Penjelasan</label><textarea name="explanation">${esc(q.explanation||'')}</textarea>
 <label>Kategori soal</label><select name="question_type">${QUIZ_TYPES.map(([type,label])=>`<option value="${type}" ${q.question_type===type?'selected':''}>${label}</option>`).join('')}</select>
 <label>Level</label><select name="level">${['',...QUIZ_LEVELS].map(l=>`<option value="${l}" ${(q.level||'')===l?'selected':''}>${l||'Tanpa level'}</option>`).join('')}</select>
 ${opsi.map((o,i)=>`<label>Pilihan ${i+1}</label><input name="o${o.id}" value="${esc(o.option_text)}" required>`).join('')}
 <label>Jawaban benar</label><select name="correct">${opsi.map((o,i)=>`<option value="${o.id}" ${o.is_correct?'selected':''}>Pilihan ${i+1}</option>`).join('')}</select>
 <button style="width:100%;margin-top:12px">Simpan</button></form>`);
 $('form').onsubmit=async e=>{
  e.preventDefault();
  const f=new FormData(e.target);
  const hasil=await Promise.all([
   db.from('quizzes').update({question:f.get('question'),explanation:f.get('explanation')||null,level:f.get('level')||null,question_type:f.get('question_type')}).eq('id',q.id).select(),
   ...opsi.map(o=>db.from('quiz_options').update({option_text:f.get('o'+o.id),is_correct:f.get('correct')===String(o.id)}).eq('id',o.id).select())
  ]);
  if(hasil.some(r=>r.error||!r.data.length))alert('Sebagian gagal disimpan. Cek izin update di Supabase.');
  else closeModal();
  await loadData();
  render();
 };
}

const quizBindAsli=bindQuiz;
bindQuiz=function(){
 quizBindAsli();
 document.querySelectorAll('[data-qmode]').forEach(b=>b.onclick=()=>{quizMode=b.dataset.qmode;render()});
 document.querySelectorAll('[data-qlives]').forEach(b=>b.onclick=()=>{
  const value=b.dataset.qlives;
  const selected=value==='off'?null:value==='unlimited'?Infinity:Number(value);
  quizLives=quizLives===selected?null:selected;
  render();
 });
 document.querySelectorAll('[data-start-flash]').forEach(b=>b.onclick=()=>{quizSource='flash';startQuiz(Infinity)});
 document.querySelectorAll('[data-qedit]').forEach(b=>b.onclick=()=>quizEdit(b.dataset.qedit));
};
/* Furigana: 探[さが]す tampil dengan bacaan di atas kanji */
const quizPageFuri=quizPage;
quizPage=()=>quizPageFuri().replace(/([一-龯々]+)\[([ぁ-ゖー]+)\]/g,'<ruby>$1<rt>$2</rt></ruby>');
