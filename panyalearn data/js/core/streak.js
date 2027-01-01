function streakDateKey(date){
 return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}

function dailyFlashcardReviews(){
 const counts=new Map();
 for(const review of data.reviews||[]){
  const date=new Date(review.reviewed_at);
  if(Number.isNaN(date.getTime()))continue;
  const key=streakDateKey(date);
  counts.set(key,(counts.get(key)||0)+1);
 }
 return counts;
}

function streakDayActive(date){
 const n=Number(data.streak?.current_streak)||0;
 const [y,m,d]=String(data.streak?.last_study_date||'').split('-').map(Number);
 if(!y||!n)return false;
 const last=Date.UTC(y,m-1,d);
 const day=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate());
 const ago=Math.round((last-day)/86400000);
 return ago>=0&&ago<n;
}

function flashReviewTrendDays(length){
 const reviews=dailyFlashcardReviews(),today=new Date();
 today.setHours(0,0,0,0);
 return Array.from({length},(_,i)=>{
  const date=new Date(today);
  date.setDate(date.getDate()-length+1+i);
  return {date,count:reviews.get(streakDateKey(date))||0,streak:streakDayActive(date)};
 });
}

function flashReviewTrendPreview(){
 const trend=flashReviewTrendDays(30);
 const max=Math.max(1,...trend.map(day=>day.count));
 const locale=window.PanyaI18n?.getLanguage()==='en'?'en-US':'id-ID';
 const bars=trend.map(day=>{
  const height=day.count?Math.max(10,day.count/max*100):2;
  const date=day.date.toLocaleDateString(locale,{month:'short',day:'numeric'});
  return `<span class="flash-trend-mini-bar${day.streak?' is-streak':''}" style="height:${height}%" title="${esc(date)}: ${day.count} ${locale==='en-US'?'reviews':'review'}"></span>`;
 }).join('');
 return `<button class="secondary flash-trend-preview" type="button" data-open-flash-trend aria-label="${locale==='en-US'?'Open flashcard review trend':'Buka tren Review Flash'}">
  <span class="flash-trend-preview-heading"><b>Tren Review Flash</b><span class="badge">30 ${locale==='en-US'?'days':'hari'}</span></span>
  <span class="flash-trend-mini-bars" aria-hidden="true">${bars}</span>
  <span class="flash-trend-preview-hint">${locale==='en-US'?'Click to view the 90-day trend':'Klik untuk melihat tren 90 hari'}</span>
 </button>`;
}

function flashReviewTrendDetail(){
 const locale=window.PanyaI18n?.getLanguage()==='en'?'en-US':'id-ID';
 if(failedTables.has('review_history')){
  return `<p class="notice" role="alert">${locale==='en-US'?'Flashcard review data is unavailable.':'Data Review Flash tidak tersedia.'}</p>`;
 }
 const trend=flashReviewTrendDays(90);
 const max=Math.max(1,...trend.map(day=>day.count));
 const total=trend.reduce((sum,day)=>sum+day.count,0);
 const activeDays=trend.filter(day=>day.count>0).length;
 const bars=trend.map(day=>{
  const height=day.count?Math.max(8,day.count/max*100):2;
  const date=day.date.toLocaleDateString(locale,{weekday:'short',month:'short',day:'numeric',year:'numeric'});
  return `<span class="flash-trend-bar${day.streak?' is-streak':''}" style="height:${height}%" title="${esc(date)}: ${day.count} ${locale==='en-US'?'reviews':'review'}"></span>`;
 }).join('');
 return `<div class="flash-trend-detail">
  <div class="row wraprow"><span class="badge">${total} ${locale==='en-US'?'reviews in 90 days':'review dalam 90 hari'}</span><span class="badge">${activeDays} ${locale==='en-US'?'active days':'hari aktif'}</span></div>
  <div class="flash-trend-chart-scroll"><div class="flash-trend-chart">${bars}</div></div>
  <div class="flash-trend-axis"><span>${trend[0].date.toLocaleDateString(locale,{month:'short',day:'numeric'})}</span><span>${locale==='en-US'?'Today':'Hari ini'}</span></div>
  <p class="muted small flash-trend-legend"><span class="flash-trend-legend-review"></span>${locale==='en-US'?'Flashcard reviews':'Review Flash'} <span class="flash-trend-legend-streak"></span>${locale==='en-US'?'Current streak':'Hari streak saat ini'}</p>
 </div>`;
}

function streakWeek(){
 const reviews=dailyFlashcardReviews();
 const reviewsAvailable=!failedTables.has('review_history');
 const locale=window.PanyaI18n?.getLanguage()==='en'?'en-US':'id-ID';
 const today=new Date();
 return Array.from({length:7},(_,i)=>{
  const date=new Date(today);
  date.setHours(0,0,0,0);
  date.setDate(date.getDate()-6+i);
  const active=streakDayActive(date);
  const isToday=i===6;
  const reviewCount=reviews.get(streakDateKey(date))||0;
  const fullDate=date.toLocaleDateString(locale,{weekday:'long',year:'numeric',month:'long',day:'numeric'});
  const label=active?(locale==='en-US'?'streak day':'hari streak'):(locale==='en-US'?'no streak':'belum streak');
  return `<div class="streak-day${active?' is-active':''}${isToday?' is-today':''}" aria-label="${esc(fullDate)}: ${label}, ${reviewsAvailable?reviewCount:'—'} ${locale==='en-US'?'flashcard reviews':'review flash'}">
   <span class="streak-day-name">${date.toLocaleDateString(locale,{weekday:'short'})}</span>
   <span class="streak-day-mark">${active?'🔥':'·'}</span>
   <span class="streak-day-number">${date.getDate()}</span>
   <span class="streak-day-reviews">${reviewsAvailable?reviewCount:'—'}</span>
  </div>`;
 }).join('');
}

// Kalender lengkap dibuka dari ringkasan streak di beranda.
function streakCalendar(){
 const n=currentStreak();
 const now=new Date(),year=now.getFullYear(),month=now.getMonth();
 const reviews=dailyFlashcardReviews();
 const offset=(new Date(year,month,1).getDay()+6)%7;
 const total=new Date(year,month+1,0).getDate();
 const locale=window.PanyaI18n?.getLanguage()==='en'?'en-US':'id-ID';
 const reviewsAvailable=!failedTables.has('review_history');
 const monthPrefix=`${year}-${String(month+1).padStart(2,'0')}-`;
 const monthReviews=[...reviews].reduce((sum,[date,count])=>sum+(date.startsWith(monthPrefix)?count:0),0);
 const weekdays=Array.from({length:7},(_,i)=>new Date(2024,0,i+1).toLocaleDateString(locale,{weekday:'short'}));
 let cells=weekdays.map(x=>`<span class="streak-calendar-weekday">${x}</span>`).join('')+'<span></span>'.repeat(offset);
 for(let day=1;day<=total;day++){
  const lit=streakDayActive(new Date(year,month,day));
  const key=`${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
  const reviewCount=reviews.get(key)||0;
  cells+=`<span class="streak-calendar-day${lit?' is-active':''}${day===now.getDate()?' is-today':''}" aria-label="${day} ${now.toLocaleDateString(locale,{month:'long',year:'numeric'})}, ${lit?(locale==='en-US'?'streak day':'hari streak'):(locale==='en-US'?'no streak':'belum streak')}, ${reviewsAvailable?reviewCount:'—'} ${locale==='en-US'?'flashcard reviews':'review flash'}">
   <span class="streak-calendar-mark">${lit?'🔥':''}</span><b>${day}</b><small>${reviewsAvailable?reviewCount:'—'}</small>
  </span>`;
 }
 return `<div class="streak-calendar" style="text-align:center">
  <div style="font-size:${n?Math.min(40+n*3,130):40}px;line-height:1.2;${n?'':'filter:grayscale(1)'}">🔥</div>
  <b>Streak ${n} ${window.PanyaI18n?.getLanguage()==='en'?(n===1?'day':'days'):'hari'}</b>
  <p class="muted small">${window.PanyaI18n?.getLanguage()==='en'?'Longest streak:':'Rekor terpanjang:'} ${data.streak?.longest_streak||0} ${window.PanyaI18n?.getLanguage()==='en'?(data.streak?.longest_streak===1?'day':'days'):'hari'}</p>
  <p><b>${now.toLocaleDateString(locale,{month:'long',year:'numeric'})}</b></p>
  <p class="muted small">${reviewsAvailable?(locale==='en-US'?'Flashcard reviews this month:':'Review Flash bulan ini:')+' '+monthReviews:(locale==='en-US'?'Flashcard review data is unavailable.':'Data Review Flash tidak tersedia.')}</p>
  <div class="streak-calendar-grid">${cells}</div>
  <p class="muted small streak-calendar-legend">🔥 ${locale==='en-US'?'streak day':'hari streak'} · angka = ${locale==='en-US'?'flashcard reviews':'review flash'}</p>
 </div>`;
}
