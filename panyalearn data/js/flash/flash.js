/* Folder, kartu, dan import CSV. Urusan review ada di review.js. */

// Disediakan untuk file lain yang mungkin masih memanggilnya.
function getTodayReviewCount(){return todayReviewedIds().size}
function allDueReviewCards(){return reviewFolderCards().filter(c=>jatuhTempo(latestReview(c)))}

const DICTIONARY_FLASHCARD_DECK='Kamus JLPT';

function flashcardBackMarkup(card){
 const back=String(card.back||'');
 return card.deck_name===DICTIONARY_FLASHCARD_DECK
  ?(window.PanyaI18n?.mark(back,'en')||esc(back))
  :esc(back);
}

function buildDictionaryFlashcards(folderId,source,existingCards,userId){
 const normalize=value=>String(value||'').normalize('NFKC').trim().toLowerCase();
 const seen=new Set(existingCards
  .filter(card=>String(card.folder_id)===String(folderId))
  .map(card=>normalize(card.front))
  .filter(Boolean));
 const candidates=[];

 source.forEach(item=>{
  const front=String(item.word||'').trim();
  const key=normalize(front);
  const meanings=Array.isArray(item.meanings)?item.meanings.map(value=>String(value||'').trim()).filter(Boolean):[];
  const back=meanings.join('; ');
  if(!front||!key||seen.has(key)||!back)return;
  seen.add(key);
  candidates.push({
   user_id:userId,
   folder_id:Number(folderId),
   front,
   back,
   reading:Array.isArray(item.readings)?String(item.readings.find(Boolean)||'').trim()||null:null,
   example:null,
   deck_name:DICTIONARY_FLASHCARD_DECK
  });
 });

 for(let i=candidates.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [candidates[i],candidates[j]]=[candidates[j],candidates[i]];
 }
 return candidates.slice(0,700);
}

function flashPage(){
 const count=id=>data.flashcards.filter(c=>String(c.folder_id)===String(id)).length;
 return `<div class="panel">
 <div class="row wraprow">
 <div><h2 class="title">📁 Flashcard</h2><p class="muted small">Kelompokkan kartu berdasarkan jenis atau topik.</p></div>
 <div class="actions">
 <button class="secondary" id="generateDictionaryCards">📚 Buat 700 dari Kamus</button>
 <button id="newFolder">+ Tambah folder</button>
 </div>
 </div>
 ${data.folders.length?data.folders.map(f=>`<article class="item">
 <div class="row wraprow">
 <div><h3>📁 ${esc(f.name)}</h3><span class="muted small">${count(f.id)} flashcard</span></div>
 <div class="actions">
 <button data-open-folder="${f.id}">Buka folder</button>
 <button class="ghost" data-edit-folder="${f.id}">Ubah nama</button>
 <button class="danger" data-delete-folder="${f.id}">Hapus folder</button>
 </div></div></article>`).join(''):'<div class="empty">Belum ada folder.</div>'}
 </div>`;
}

function folderDetailPage(){
 const folder=data.folders.find(f=>String(f.id)===String(activeFolderId));
 if(!folder){activeFolderId=null;return flashPage()}
 const cards=data.flashcards.filter(c=>String(c.folder_id)===String(folder.id));
 return `<div class="panel">
 <div class="row wraprow">
 <div><button class="ghost" id="backFolders">← Semua folder</button>
 <h2 class="title" style="margin-top:12px">📁 ${esc(folder.name)}</h2>
 <span class="muted small">${cards.length} flashcard</span></div>
 <div class="actions">
 <button id="newCard">+ Tambah kartu</button>
 <button class="secondary" id="importCards">⬆ Import CSV</button>
 <button class="secondary" id="generateDictionaryCards">📚 Tambah 700 dari Kamus</button>
 <button id="studyFolder">Mulai belajar</button>
 </div></div>
 ${cards.length?cards.map(c=>`<article class="item">
 <div class="jp">${esc(c.front)}</div>
 ${c.reading?`<div class="muted">${esc(c.reading)}</div>`:''}
 <b>${flashcardBackMarkup(c)}</b>
 ${c.example?`<p class="muted small">${esc(c.example)}</p>`:''}
 <div class="actions">
 <button class="ghost" data-edit-card="${c.id}">Edit</button>
 <button class="danger" data-del="flashcards:${c.id}">Hapus</button>
 </div></article>`).join(''):'<div class="empty">Folder ini masih kosong. Tambahkan kartu atau import CSV.</div>'}
 </div>`;
}

function folderForm(f={}){
 modal(f.id?'Ubah folder':'Buat folder',`<form id="form">
 <label>Nama folder</label><input name="name" required maxlength="80" value="${esc(f.name||'')}">
 <button style="width:100%;margin-top:12px">Simpan folder</button>
 </form>`);
 $('form').onsubmit=async e=>{
  e.preventDefault();
  let name=new FormData(e.target).get('name').trim();
  if(name)await save('flashcard_folders',{user_id:user.id,name,sort_order:f.sort_order||data.folders.length},f.id);
 };
}

function dictionaryCardsForm(){
 const source=typeof KANJI_VOCAB_DATA==='undefined'?[]:KANJI_VOCAB_DATA;
 if(!data.folders.length){alert(flashcardLanguageText('Buat folder terlebih dahulu.','Create a folder first.'));return}
 if(!Array.isArray(source)||!source.length){alert(flashcardLanguageText('Data kamus tidak tersedia. Muat ulang halaman untuk mencoba lagi.','Dictionary data is unavailable. Reload the page and try again.'));return}
 modal('Buat 700 flashcard dari Kamus',`
 <p class="muted small">Pilih folder tujuan. Kartu yang sudah ada di folder akan dilewati. Arti akan mengikuti bahasa profil.</p>
 <label>Folder tujuan</label>
 <select id="dictionaryFolder" required>
 ${data.folders.map(f=>`<option value="${f.id}" ${String(f.id)===String(activeFolderId)?'selected':''}>${esc(f.name)}</option>`).join('')}
 </select>
 <div id="dictionaryImportStatus" class="status muted" aria-live="polite"></div>
 <button type="button" id="startDictionaryImport" style="width:100%;margin-top:12px">Buat 700 kartu</button>
 `);
 $('startDictionaryImport').onclick=runDictionaryCardsImport;
}

function flashcardLanguageText(indonesian,english){
 return window.PanyaI18n?.getLanguage()==='en'?english:indonesian;
}

async function runDictionaryCardsImport(){
 const folderId=$('dictionaryFolder')?.value;
 if(!folderId){status('dictionaryImportStatus',flashcardLanguageText('Pilih folder tujuan.','Choose a destination folder.'));return}
 const source=typeof KANJI_VOCAB_DATA==='undefined'?[]:KANJI_VOCAB_DATA;
 if(!Array.isArray(source)||!source.length){status('dictionaryImportStatus',flashcardLanguageText('Data kamus tidak tersedia. Muat ulang halaman untuk mencoba lagi.','Dictionary data is unavailable. Reload the page and try again.'));return}

 const cards=buildDictionaryFlashcards(folderId,source,data.flashcards,user.id);
 if(!cards.length){status('dictionaryImportStatus',flashcardLanguageText('Tidak ada kata baru yang dapat ditambahkan ke folder ini.','There are no new words to add to this folder.'));return}
 const folder=data.folders.find(item=>String(item.id)===String(folderId));
 const confirmation=window.PanyaI18n?.getLanguage()==='en'
  ?`Add ${cards.length} new dictionary cards to "${folder?.name||''}"? Existing cards will be kept.`
  :`Tambahkan ${cards.length} kartu kamus baru ke folder "${folder?.name||''}"? Kartu yang sudah ada akan tetap disimpan.`;
 if(!confirm(confirmation))return;

 const button=$('startDictionaryImport');
 button.disabled=true;
 let done=0;
 for(let i=0;i<cards.length;i+=100){
  const batch=cards.slice(i,i+100);
  let result;
  try{
   result=await db.from('flashcards').insert(batch);
  }catch(error){
   const message=error?.message||String(error);
   const failure=window.PanyaI18n?.getLanguage()==='en'
    ?`Could not save batch ${Math.floor(i/100)+1}. ${done} cards were saved. Error: ${message}`
    :`Batch ${Math.floor(i/100)+1} gagal disimpan. ${done} kartu berhasil disimpan. Error: ${message}`;
   status('dictionaryImportStatus',failure);
   button.disabled=false;
   await loadData();
   status('dictionaryImportStatus',failure);
   return;
  }
  if(result.error){
   const failure=window.PanyaI18n?.getLanguage()==='en'
    ?`Could not save batch ${Math.floor(i/100)+1}. ${done} cards were saved. Error: ${result.error.message}`
    :`Batch ${Math.floor(i/100)+1} gagal disimpan. ${done} kartu berhasil disimpan. Error: ${result.error.message}`;
   status('dictionaryImportStatus',failure);
   button.disabled=false;
   await loadData();
   status('dictionaryImportStatus',failure);
   return;
  }
  done+=batch.length;
  status('dictionaryImportStatus',window.PanyaI18n?.getLanguage()==='en'
   ?`Saving cards... ${done}/${cards.length}`
   :`Menyimpan kartu... ${done}/${cards.length}`);
 }

 closeModal();
 await loadData();
 page='flashcards';
 render();
 alert(window.PanyaI18n?.getLanguage()==='en'
  ?`${done} dictionary flashcards added successfully.`
  :`${done} flashcard dari kamus berhasil ditambahkan.`);
}

function importCardsForm(){
 modal('Import flashcard dari CSV',`
 <p class="muted small">Pilih folder tujuan dan CSV hingga 700 kartu. Kolom wajib: <b>front</b> dan <b>back</b>. Kolom tambahan: <b>reading</b>, <b>example</b>, <b>deck_name</b>.</p>
 <label>Folder tujuan</label>
 <select id="importFolder" required>
 ${data.folders.map(f=>`<option value="${f.id}" ${String(f.id)===String(activeFolderId)?'selected':''}>${esc(f.name)}</option>`).join('')}
 </select>
 <div class="notice">Contoh: front = 日本語, back = bahasa Jepang, reading = にほんご, example = 日本語を勉強しています。, deck_name = N5 Harian. Baris pertama harus berisi nama kolom.</div>
 <button type="button" class="ghost" id="downloadCsvTemplate">Unduh template CSV</button>
 <label for="csvFile">Pilih file CSV</label>
 <label class="file-picker" for="csvFile">
 <span aria-hidden="true">📂</span>
 <span><span id="csvPickerTitle">Klik untuk memilih file</span>
 <span class="file-picker-name" id="csvFileName">Belum ada file yang dipilih</span></span>
 <input id="csvFile" type="file" accept=".csv,text/csv,application/vnd.ms-excel" aria-label="Pilih file CSV">
 </label>
 <div id="importStatus" class="status muted" aria-live="polite"></div>
 <button id="startCsvImport" style="width:100%;margin-top:12px" type="button">Import kartu</button>
 `);

 $('downloadCsvTemplate').onclick=()=>{
  let csv='front,back,reading,example,deck_name\n"日本語","bahasa Jepang","にほんご","日本語を勉強しています。","N5 Harian"\n';
  let a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
  a.download='template_flashcard_japanese.csv';
  a.click();
  URL.revokeObjectURL(a.href);
 };

 $('csvFile').addEventListener('change',e=>{
  const file=e.target.files?.[0];
  $('csvFileName').textContent=file?`${file.name} · ${(file.size/1024).toFixed(1)} KB`:'Belum ada file yang dipilih';
  $('csvPickerTitle').textContent=file?'File berhasil dipilih':'Klik untuk memilih file';
  status('importStatus',file?'File siap diimpor.':'');
 });

 $('startCsvImport').onclick=runCsvImport;
}

function parseCsv(text){
 let rows=[],row=[],field='',quoted=false;
 for(let i=0;i<text.length;i++){
  let ch=text[i],next=text[i+1];
  if(quoted){
   if(ch==='"'&&next==='"'){field+='"';i++}
   else if(ch==='"')quoted=false;
   else field+=ch;
  }
  else if(ch==='"')quoted=true;
  else if(ch===','){row.push(field);field=''}
  else if(ch==='\n'){row.push(field);rows.push(row);row=[];field=''}
  else if(ch!=='\r')field+=ch;
 }
 if(field.length||row.length){row.push(field);rows.push(row)}
 return rows.filter(r=>r.some(v=>String(v).trim()!==''));
}

async function runCsvImport(){
 let file=$('csvFile').files[0];
 if(!file){status('importStatus','Pilih file CSV terlebih dahulu.');return}
 let rows=parseCsv((await file.text()).replace(/^\ufeff/,''));
 if(rows.length<2){status('importStatus','CSV tidak berisi data kartu.');return}

 let headers=rows.shift().map(x=>x.trim().toLowerCase());
 let find=(...names)=>names.map(n=>headers.indexOf(n)).find(i=>i>=0);
 let fi=find('front','japanese','depan','kata_jepang');
 let bi=find('back','meaning','arti','belakang');
 let ri=find('reading','bacaan');
 let ei=find('example','example_japanese','contoh');
 let di=find('deck_name','deck','kategori');
 if(fi===undefined||bi===undefined){status('importStatus','Kolom front dan back wajib ada. Unduh template untuk melihat format.');return}

 let folderId=$('importFolder')?.value;
 if(!folderId){status('importStatus','Pilih folder tujuan.');return}

 let cards=rows.map(r=>({
  user_id:user.id,
  folder_id:Number(folderId),
  front:(r[fi]||'').trim(),
  back:(r[bi]||'').trim(),
  reading:ri===undefined?null:(r[ri]||'').trim()||null,
  example:ei===undefined?null:(r[ei]||'').trim()||null,
  deck_name:di===undefined?'Kosakata saya':(r[di]||'').trim()||'Kosakata saya'
 })).filter(c=>c.front&&c.back);

 if(!cards.length){status('importStatus','Tidak ditemukan baris dengan front dan back terisi.');return}
 if(cards.length>700){status('importStatus',`File berisi ${cards.length} kartu. Maksimal 700 kartu per import.`);return}
 if(!confirm(`Import ${cards.length} kartu ke akun ini? Kartu yang sudah ada tidak dihapus.`))return;

 let btn=$('startCsvImport');
 btn.disabled=true;
 let done=0;
 for(let i=0;i<cards.length;i+=100){
  let batch=cards.slice(i,i+100);
  let res=await db.from('flashcards').insert(batch);
  if(res.error){
   status('importStatus',`Gagal pada batch ${Math.floor(i/100)+1}. ${done} kartu berhasil disimpan. Error: ${res.error.message}`);
   btn.disabled=false;
   return;
  }
  done+=batch.length;
  status('importStatus',`Mengimpor... ${done}/${cards.length}`);
 }

 closeModal();
 await loadData();
 page='flashcards';
 render();
 alert(`${done} flashcard berhasil diimpor.`);
}

function cardForm(w={}){
 const isCard=w.front!==undefined;
 const current=w.folder_id||activeFolderId||data.folders[0]?.id||'';
 modal(isCard?'Edit flashcard':'Buat flashcard',`<form id="form">
 <label>Folder</label>
 <select name="folder_id" required>
 ${data.folders.map(f=>`<option value="${f.id}" ${String(f.id)===String(current)?'selected':''}>${esc(f.name)}</option>`).join('')}
 </select>
 <label>Depan / Jepang</label><input name="front" required value="${esc(w.front||w.japanese||'')}">
 <label>Belakang / arti</label><input name="back" required value="${esc(w.back||w.meaning||'')}">
 <label>Bacaan</label><input name="reading" value="${esc(w.reading||'')}">
 <label>Contoh</label><textarea name="example">${esc(w.example||w.example_japanese||'')}</textarea>
 <button style="width:100%;margin-top:12px">Simpan kartu</button>
 </form>`);

 $('form').onsubmit=async e=>{
  e.preventDefault();
  let f=new FormData(e.target);
  await save('flashcards',{
   user_id:user.id,
   folder_id:Number(f.get('folder_id')),
   vocabulary_id:isCard?(w.vocabulary_id??null):(w.id??null),
   front:f.get('front'),
   back:f.get('back'),
   reading:f.get('reading')||null,
   example:f.get('example')||null,
   deck_name:w.deck_name||null
  },isCard?w.id:undefined);
 };
}

function bindFlashcardEvents(){
 if($('dailyReviewLimit'))$('dailyReviewLimit').onchange=e=>{setDailyReviewLimit(e.target.value);render()};
 if($('reviewFolder'))$('reviewFolder').onchange=e=>{
  reviewFolderId=e.target.value||null;
  cardIndex=0;retryIndex=0;allReviewIndex=0;showBack=false;render();
 };
 if($('newFolder'))$('newFolder').onclick=()=>folderForm();
 if($('backFolders'))$('backFolders').onclick=()=>{activeFolderId=null;render()};
 if($('generateDictionaryCards'))$('generateDictionaryCards').onclick=dictionaryCardsForm;
 if($('studyFolder'))$('studyFolder').onclick=()=>{
  reviewFolderId=activeFolderId;
  page='review';reviewMode='due';cardIndex=0;retryIndex=0;rememberIndex=0;allReviewIndex=0;showBack=false;render();
 };
 if($('newCard'))$('newCard').onclick=()=>cardForm();
 if($('importCards'))$('importCards').onclick=importCardsForm;

 document.querySelectorAll('[data-open-folder]').forEach(b=>b.onclick=()=>{activeFolderId=b.dataset.openFolder;render()});
 document.querySelectorAll('[data-edit-folder]').forEach(b=>b.onclick=()=>{
  folderForm(data.folders.find(f=>String(f.id)===b.dataset.editFolder));
 });
 document.querySelectorAll('[data-delete-folder]').forEach(b=>b.onclick=async()=>{
  let id=b.dataset.deleteFolder;
  let n=data.flashcards.filter(c=>String(c.folder_id)===String(id)).length;
  if(!confirm(n?`Folder berisi ${n} kartu. Hapus folder dan semua kartunya?`:'Hapus folder ini?'))return;
  let r=await db.from('flashcard_folders').delete().eq('id',id);
  if(r.error){alert(r.error.message);return}
  activeFolderId=null;await loadData();render();
 });
 document.querySelectorAll('[data-edit-card]').forEach(b=>b.onclick=()=>{
  cardForm(data.flashcards.find(c=>String(c.id)===b.dataset.editCard));
 });
 document.querySelectorAll('[data-card-from]').forEach(b=>b.onclick=()=>{
  cardForm(data.vocabulary.find(x=>x.id==b.dataset.cardFrom));
 });

 document.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>rateCard(b.dataset.rate,b.dataset.rateCard));
 if($('showDue'))$('showDue').onclick=()=>{reviewMode='due';cardIndex=0;showBack=false;render()};
 if($('showRetry'))$('showRetry').onclick=()=>{reviewMode='retry';retryIndex=0;showBack=false;render()};
 if($('showAll'))$('showAll').onclick=()=>{reviewMode='all';allReviewIndex=0;showBack=false;render()};

 if($('flip'))$('flip').onclick=()=>{showBack=!showBack;render()};
 const geser=arah=>{
  const list=activeReviewCards();if(!list.length)return;
  setCurrentReviewIndex((currentReviewIndex()+arah+list.length)%list.length);
  showBack=false;render();
 };
 if($('prev'))$('prev').onclick=()=>geser(-1);
 if($('next'))$('next').onclick=()=>geser(1);
}