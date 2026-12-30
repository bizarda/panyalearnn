/* Import CSV untuk kosakata dan kuis (khusus admin). Memakai parseCsv dari flash.js. */

const IMPORT_TYPES={
 vocabulary:{
  title:'Import kosakata',
  required:['japanese','meaning'],
  columns:['japanese','reading','meaning','example_japanese','example_meaning'],
  sample:['水','みず','air','水を飲みます。','Saya minum air.']
 },
 quiz:{
  title:'Import kuis',
  required:['question','option1','option2','correct'],
  columns:['question','option1','option2','option3','option4','correct','explanation'],
  sample:['Apa arti 水?','air','api','tanah','angin','1','水 dibaca みず.']
 }
};

function importForm(type){
 const t=IMPORT_TYPES[type];
 modal(t.title,`
 <p class="muted small">Maksimal 700 baris. Kolom wajib: <b>${t.required.join(', ')}</b>.
 ${type==='quiz'?'Kolom correct berisi nomor pilihan yang benar (1–4).':''}</p>
 <button type="button" class="ghost" id="importTemplate">Unduh template CSV</button>
 <label>File CSV</label><input type="file" id="importFile" accept=".csv,text/csv">
 <div id="importInfo" class="status muted" aria-live="polite"></div>
 <button type="button" id="importStart" style="width:100%;margin-top:12px">Import</button>`);
 $('importTemplate').onclick=()=>{
  const line=r=>r.map(v=>'"'+v.replace(/"/g,'""')+'"').join(',');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\ufeff'+line(t.columns)+'\n'+line(t.sample)+'\n'],{type:'text/csv;charset=utf-8'}));
  a.download='template_'+type+'.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 };
 $('importStart').onclick=()=>runImport(type);
}

async function runImport(type){
 const t=IMPORT_TYPES[type],info=m=>status('importInfo',m);
 const file=$('importFile').files[0];
 if(!file)return info('Pilih file CSV terlebih dahulu.');
 let text=(await file.text()).replace(/^\ufeff/,'');
 // Excel berbahasa Indonesia sering memakai titik koma sebagai pemisah.
 const head=text.split('\n')[0];
 if(head.includes(';')&&!head.includes(','))return info('Pemisah file ini titik koma (;). Simpan ulang sebagai CSV dengan pemisah koma.');
 const rows=parseCsv(text);
 const headers=(rows.shift()||[]).map(h=>h.trim().toLowerCase());
 const missing=t.required.filter(c=>!headers.includes(c));
 if(missing.length)return info('Kolom belum ada: '+missing.join(', '));
 if(!rows.length||rows.length>700)return info('Isi file harus 1–700 baris.');
 const items=rows.map(r=>Object.fromEntries(t.columns.map(c=>[c,(r[headers.indexOf(c)]||'').trim()])));

 // Periksa semua baris dulu supaya tidak tersimpan setengah-setengah karena salah isi.
 for(let i=0;i<items.length;i++){
  const x=items[i];
  if(t.required.some(c=>!x[c]))return info(`Baris ${i+2}: kolom wajib masih kosong.`);
  if(type==='quiz'){
   const n=Number(x.correct);
   if(!Number.isInteger(n)||!x['option'+n])return info(`Baris ${i+2}: nomor jawaban benar tidak cocok dengan pilihan.`);
  }
 }

 // Lewati yang sudah ada agar import ulang tidak membuat data ganda.
 const key=x=>type==='quiz'?x.question:x.japanese+'|'+x.meaning;
 const seen=new Set((type==='quiz'?data.quizzes:data.vocabulary).map(key));
 const fresh=items.filter(x=>!seen.has(key(x))&&seen.add(key(x)));
 if(!fresh.length)return info('Semua baris sudah ada.');
 if(!confirm(`Import ${fresh.length} data? (${items.length-fresh.length} dilewati karena sudah ada)`))return;

 $('importStart').disabled=true;
 let done=0,error=null;
 if(type==='vocabulary'){
  for(let i=0;i<fresh.length&&!error;i+=100){
   const batch=fresh.slice(i,i+100).map(x=>Object.fromEntries(Object.entries(x).map(([k,v])=>[k,v||null])));
   error=(await db.from('vocabulary').insert(batch)).error;
   if(!error){done+=batch.length;info(`Mengimpor... ${done}/${fresh.length}`)}
  }
 }else{
  for(const x of fresh){
   const quiz=await db.from('quizzes').insert({question:x.question,explanation:x.explanation||null}).select().single();
   if((error=quiz.error))break;
   const options=[1,2,3,4].filter(n=>x['option'+n]).map((n,i)=>({
    quiz_id:quiz.data.id,option_text:x['option'+n],is_correct:n===Number(x.correct),sort_order:i
   }));
   error=(await db.from('quiz_options').insert(options)).error;
   if(error){await db.from('quizzes').delete().eq('id',quiz.data.id);break}
   done++;info(`Mengimpor... ${done}/${fresh.length}`);
  }
 }
 await loadData();render();
 if(error){$('importStart').disabled=false;return info(`${done} tersimpan, lalu gagal: ${error.message}`)}
 closeModal();
 alert(done+' data berhasil diimpor.');
}

function bindImport(){
 if($('importWords'))$('importWords').onclick=()=>importForm('vocabulary');
 if($('importQuiz'))$('importQuiz').onclick=()=>importForm('quiz');
}
