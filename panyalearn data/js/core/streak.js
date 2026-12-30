async function updateStreak(){
 let today=new Date().toLocaleDateString('en-CA'),s=data.streak||{};
 let yesterday=new Date(Date.now()-86400000).toLocaleDateString('en-CA');
 let current=s.last_study_date===today?(s.current_streak||1):
 s.last_study_date===yesterday?(s.current_streak||0)+1:1;
 let r=await db.from('user_streaks').upsert({
  user_id:user.id,current_streak:current,
  longest_streak:Math.max(s.longest_streak||0,current),
  last_study_date:today
 },{onConflict:'user_id'});
 if(r.error)console.warn(r.error.message);
}

// Api membesar sesuai lamanya streak; kalender mengikuti bulan berjalan.
function streakCalendar(){
 const n=data.streak?.current_streak||0;
 const now=new Date(),year=now.getFullYear(),month=now.getMonth();
 const [y,m,d]=String(data.streak?.last_study_date||'').split('-').map(Number);
 // Selisih hari dihitung lewat UTC agar tidak terpengaruh jam.
 const last=y?Date.UTC(y,m-1,d):null;
 const offset=(new Date(year,month,1).getDay()+6)%7;
 const total=new Date(year,month+1,0).getDate();
 const locale=window.PanyaI18n?.getLanguage()==='en'?'en-US':'id-ID';
 const weekdays=Array.from({length:7},(_,i)=>new Date(2024,0,i+1).toLocaleDateString(locale,{weekday:'short'}));
 let cells=weekdays.map(x=>`<span class="muted small">${x}</span>`).join('')+'<span></span>'.repeat(offset);
 for(let day=1;day<=total;day++){
  const ago=last===null?-1:Math.round((last-Date.UTC(year,month,day))/86400000);
  const lit=ago>=0&&ago<n;
  const size=lit?Math.min(14+(n-ago-1),28):0;
  cells+=`<span style="height:46px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;${day===now.getDate()?'outline:2px solid #f80;border-radius:8px':''}">
   ${lit?`<span style="font-size:${size}px;line-height:1">🔥</span>`:''}<span class="small">${day}</span></span>`;
 }
 return `<div class="item" style="text-align:center">
  <div style="font-size:${n?Math.min(40+n*3,130):40}px;line-height:1.2;${n?'':'filter:grayscale(1)'}">🔥</div>
  <b>Streak ${n} ${window.PanyaI18n?.getLanguage()==='en'?(n===1?'day':'days'):'hari'}</b>
  <p class="muted small">${window.PanyaI18n?.getLanguage()==='en'?'Longest streak:':'Rekor terpanjang:'} ${data.streak?.longest_streak||0} ${window.PanyaI18n?.getLanguage()==='en'?(data.streak?.longest_streak===1?'day':'days'):'hari'}</p>
  <p><b>${now.toLocaleDateString(locale,{month:'long',year:'numeric'})}</b></p>
  <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;max-width:360px;margin:auto">${cells}</div>
 </div>`;
}
