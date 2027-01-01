/* Core state, Supabase setup, authentication, data loading, navigation, and render dispatcher.
   Classic script: loaded in order from index.html to preserve shared app state. */

'use strict';

const SUPABASE_URL='https://tjmkmjfstcyvldjnnxii.supabase.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_0NrG-h5y2R3zQ-vTqEj-Uw_28mwc4cL';
const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY);

const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

let user=null,profile=null,authMode='login',page='home',appLanguage='id';
let dataLoaded=false;
let data={categories:[],lessons:[],vocabulary:[],flashcards:[],grammar:[],quizzes:[],flashQuizItems:[],flashQuizError:null,progress:[],reviews:[],favorites:[],notes:[],streak:null,answers:[],folders:[],activityEvents:[]};
let cardIndex=0,retryIndex=0,rememberIndex=0,allReviewIndex=0,reviewMode='due',showBack=false,activeFolderId=null,reviewFolderId=null;
const savingReviews=new Set();
const streakActivityTypes=new Set([
 'kana_practice','kanji_practice','kana_sprint','kanji_sprint',
 'package_repeat','package_match','package_quiz','crossword_completed','conjugation_completed','word_order_completed','wow_completed'
]);
let showRememberedList=true;
const admin=()=>profile?.role==='admin';

function status(id,s){
 const message=s||'';
 $(id).textContent=window.PanyaI18n?.text(message)||message;
}
function modal(title,html){
 $('modalTitle').textContent=title;
 $('modalBody').innerHTML=html;
 $('modal').classList.remove('hidden');
 window.PanyaI18n?.localize(document.body);
}
function closeModal(){$('modal').classList.add('hidden')}

$('closeModal').onclick=closeModal;
$('modal').addEventListener('click',e=>{if(e.target===$('modal'))closeModal()});

function setAuthMode(m){
 authMode=m;
 $('loginTab').className=m==='login'?'':'secondary';
 $('registerTab').className=m==='register'?'':'secondary';
 $('nameField').classList.toggle('hidden',m!=='register');
 $('authSubmit').textContent=m==='login'?'Masuk':'Buat akun';
 status('authMsg','');
}
$('loginTab').onclick=()=>setAuthMode('login');
$('registerTab').onclick=()=>setAuthMode('register');

$('authForm').onsubmit=async e=>{
 e.preventDefault();
 status('authMsg','Memproses...');
 let email=$('email').value.trim(),password=$('password').value;
 let r;
 if(authMode==='register')
  r=await db.auth.signUp({email,password,options:{data:{display_name:$('displayName').value.trim()}}});
 else
  r=await db.auth.signInWithPassword({email,password});
 if(r.error){status('authMsg',r.error.message);return}
 if(authMode==='register'&&!r.data.session){
  status('authMsg','Pendaftaran berhasil. Periksa email untuk konfirmasi, lalu masuk.');
  return;
 }
 if(r.data.user)await boot(r.data.user);
};

async function logoutUser(){
 const result=await db.auth.signOut();
 if(result.error){alert('Gagal keluar: '+result.error.message);return}
 user=null;profile=null;
 appLanguage='id';
 window.PanyaI18n?.setCurrentLanguage(appLanguage);
 $('appView').classList.add('hidden');
 $('authView').classList.remove('hidden');
 window.PanyaI18n?.localize(document.body);
}
if($('logoutBtn'))$('logoutBtn').onclick=logoutUser;

// Cegah boot berjalan dua kali bersamaan (bisa membuat folder ganda).
let booting=null;
function boot(u){
 if(!booting)booting=bootRun(u).finally(()=>{booting=null});
 return booting;
}

async function bootRun(u){
 user=u;
 appLanguage=u.user_metadata?.preferred_language==='en'?'en':'id';
 window.PanyaI18n?.setCurrentLanguage(appLanguage);
 dataLoaded=false;
 const p=await db.from('profiles').select('id,username,display_name,role,avatar_url').eq('id',u.id).maybeSingle();
 if(p.error){
  $('authView').classList.remove('hidden');
  status('authMsg','Gagal membaca profil: '+p.error.message);
  return;
 }
 profile=p.data||{display_name:u.email,role:'user'};
 $('authView').classList.add('hidden');
 $('appView').classList.remove('hidden');
 $('welcome').textContent=(profile.display_name||u.email)+(admin()?' · Admin':'');
 $('adminNav').classList.toggle('hidden',!admin());
 await loadData();
 if(data.folders.length===0&&!failedTables.has('flashcard_folders')){
  const names=['A. Kasual','B. Formal','C. Nonformal'];
  const made=await db.from('flashcard_folders').insert(names.map((name,i)=>({user_id:user.id,name,sort_order:i})));
  if(!made.error)await loadData();
 }
 showFlame();
 render();
}

// Lanjut jika kemarin aktif; hangus (mulai dari 1) jika ada hari yang terlewat.
function nextStreak(s,now=new Date()){
 const today=now.toLocaleDateString('en-CA');
 if(s?.last_study_date===today)return null;
 const y=new Date(now);
 y.setDate(y.getDate()-1);
 const current=s?.last_study_date===y.toLocaleDateString('en-CA')?(s.current_streak||0)+1:1;
 return {current_streak:current,longest_streak:Math.max(current,s?.longest_streak||0),last_study_date:today};
}

async function syncStreak(){
 const next=nextStreak(data.streak);
 if(!next)return;
 const r=await db.from('user_streaks').upsert({user_id:user.id,...next},{onConflict:'user_id'}).select().single();
 if(r.error){console.warn('user_streaks',r.error.message);return}
 data.streak=r.data;
}

function currentStreak(){
 const last=data.streak?.last_study_date;
 if(!last)return 0;
 const today=new Date(),todayKey=today.toLocaleDateString('en-CA');
 const yesterday=new Date(today);
 yesterday.setDate(yesterday.getDate()-1);
 return last===todayKey||last===yesterday.toLocaleDateString('en-CA')
  ?Number(data.streak?.current_streak)||0
  :0;
}

// Api yang berkedip dan berjalan bolak-balik di samping nama.
function showFlame(){
 if(!$('flameStyle')){
  const st=document.createElement('style');
  st.id='flameStyle';
  st.textContent=`
.flame-track,.flame-walk{display:inline-block;vertical-align:middle}
.flame-track{margin:0 2px 0 8px}
.flame{display:inline-block;font-size:24px;transform-origin:50% 100%;animation:flicker .45s ease-in-out infinite alternate}
@keyframes flicker{from{transform:scale(1) rotate(-7deg)}to{transform:scale(1.18,1.28) rotate(7deg);filter:drop-shadow(0 0 6px orange)}}
@media (prefers-reduced-motion:reduce){.flame{animation:none}}`;
 }
 $('streakFlame')?.remove();
 const s=data.streak;
 if(s?.last_study_date!==new Date().toLocaleDateString('en-CA'))return;
 const el=document.createElement('span');
 el.id='streakFlame';
 el.innerHTML=`<span class="flame-track"><span class="flame-walk"><span class="flame">🔥</span></span></span> <b>${Number(s.current_streak)||0} hari</b>`;
 $('welcome').appendChild(el);
}

const failedTables=new Set();
async function get(table,query,single=false){
 failedTables.delete(table);
 const fail=e=>{failedTables.add(table);console.warn(table,e.message)};
 // maybeSingle() masih punya .range, jadi query satu baris harus ditandai.
 if(single||!query.range){
  const r=await query;
  if(r.error)fail(r.error);
  return r.data??(single?null:[]);
 }
 // Ambil bertahap agar tidak terpotong di batas 1.000 baris.
 if(['categories','lessons','vocabulary','flashcards','grammar','quizzes','flashcard_folders'].includes(table))query=query.order('id');
 const all=[];
 for(;;){
  const r=await query.range(all.length,all.length+999);
  if(r.error){fail(r.error);break}
  if(!r.data.length)break;
    all.push(...r.data);
  if(r.data.length<1000)break;
 }
 return all;
}

async function trackLearningActivity(activity){
 if(!user)return false;
 if(streakActivityTypes.has(activity.type)){
  await syncStreak();
  showFlame();
 }
 const payload={
  user_id:user.id,
  activity_type:activity.type,
  title:String(activity.title).slice(0,120),
  detail:String(activity.detail||'').slice(0,240),
  score:activity.score??null,
  total:activity.total??null
 };
 try{
  const result=await db.from('user_activity_events').insert(payload).select('*').single();
  if(result.error)throw new Error(result.error.message);
  data.activityEvents.unshift(result.data);
  return true;
 }catch(error){
   const message=error instanceof Error?error.message:String(error);
   console.warn('user_activity_events',message);
   const migration=activity.type==='crossword_completed'
    ?'20261230_crossword_activity_log.sql (atau 20261230_profile_activity_log.sql untuk instalasi baru)'
    :activity.type==='conjugation_completed'
     ?'20261230_conjugation_activity_log.sql (atau 20261230_profile_activity_log.sql untuk instalasi baru)'
     :['word_order_completed','wow_completed'].includes(activity.type)
      ?'20270101_minigame_activity_types.sql'
      :'20261230_profile_activity_log.sql';
   alert('Aktivitas selesai, tetapi gagal disimpan ke profil. Pastikan migration panyalearn data/supabase/migrations/'+migration+' sudah dijalankan. Error: '+message);
  return false;
 }
}

function clearLocalAccountData(userId){
 const prefixes=[
  `kanaSprintBest:user:${userId}:`,
  `antrian-review-${userId}`,
  `id-sesi-review-${userId}`,
  `antrian-kartu-terjadwal-${userId}`,
  `panyalearn:crossword:${userId}`,
  `panyalearn:crossword-settings:${userId}`
 ];
 try{
  for(let i=localStorage.length-1;i>=0;i--){
   const key=localStorage.key(i);
   const isLegacyKanaBest=key?.startsWith('kanaSprintBest:')&&!key.startsWith('kanaSprintBest:user:');
   if(key&&(prefixes.some(prefix=>key.startsWith(prefix))||isLegacyKanaBest))localStorage.removeItem(key);
  }
  return '';
 }catch(error){
  const message=error instanceof Error?error.message:String(error);
  console.warn('local account data cleanup',message);
  return message;
 }
}

async function loadData(){
 const uid=user.id;
 const [categories,lessons,vocabulary,flashcards,grammar,quizzes,progress,reviews,favorites,notes,streak,answers,folders,activityEvents]=await Promise.all([
  get('categories',db.from('categories').select('*').order('sort_order')),
  get('lessons',db.from('lessons').select('*').order('sort_order')),
  get('vocabulary',db.from('vocabulary').select('*').order('id',{ascending:false})),
  get('flashcards',db.from('flashcards').select('*').eq('user_id',uid).order('id',{ascending:false})),
  get('grammar',db.from('grammar').select('*').order('id',{ascending:false})),
  get('quizzes',db.from('quizzes').select('*,quiz_options(*)').order('sort_order')),
  get('user_progress',db.from('user_progress').select('*').eq('user_id',uid)),
  get('review_history',db.from('review_history').select('*').eq('user_id',uid).order('reviewed_at',{ascending:false})),
  get('favorites',db.from('favorites').select('*').eq('user_id',uid)),
  get('user_notes',db.from('user_notes').select('*').eq('user_id',uid).order('created_at',{ascending:false})),
  get('user_streaks',db.from('user_streaks').select('*').eq('user_id',uid).maybeSingle(),true),
  get('user_answers',db.from('user_answers').select('*').eq('user_id',uid)),
  get('flashcard_folders',db.from('flashcard_folders').select('*').eq('user_id',uid).order('sort_order')),
  get('user_activity_events',db.from('user_activity_events').select('*').eq('user_id',uid).order('created_at',{ascending:false}))
 ]);
 Object.assign(data,{categories,lessons,vocabulary,flashcards,grammar,quizzes,progress,reviews,favorites,notes,streak,answers,folders,activityEvents});
 dataLoaded=true;
 if(cardIndex>=flashcards.length)cardIndex=Math.max(0,flashcards.length-1);
}

function nav(){
 const groups={
  dictionary:['dictionary','kana','kanji'],
  activity:['lessons','flashcards','review','packages','quiz','ranking','shun','saved','admin']
 };
 document.querySelectorAll('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));
 document.querySelectorAll('[data-nav-group]').forEach(group=>{
  const isActive=groups[group.dataset.navGroup]?.includes(page)===true;
  group.querySelector('summary').classList.toggle('active',isActive);
 });
}

function render(){
 nav();
 let html=page==='home'?homePage():
 page==='dictionary'?(window.PanyaDictionary?window.PanyaDictionary.page():'<div class="panel"><p class="notice" role="alert">Kamus gagal dimuat. Muat ulang halaman untuk mencoba lagi.</p></div>'):
 page==='kana'?kanaPage():
 page==='kanji'?kanaPage():
 page==='lessons'?lessonPage():
 page==='vocabulary'?vocabPage():
 page==='flashcards'?(activeFolderId?folderDetailPage():flashPage()):
 page==='review'?reviewPage():
 page==='packages'?paketPage():
 page==='grammar'?grammarPage():
 page==='quiz'?quizPage():
 page==='ranking'?(window.PanyaLeaderboard?window.PanyaLeaderboard.page():rankPage()):
 page==='saved'?savedPage():
 page==='profile'?profilePage():
 page==='admin'&&admin()?adminPage():
 '<div class="panel">Akses admin diperlukan.</div>';
 $('page').innerHTML=html;
 window.PanyaI18n?.localize(document.body);
 bind();
}

document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{
 const previousPage=page;
 if(window.matchMedia('(max-width:720px)').matches){
  document.querySelectorAll('[data-nav-group]').forEach(group=>group.open=false);
 }
 if(page==='quiz'&&b.dataset.page!=='quiz'&&typeof leaveCurrentMiniGame==='function')leaveCurrentMiniGame();
 if((page==='kana'||page==='kanji')&&b.dataset.page!==page){leaveKanaPage();kanaView='table'}
 page=b.dataset.page;
 if(page!=='ranking'&&typeof rank!=='undefined')rank=null;
 if(page==='ranking'&&window.PanyaLeaderboard){
  window.PanyaLeaderboard.open('quiz','',{page:previousPage,minigameView:previousPage==='quiz'?'hub':minigameView});
  return;
 }
 if(page==='ranking'){loadRank(10,true);return}
 if(page==='review'){reviewFolderId=null;reviewMode='due';cardIndex=0;retryIndex=0;rememberIndex=0;allReviewIndex=0;showBack=false;}
 render();
});

async function save(table,payload,id){
 let q=id?db.from(table).update(payload).eq('id',id):db.from(table).insert(payload);
 let r=await q;
 if(r.error){alert('Gagal menyimpan '+table+': '+r.error.message);return false}
 if(table==='user_notes')await trackLearningActivity({type:'note_saved',title:'Catatan belajar disimpan',detail:'Catatan belajar diperbarui'});
 closeModal();await loadData();render();return true;
}

async function deleteRow(table,id){
 if(!confirm('Hapus data ini?'))return false;
 let r=await db.from(table).delete().eq('id',id);
 if(r.error){alert('Gagal menghapus: '+r.error.message);return false}
 if(table==='favorites')await trackLearningActivity({type:'favorite_removed',title:'Favorit dihapus',detail:'Item dihapus dari daftar favorit'});
 if(table==='user_notes')await trackLearningActivity({type:'note_deleted',title:'Catatan belajar dihapus',detail:'Catatan dihapus'});
 await loadData();render();
 return true;
}

// Setiap fitur memasang tombolnya sendiri.
function bind(){
 bindHome();
 if(page==='kana'||page==='kanji')bindKana();
 bindLessons();bindVocabulary();bindQuiz();bindSaved();bindAdmin();bindImport();bindFlashcardEvents();bindPaket();bindProfile();
 window.PanyaLeaderboard?.bind();
 if(page==='dictionary'&&window.PanyaDictionary)window.PanyaDictionary.bind();
 document.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{
  let [t,id]=b.dataset.del.split(':');deleteRow(t,id);
 });
}
