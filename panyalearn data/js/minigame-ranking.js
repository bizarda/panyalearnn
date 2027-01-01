(function(){
const GAME_OPTIONS=[
 ['quiz','Kuis'],
 ['conjugation','Konjugasi'],
 ['kana','Kana Sprint'],
 ['kanji','Kanji Sprint'],
 ['crossword','Teka-teki silang'],
 ['wow','WOW: Roda Kana'],
 ['word_order','Susun Kalimat']
];
const SCORE_GAMES=new Set(['kana','kanji']);
let ranking={gameId:'quiz',variant:'',variants:[],rows:null,error:'',request:0};
let returnLocation={page:'quiz',minigameView:'hub'};

function elapsedLabel(milliseconds){
 const seconds=Math.floor(milliseconds/1000),tenths=Math.floor(milliseconds%1000/100);
 return seconds>=60
  ?`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}.${tenths}`
  :`${seconds}.${tenths} dtk`;
}

function scoreLabel(row){
 const details=[`${row.score}/${row.total} benar`];
 if(SCORE_GAMES.has(row.game_id))details.push(`${row.accuracy||0}%`);
 return details.join(' · ');
}

function rankingPage(){
 const rows=ranking.rows||[];
 const myIndex=rows.findIndex(row=>row.user_id===user?.id);
 const gameOptions=GAME_OPTIONS.map(([value,label])=>
  `<option value="${value}" ${ranking.gameId===value?'selected':''}>${label}</option>`
 ).join('');
 const variantOptions=ranking.variants.length
  ?ranking.variants.map(variant=>`<option value="${esc(variant)}" ${ranking.variant===variant?'selected':''}>${esc(variant)}</option>`).join('')
  :'<option value="">Belum ada rekor</option>';
 const line=(row,index)=>`<div class="ranking-row${row.user_id===user?.id?' is-you':''}">
  <span class="ranking-player"><b>${['🥇','🥈','🥉'][index]||`${index+1}.`} ${esc(row.display_name)}</b><small>${esc(scoreLabel(row))}</small></span>
  <b class="ranking-result">${SCORE_GAMES.has(row.game_id)?`${row.score} benar`:elapsedLabel(row.elapsed_ms)}</b>
 </div>`;
 const isScore=SCORE_GAMES.has(ranking.gameId);
 return `<section class="panel minigame-leaderboard">
  <div class="row wraprow"><h2 class="title">🏆 Ranking</h2><span class="badge">${isScore?'Jumlah benar':'Waktu tercepat'}</span></div>
  <div class="leaderboard-filters">
   <label>Game<select data-leaderboard-game>${gameOptions}</select></label>
   <label>Sesi<select data-leaderboard-variant ${ranking.variants.length?'':'disabled'}>${variantOptions}</select></label>
  </div>
  <p class="muted small">${isScore?'Urutan: jumlah benar, akurasi, lalu waktu.':'Urutan: waktu tercepat, lalu jumlah benar.'} Menampilkan rekor terbaik tiap pemain.</p>
  ${ranking.error?`<p class="notice" role="alert">${esc(ranking.error)}</p>`:
   !ranking.rows?'<p class="muted">Memuat ranking…</p>':
   !rows.length?'<div class="empty">Belum ada rekor untuk mode ini.</div>':
   rows.slice(0,10).map(line).join('')+(myIndex>=10?`<p class="muted small">Peringkat kamu: ${myIndex+1}</p>${line(rows[myIndex],myIndex)}`:'')}
  <button class="ghost" data-leaderboard-back>Kembali</button>
 </section>`;
}

async function loadRanking(gameId,preferredVariant=''){
 const request=++ranking.request;
 ranking={...ranking,gameId,variant:preferredVariant,variants:[],rows:null,error:'',request};
 render();
 const result=await db.from('minigame_scores')
  .select('game_id,variant,user_id,display_name,score,total,elapsed_ms,accuracy,created_at')
  .eq('game_id',gameId)
  .order('created_at',{ascending:false})
  .limit(1000);
 if(ranking.request!==request)return;
 if(result.error){
  ranking={...ranking,rows:[],error:`Gagal memuat ranking: ${result.error.message}. Pastikan migration 20270102_minigame_leaderboard.sql sudah dijalankan.`};
  if(page==='ranking')render();
  return;
 }
 const variants=[...new Set((result.data||[]).map(row=>row.variant))];
 const variant=preferredVariant||variants[0]||'';
 if(preferredVariant&&!variants.includes(preferredVariant))variants.unshift(preferredVariant);
 ranking={...ranking,variants,variant,rows:variant?null:[]};
 if(variant)await loadVariantRanking();
 else if(page==='ranking')render();
}

async function recordScore({gameId,variant,score,total,elapsedMs,accuracy=null}){
 if(!user?.id)return{ok:false,error:'Masuk ke akun untuk menyimpan rekor.'};
 if(!GAME_OPTIONS.some(([id])=>id===gameId))return{ok:false,error:'Jenis game tidak valid.'};
 const payload={
  p_game_id:gameId,
  p_variant:String(variant).slice(0,120),
  p_score:Math.max(0,Math.floor(Number(score)||0)),
  p_total:Math.max(0,Math.floor(Number(total)||0)),
  p_elapsed_ms:Math.max(1,Math.floor(Number(elapsedMs)||0)),
  p_accuracy:accuracy===null?null:Math.max(0,Math.min(100,Math.round(Number(accuracy)||0)))
 };
 try{
  const result=await db.rpc('submit_minigame_score',payload);
  if(result.error)return{ok:false,error:`${result.error.message}. Pastikan migration 20270102_minigame_leaderboard.sql sudah dijalankan.`};
  return{ok:true,recorded:result.data===true};
 }catch(error){
  const message=error instanceof Error?error.message:String(error);
  console.error('Unable to submit minigame score',message);
  return{ok:false,error:`${message}. Pastikan migration 20270102_minigame_leaderboard.sql sudah dijalankan.`};
 }
}

function open(gameId,variant='',origin=null){
 if(origin)returnLocation=origin;
 else if(page!=='ranking')returnLocation={page,minigameView};
 rank=null;
 page='ranking';
 loadRanking(gameId,variant);
}

function bind(){
 document.querySelectorAll('[data-leaderboard-game]').forEach(select=>select.onchange=()=>loadRanking(select.value));
 document.querySelectorAll('[data-leaderboard-variant]').forEach(select=>select.onchange=()=>{
  ranking={...ranking,variant:select.value,rows:null,error:''};
  render();
  loadVariantRanking();
 });
 document.querySelectorAll('[data-game-ranking]').forEach(button=>button.onclick=()=>{
  open(button.dataset.gameRanking,button.dataset.gameVariant||'');
 });
 document.querySelectorAll('[data-leaderboard-back]').forEach(button=>button.onclick=()=>{
  page=returnLocation.page||'quiz';
  minigameView=returnLocation.minigameView||'hub';
  render();
 });
}

async function loadVariantRanking(){
 const request=++ranking.request;
 const {gameId,variant}=ranking;
 if(!variant){
  ranking={...ranking,rows:[]};
  if(page==='ranking')render();
  return;
 }
 const isScore=SCORE_GAMES.has(gameId);
 let query=db.from('minigame_scores')
  .select('game_id,variant,user_id,display_name,score,total,elapsed_ms,accuracy,created_at')
  .eq('game_id',gameId).eq('variant',variant);
 const fields=isScore
  ?[['score',false],['accuracy',false],['elapsed_ms',true],['created_at',true]]
  :[['elapsed_ms',true],['score',false],['accuracy',false],['created_at',true]];
 fields.forEach(([field,ascending])=>{query=query.order(field,{ascending})});
 const result=await query.limit(1000);
 if(ranking.request!==request)return;
 if(result.error)ranking={...ranking,error:`Gagal memuat ranking: ${result.error.message}. Pastikan migration 20270102_minigame_leaderboard.sql sudah dijalankan.`,rows:[]};
 else ranking={...ranking,rows:result.data||[]};
 if(page==='ranking')render();
}

window.PanyaLeaderboard={page:rankingPage,bind,open,recordScore};
})();
