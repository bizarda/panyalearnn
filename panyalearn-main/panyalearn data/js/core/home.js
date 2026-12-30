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
 let completed=data.progress.filter(x=>x.status==='completed').length;
 const reviewsUnavailable=failedTables.has('review_history')||failedTables.has('flashcards');
 const reviewStats=reviewsUnavailable?null:reviewFlashActivePackageSummary();
 const positive=reviewStats?reviewStats.counts.good+reviewStats.counts.easy:0;
 const negative=reviewStats?reviewStats.counts.again+reviewStats.counts.hard:0;
 const reviewed=positive+negative;
 const total=reviewStats?.total||0;
 const reviewMarkup=reviewsUnavailable
  ?'<span class="muted small">Data Review Flash belum tersedia</span>'
  :!reviewStats.hasActiveSet?'<span class="muted small">Belum ada 100 kartu aktif</span>'
  :total?`<div class="progress" role="img" aria-label="Ingat ${reviewStats.counts.good}, Mudah ${reviewStats.counts.easy}, Sulit ${reviewStats.counts.hard}, Ulangi ${reviewStats.counts.again}, dari ${total} kartu" style="display:flex;overflow:hidden">
    <span aria-hidden="true" style="flex:none;width:${positive/total*100}%;background:var(--accent);border-radius:20px 0 0 20px"></span>
    <span aria-hidden="true" style="flex:none;width:${negative/total*100}%;background:var(--red);border-radius:0 20px 20px 0"></span>
   </div>
   <span class="small" style="display:block"><span style="color:var(--accent)">Ingat ${reviewStats.counts.good} · Mudah ${reviewStats.counts.easy}</span> · <span style="color:var(--red)">Sulit ${reviewStats.counts.hard} · Ulangi ${reviewStats.counts.again}</span></span>`
  :'<span class="muted small">Kartu aktif tidak ditemukan</span>';
 return `<div class="panel">
 <h2 class="title">Beranda belajar 🇯🇵</h2>
 <p class="muted">Selamat belajar, ${esc(profile.display_name||user.email)}.</p>
 <div class="stats">
 <div class="stat"><span class="muted small">Selesai</span><b>${completed}</b></div>
 <div class="stat"><span class="muted small">Review Flash</span><b>${reviewsUnavailable?'—':reviewStats.hasActiveSet?`${reviewed}/${total}`:'—'}</b>
  ${reviewMarkup}
 </div>
 <div class="stat"><span class="muted small">Pelajaran</span><b>${data.lessons.length}</b></div>
 <div class="stat"><span class="muted small">Flashcard</span><b>${data.flashcards.length}</b></div>
 </div>
 ${streakCalendar()}
 <div class="actions">
 <button data-jump="lessons">Lanjutkan pelajaran</button>
 <button class="secondary" data-jump="review">🔁 Review Flash</button>
 </div></div>`;
}

function bindHome(){
 document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{
  page=b.dataset.jump;
  if(page==='review'){reviewFolderId=null;reviewMode='due';cardIndex=0;retryIndex=0;rememberIndex=0;allReviewIndex=0;showBack=false;}
  render();
 });
}
