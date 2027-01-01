(function(){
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
 {japanese:'覚える',reading:'おぼえる',meaning:'mengingat',type:'ichidan'},
 {japanese:'着る',reading:'きる',meaning:'memakai (baju)',type:'ichidan'},
 {japanese:'降りる',reading:'おりる',meaning:'turun; turun dari kendaraan',type:'ichidan'},
 {japanese:'決める',reading:'きめる',meaning:'memutuskan',type:'ichidan'},
 {japanese:'始める',reading:'はじめる',meaning:'memulai',type:'ichidan'},
 {japanese:'続ける',reading:'つづける',meaning:'melanjutkan',type:'ichidan'},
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
 {japanese:'泳ぐ',reading:'およぐ',meaning:'berenang',type:'godan'},
 {japanese:'急ぐ',reading:'いそぐ',meaning:'bergegas',type:'godan'},
 {japanese:'立つ',reading:'たつ',meaning:'berdiri',type:'godan'},
 {japanese:'知る',reading:'しる',meaning:'mengetahui',type:'godan'},
 {japanese:'入る',reading:'はいる',meaning:'masuk',type:'godan'},
 {japanese:'取る',reading:'とる',meaning:'mengambil',type:'godan'},
 {japanese:'送る',reading:'おくる',meaning:'mengirim',type:'godan'},
 {japanese:'住む',reading:'すむ',meaning:'tinggal',type:'godan'},
 {japanese:'歩く',reading:'あるく',meaning:'berjalan kaki',type:'godan'},
 {japanese:'呼ぶ',reading:'よぶ',meaning:'memanggil',type:'godan'},
 {japanese:'貸す',reading:'かす',meaning:'meminjamkan',type:'godan'},
 {japanese:'選ぶ',reading:'えらぶ',meaning:'memilih',type:'godan'},
 {japanese:'する',reading:'する',meaning:'melakukan',type:'irregular'},
 {japanese:'来る',reading:'くる',meaning:'datang',type:'irregular'}
];
const CONJUGATION_FORMS=[
 {id:'dictionary',label:'Bentuk kamus (positif)'},
 {id:'polite',label:'Sopan ます'},
 {id:'politeNegative',label:'Sopan negatif ません'},
 {id:'politePast',label:'Sopan lampau ました'},
 {id:'politeNegativePast',label:'Sopan negatif lampau ませんでした'},
 {id:'negative',label:'Negatif ない'},
 {id:'past',label:'Lampau た'},
 {id:'negativePast',label:'Negatif lampau なかった'},
 {id:'te',label:'Bentuk て'},
 {id:'potential',label:'Potensial (bisa)'},
 {id:'passive',label:'Pasif'},
 {id:'causative',label:'Kausatif (menyuruh / membiarkan)'},
 {id:'causativePassive',label:'Kausatif-pasif'},
 {id:'volitional',label:'Ajakan / niat'},
 {id:'conditional',label:'Kondisional ば'},
 {id:'conditionalPast',label:'Kondisional たら'},
 {id:'imperative',label:'Perintah'},
 {id:'desire',label:'Keinginan たい'}
];
const CONJUGATION_QUESTION_COUNTS=[10,20,30];
let conjugationSettings={questionCount:20,formIds:CONJUGATION_FORMS.map(form=>form.id)};
const CONJUGATION_NEGATIVE_ENDINGS={う:'わ',く:'か',ぐ:'が',す:'さ',つ:'た',ぬ:'な',ぶ:'ば',む:'ま',る:'ら'};
const CONJUGATION_I_ENDINGS={う:'い',く:'き',ぐ:'ぎ',す:'し',つ:'ち',ぬ:'に',ぶ:'び',む:'み',る:'り'};
const CONJUGATION_E_ENDINGS={う:'え',く:'け',ぐ:'げ',す:'せ',つ:'て',ぬ:'ね',ぶ:'べ',む:'め',る:'れ'};
const CONJUGATION_O_ENDINGS={う:'お',く:'こ',ぐ:'ご',す:'そ',つ:'と',ぬ:'の',ぶ:'ぼ',む:'も',る:'ろ'};
const CONJUGATION_PAST_ENDINGS={う:'った',つ:'った',る:'った',む:'んだ',ぶ:'んだ',ぬ:'んだ',く:'いた',ぐ:'いだ',す:'した'};
const CONJUGATION_TE_ENDINGS={う:'って',つ:'って',る:'って',む:'んで',ぶ:'んで',ぬ:'んで',く:'いて',ぐ:'いで',す:'して'};
const CONJUGATION_ICHIDAN_ENDINGS=new Set([
 'いる','きる','ぎる','しる','じる','ちる','にる','ひる','びる','ぴる','みる','りる',
 'える','ける','げる','せる','ぜる','てる','でる','ねる','へる','べる','ぺる','める','れる'
]);
const CONJUGATION_GODAN_RU_EXCEPTIONS=new Set([
 '帰る','返る','走る','知る','入る','切る','要る','減る','蹴る','滑る','喋る','しゃべる',
 '参る','限る','握る','散る','照る','練る','交じる','混じる','焦る','覆る','湿る','蘇る',
 '遮る','弄る','齧る','罵る','漲る','捻る','捩る','ひねる'
]);

function modernGodanStem(reading,endings){
 const ending=reading.slice(-1),replacement=endings[ending];
 if(!replacement)throw new Error(`Bentuk godan tidak dikenal: ${reading}`);
 return `${reading.slice(0,-1)}${replacement}`;
}

function modernIsGodanRuException(japanese){
 for(const exception of CONJUGATION_GODAN_RU_EXCEPTIONS){
  if(japanese.endsWith(exception))return true;
 }
 return false;
}

function modernConjugate(verb,form){
 const reading=verb.reading;
 if(verb.type==='irregular'){
  if(reading.endsWith('する')){
   const stem=reading.slice(0,-2);
   const suruForms={
    dictionary:reading,polite:`${stem}します`,politeNegative:`${stem}しません`,
    politePast:`${stem}しました`,politeNegativePast:`${stem}しませんでした`,
    negative:`${stem}しない`,past:`${stem}した`,negativePast:`${stem}しなかった`,
    te:`${stem}して`,potential:`${stem}できる`,passive:`${stem}される`,
    causative:`${stem}させる`,causativePassive:`${stem}させられる`,
    volitional:`${stem}しよう`,conditional:`${stem}すれば`,conditionalPast:`${stem}したら`,
    imperative:`${stem}しろ`,desire:`${stem}したい`
   };
   const result=suruForms[form];
   if(!result)throw new Error(`Konjugasi tidak dikenal: ${reading} (${form})`);
   return result;
  }
  const irregularForms={
   'する':{
    dictionary:'する',polite:'します',politeNegative:'しません',politePast:'しました',politeNegativePast:'しませんでした',
    negative:'しない',past:'した',negativePast:'しなかった',te:'して',potential:'できる',passive:'される',
    causative:'させる',causativePassive:'させられる',volitional:'しよう',conditional:'すれば',
    conditionalPast:'したら',imperative:'しろ',desire:'したい'
   },
   'くる':{
    dictionary:'くる',polite:'きます',politeNegative:'きません',politePast:'きました',politeNegativePast:'きませんでした',
    negative:'こない',past:'きた',negativePast:'こなかった',te:'きて',potential:'こられる',passive:'こられる',
    causative:'こさせる',causativePassive:'こさせられる',volitional:'こよう',conditional:'くれば',
    conditionalPast:'きたら',imperative:'こい',desire:'きたい'
   },
   'ある':{
    dictionary:'ある',polite:'あります',politeNegative:'ありません',politePast:'ありました',politeNegativePast:'ありませんでした',
    negative:'ない',past:'あった',negativePast:'なかった',te:'あって',potential:'ありうる',passive:'あられる',
    causative:'あらせる',causativePassive:'あらせられる',volitional:'あろう',conditional:'あれば',
    conditionalPast:'あったら',imperative:'あれ',desire:'ありたい'
   }
  };
  const result=irregularForms[reading]?.[form];
  if(!result)throw new Error(`Konjugasi tidak dikenal: ${reading} (${form})`);
  return result;
 }
 if(verb.type==='ichidan'){
  const stem=reading.slice(0,-1);
  const forms={
   dictionary:reading,polite:`${stem}ます`,politeNegative:`${stem}ません`,
   politePast:`${stem}ました`,politeNegativePast:`${stem}ませんでした`,
   negative:`${stem}ない`,past:`${stem}た`,negativePast:`${stem}なかった`,te:`${stem}て`,
   potential:`${stem}られる`,passive:`${stem}られる`,causative:`${stem}させる`,
   causativePassive:`${stem}させられる`,volitional:`${stem}よう`,
   conditional:`${stem}れば`,conditionalPast:`${stem}たら`,imperative:`${stem}ろ`,desire:`${stem}たい`
  };
  const result=forms[form];
  if(!result)throw new Error(`Konjugasi tidak dikenal: ${reading} (${form})`);
  return result;
 }
 if(verb.type!=='godan')throw new Error(`Kelompok kata kerja tidak dikenal: ${verb.type}`);
 const ending=reading.slice(-1),stem=reading.slice(0,-1);
 const aStem=modernGodanStem(reading,CONJUGATION_NEGATIVE_ENDINGS);
 const iStem=modernGodanStem(reading,CONJUGATION_I_ENDINGS);
 const eStem=modernGodanStem(reading,CONJUGATION_E_ENDINGS);
 const oStem=modernGodanStem(reading,CONJUGATION_O_ENDINGS);
 const pastEnding=reading==='いく'?'った':CONJUGATION_PAST_ENDINGS[ending];
 const teEnding=reading==='いく'?'って':CONJUGATION_TE_ENDINGS[ending];
 if(!pastEnding||!teEnding)throw new Error(`Bentuk godan tidak didukung: ${reading}`);
 const past=`${stem}${pastEnding}`,te=`${stem}${teEnding}`;
 const forms={
  dictionary:reading,polite:`${iStem}ます`,politeNegative:`${iStem}ません`,
  politePast:`${iStem}ました`,politeNegativePast:`${iStem}ませんでした`,
  negative:`${aStem}ない`,past,negativePast:`${aStem}なかった`,te,
  potential:`${eStem}る`,passive:`${aStem}れる`,causative:`${aStem}せる`,
  causativePassive:`${aStem}せられる`,volitional:`${oStem}う`,conditional:`${eStem}ば`,
  conditionalPast:`${past}ら`,imperative:eStem,desire:`${iStem}たい`
 };
 const result=forms[form];
 if(!result)throw new Error(`Konjugasi tidak dikenal: ${reading} (${form})`);
 return result;
}

function modernJapaneseAnswerMatches(input,answer){
 const value=String(input||'').normalize('NFKC').trim().toLowerCase();
 if(!value)return false;
 if(/[ぁ-ゖァ-ヺー]/.test(value))return kanaToHiragana(value).replace(/[・.\-\s]/g,'')===answer;
 const normalize=text=>text.toLowerCase().replace(/[・.\-'\s]/g,'');
 return normalize(value)===normalize(kanaToRomaji(answer));
}

function modernConjugationStart(){
 const selectedForms=CONJUGATION_FORMS.filter(form=>conjugationSettings.formIds.includes(form.id));
 if(!selectedForms.length){
  const status=document.querySelector('[data-conjugation-selection-status]');
  if(status)status.textContent=PanyaI18n.text('Pilih minimal satu bentuk konjugasi sebelum mulai.');
  return;
 }
 const questionCount=conjugationSettings.questionCount;
 const questionForms=shuffle(selectedForms).slice(0,questionCount);
 while(questionForms.length<questionCount)questionForms.push(selectedForms[Math.floor(Math.random()*selectedForms.length)]);
 const words=shuffle(CONJUGATION_VERBS).slice(0,questionCount);
 conjugationGame={
  questions:shuffle(questionForms).map((form,index)=>({verb:words[index],form})),
  index:0,score:0,answered:false,correct:false,hintShown:false,done:false,activityLogged:false,
  startedAt:Date.now(),selectedForms:[...conjugationSettings.formIds].sort()
 };
 minigameView='conjugation';
 render();
}

function modernConjugationSelectionMessage(){
 const selectedCount=conjugationSettings.formIds.length,questionCount=conjugationSettings.questionCount;
 if(!selectedCount)return 'Pilih minimal satu bentuk konjugasi untuk memulai.';
 if(selectedCount>questionCount)return `Putaran ini memilih ${questionCount} dari ${selectedCount} bentuk secara acak.`;
 if(selectedCount<questionCount)return `Semua ${selectedCount} bentuk akan muncul; sisanya mengulang bentuk terpilih.`;
 return `Semua ${selectedCount} bentuk akan muncul satu kali.`;
}

function modernConjugationRankingVariant(current){
 const selected=new Set(current.selectedForms);
 const mask=CONJUGATION_FORMS.reduce((value,form,index)=>
  selected.has(form.id)?value+(2**index):value,0
 );
 return `${current.questions.length} soal · ${selected.size} bentuk · ${mask.toString(36)}`;
}

function modernUpdateConjugationSettingsUI(){
 const selectedCount=conjugationSettings.formIds.length;
 const summary=document.querySelector('[data-conjugation-form-summary]');
 if(summary)summary.textContent=PanyaI18n.text(`Pilih bentuk konjugasi (${selectedCount}/${CONJUGATION_FORMS.length})`);
 const status=document.querySelector('[data-conjugation-selection-status]');
 if(status)status.textContent=PanyaI18n.text(modernConjugationSelectionMessage());
 const start=document.querySelector('[data-conjugation-start]');
 if(start){
  start.disabled=selectedCount===0;
  start.textContent=PanyaI18n.text(`Mulai latihan · ${conjugationSettings.questionCount} soal`);
 }
 document.querySelectorAll('[data-conjugation-count]').forEach(button=>{
  const selected=Number(button.dataset.conjugationCount)===conjugationSettings.questionCount;
  button.classList.toggle('selected',selected);
  button.setAttribute('aria-pressed',String(selected));
 });
}

function modernSetConjugationFormSelection(formIds){
 conjugationSettings.formIds=formIds.filter(id=>CONJUGATION_FORMS.some(form=>form.id===id));
 document.querySelectorAll('[data-conjugation-form-choice]').forEach(input=>{
  input.checked=conjugationSettings.formIds.includes(input.dataset.conjugationFormChoice);
 });
 modernUpdateConjugationSettingsUI();
}

function modernConjugationHint(question){
 const formHints={
  polite:'Gunakan batang ます: ichidan buang る, godan ubah kana terakhir ke baris い.',
  politeNegative:'Bentuk sopan negatif memakai batang ます + ません.',
  politePast:'Bentuk sopan lampau memakai batang ます + ました.',
  politeNegativePast:'Bentuk sopan negatif lampau memakai batang ます + ませんでした.',
  potential:'Ichidan memakai られる; godan ubah kana terakhir ke baris え + る.',
  passive:'Ichidan memakai られる; godan ubah kana terakhir ke baris あ + れる.',
  causative:'Ichidan memakai させる; godan ubah kana terakhir ke baris あ + せる.',
  causativePassive:'Ichidan memakai させられる; godan ubah kana terakhir ke baris あ + せられる.',
  volitional:'Ichidan memakai よう; godan ubah kana terakhir ke baris お + う.',
  conditional:'Ichidan memakai れば; godan ubah kana terakhir ke baris え + ば.',
  conditionalPast:'Gunakan bentuk lampau た, lalu tambahkan ら.',
  imperative:'Ichidan memakai ろ; godan ubah kana terakhir ke baris え.',
  desire:'Tambahkan たい pada batang ます.'
 };
 if(formHints[question.form.id])return formHints[question.form.id];
 if(question.verb.type==='ichidan')return 'Buang る dari kata kerja, lalu gunakan akhiran bentuk yang diminta.';
 if(question.verb.type==='godan')return 'Perhatikan perubahan kana terakhir sesuai kelompok kata kerja godan.';
 return 'Kata kerja ini tidak mengikuti pola godan atau ichidan biasa.';
}

function modernSpeakConjugation(text){
 const status=document.querySelector('[data-conjugation-audio-status]');
 if(status)status.textContent='';
 if(!('speechSynthesis' in window)||typeof window.SpeechSynthesisUtterance==='undefined'){
  if(status)status.textContent=PanyaI18n.text('Browser ini tidak mendukung suara otomatis. Coba gunakan Chrome atau Edge terbaru.');
  return;
 }
 const synthesis=window.speechSynthesis;
 const voices=synthesis.getVoices();
 const japaneseVoice=voices.find(voice=>/^ja([_-]|$)/i.test(voice.lang));
 if(voices.length&&!japaneseVoice){
  if(status)status.textContent=PanyaI18n.text('Suara Jepang belum tersedia di perangkat ini. Tambahkan Japanese voice di pengaturan sistem.');
  return;
 }
 synthesis.cancel();
 const utterance=new window.SpeechSynthesisUtterance(text);
 utterance.lang='ja-JP';
 utterance.rate=0.88;
 if(japaneseVoice)utterance.voice=japaneseVoice;
 utterance.onerror=()=>{
  const currentStatus=document.querySelector('[data-conjugation-audio-status]');
  if(currentStatus)currentStatus.textContent=PanyaI18n.text('Suara gagal diputar. Pastikan suara Jepang tersedia dan volume perangkat aktif.');
 };
 synthesis.speak(utterance);
}

function modernConjugationPage(){
 if(!conjugationGame){
  const selectedFormIds=new Set(conjugationSettings.formIds);
  const selectedCount=selectedFormIds.size;
  return `<div class="panel conjugation-setup minigame-options-page">
   <div class="row wraprow minigame-options-header"><button class="ghost" data-minigame-hub>← Minigame</button><span class="badge">🔤 Konjugasi</span></div>
   <h2 class="title">Latihan konjugasi kata kerja</h2>
   <p class="muted">Latih ${CONJUGATION_FORMS.length} bentuk umum—mulai dari bentuk kamus hingga potensial, pasif, dan kausatif. Jawaban boleh ditulis dalam hiragana atau romaji.</p>
   <section class="conjugation-practice-settings minigame-option-group">
    <h3>Jumlah soal</h3>
    <div class="conjugation-count-options" role="group" aria-label="Pilih jumlah soal">
     ${CONJUGATION_QUESTION_COUNTS.map(count=>`<button type="button" class="${count===conjugationSettings.questionCount?'selected':''}" data-conjugation-count="${count}" aria-pressed="${count===conjugationSettings.questionCount}">${count} soal</button>`).join('')}
    </div>
    <details class="conjugation-form-picker" data-conjugation-form-picker>
     <summary data-conjugation-form-summary>Pilih bentuk konjugasi (${selectedCount}/${CONJUGATION_FORMS.length})</summary>
     <div class="conjugation-form-list">${CONJUGATION_FORMS.map(form=>`<label class="conjugation-form-option"><input type="checkbox" data-conjugation-form-choice="${form.id}" ${selectedFormIds.has(form.id)?'checked':''}><span>${esc(form.label)}</span></label>`).join('')}</div>
     <div class="conjugation-form-actions"><button type="button" class="secondary" data-conjugation-select-forms="all">Pilih semua</button><button type="button" class="ghost" data-conjugation-select-forms="none">Hapus pilihan</button></div>
    </details>
    <p class="conjugation-selection-status" data-conjugation-selection-status role="status">${esc(modernConjugationSelectionMessage())}</p>
   </section>
   <details class="conjugation-reference">
    <summary>Lihat tabel contoh lengkap: 書く · かく (menulis)</summary>
    <div class="conjugation-reference-table">${CONJUGATION_FORMS.map(form=>{
     const answer=modernConjugate({reading:'かく',type:'godan'},form.id);
     return `<div class="conjugation-reference-row"><span>${esc(form.label)}<small>${esc(kanaToRomaji(answer))}</small></span><b>${esc(answer)}</b><button type="button" class="conjugation-audio" data-conjugation-speak="reference" data-conjugation-form="${form.id}" aria-label="Dengarkan ${esc(form.label)}">🔊</button></div>`;
    }).join('')}</div>
   </details>
   <p class="conjugation-audio-status" data-conjugation-audio-status role="status" aria-live="polite"></p>
   <button class="minigame-option-start" data-conjugation-start ${selectedCount?'':'disabled'}>Mulai latihan · ${conjugationSettings.questionCount} soal</button>
  </div>`;
 }
 if(conjugationGame.done)return `<div class="panel conjugation-result minigame-options-page">
  <div class="row wraprow minigame-options-header"><button class="ghost" data-conjugation-change-settings>← Opsi Konjugasi</button><span class="badge">🔤 Hasil latihan</span></div>
  <div class="conjugation-result-icon">🏆</div><h2 class="title">Latihan selesai!</h2>
  <p class="conjugation-result-score">${conjugationGame.score}<small> / ${conjugationGame.questions.length} benar</small></p>
  ${conjugationGame.leaderboardStatus?`<p class="muted small" role="status">${esc(conjugationGame.leaderboardStatus)}</p>`:''}
  <button class="secondary" data-game-ranking="conjugation" data-game-variant="${esc(modernConjugationRankingVariant(conjugationGame))}" ${conjugationGame.leaderboardStatus==='Menyimpan rekor…'?'disabled':''}>🏆 Lihat ranking</button>
  <p class="muted">${conjugationGame.activityLogged?'Progres sudah dicatat di Profil.':'Pencatatan progres ke Profil belum berhasil.'}</p>
  <div class="actions"><button data-conjugation-start>Main lagi</button>${conjugationGame.activityLogged?'':`<button class="secondary" data-conjugation-retry-log>Coba simpan ke Profil</button>`}</div>
 </div>`;
 const question=conjugationGame.questions[conjugationGame.index];
 const answer=modernConjugate(question.verb,question.form.id);
 return `<div class="panel conjugation-panel">
  <div class="conjugation-top">
  <button class="ghost conjugation-exit" data-conjugation-change-settings aria-label="Kembali ke opsi konjugasi">← Opsi Konjugasi</button>
   <div class="conjugation-progress-copy"><b>${conjugationGame.index+1} dari ${conjugationGame.questions.length}</b><span>Skor ${conjugationGame.score}/${conjugationGame.index+(conjugationGame.answered?1:0)}</span></div>
   <div class="conjugation-progress"><i style="width:${Math.round(conjugationGame.index/conjugationGame.questions.length*100)}%"></i></div>
  </div>
  <div class="conjugation-question">
   <div class="conjugation-kanji">${esc(question.verb.japanese)}<button type="button" class="conjugation-audio" data-conjugation-speak="verb" aria-label="Dengarkan kata kerja">🔊</button></div>
   <div class="conjugation-reading">${esc(question.verb.reading)} · ${esc(kanaToRomaji(question.verb.reading))}</div>
   <div class="conjugation-meaning">${PanyaI18n.mark(question.verb.meaning,'id')}</div>
  </div>
  <div class="conjugation-target">→ <b>${esc(question.form.label)}</b></div>
  <p class="conjugation-audio-status" data-conjugation-audio-status role="status" aria-live="polite"></p>
  ${conjugationGame.answered?`<div class="conjugation-feedback ${conjugationGame.correct?'right':'incorrect'}" role="status">${conjugationGame.correct?'Benar!':'Belum tepat.'}<span>Jawaban: <b>${esc(answer)}</b> · ${esc(kanaToRomaji(answer))}<button type="button" class="conjugation-audio" data-conjugation-speak="answer" aria-label="Dengarkan jawaban">🔊</button></span></div>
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

async function modernSaveConjugationScore(current){
 const result=await window.PanyaLeaderboard.recordScore({
  gameId:'conjugation',
  variant:modernConjugationRankingVariant(current),
  score:current.score,total:current.questions.length,
  elapsedMs:current.elapsedMs,accuracy:Math.round(current.score/current.questions.length*100)
 });
 current.leaderboardStatus=result.ok
  ?result.recorded?'Rekor tersimpan.':'Rekor terbaikmu masih tersimpan.'
  :`Rekor ranking gagal disimpan: ${result.error}`;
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
 conjugationGame.elapsedMs=Date.now()-conjugationGame.startedAt;
 conjugationGame.leaderboardStatus='Menyimpan rekor…';
 render();
 await modernSaveConjugationScore(conjugationGame);
 await modernSaveConjugationActivity();
}

function modernBindConjugation(){
 document.querySelectorAll('[data-conjugation-start]').forEach(button=>button.onclick=modernConjugationStart);
 document.querySelectorAll('[data-conjugation-count]').forEach(button=>button.onclick=()=>{
  const count=Number(button.dataset.conjugationCount);
  if(!CONJUGATION_QUESTION_COUNTS.includes(count))return;
  conjugationSettings.questionCount=count;
  modernUpdateConjugationSettingsUI();
 });
 document.querySelectorAll('[data-conjugation-form-choice]').forEach(input=>input.onchange=()=>{
  conjugationSettings.formIds=[...document.querySelectorAll('[data-conjugation-form-choice]:checked')].map(item=>item.dataset.conjugationFormChoice);
  modernUpdateConjugationSettingsUI();
 });
 document.querySelectorAll('[data-conjugation-select-forms]').forEach(button=>button.onclick=()=>{
  const formIds=button.dataset.conjugationSelectForms==='all'?CONJUGATION_FORMS.map(form=>form.id):[];
  modernSetConjugationFormSelection(formIds);
 });
 document.querySelectorAll('[data-conjugation-change-settings]').forEach(button=>button.onclick=()=>{
  conjugationGame=null;
  render();
 });
 document.querySelectorAll('[data-conjugation-speak]').forEach(button=>button.onclick=()=>{
  const target=button.dataset.conjugationSpeak;
  const question=conjugationGame?.questions[conjugationGame.index];
  if(target==='verb'&&question){modernSpeakConjugation(question.verb.reading);return}
  if(target==='answer'&&question){modernSpeakConjugation(modernConjugate(question.verb,question.form.id));return}
  if(target==='reference')modernSpeakConjugation(modernConjugate({reading:'かく',type:'godan'},button.dataset.conjugationForm));
 });
 if($('conjugationCheck'))$('conjugationCheck').onclick=modernCheckConjugation;
 if($('conjugationAnswer'))$('conjugationAnswer').onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();modernCheckConjugation()}};
 if($('conjugationHint'))$('conjugationHint').onclick=()=>{conjugationGame.hintShown=true;render()};
 if($('conjugationSkip'))$('conjugationSkip').onclick=modernSkipConjugation;
 if($('conjugationNext'))$('conjugationNext').onclick=modernNextConjugation;
 document.querySelectorAll('[data-conjugation-retry-log]').forEach(button=>button.onclick=modernSaveConjugationActivity);
}

window.PanyaMiniGames=window.PanyaMiniGames||{};
window.PanyaMiniGames.conjugation={
 page:modernConjugationPage,
 bind:modernBindConjugation,
 getVerbConjugations(japanese,reading){
  const verb=CONJUGATION_VERBS.find(item=>item.japanese===japanese);
  let selectedVerb=verb;
  if(!selectedVerb){
   const normalizedReading=kanaToHiragana(String(reading||''));
   if(!normalizedReading)return null;
   if(normalizedReading.endsWith('する'))selectedVerb={japanese,reading:normalizedReading,type:'irregular'};
   else if(normalizedReading==='くる')selectedVerb={japanese,reading:normalizedReading,type:'irregular'};
   else if(normalizedReading==='ある')selectedVerb={japanese,reading:normalizedReading,type:'irregular'};
   else if(!/[うくぐすつぬぶむる]$/.test(normalizedReading))return null;
   else if(CONJUGATION_ICHIDAN_ENDINGS.has(normalizedReading.slice(-2))&&!modernIsGodanRuException(japanese)){
    selectedVerb={japanese,reading:normalizedReading,type:'ichidan'};
   }else selectedVerb={japanese,reading:normalizedReading,type:'godan'};
  }
  return CONJUGATION_FORMS.map(form=>({
   id:form.id,label:form.label,kana:modernConjugate(selectedVerb,form.id)
  }));
 }
};

})();
