function reviewFlashActivePackageSummary(){
 const packageIds=new Set((user?.user_metadata?.paket?.ids||[]).map(String));
 const cards=data.flashcards.filter(card=>packageIds.has(String(card.id)));
 const counts={again:0,hard:0,good:0,easy:0};
 for(const card of cards){
  const review=data.reviews.find(row=>String(row.flashcard_id)===String(card.id));
  if(review&&Object.prototype.hasOwnProperty.call(counts,review.rating))counts[review.rating]++;
 }
 return {total:cards.length,counts,hasActiveSet:packageIds.size>0};
}

function homePage(){
 const streak=currentStreak();
 const longest=data.streak?.longest_streak||0;
 return `<div class="panel">
 <section class="streak-overview" aria-label="Ringkasan streak">
  <div class="streak-overview-top">
   <div><span class="muted small">Streak belajar</span><strong class="streak-current">🔥 <span>${streak} hari</span></strong></div>
   <div class="streak-record"><span class="muted small">Rekor terpanjang</span><b>${longest} hari</b></div>
   <button class="secondary streak-calendar-button" type="button" data-open-streak-calendar>🗓️ Lihat kalender</button>
  </div>
  <div class="streak-week">${streakWeek()}</div>
  <p class="streak-week-legend muted small">🔥 hari streak · angka = Review Flash per hari</p>
  ${flashReviewTrendPreview()}
 </section>
 <h2 class="title">Beranda belajar 🇯🇵</h2>
 <p class="muted">Selamat belajar, ${esc(profile.display_name||user.email)}.</p>
 </div>`;
}

function bindHome(){
 const calendarButton=document.querySelector('[data-open-streak-calendar]');
 if(calendarButton)calendarButton.onclick=()=>modal('Kalender streak',streakCalendar());
 const trendButton=document.querySelector('[data-open-flash-trend]');
 if(trendButton)trendButton.onclick=()=>modal('Tren Review Flash',flashReviewTrendDetail());
 document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{
  page=b.dataset.jump;
  if(page==='review'){reviewFolderId=null;reviewMode='due';cardIndex=0;retryIndex=0;rememberIndex=0;allReviewIndex=0;showBack=false;}
  render();
 });
}
