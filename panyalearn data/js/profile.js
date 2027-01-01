let profileNotice='';
let profileTrendRange='1M';
const profileTrendVisible={flashcards:true,quizzes:true,materials:true,kanaKanji:true,packages:true,other:true};
const PROFILE_TREND_RANGES=[['7D','7 hari',7],['1M','1 bulan',30],['3M','3 bulan',90],['6M','6 bulan',180],['1Y','1 tahun',365],['ALL','Semua',null]];
const PROFILE_ACTIVITY_LABELS={
 kana_practice:'Latihan Kana',kanji_practice:'Latihan Kanji',
 kana_sprint:'Kana Sprint',kanji_sprint:'Kanji Sprint',
 package_repeat:'Ulangi pintar',package_match:'Cocokkan paket',package_quiz:'Kuis paket',crossword_completed:'Teka-teki silang',conjugation_completed:'Konjugasi',word_order_completed:'Susun Kalimat',wow_completed:'WOW: Roda Kana',
 favorite_added:'Favorit',favorite_removed:'Favorit',note_saved:'Catatan',note_deleted:'Catatan',
 video_started:'Video'
};
const PROFILE_ACTIVITY_GROUPS={
 kana_practice:'kanaKanji',kanji_practice:'kanaKanji',kana_sprint:'kanaKanji',kanji_sprint:'kanaKanji',
 package_repeat:'packages',package_match:'packages',package_quiz:'packages',crossword_completed:'packages',conjugation_completed:'packages',word_order_completed:'packages',wow_completed:'packages',
 favorite_added:'other',favorite_removed:'other',note_saved:'other',note_deleted:'other',video_started:'other'
};
const PROFILE_AVATAR_FILES=[
 '01_manusia_ksatria.png','02_manusia_penyihir.png','03_manusia_petani.png','04_manusia_koki_roti.png',
 '05_manusia_ninja.png','06_hewan_kucing_oren.png','07_hewan_shiba_inu.png','08_hewan_katak.png',
 '09_hewan_burung_hantu.png','10_hewan_kapibara.png','11_bajak_laut_kapten.png','12_bajak_laut_kru.png',
 '13_bajak_laut_kakaktua.png','14_bajak_laut_anak_kabin.png','15_bajak_laut_tengkorak.png',
 '16_elf_pemanah.png','17_elf_penyihir_bulan.png','18_dwarf_pandai_besi.png','19_dwarf_ksatria.png',
 '20_dwarf_penambang.png'
];
const PROFILE_AVATARS=[
 {id:'cat',label:'Kucing Panyalearn',src:'./panyalearn%20data/img/cat.gif'},
 ...PROFILE_AVATAR_FILES.map((file,index)=>({
  id:`profil-${String(index+1).padStart(2,'0')}`,
  label:file.replace(/^\d+_/,'').replace(/_/g,' ').replace(/^\w/,letter=>letter.toUpperCase()),
  src:`./panyalearn%20data/profil/${file}`
 }))
];
const profileTrendDirection=(current,previous)=>current>previous?'up':current<previous?'down':'flat';

function profileDate(value,withTime=false){
 if(!value)return '—';
 const date=new Date(value);
 if(Number.isNaN(date.getTime()))return '—';
 const locale=window.PanyaI18n?.getLanguage()==='en'?'en-US':'id-ID';
 return date.toLocaleString(locale,withTime
  ?{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}
  :{day:'numeric',month:'long',year:'numeric'});
}

function profileDateKey(value){
 if(!value)return null;
 if(typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value))return value;
 const date=new Date(value);
 return Number.isNaN(date.getTime())?null:date.toLocaleDateString('en-CA');
}

function profileAnswerDate(answer){
 return answer.answered_at||answer.created_at||answer.updated_at||null;
}

function profileAvatarUrl(){
 const raw=profile?.avatar_url;
 if(!raw)return '';
 if(PROFILE_AVATARS.some(avatar=>avatar.src===raw))return new URL(raw,document.baseURI).href;
 try{
  const url=new URL(raw);
  return ['https:','http:'].includes(url.protocol)?url.href:'';
 }catch{return ''}
}

function profileStats(){
 const completed=new Set(data.progress.filter(x=>x.status==='completed').map(x=>String(x.lesson_id)));
 const words=new Set();
 for(const lesson of data.lessons){
  if(!completed.has(String(lesson.id)))continue;
  for(const word of lesson.content?.v||[])words.add(JSON.stringify([word[0]||'',word[1]||'']));
 }

 const latestReview=new Map();
 for(const review of data.reviews){
  const id=String(review.flashcard_id);
  if(!latestReview.has(id))latestReview.set(id,review);
 }
 const mastered=[...latestReview.values()].filter(x=>x.rating==='good'||x.rating==='easy').length;
 const days=new Set();
 for(const review of data.reviews){const day=profileDateKey(review.reviewed_at);if(day)days.add(day)}
 for(const answer of data.answers){const day=profileDateKey(profileAnswerDate(answer));if(day)days.add(day)}
 for(const row of data.progress){const day=profileDateKey(row.updated_at);if(day)days.add(day)}
 for(const event of data.activityEvents){const day=profileDateKey(event.created_at);if(day)days.add(day)}

 const byLevel=Object.fromEntries(['N5','N4','N3','N2','N1'].map(level=>[level,{correct:0,total:0}]));
 const quizById=new Map(data.quizzes.map(q=>[String(q.id),q]));
 for(const answer of data.answers){
  const level=quizById.get(String(answer.quiz_id))?.level;
  if(!byLevel[level])continue;
  byLevel[level].total++;
  if(answer.is_correct===true)byLevel[level].correct++;
 }
 const total=data.answers.length;
 const correct=data.answers.filter(x=>x.is_correct===true).length;
 return {
  vocabulary:failedTables.has('user_progress')||failedTables.has('lessons')?null:words.size,
  completedMaterials:failedTables.has('user_progress')?null:completed.size,
  mastered:failedTables.has('review_history')?null:mastered,
  studyDays:['review_history','user_answers','user_progress'].some(x=>failedTables.has(x))?null:days.size,
  streak:failedTables.has('user_streaks')?null:currentStreak(),
  answers:failedTables.has('user_answers')?null:total,
  accuracy:failedTables.has('user_answers')?null:(total?Math.round(correct/total*100):0),
  byLevel:failedTables.has('user_answers')||failedTables.has('quizzes')?null:byLevel,
  quizById
 };
}

function profileTrendData(){
 if(['review_history','user_answers','user_progress'].some(x=>failedTables.has(x)))return {error:true,points:[]};
 const daily=new Map();
 const rowFor=day=>{
  if(!daily.has(day))daily.set(day,{flashcards:0,quizzes:0,quizCorrect:0,materials:0,kanaKanji:0,packages:0,other:0});
  return daily.get(day);
 };
 for(const row of data.reviews){const day=profileDateKey(row.reviewed_at);if(day)rowFor(day).flashcards++}
 for(const row of data.answers){
  const day=profileDateKey(profileAnswerDate(row));
  if(day){
   rowFor(day).quizzes++;
   if(row.is_correct===true)rowFor(day).quizCorrect++;
  }
 }
 for(const row of data.progress){
  if(row.status!=='completed')continue;
  const day=profileDateKey(row.updated_at);
  if(day)rowFor(day).materials++;
 }
 for(const event of data.activityEvents){
  const day=profileDateKey(event.created_at),group=PROFILE_ACTIVITY_GROUPS[event.activity_type];
  if(day&&group)rowFor(day)[group]++;
 }

 const end=new Date();end.setHours(0,0,0,0);
 const endKey=profileDateKey(end);
 const activityDays=[...daily.keys()].filter(day=>day<=endKey).sort();
 if(!activityDays.length)return {error:false,points:[],hasActivity:false};
 const selected=PROFILE_TREND_RANGES.find(x=>x[0]===profileTrendRange)||PROFILE_TREND_RANGES[1];
 const start=selected[2]===null?new Date(`${activityDays[0]}T00:00:00`):new Date(end);
 if(selected[2]!==null)start.setDate(start.getDate()-selected[2]+1);
 const startKey=profileDateKey(start);
 const points=[];
 for(const day=new Date(start);day<=end;day.setDate(day.getDate()+1)){
  const key=profileDateKey(day),value=daily.get(key)||{flashcards:0,quizzes:0,quizCorrect:0,materials:0,kanaKanji:0,packages:0,other:0};
  points.push({day:key,...value});
 }
 return {error:false,points,hasActivity:activityDays.some(day=>day>=startKey)};
}

function profileQuizAccuracyData(){
 if(failedTables.has('user_answers'))return {error:true,points:[],hasActivity:false};
 const daily=new Map();
 for(const answer of data.answers){
  const day=profileDateKey(profileAnswerDate(answer));
  if(!day)continue;
  if(!daily.has(day))daily.set(day,{correct:0,total:0});
  const result=daily.get(day);
  result.total++;
  if(answer.is_correct===true)result.correct++;
 }
 for(const event of data.activityEvents){
  if(!['package_quiz','word_order_completed','wow_completed'].includes(event.activity_type))continue;
  const day=profileDateKey(event.created_at),score=Number(event.score),total=Number(event.total);
  if(!day||!Number.isFinite(score)||!Number.isFinite(total)||total<=0)continue;
  if(!daily.has(day))daily.set(day,{correct:0,total:0});
  const result=daily.get(day);
  result.correct+=score;
  result.total+=total;
 }
 const end=new Date();end.setHours(0,0,0,0);
 const endKey=profileDateKey(end);
 const activityDays=[...daily.keys()].filter(day=>day<=endKey).sort();
 if(!activityDays.length)return {error:false,points:[],hasActivity:false};
 const selected=PROFILE_TREND_RANGES.find(x=>x[0]===profileTrendRange)||PROFILE_TREND_RANGES[1];
 const start=selected[2]===null?new Date(`${activityDays[0]}T00:00:00`):new Date(end);
 if(selected[2]!==null)start.setDate(start.getDate()-selected[2]+1);
 const startKey=profileDateKey(start);
 const points=[];
 for(const day=new Date(start);day<=end;day.setDate(day.getDate()+1)){
  const key=profileDateKey(day),result=daily.get(key)||{correct:0,total:0};
  points.push({
   day:key,
   correct:result.correct,
   total:result.total,
   accuracy:result.total?Math.round(result.correct/result.total*100):null
  });
 }
 return {error:false,points,hasActivity:activityDays.some(day=>day>=startKey)};
}

function profileTrendRangeButtons(){
 return `<div class="profile-range-list" aria-label="Rentang waktu tren">${PROFILE_TREND_RANGES.map(([key,label])=>`<button class="profile-range ${profileTrendRange===key?'active':'secondary'}" data-trend-range="${key}" aria-pressed="${profileTrendRange===key}">${label}</button>`).join('')}</div>`;
}

function profileTrendChart(){
 const result=profileTrendData();
 if(result.error)return '<div class="empty">Tren belum dapat dimuat. Periksa koneksi atau izin database.</div>';
 if(!result.hasActivity||!result.points.length)return '<div class="empty">Belum ada aktivitas tersimpan pada rentang ini.</div>';
 const points=result.points;
 const series=[
  {key:'flashcards',name:'Flashcard direview',color:'var(--profile-trend-flashcards)'},
  {key:'quizzes',name:'Soal kuis dijawab',color:'var(--profile-trend-quizzes)'},
  {key:'materials',name:'Materi ditandai selesai',color:'var(--profile-trend-materials)'},
  {key:'kanaKanji',name:'Latihan Kana/Kanji',color:'var(--profile-trend-kana)'},
  {key:'packages',name:'Minigame paket',color:'var(--profile-trend-packages)'},
  {key:'other',name:'Favorit, catatan, video',color:'var(--profile-trend-other)'}
 ];
 const visible=series.filter(s=>profileTrendVisible[s.key]);
 const totals=Object.fromEntries(series.map(s=>[s.key,points.reduce((sum,p)=>sum+p[s.key],0)]));
 const totalAt=p=>visible.reduce((sum,s)=>sum+p[s.key],0);
 const width=760,height=280,left=48,right=14,top=14,bottom=34;
 const chartWidth=width-left-right,chartHeight=height-top-bottom;
 const max=Math.max(1,...points.map(totalAt));
 const yMax=Math.max(4,Math.ceil(max/4)*4);
 const xAt=i=>left+(points.length<2?chartWidth/2:i/(points.length-1)*chartWidth);
 const yAt=value=>top+chartHeight-(value/yMax*chartHeight);
 const yGrid=[0,1,2,3,4].map(i=>{
  const value=yMax*i/4,y=yAt(value);
  return `<line x1="${left}" y1="${y}" x2="${width-right}" y2="${y}" class="profile-chart-grid"/><text x="${left-10}" y="${y+4}" text-anchor="end" class="profile-chart-label">${Math.round(value)}</text>`;
 }).join('');
 const tickIndices=[...new Set(Array.from({length:Math.min(6,points.length)},(_,i)=>Math.round(i*(points.length-1)/(Math.min(6,points.length)-1||1))))];
 const xLabels=tickIndices.map(i=>{
  const date=new Date(`${points[i].day}T00:00:00`);
  const locale=window.PanyaI18n?.getLanguage()==='en'?'en-US':'id-ID';
  const label=date.toLocaleDateString(locale,points.length>180?{month:'short',year:'2-digit'}:{day:'numeric',month:'short'});
  return `<text x="${xAt(i)}" y="${height-8}" text-anchor="middle" class="profile-chart-label">${esc(label)}</text>`;
 }).join('');
 const lines=points.length>1?points.slice(1).map((p,i)=>{
  const before=totalAt(points[i]),current=totalAt(p);
  const direction=profileTrendDirection(current,before);
  return `<path d="M${xAt(i).toFixed(2)},${yAt(before).toFixed(2)} L${xAt(i+1).toFixed(2)},${yAt(current).toFixed(2)}" class="profile-chart-line profile-trend-${direction}"/>`;
 }).join(''):`<circle cx="${xAt(0)}" cy="${yAt(totalAt(points[0]))}" r="4" class="profile-chart-point"/>`;
 const legend=series.map(s=>`<button class="profile-legend ${profileTrendVisible[s.key]?'active':'secondary'}" data-trend-series="${s.key}" aria-pressed="${profileTrendVisible[s.key]}" style="--series-color:${s.color}"><span></span>${s.name}<b>${totals[s.key]}</b></button>`).join('');
 const chart=visible.length?`<div class="profile-chart-wrap">
  <div class="profile-chart-tooltip hidden" data-trend-tooltip role="status"></div>
  <svg class="profile-chart-svg" data-profile-chart viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="Grafik total aktivitas belajar harian">
   ${yGrid}${xLabels}${lines}
   <line x1="${left}" y1="${top}" x2="${left}" y2="${top+chartHeight}" class="profile-chart-axis"/>
   <line x1="${left}" y1="${top+chartHeight}" x2="${width-right}" y2="${top+chartHeight}" class="profile-chart-axis"/>
   <line x1="${left}" y1="${top}" x2="${left}" y2="${top+chartHeight}" class="profile-chart-crosshair" data-trend-crosshair/>
   <rect x="${left}" y="${top}" width="${chartWidth}" height="${chartHeight}" fill="transparent" data-trend-hit/>
  </svg>
 </div>`:'<div class="empty">Pilih setidaknya satu jenis aktivitas untuk melihat garis tren.</div>';
 const movementNote=points.length>1
  ?'Hijau: naik · merah: turun · abu-abu: sama dibanding hari sebelumnya. Ini jumlah aktivitas, bukan nilai kemampuan; data hari ini masih berjalan.'
  :'Belum ada hari pembanding untuk menentukan naik atau turun. Ini jumlah aktivitas, bukan nilai kemampuan.';
 return `<section class="profile-trend-subchart">
  <div class="row wraprow"><div><h4>Aktivitas harian</h4><p class="muted small">Jumlah aktivitas per hari; tekan legenda untuk memilih seri.</p></div><span class="badge">${points.length} hari</span></div>
  ${chart}
  <div class="profile-legend-list">${legend}</div>
  <p class="muted small">${movementNote}</p>
  <p class="muted small">Materi dihitung dari tanggal progres terakhir yang tersimpan; riwayat perubahan materi lama tidak tersedia.</p>
 </section>`;
}

function profileQuizAccuracyChart(){
 const result=profileQuizAccuracyData();
 if(result.error)return `<section class="profile-trend-subchart"><h4>Tren akurasi kuis</h4><div class="empty">Akurasi kuis belum dapat dimuat. Periksa koneksi atau izin database.</div></section>`;
 if(!result.hasActivity||!result.points.length)return `<section class="profile-trend-subchart"><h4>Tren akurasi kuis</h4><div class="empty">Belum ada jawaban kuis pada rentang ini.</div></section>`;
 const active=result.points.map((point,index)=>({...point,index})).filter(point=>point.total>0);
 const answered=active.reduce((sum,point)=>sum+point.total,0);
 const correct=active.reduce((sum,point)=>sum+point.correct,0);
 const average=Math.round(correct/answered*100);
 const width=760,height=230,left=48,right=14,top=14,bottom=34;
 const chartWidth=width-left-right,chartHeight=height-top-bottom;
 const xAt=index=>left+(result.points.length<2?chartWidth/2:index/(result.points.length-1)*chartWidth);
 const yAt=value=>top+chartHeight-(value/100*chartHeight);
 const yGrid=[0,25,50,75,100].map(value=>{
  const y=yAt(value);
  return `<line x1="${left}" y1="${y}" x2="${width-right}" y2="${y}" class="profile-chart-grid"/><text x="${left-10}" y="${y+4}" text-anchor="end" class="profile-chart-label">${value}%</text>`;
 }).join('');
 const tickCount=Math.min(6,result.points.length);
 const tickIndices=[...new Set(Array.from({length:tickCount},(_,i)=>Math.round(i*(result.points.length-1)/(tickCount-1||1))))];
 const xLabels=tickIndices.map(index=>{
  const date=new Date(`${result.points[index].day}T00:00:00`);
  const locale=window.PanyaI18n?.getLanguage()==='en'?'en-US':'id-ID';
  const label=date.toLocaleDateString(locale,result.points.length>180?{month:'short',year:'2-digit'}:{day:'numeric',month:'short'});
  return `<text x="${xAt(index)}" y="${height-8}" text-anchor="middle" class="profile-chart-label">${esc(label)}</text>`;
 }).join('');
 const line=active.length>1?active.slice(1).map((point,index)=>{
  const previous=active[index];
  return `<path d="M${xAt(previous.index).toFixed(2)},${yAt(previous.accuracy).toFixed(2)} L${xAt(point.index).toFixed(2)},${yAt(point.accuracy).toFixed(2)}" class="profile-accuracy-line"/>`;
 }).join(''):'';
 const dots=active.map(point=>`<circle cx="${xAt(point.index)}" cy="${yAt(point.accuracy)}" r="4" class="profile-accuracy-point"/>`).join('');
 return `<section class="profile-trend-subchart profile-accuracy-trend">
  <div class="row wraprow"><div><h4>Tren akurasi kuis</h4><p class="muted small">Jawaban kuis tersimpan per hari; hari tanpa kuis tidak dihitung 0%.</p></div><span class="badge">${average}% · ${answered} soal</span></div>
  <div class="profile-chart-wrap">
   <div class="profile-chart-tooltip hidden" data-accuracy-tooltip role="status"></div>
   <svg class="profile-chart-svg" data-accuracy-chart viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="Grafik akurasi kuis harian">
    ${yGrid}${xLabels}${line}${dots}
    <line x1="${left}" y1="${top}" x2="${left}" y2="${top+chartHeight}" class="profile-chart-axis"/>
    <line x1="${left}" y1="${top+chartHeight}" x2="${width-right}" y2="${top+chartHeight}" class="profile-chart-axis"/>
    <line x1="${left}" y1="${top}" x2="${left}" y2="${top+chartHeight}" class="profile-chart-crosshair" data-accuracy-crosshair/>
    <rect x="${left}" y="${top}" width="${chartWidth}" height="${chartHeight}" fill="transparent" data-accuracy-hit/>
   </svg>
  </div>
  <p class="muted small">Rata-rata memakai kuis umum, Kuis Paket, Susun Kalimat, dan WOW yang tersimpan; Kuis Flashcard belum mencatat hasil per jawaban. Arah grafik harian perlu dilihat bersama jumlah soal.</p>
 </section>`;
}

function profilePage(){
 if(!dataLoaded)return '<div class="panel"><h2 class="title">Profil Pengguna</h2><p class="muted">Memuat statistik akun...</p></div>';
 const stats=profileStats();
 const name=profile?.display_name||user?.user_metadata?.display_name||user?.email||'Pengguna';
 const initials=name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()||'👤';
 const avatar=profileAvatarUrl();
 const value=(n)=>n===null?'—':n;
 const levels=stats.byLevel?Object.entries(stats.byLevel).map(([level,s])=>{
  const accuracy=s.total?Math.round(s.correct/s.total*100):0;
  return `<article class="profile-level item"><div class="badge">${level}</div><b>${s.correct}/${s.total}</b><span class="muted small">${accuracy}% akurasi</span></article>`;
 }).join(''):'<div class="notice">Statistik kuis belum dapat dimuat.</div>';
 const quizMap=stats.quizById;
 const activities=[
  ...(failedTables.has('review_history')?[]:data.reviews.map(r=>{
   const card=data.flashcards.find(c=>String(c.id)===String(r.flashcard_id));
   return {time:r.reviewed_at,title:card?.front||'Flashcard',type:'Flashcard',detail:({again:'Ulangi',hard:'Sulit',good:'Ingat',easy:'Mudah'})[r.rating]||r.rating};
  })),
  ...(failedTables.has('user_answers')?[]:data.answers.map(a=>{
   const q=quizMap.get(String(a.quiz_id));
   return {time:profileAnswerDate(a),title:q?.question||'Soal kuis',type:'Kuis',detail:a.is_correct?'Benar':'Salah'};
  })),
  ...(failedTables.has('user_progress')?[]:data.progress.filter(row=>row.status==='completed').map(row=>{
   const lesson=data.lessons.find(item=>String(item.id)===String(row.lesson_id));
   return {time:row.updated_at,title:lesson?.title||'Materi belajar',type:'Materi',detail:'Ditandai selesai'};
  })),
  ...(failedTables.has('user_activity_events')?[]:data.activityEvents.map(event=>({
   time:event.created_at,title:event.title,type:PROFILE_ACTIVITY_LABELS[event.activity_type]||'Belajar',detail:event.detail
  })))
 ].filter(x=>x.time&&Number.isFinite(new Date(x.time).getTime()))
  .sort((a,b)=>new Date(b.time)-new Date(a.time)).slice(0,6);
 const activityIssue=failedTables.has('review_history')||failedTables.has('user_answers')||failedTables.has('quizzes')||failedTables.has('user_progress')||failedTables.has('user_activity_events');

 return `<div class="panel profile-page">
  <div class="row wraprow"><div><h2 class="title">Profil Pengguna</h2><p class="muted small">Akun dan ringkasan belajar Panyalearn.</p></div><button data-profile-edit>Ubah nama/foto</button></div>
  ${profileNotice?`<div class="notice" role="status">${esc(profileNotice)}</div>`:''}
  <section class="profile-overview item" aria-label="Informasi akun">
   <div class="profile-avatar">${avatar?`<img data-profile-avatar src="${esc(avatar)}" alt="Foto profil"><span class="hidden" data-profile-initials>${esc(initials)}</span>`:`<span data-profile-initials>${esc(initials)}</span>`}</div>
   <div class="profile-info"><h3>${esc(name)}</h3><p class="muted">${esc(user?.email||'Email tidak tersedia')}</p><span class="badge">Bergabung ${esc(profileDate(user?.created_at))}</span></div>
  </section>

  <section class="profile-section">
   <h3>Tema</h3>
   <select id="profileThemeSelect" aria-label="Pilih tema">
    ${Object.entries(PANYALEARN_THEMES).map(([name,label])=>`<option value="${name}">${label}</option>`).join('')}
   </select>
  </section>

  <section class="profile-section">
   <h3>Bahasa aplikasi</h3>
   <label for="profileLanguageSelect">Bahasa tampilan</label>
   <select id="profileLanguageSelect" aria-label="Pilih bahasa aplikasi">
    <option value="id">Bahasa Indonesia</option>
    <option value="en">English</option>
   </select>
   <p class="muted small">Antarmuka dan materi bawaan mengikuti bahasa ini. Konten pribadi tidak dikirim ke layanan penerjemah.</p>
   <p id="profileLanguageMessage" class="muted small" role="status" aria-live="polite"></p>
  </section>

  <section class="profile-section">
   <h3>Progres belajar</h3>
   <div class="stats profile-stat-grid">
    <article class="stat profile-stat-card" data-tone="material"><span aria-hidden="true">📖</span><span class="muted small">Kosakata dari materi selesai</span><b>${value(stats.vocabulary)}</b><span class="muted small">${value(stats.completedMaterials)} materi selesai · kata unik</span></article>
    <article class="stat profile-stat-card" data-tone="flashcards"><span aria-hidden="true">🎴</span><span class="muted small">Flashcard dikuasai</span><b>${value(stats.mastered)}</b><span class="muted small">rating terakhir Ingat/Mudah</span></article>
    <article class="stat profile-stat-card" data-tone="days"><span aria-hidden="true">📅</span><span class="muted small">Hari belajar</span><b>${value(stats.studyDays)}</b><span class="muted small">hari dengan aktivitas tersimpan</span></article>
    <article class="stat profile-stat-card" data-tone="streak"><span aria-hidden="true">🔥</span><span class="muted small">Streak saat ini</span><b>${stats.streak===null?'—':`${stats.streak} hari`}</b><span class="muted small">berdasarkan streak aplikasi</span></article>
   </div>
   <p class="muted small profile-metric-note">Kosakata dihitung dari kata unik di pelajaran yang sudah ditandai selesai, bukan dari jumlah materi.</p>
   <div class="profile-trend">
    <div class="row wraprow"><div><h3>Tren belajar</h3><p class="muted small">Aktivitas dan hasil kuis ditampilkan terpisah.</p></div></div>
    ${profileTrendRangeButtons()}
    ${profileTrendChart()}
    ${profileQuizAccuracyChart()}
   </div>
   <div class="profile-quiz-summary item">
    <div><span class="muted small">Soal kuis dijawab</span><b>${value(stats.answers)}</b></div>
    <div><span class="muted small">Akurasi keseluruhan</span><b>${stats.accuracy===null?'—':`${stats.accuracy}%`}</b></div>
   </div>
   <h4>Statistik kuis JLPT</h4>
   <div class="profile-level-grid">${levels}</div>
   ${failedTables.has('user_answers')||failedTables.has('quizzes')?'<p class="muted small">Statistik kuis tidak dapat dimuat. Coba muat ulang atau periksa izin database.</p>':''}
  </section>

  <section class="profile-section">
   <h3>Aktivitas terakhir</h3>
   ${activityIssue?'<p class="muted small">Sebagian riwayat aktivitas tidak dapat dimuat. Pastikan migration activity log sudah dijalankan di Supabase.</p>':''}
   ${activities.length?activities.map(a=>`<article class="profile-activity item"><div><span class="badge">${a.type}</span><b>${esc(a.title)}</b><span class="muted small">${esc(a.detail)}</span></div><time class="muted small">${esc(profileDate(a.time,true))}</time></article>`).join(''):'<div class="empty">Belum ada aktivitas belajar yang tercatat.</div>'}
  </section>

  <section class="profile-section">
   <h3>Pengaturan akun</h3>
   <div class="actions">
    <button class="secondary" data-profile-edit>Ubah nama/foto</button>
    <button class="secondary" data-profile-password>Ganti kata sandi</button>
    <button class="ghost" data-profile-logout>Keluar</button>
    <button class="danger" data-profile-delete>Hapus akun</button>
   </div>
  </section>
 </div>`;
}

function profileEditForm(){
 const name=profile?.display_name||user?.user_metadata?.display_name||'';
 const currentAvatar=profileAvatarUrl();
 const selectedAvatar=PROFILE_AVATARS.find(avatar=>avatar.src===profile?.avatar_url);
 const avatarChoice=selectedAvatar?.id||(currentAvatar?'current':'initials');
 const avatarOptions=PROFILE_AVATARS.map(avatar=>`<label class="profile-avatar-choice">
  <input type="radio" name="avatar_choice" value="${avatar.id}" ${avatarChoice===avatar.id?'checked':''}>
  <span class="profile-avatar-choice-preview"><img src="${avatar.src}" alt="" loading="lazy"></span>
  <span class="profile-avatar-choice-label">${esc(avatar.label)}</span>
 </label>`).join('');
 const currentAvatarOption=currentAvatar&&!selectedAvatar
  ?`<label class="profile-avatar-choice">
    <input type="radio" name="avatar_choice" value="current" ${avatarChoice==='current'?'checked':''}>
    <span class="profile-avatar-choice-preview"><img src="${esc(currentAvatar)}" alt="" loading="lazy"></span>
    <span class="profile-avatar-choice-label">Avatar saat ini</span>
   </label>`:'';
 modal('Ubah profil',`<form id="profileEditForm">
  <label>Nama pengguna</label><input name="display_name" maxlength="80" required value="${esc(name)}">
  <fieldset class="profile-avatar-picker"><legend>Foto profil</legend>
   <div class="profile-avatar-grid" role="radiogroup" aria-label="Pilih foto profil">
    <label class="profile-avatar-choice">
     <input type="radio" name="avatar_choice" value="initials" ${avatarChoice==='initials'?'checked':''} required>
     <span class="profile-avatar-choice-preview">${esc(name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()||'👤')}</span>
     <span class="profile-avatar-choice-label">Inisial nama</span>
    </label>
    ${avatarOptions}${currentAvatarOption}
   </div>
   <p class="muted small">Pilih salah satu avatar dari folder profil, lalu simpan perubahan.</p>
  </fieldset>
  <div id="profileEditMessage" class="status muted" role="status"></div>
  <button style="width:100%;margin-top:12px">Simpan perubahan</button>
 </form>`);
 $('profileEditForm').onsubmit=async e=>{
  e.preventDefault();
  const form=new FormData(e.target),button=e.submitter;
  const nextName=String(form.get('display_name')||'').trim();
  const choice=String(form.get('avatar_choice')||'');
  const currentAvatar=profileAvatarUrl();
  let avatarUrl;
  if(!nextName){status('profileEditMessage','Nama pengguna wajib diisi.');return}
  if(choice==='initials')avatarUrl=null;
  else if(PROFILE_AVATARS.some(avatar=>avatar.id===choice))avatarUrl=PROFILE_AVATARS.find(avatar=>avatar.id===choice).src;
  else if(choice==='current'&&currentAvatar)avatarUrl=profile.avatar_url;
  else{status('profileEditMessage','Pilih salah satu foto profil yang tersedia.');return}
  button.disabled=true;status('profileEditMessage','Menyimpan profil...');
  try{
   const result=await db.from('profiles').update({display_name:nextName,avatar_url:avatarUrl})
    .eq('id',user.id).select('id,username,display_name,role,avatar_url').maybeSingle();
   if(result.error)throw new Error(result.error.message);
   if(!result.data)throw new Error('Database tidak mengizinkan pembaruan profil. Pastikan migration panyalearn data/supabase/migrations/20261230_profile_account_security.sql sudah dijalankan di Supabase SQL Editor, lalu coba lagi.');
   profile=result.data;
   const authResult=await db.auth.updateUser({data:{display_name:nextName}});
   profileNotice=authResult.error
    ?'Profil tersimpan, tetapi nama metadata akun gagal disinkronkan: '+authResult.error.message
    :'Profil berhasil diperbarui.';
   if(authResult.data?.user)user=authResult.data.user;
   closeModal();$('welcome').textContent=(profile.display_name||user.email)+(admin()?' · Admin':'');
   if(typeof showFlame==='function')showFlame();
   render();
  }catch(error){
   button.disabled=false;
   status('profileEditMessage','Gagal menyimpan profil: '+error.message);
  }
 };
}

function profilePasswordForm(){
 modal('Ganti kata sandi',`<form id="profilePasswordForm">
  <label>Kata sandi baru</label><input name="password" type="password" minlength="8" autocomplete="new-password" required>
  <label>Ulangi kata sandi baru</label><input name="confirm_password" type="password" minlength="8" autocomplete="new-password" required>
  <div id="profilePasswordMessage" class="status muted" role="status"></div>
  <button style="width:100%;margin-top:12px">Perbarui kata sandi</button>
 </form>`);
 $('profilePasswordForm').onsubmit=async e=>{
  e.preventDefault();
  const form=new FormData(e.target),button=e.submitter;
  const password=String(form.get('password')||'');
  if(password!==String(form.get('confirm_password')||'')){status('profilePasswordMessage','Kata sandi tidak cocok.');return}
  button.disabled=true;status('profilePasswordMessage','Memperbarui kata sandi...');
  try{
   const result=await db.auth.updateUser({password});
   if(result.error)throw new Error(result.error.message);
   profileNotice='Kata sandi berhasil diperbarui.';
   closeModal();render();
  }catch(error){
   button.disabled=false;
   status('profilePasswordMessage','Gagal memperbarui kata sandi: '+error.message);
  }
 };
}

function profileDeleteForm(){
 modal('Hapus akun secara permanen',`<form id="profileDeleteForm">
  <div class="notice"><b>Tindakan ini tidak dapat dibatalkan.</b> Akun dan data belajar milik akun ini akan dihapus dari Panyalearn.</div>
  <p>Untuk melanjutkan, ketik <b>HAPUS</b> di bawah.</p>
  <label>Konfirmasi penghapusan</label><input name="confirmation" autocomplete="off" required>
  <div id="profileDeleteMessage" class="status muted" role="status"></div>
  <button class="danger" style="width:100%;margin-top:12px">Hapus akun dan data</button>
 </form>`);
 $('profileDeleteForm').onsubmit=async e=>{
  e.preventDefault();
  const button=e.submitter,confirmation=String(new FormData(e.target).get('confirmation')||'').trim();
  if(confirmation!=='HAPUS'){status('profileDeleteMessage','Teks konfirmasi harus tepat: HAPUS.');return}
  button.disabled=true;status('profileDeleteMessage','Menghapus akun dan data...');
  try{
   const deletedUserId=user.id;
   const result=await db.rpc('delete_current_user');
   if(result.error)throw new Error(result.error.message);
   const localCleanupError=clearLocalAccountData(deletedUserId);
   let message='Akun dan data berhasil dihapus.';
   try{
    const signedOut=await db.auth.signOut({scope:'local'});
    if(signedOut.error)message='Akun telah dihapus, tetapi sesi lokal tidak dapat dibersihkan: '+signedOut.error.message;
   }catch(error){message='Akun telah dihapus, tetapi sesi lokal tidak dapat dibersihkan: '+error.message}
   if(localCleanupError)message+=' Data belajar lokal tidak dapat dibersihkan sepenuhnya: '+localCleanupError;
   user=null;profile=null;
   $('appView').classList.add('hidden');$('authView').classList.remove('hidden');
   closeModal();
   status('authMsg',message);
  }catch(error){
   button.disabled=false;
   status('profileDeleteMessage','Penghapusan gagal: '+error.message);
  }
 };
}

function bindProfileTrend(){
 document.querySelectorAll('[data-trend-range]').forEach(b=>b.onclick=()=>{
  profileTrendRange=b.dataset.trendRange;
  render();
 });
 document.querySelectorAll('[data-trend-series]').forEach(b=>b.onclick=()=>{
  const key=b.dataset.trendSeries;
  profileTrendVisible[key]=!profileTrendVisible[key];
  render();
 });
 const svg=document.querySelector('[data-profile-chart]');
 const left=48,right=14,width=760;
 if(svg){
  const points=profileTrendData().points;
  const crosshair=svg.querySelector('[data-trend-crosshair]');
  const tooltip=document.querySelector('[data-trend-tooltip]');
  svg.onpointermove=e=>{
   if(!points.length)return;
   const rect=svg.getBoundingClientRect();
   const chartX=(e.clientX-rect.left)/rect.width*width;
   const ratio=Math.max(0,Math.min(1,(chartX-left)/(width-left-right)));
   const index=Math.round(ratio*(points.length-1)),point=points[index];
   const x=left+(points.length<2?(width-left-right)/2:index/(points.length-1)*(width-left-right));
   crosshair.setAttribute('x1',String(x));crosshair.setAttribute('x2',String(x));
   const position=x/width*100;
   tooltip.style.left=`${position}%`;
   tooltip.style.transform=position>75?'translateX(-100%)':position<25?'translateX(0)':'translateX(-50%)';
   const labels=window.PanyaI18n?.getLanguage()==='en'
    ?{flashcards:'Flashcards',quizzes:'Quizzes',materials:'Lessons',kanaKanji:'Kana/Kanji',packages:'Mini-games',other:'Other'}
    :{flashcards:'Flashcard',quizzes:'Kuis',materials:'Materi',kanaKanji:'Kana/Kanji',packages:'Minigame',other:'Lainnya'};
   const visible=Object.keys(profileTrendVisible).filter(key=>profileTrendVisible[key]);
   const total=visible.reduce((sum,key)=>sum+point[key],0);
   tooltip.textContent=`${profileDate(`${point.day}T00:00:00`)} · Total ${total} · ${visible.map(key=>`${labels[key]} ${point[key]}`).join(' · ')}`;
   tooltip.classList.remove('hidden');
  };
  svg.onpointerleave=()=>tooltip.classList.add('hidden');
 }
 const accuracySvg=document.querySelector('[data-accuracy-chart]');
 if(!accuracySvg)return;
 const accuracy=profileQuizAccuracyData(),accuracyPoints=accuracy.points;
 const accuracyCrosshair=accuracySvg.querySelector('[data-accuracy-crosshair]');
 const accuracyTooltip=document.querySelector('[data-accuracy-tooltip]');
 accuracySvg.onpointermove=e=>{
  if(!accuracyPoints.length)return;
  const rect=accuracySvg.getBoundingClientRect();
  const chartX=(e.clientX-rect.left)/rect.width*width;
  const ratio=Math.max(0,Math.min(1,(chartX-left)/(width-left-right)));
  const index=Math.round(ratio*(accuracyPoints.length-1)),point=accuracyPoints[index];
  const x=left+(accuracyPoints.length<2?(width-left-right)/2:index/(accuracyPoints.length-1)*(width-left-right));
  accuracyCrosshair.setAttribute('x1',String(x));accuracyCrosshair.setAttribute('x2',String(x));
  const position=x/width*100;
  accuracyTooltip.style.left=`${position}%`;
  accuracyTooltip.style.transform=position>75?'translateX(-100%)':position<25?'translateX(0)':'translateX(-50%)';
  accuracyTooltip.textContent=point.total
   ?`${profileDate(`${point.day}T00:00:00`)} · ${point.accuracy}% · ${point.correct}/${point.total} ${window.PanyaI18n?.text('benar')||'benar'}`
   :`${profileDate(`${point.day}T00:00:00`)} · ${window.PanyaI18n?.text('Tidak ada kuis')||'Tidak ada kuis'}`;
  accuracyTooltip.classList.remove('hidden');
 };
 accuracySvg.onpointerleave=()=>accuracyTooltip.classList.add('hidden');
}

function bindProfile(){
 document.querySelectorAll('[data-profile-edit]').forEach(b=>b.onclick=profileEditForm);
 document.querySelectorAll('[data-profile-password]').forEach(b=>b.onclick=profilePasswordForm);
 document.querySelectorAll('[data-profile-delete]').forEach(b=>b.onclick=profileDeleteForm);
 document.querySelectorAll('[data-profile-logout]').forEach(b=>b.onclick=logoutUser);
 const themeSelect=$('profileThemeSelect');
 if(themeSelect){
  themeSelect.value=document.documentElement.dataset.theme||'malam';
  themeSelect.onchange=()=>setPanyalearnTheme(themeSelect.value);
 }
 const languageSelect=$('profileLanguageSelect');
 if(languageSelect){
  languageSelect.value=window.PanyaI18n?.getLanguage()||'id';
  languageSelect.onchange=async()=>{
   const previous=window.PanyaI18n?.getLanguage()||'id';
   const selected=languageSelect.value;
   languageSelect.disabled=true;
   status('profileLanguageMessage',window.PanyaI18n.text('Menyimpan pilihan bahasa...'));
   try{
    await window.PanyaI18n.saveLanguage(selected);
   }catch(error){
    console.error('Unable to save profile language',error);
    languageSelect.disabled=false;
    languageSelect.value=previous;
    status('profileLanguageMessage',`${window.PanyaI18n.text('Gagal menyimpan bahasa:')} ${error.message}`);
   }
  };
 }
 const avatar=document.querySelector('[data-profile-avatar]');
 if(avatar)avatar.onerror=()=>{avatar.classList.add('hidden');avatar.nextElementSibling?.classList.remove('hidden')};
 bindProfileTrend();
}
