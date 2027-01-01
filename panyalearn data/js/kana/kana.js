const KANA_COLUMNS=['A','I','U','E','O'];
const HIRAGANA_ROWS=[
 {label:'Vokal',cells:[['あ','a'],['い','i'],['う','u'],['え','e'],['お','o']]},
 {label:'K',cells:[['か','ka'],['き','ki'],['く','ku'],['け','ke'],['こ','ko']]},
 {label:'S',cells:[['さ','sa'],['し','shi'],['す','su'],['せ','se'],['そ','so']]},
 {label:'T',cells:[['た','ta'],['ち','chi'],['つ','tsu'],['て','te'],['と','to']]},
 {label:'N',cells:[['な','na'],['に','ni'],['ぬ','nu'],['ね','ne'],['の','no']]},
 {label:'H',cells:[['は','ha'],['ひ','hi'],['ふ','fu'],['へ','he'],['ほ','ho']]},
 {label:'M',cells:[['ま','ma'],['み','mi'],['む','mu'],['め','me'],['も','mo']]},
 {label:'Y',cells:[['や','ya'],null,['ゆ','yu'],null,['よ','yo']]},
 {label:'R',cells:[['ら','ra'],['り','ri'],['る','ru'],['れ','re'],['ろ','ro']]},
 {label:'W',cells:[['わ','wa'],null,null,null,['を','wo']]},
 {label:'N akhir',single:['ん','n']}
];
const KATAKANA_ROWS=[
 {label:'Vokal',cells:[['ア','a'],['イ','i'],['ウ','u'],['エ','e'],['オ','o']]},
 {label:'K',cells:[['カ','ka'],['キ','ki'],['ク','ku'],['ケ','ke'],['コ','ko']]},
 {label:'S',cells:[['サ','sa'],['シ','shi'],['ス','su'],['セ','se'],['ソ','so']]},
 {label:'T',cells:[['タ','ta'],['チ','chi'],['ツ','tsu'],['テ','te'],['ト','to']]},
 {label:'N',cells:[['ナ','na'],['ニ','ni'],['ヌ','nu'],['ネ','ne'],['ノ','no']]},
 {label:'H',cells:[['ハ','ha'],['ヒ','hi'],['フ','fu'],['ヘ','he'],['ホ','ho']]},
 {label:'M',cells:[['マ','ma'],['ミ','mi'],['ム','mu'],['メ','me'],['モ','mo']]},
 {label:'Y',cells:[['ヤ','ya'],null,['ユ','yu'],null,['ヨ','yo']]},
 {label:'R',cells:[['ラ','ra'],['リ','ri'],['ル','ru'],['レ','re'],['ロ','ro']]},
 {label:'W',cells:[['ワ','wa'],null,null,null,['ヲ','wo']]},
 {label:'N akhir',single:['ン','n']}
];

function kanaCell(cell){
 return cell
  ?`<td><span class="kana-glyph">${cell[0]}</span><span class="kana-romaji">${cell[1]}</span></td>`
  :'<td class="kana-empty" aria-label="Tidak ada karakter">—</td>';
}

function kanaTable(title,rows){
 return `<section class="kana-chart">
  <h3>${title}</h3>
  <div class="kana-table-scroll">
   <table class="kana-table" aria-label="Tabel ${title}">
    <thead><tr><th scope="col">Baris</th>${KANA_COLUMNS.map(v=>`<th scope="col">${v}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(row=>`<tr><th scope="row">${row.label}</th>${row.single
      ?`<td colspan="${KANA_COLUMNS.length}"><span class="kana-glyph">${row.single[0]}</span><span class="kana-romaji">${row.single[1]}</span></td>`
      :row.cells.map(kanaCell).join('')}</tr>`).join('')}</tbody>
   </table>
  </div>
 </section>`;
}

function kanaPage(){
 kanaSubject=page==='kanji'?'kanji':'kana';
 if(kanaView==='game')kanaView='table';
 return `<div class="panel">
  <h2 class="title">${kanaSubject==='kanji'?'Belajar Kanji':'Belajar Hiragana &amp; Katakana'}</h2>
  ${kanaSubject==='kanji'?kanjiLevelTabs():''}
  <div class="kana-view-tabs">
   <button type="button" class="${kanaView==='table'?'':'secondary'}" data-kana-view="table">Tabel</button>
   <button type="button" class="${kanaView==='learn'?'':'secondary'}" data-kana-view="learn">Belajar</button>
  </div>
  ${kanaView==='table'?kanaTables():(kanaPractice?kanaPracticePage():kanaLearnSetup())}
 </div>`;
}

let kanaView='table';
let kanaSubject='kana';
let kanaPractice=null;
let kanaGame=null;
let kanaTimer=null;
let kanaSkipHeld=false;
let kanjiLevel='N5';
const kanaLearnDefaults={script:'hiragana',group:'basic',mode:'type',count:20};
const kanaGameDefaults={script:'mixed',group:'basic',duration:30};
const kanjiLearnDefaults={script:'kanji',group:'N5',material:'vocab',mode:'type',count:20};
const kanjiGameDefaults={script:'kanji',group:'N5',material:'vocab',duration:30};
const isKanaSpaceKey=event=>event.code==='Space'||event.key===' '||event.key==='Spacebar';
const isKanaSkipKey=event=>isKanaSpaceKey(event)||event.key==='Enter'||event.code==='Enter';

document.addEventListener('keyup',event=>{
 if(isKanaSkipKey(event))kanaSkipHeld=false;
});
window.addEventListener('blur',()=>{kanaSkipHeld=false});

const flatKanaRows=rows=>rows.flatMap(row=>row.single?[row.single]:row.cells.filter(Boolean));
const katakanaByRomaji=new Map(flatKanaRows(KATAKANA_ROWS).map(([kana,romaji])=>[romaji,kana]));
const KANA_BASIC=flatKanaRows(HIRAGANA_ROWS).map(([hiragana,romaji])=>({
 hiragana,katakana:katakanaByRomaji.get(romaji),romaji,group:'basic'
}));
const KANA_DAKUTEN=[
 ['が','ガ','ga'],['ぎ','ギ','gi'],['ぐ','グ','gu'],['げ','ゲ','ge'],['ご','ゴ','go'],
 ['ざ','ザ','za'],['じ','ジ','ji'],['ず','ズ','zu'],['ぜ','ゼ','ze'],['ぞ','ゾ','zo'],
 ['だ','ダ','da'],['ぢ','ヂ','di'],['づ','ヅ','du'],['で','デ','de'],['ど','ド','do'],
 ['ば','バ','ba'],['び','ビ','bi'],['ぶ','ブ','bu'],['べ','ベ','be'],['ぼ','ボ','bo'],
 ['ぱ','パ','pa'],['ぴ','ピ','pi'],['ぷ','プ','pu'],['ぺ','ペ','pe'],['ぽ','ポ','po']
].map(([hiragana,katakana,romaji])=>({hiragana,katakana,romaji,group:'dakuten'}));
const KANA_COMBO=[
 ['きゃ','キャ','kya'],['きゅ','キュ','kyu'],['きょ','キョ','kyo'],
 ['しゃ','シャ','sha'],['しゅ','シュ','shu'],['しょ','ショ','sho'],
 ['ちゃ','チャ','cha'],['ちゅ','チュ','chu'],['ちょ','チョ','cho'],
 ['にゃ','ニャ','nya'],['にゅ','ニュ','nyu'],['にょ','ニョ','nyo'],
 ['ひゃ','ヒャ','hya'],['ひゅ','ヒュ','hyu'],['ひょ','ヒョ','hyo'],
 ['みゃ','ミャ','mya'],['みゅ','ミュ','myu'],['みょ','ミョ','myo'],
 ['りゃ','リャ','rya'],['りゅ','リュ','ryu'],['りょ','リョ','ryo'],
 ['ぎゃ','ギャ','gya'],['ぎゅ','ギュ','gyu'],['ぎょ','ギョ','gyo'],
 ['じゃ','ジャ','ja'],['じゅ','ジュ','ju'],['じょ','ジョ','jo'],
 ['びゃ','ビャ','bya'],['びゅ','ビュ','byu'],['びょ','ビョ','byo'],
 ['ぴゃ','ピャ','pya'],['ぴゅ','ピュ','pyu'],['ぴょ','ピョ','pyo']
].map(([hiragana,katakana,romaji])=>({hiragana,katakana,romaji,group:'combo'}));
const KANA_ALL=[...KANA_BASIC,...KANA_DAKUTEN,...KANA_COMBO];
const KANJI_LEVELS=['N5','N4','N3','N2','N1'];
const kanjiKanaRomaji=new Map(KANA_ALL.flatMap(item=>[
 [item.hiragana,item.romaji],[item.katakana,item.romaji]
]));

function kanjiLevelTabs(){
 return `<div class="kanji-level-tabs" aria-label="Pilih level JLPT">${KANJI_LEVELS.map(level=>{
  const count=KANJI_DATA.filter(item=>item.level===level).length;
  return `<button type="button" class="${level===kanjiLevel?'selected':'secondary'}" data-kanji-level="${level}" aria-pressed="${level===kanjiLevel}">${level}<small>${count}</small></button>`;
 }).join('')}</div>`;
}

function kanjiPrimaryReading(item){
 return item.onyomi?.[0]||item.kunyomi?.[0]||'';
}

function kanaToHiragana(reading){
 return reading.replace(/[ァ-ヶ]/g,character=>String.fromCharCode(character.charCodeAt(0)-0x60));
}

function kanjiFurigana(item){
 return kanaToHiragana(kanjiPrimaryReading(item)).replace(/[・.\-]/g,'')||'—';
}

function kanjiReadingList(readings){
 return readings?.length?readings.map(reading=>escapeKanaHtml(reading)).join(' · '):'—';
}

function kanjiPlainMeaning(item){
 return KANJI_INDONESIAN_MEANINGS[item.character]||item.meanings.slice(0,3).join('; ');
}

function kanjiMeaning(item){return PanyaI18n.mark(kanjiPlainMeaning(item),'auto')}

function kanaAcceptedAnswers(item){
 return item.acceptedRomaji?.length?item.acceptedRomaji:[item.romaji];
}

function kanaSprintAcceptedAnswers(item){
 return [...new Set(kanaAcceptedAnswers(item).map(answer=>String(answer||'').normalize('NFKC').trim().toLowerCase()).filter(Boolean))];
}

function kanjiAnswerSummary(item){
 const readings=item.readings?.length?item.readings:[item.reading];
 const romanizations=item.readingRomaji?.length?item.readingRomaji:[item.romaji];
 return readings.map((reading,index)=>`${reading} (${romanizations[index]||kanaToRomaji(reading)})`).join(' · ');
}

function escapeKanaHtml(value){
 return String(value).replace(/[&<>"']/g,character=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
 })[character]);
}

function kanaToRomaji(reading){
 const text=reading.replace(/[・.\-]/g,'');
 let result='';
 for(let i=0;i<text.length;i++){
  const character=text[i];
  if(character==='ー'){
   const vowel=result.match(/[aeiou]$/i);
   if(vowel)result+=vowel[0];
   continue;
  }
  if(character==='っ'||character==='ッ'){
   const next=kanjiKanaRomaji.get(text.slice(i+1,i+3))||kanjiKanaRomaji.get(text[i+1])||'';
   if(next)result+=next.startsWith('ch')?'t':next[0];
   continue;
  }
  const pair=kanjiKanaRomaji.get(text.slice(i,i+2));
  const syllable=pair||kanjiKanaRomaji.get(character);
  if(!syllable){result+=character;continue}
  if(syllable==='n'&&/^[aiueoy]/.test(kanjiKanaRomaji.get(text.slice(i+1,i+3))||kanjiKanaRomaji.get(text[i+1])||''))result+="'";
  result+=syllable;
  if(pair)i++;
 }
 return result;
}

function kanaTables(){
 return kanaSubject==='kanji'?kanjiTable():`<div class="kana-chart-grid">${kanaTable('Hiragana',HIRAGANA_ROWS)}${kanaTable('Katakana',KATAKANA_ROWS)}</div>`;
}

function kanjiTable(){
 const kanji=KANJI_DATA.filter(item=>item.level===kanjiLevel);
 return `<section class="kana-chart">
  <h3>Kanji ${kanjiLevel} · ${kanji.length}</h3>
  <div class="kanji-card-grid" aria-label="Daftar kanji ${kanjiLevel}">
   ${kanji.map(item=>`<article class="kanji-card">
    <ruby class="kanji-card-character">${escapeKanaHtml(item.character)}<rt>${escapeKanaHtml(kanjiFurigana(item))}</rt></ruby>
    <div class="kanji-card-meaning">${kanjiMeaning(item)}</div>
    <div class="kanji-card-readings">
     <div><b>Kun-yomi</b><span>${kanjiReadingList(item.kunyomi)}</span></div>
     <div><b>On-yomi</b><span>${kanjiReadingList(item.onyomi)}</span></div>
    </div>
   </article>`).join('')}
  </div>
  <details class="kanji-data-note">
   <summary>Sumber dan catatan</summary>
   <p>Data dari <a href="https://github.com/evanclan/OpenJLPT" target="_blank" rel="noopener">OpenJLPT</a> (CC BY-SA 4.0), memakai <a href="https://www.edrdg.org/wiki/KANJIDIC_Project.html" target="_blank" rel="noopener">KANJIDIC2</a>, <a href="https://www.edrdg.org/jmdict/j_jmdict.html" target="_blank" rel="noopener">JMdict</a>, dan <a href="https://www.tanos.co.uk/jlpt/" target="_blank" rel="noopener">JLPT Resources dari Jonathan Waller</a> (CC BY). Pembagian N5–N1 adalah perkiraan komunitas, bukan daftar resmi JLPT. Arti yang belum tersedia dalam bahasa Indonesia ditampilkan dalam bahasa Inggris. Tanda titik dan hubung menandai kana okurigana.</p>
   <p><a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">Lisensi CC BY-SA 4.0</a></p>
  </details>
 </section>`;
}

function kanaPool(script,group){
 const source=group==='all'?KANA_ALL:KANA_ALL.filter(item=>item.group===group);
 return source.map(item=>({
  kana:script==='mixed'?(Math.random()<.5?item.hiragana:item.katakana):item[script],
  romaji:item.romaji
 }));
}

function kanjiVocabPool(level){
 return KANJI_VOCAB_DATA.filter(item=>item.level===level&&/[\u4e00-\u9fff々〆ヶ]/.test(item.word||'')).map(item=>({
  kana:item.word,reading:item.readings[0],readings:item.readings,
  romaji:item.romaji[0],readingRomaji:item.romaji,acceptedRomaji:item.romaji,
  meaning:item.meanings.join('; ')
 }));
}

function kanjiCharacterPool(level,readingMode='mixed'){
 return KANJI_DATA.filter(item=>item.level===level).flatMap(item=>{
  const readings=[
   ...(readingMode==='on'||readingMode==='mixed'?item.onyomi.map(reading=>({reading,type:'on'})):[]),
   ...(readingMode==='kun'||readingMode==='mixed'?item.kunyomi.map(reading=>({reading,type:'kun'})):[])
  ];
  return readings.map(({reading,type})=>{
   const romaji=kanaToRomaji(reading);
   return {
    kana:item.character,reading,readings:[reading],romaji,
    readingRomaji:[romaji],acceptedRomaji:[romaji],readingType:type,
    meaning:kanjiPlainMeaning(item)
   };
  }).filter(item=>item.romaji);
 });
}

function isKanjiReadingMaterial(material){
 return material!=='vocab';
}

function kanjiMaterialDescription(material,level){
 if(material==='vocab')return `${kanjiVocabPool(level).length} kosakata level ${level}, bukan hanya satu kanji.`;
 const count=kanjiCharacterPool(level,material).length;
 const label=material==='kun'?'Kun-yomi':material==='on'?'On-yomi':'campuran Kun-yomi dan On-yomi';
 return `${count} bacaan ${label} level ${level}.${material==='mixed'?' Setiap soal menyebut jenis bacaannya.':''}`;
}

function kanjiReadingPrompt(item,mode){
 const type=item.readingType==='kun'?'Kun-yomi':'On-yomi';
 return mode==='type'?`Ketik bacaan ${type} kanji ini`:`Pilih bacaan ${type} yang benar`;
}

function activeKanaPool(config){
 return kanaSubject==='kanji'
  ?isKanjiReadingMaterial(config.material)?kanjiCharacterPool(config.group,config.material):kanjiVocabPool(config.group)
  :kanaPool(config.script,config.group);
}

function kanaShuffle(items){
 const result=[...items];
 for(let i=result.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [result[i],result[j]]=[result[j],result[i]];
 }
 return result;
}

function kanaQuestionSequence(pool,count){
 const result=[];
 while(result.length<count)result.push(...kanaShuffle(pool));
 return result.slice(0,count);
}

function kanaSelect(id,value,options){
 return `<select id="${id}">${options.map(([key,label])=>`<option value="${key}" ${key===value?'selected':''}>${label}</option>`).join('')}</select>`;
}

function kanaScriptOptions(){return [['hiragana','Hiragana'],['katakana','Katakana'],['mixed','Campur']]}
function kanaGroupOptions(){return [['basic','Dasar'],['dakuten','Dakuten'],['combo','Kombo'],['all','Semua']]}

function currentLearnDefaults(){return kanaSubject==='kanji'?kanjiLearnDefaults:kanaLearnDefaults}
function currentGameDefaults(){return kanaSubject==='kanji'?kanjiGameDefaults:kanaGameDefaults}

function kanaLearnSetup(){
 const config=currentLearnDefaults();
 return `<section class="kana-mode-card">
  <h3>Belajar ${kanaSubject==='kanji'?'kanji':'kana'}</h3>
  <div class="kana-settings">
   ${kanaSubject==='kana'?`<label>Sistem aksara ${kanaSelect('kanaLearnScript',config.script,kanaScriptOptions())}</label>`:''}
   ${kanaSubject==='kana'?`<label>Kelompok ${kanaSelect('kanaLearnGroup',config.group,kanaGroupOptions())}</label>`:''}
   ${kanaSubject==='kanji'?`<label>Materi ${kanaSelect('kanaLearnMaterial',config.material,[['vocab','Kosakata'],['kun','Kun-yomi'],['on','On-yomi'],['mixed','Campur Kun + On']])}</label>`:''}
   <label>Mode ${kanaSelect('kanaLearnMode',config.mode,[['type',kanaSubject==='kanji'?'Ketik bacaan romaji':'Ketik romaji'],['choice','Pilihan ganda']])}</label>
   <label>Jumlah soal ${kanaSelect('kanaLearnCount',String(config.count),[['10','10'],['20','20'],['30','30'],['50','50']])}</label>
  </div>
  ${kanaSubject==='kanji'?`<p class="muted small">${kanjiMaterialDescription(config.material,kanjiLevel)}</p>`:''}
  <button type="button" id="kanaLearnStart">Mulai belajar</button>
 </section>`;
}

function kanaPracticePage(){
 if(kanaPractice.status==='done')return `<section class="kana-mode-card kana-result">
  <h3>Latihan ${kanaSubject==='kanji'?'kanji':'kana'} selesai</h3>
  <p class="kana-score">${kanaPractice.correct}/${kanaPractice.items.length} benar</p>
  <button type="button" id="kanaLearnAgain">Latihan lagi</button>
  <button type="button" class="secondary" id="kanaLearnSettings">Pengaturan</button>
 </section>`;
 const question=kanaPractice.items[kanaPractice.index];
 const answerOptions=kanaPractice.mode==='choice'?kanaPractice.options[kanaPractice.index].map(option=>
  `  <button type="button" class="secondary kana-answer-option${kanaSubject==='kanji'?' kanji-answer-option':''}" data-kana-answer="${escapeKanaHtml(option.romaji)}" ${kanaPractice.answered?'disabled':''}>${kanaSubject==='kanji'?`<span>${escapeKanaHtml(option.readings.join(' / '))}</span><small>${escapeKanaHtml(option.readingRomaji.join(' / '))}</small>`:`${option.kana}<span>${option.romaji}</span>`}</button>`
 ).join(''):'';
 return `<section class="kana-mode-card">
  <div class="kana-round-top"><span>${kanaPractice.index+1}/${kanaPractice.items.length}</span><span>${kanaPractice.correct} benar</span></div>
  <div class="progress"><span style="width:${(kanaPractice.index+1)/kanaPractice.items.length*100}%"></span></div>
  <p class="muted small">${kanaSubject==='kanji'
   ?isKanjiReadingMaterial(kanaPractice.material)
    ?kanjiReadingPrompt(question,kanaPractice.mode)
    :kanaPractice.mode==='type'?'Ketik bacaan romaji kosakata ini':'Pilih bacaan kosakata yang benar'
   :kanaPractice.mode==='type'?'Ketik romaji karakter ini':'Pilih romaji yang benar'}</p>
  <div class="kana-question${kanaSubject==='kanji'?' kanji-word-question':''}">${escapeKanaHtml(question.kana)}</div>
  ${kanaSubject==='kanji'&&question.meaning?`<p class="kana-question-meaning">${PanyaI18n.mark(question.meaning,'auto')}</p>`:''}
  ${kanaPractice.mode==='type'?`<form id="kanaLearnAnswerForm" class="kana-answer-form">
   <input id="kanaLearnAnswer" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${kanaSubject==='kanji'?'Ketik bacaan romaji kanji':'Ketik romaji'}">
   <button type="submit">Jawab</button>
  </form>`:`<div class="kana-choice-grid">${answerOptions}</div>`}
  ${kanaPractice.answered?`<p class="${kanaPractice.lastCorrect?'kana-correct':'kana-incorrect'}">${kanaPractice.lastCorrect?'Benar!':`Jawaban: ${kanaSubject==='kanji'?escapeKanaHtml(kanjiAnswerSummary(question)):question.romaji}`}</p><button type="button" id="kanaLearnNext">${kanaPractice.index+1===kanaPractice.items.length?'Lihat hasil':'Lanjut'}</button>`:''}
  <button type="button" class="ghost" id="kanaLearnExit">Keluar dari latihan</button>
 </section>`;
}

function startKanaPractice(config=currentLearnDefaults()){
 const pool=activeKanaPool(config);
 kanaPractice={
  ...config,status:'active',items:kanaQuestionSequence(pool,Number(config.count)),
  index:0,correct:0,answered:false,lastCorrect:false,
  options:[]
 };
 if(kanaPractice.mode==='choice'){
  kanaPractice.options=kanaPractice.items.map(question=>{
   const correctAnswers=new Set(kanaAcceptedAnswers(question));
   const sameReadingType=question.readingType
    ?pool.filter(item=>item.readingType===question.readingType)
    :pool;
   const distractors=kanaShuffle([...new Map(
    sameReadingType.filter(item=>!kanaAcceptedAnswers(item).some(answer=>correctAnswers.has(answer)))
     .map(item=>[item.romaji,item])
   ).values()]).slice(0,3);
   return kanaShuffle([question,...distractors]);
  });
 }
 kanaView='learn';
 render();
 $('kanaLearnAnswer')?.focus();
}

function submitKanaPractice(answer){
 if(!kanaPractice||kanaPractice.answered)return;
 const question=kanaPractice.items[kanaPractice.index];
 kanaPractice.answered=true;
 kanaPractice.lastCorrect=kanaAcceptedAnswers(question).includes(String(answer).trim().toLowerCase());
 if(kanaPractice.lastCorrect)kanaPractice.correct++;
 render();
}

async function nextKanaPractice(){
 if(kanaPractice.index+1>=kanaPractice.items.length){
  if(kanaPractice.status!=='done'){
   kanaPractice.status='done';
   const subject=kanaSubject==='kanji'?'kanji':'kana';
   const material=subject==='kanji'?`${kanaPractice.group} · ${kanaPractice.material}`:`${kanaPractice.script} · ${kanaPractice.group}`;
   await trackLearningActivity({
    type:`${subject}_practice`,
    title:`Latihan ${subject==='kanji'?'Kanji':'Kana'}`,
    detail:`${material} · ${kanaPractice.mode==='choice'?'Pilihan ganda':'Ketik'} · ${kanaPractice.correct}/${kanaPractice.items.length} benar`,
    score:kanaPractice.correct,
    total:kanaPractice.items.length
   });
  }
 }else{kanaPractice.index++;kanaPractice.answered=false;kanaPractice.lastCorrect=false}
 render();
}

function kanaBestKey(config){
 const owner=user?.id||'guest';
 if(config.script==='kanji')return `kanaSprintBest:user:${owner}:kanji:${config.group}:${config.material||'vocab'}:${config.duration}`;
 return `kanaSprintBest:user:${owner}:${config.script}:${config.group}:${config.duration}`;
}

function getKanaBest(config){
 try{return JSON.parse(localStorage.getItem(kanaBestKey(config))||'null')}catch(e){return null}
}

function saveKanaBest(config,score){
 const best=getKanaBest(config);
 if(best&&best.correct>=score.correct)return best;
 try{localStorage.setItem(kanaBestKey(config),JSON.stringify(score))}catch(e){}
 return score;
}

function kanaGameRankingVariant(config,subject){
 return subject==='kanji'
  ?`${config.group} · ${config.material||'vocab'} · ${config.duration} detik`
  :`${config.script} · ${config.group} · ${config.duration} detik`;
}

function kanaGameSetup(){
 const config=kanaGame?.config||currentGameDefaults();
 const best=getKanaBest(config);
 return `<section class="kana-mode-card minigame-option-group">
  <h3>${kanaSubject==='kanji'?'Kanji Sprint':'Kana Sprint'}</h3>
  <p class="muted">${kanaSubject==='kanji'
   ?isKanjiReadingMaterial(config.material)?`Ketik bacaan ${config.material==='kun'?'Kun-yomi':config.material==='on'?'On-yomi':'Kun-yomi atau On-yomi'} secepat mungkin.`:'Ketik bacaan romaji kosakata secepat mungkin.'
   :'Ketik romaji secepat mungkin.'} Spasi melewati satu soal; huruf yang tidak cocok langsung dihapus.</p>
  <div class="kana-settings">
   ${kanaSubject==='kana'?`<label>Sistem aksara ${kanaSelect('kanaGameScript',config.script,kanaScriptOptions())}</label>`:''}
   ${kanaSubject==='kana'?`<label>Kelompok ${kanaSelect('kanaGameGroup',config.group,kanaGroupOptions())}</label>`:''}
   ${kanaSubject==='kanji'?`<label>Materi ${kanaSelect('kanaGameMaterial',config.material,[['vocab','Kosakata'],['kun','Kun-yomi'],['on','On-yomi'],['mixed','Campur Kun + On']])}</label>`:''}
   <label>Batas waktu ${kanaSelect('kanaGameDuration',String(config.duration),[['15','15 detik'],['30','30 detik'],['60','60 detik'],['120','120 detik']])}</label>
  </div>
  ${kanaSubject==='kanji'?`<p class="muted small">${kanjiMaterialDescription(config.material,kanjiLevel)}</p>`:''}
  ${best?`<p class="kana-best">Rekor terbaik: ${best.correct} benar · ${best.accuracy}% akurasi</p>`:''}
  <button type="button" class="minigame-option-start" id="kanaGameStart">Mulai Sprint</button>
 </section>`;
}

function kanaGameItem(offset){
 const index=kanaGame.index+offset;
 if(index<0)return null;
 while(index>=kanaGame.items.length)kanaGame.items.push(...kanaShuffle(kanaGame.pool));
 return kanaGame.items[index];
}

function kanaGamePage(){
 if(kanaGame.status==='done')return `<section class="kana-mode-card kana-result">
  <h3>${kanaSubject==='kanji'?'Kanji':'Kana'} Sprint selesai</h3>
  <p class="kana-score">${kanaGame.correct} benar</p>
  <p>${kanaGame.misses} meleset · ${kanaGame.accuracy}% akurasi · ${Math.round(kanaGame.correct*60/kanaGame.config.duration)} KPM</p>
  ${kanaGame.best?'<p class="kana-best">Rekor terbaik!</p>':''}
  ${kanaGame.leaderboardStatus?`<p class="muted small" role="status">${escapeKanaHtml(kanaGame.leaderboardStatus)}</p>`:''}
  <button type="button" class="secondary" data-game-ranking="${kanaSubject==='kanji'?'kanji':'kana'}" data-game-variant="${escapeKanaHtml(kanaGameRankingVariant(kanaGame.config,kanaSubject))}" ${kanaGame.leaderboardStatus==='Menyimpan rekor…'?'disabled':''}>🏆 Lihat ranking</button>
  <button type="button" id="kanaGameAgain">Main lagi</button>
 </section>`;
 const current=kanaGameItem(0),previous=kanaGameItem(-1),next=kanaGameItem(1);
 return ` <section class="kana-mode-card kana-game-round${kanaSubject==='kanji'?' kanji-game-round':''}">
  <div class="kana-round-top"><span>${kanaGame.correct} benar · ${kanaGame.misses} meleset</span><b id="kanaGameClock">${kanaGame.seconds}s</b></div>
  <div class="progress"><span id="kanaGameProgress" style="width:${kanaGame.seconds/kanaGame.config.duration*100}%"></span></div>
  <div class="kana-track">
   <div>${escapeKanaHtml(previous?.kana||'')}</div><div class="kana-current">${escapeKanaHtml(current.kana)}</div><div>${escapeKanaHtml(next?.kana||'')}</div>
  </div>
  ${kanaSubject==='kanji'&&current.meaning?`<p class="kana-question-meaning">${PanyaI18n.mark(current.meaning,'auto')}</p>`:''}
  <form id="kanaSprintForm" class="kana-answer-form">
   <input id="kanaSprintInput" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${kanaSubject==='kanji'?'Ketik bacaan romaji kanji':'Ketik romaji kana'}" placeholder="${kanaSubject==='kanji'?'Ketik bacaan':'Ketik romaji'}">
   <button type="submit">Lewati</button>
  </form>
  <p class="muted small">${kanaSubject==='kanji'
   ?isKanjiReadingMaterial(kanaGame.config.material)?`Ketik bacaan ${current.readingType==='kun'?'Kun-yomi':'On-yomi'}`:'Ketik bacaan kosakata'
   :'Ketik romaji'} · Spasi melewati satu soal</p>
 </section>`;
}

function startKanaGame(config=currentGameDefaults()){
 const pool=activeKanaPool(config);
 kanaSkipHeld=false;
 kanaGame={config:{...config},pool,items:kanaShuffle(pool),index:0,correct:0,misses:0,seconds:Number(config.duration),status:'playing',best:false,startedAt:Date.now()};
 kanaView='game';
 render();
 $('kanaSprintInput')?.focus();
 clearInterval(kanaTimer);
 kanaGame.deadline=Date.now()+Number(config.duration)*1000;
 const timer=setInterval(()=>{
  if(kanaTimer!==timer||!kanaGame||kanaGame.status!=='playing')return;
  if(page!=='quiz'||minigameView!==kanaSubject){leaveKanaMiniGame();return}
  kanaGame.seconds=Math.max(0,Math.ceil((kanaGame.deadline-Date.now())/1000));
  if(kanaGame.seconds===0){finishKanaGame();return}
  const clock=$('kanaGameClock'),progress=$('kanaGameProgress');
  if(clock)clock.textContent=`${kanaGame.seconds}s`;
  if(progress)progress.style.width=`${kanaGame.seconds/kanaGame.config.duration*100}%`;
 },200);
 kanaTimer=timer;
}

function advanceKanaGame(correct){
 if(!kanaGame||kanaGame.status!=='playing')return;
 if(correct)kanaGame.correct++;
 else kanaGame.misses++;
 kanaGame.index++;
 render();
 $('kanaSprintInput')?.focus();
}

async function finishKanaGame(){
 if(!kanaGame||kanaGame.status!=='playing')return;
 clearInterval(kanaTimer);kanaTimer=null;
 kanaSkipHeld=false;
 kanaGame.status='done';
 const total=kanaGame.correct+kanaGame.misses;
 kanaGame.accuracy=total?Math.round(kanaGame.correct/total*100):0;
 const previous=getKanaBest(kanaGame.config);
 kanaGame.best=kanaGame.correct>0&&(!previous||kanaGame.correct>previous.correct);
 saveKanaBest(kanaGame.config,{correct:kanaGame.correct,accuracy:kanaGame.accuracy});
 const subject=kanaGame.config.script==='kanji'?'kanji':'kana';
 const completedGame=kanaGame;
 completedGame.leaderboardStatus='Menyimpan rekor…';
 render();
 const ranking=await window.PanyaLeaderboard.recordScore({
  gameId:subject,variant:kanaGameRankingVariant(completedGame.config,subject),
  score:completedGame.correct,total,elapsedMs:Date.now()-completedGame.startedAt,
  accuracy:completedGame.accuracy
 });
 completedGame.leaderboardStatus=ranking.ok
  ?ranking.recorded?'Rekor tersimpan.':'Rekor terbaikmu masih tersimpan.'
  :`Rekor ranking gagal disimpan: ${ranking.error}`;
 if(kanaGame===completedGame&&page==='quiz'&&minigameView===subject)render();
 await trackLearningActivity({
  type:`${subject}_sprint`,
  title:`${subject==='kanji'?'Kanji':'Kana'} Sprint`,
  detail:`${completedGame.config.group} · ${completedGame.config.material||completedGame.config.script} · ${completedGame.config.duration} detik · ${completedGame.correct} benar, ${completedGame.misses} meleset · ${completedGame.accuracy}% akurasi`,
  score:completedGame.correct,
  total
 });
}

function leaveKanaPage(){
 clearInterval(kanaTimer);kanaTimer=null;
 if(kanaGame?.status==='playing')kanaGame=null;
 if(kanaPractice?.status==='active')kanaPractice=null;
}

function bindKana(){
 document.querySelectorAll('[data-kanji-level]').forEach(button=>button.onclick=()=>{
  const level=button.dataset.kanjiLevel;
  if(level===kanjiLevel)return;
  clearInterval(kanaTimer);kanaTimer=null;
  kanaGame=null;kanaPractice=null;
  kanjiLevel=level;
  kanjiLearnDefaults.group=level;
  kanjiGameDefaults.group=level;
  render();
 });
 document.querySelectorAll('[data-kana-view]').forEach(button=>button.onclick=()=>{
  if(kanaGame?.status==='playing'&&button.dataset.kanaView!=='game'){clearInterval(kanaTimer);kanaTimer=null;kanaGame=null}
  if(kanaPractice?.status==='active'&&button.dataset.kanaView!=='learn')kanaPractice=null;
  kanaView=button.dataset.kanaView;render();
 });
 $('kanaLearnStart')?.addEventListener('click',()=>{
  const config=currentLearnDefaults();
  config.script=kanaSubject==='kanji'?'kanji':$('kanaLearnScript').value;
  config.group=kanaSubject==='kanji'?kanjiLevel:$('kanaLearnGroup').value;
  if(kanaSubject==='kanji')config.material=$('kanaLearnMaterial').value;
  config.mode=$('kanaLearnMode').value;
  config.count=Number($('kanaLearnCount').value);
  startKanaPractice(config);
 });
 $('kanaLearnAnswerForm')?.addEventListener('submit',event=>{
  event.preventDefault();submitKanaPractice($('kanaLearnAnswer').value);
 });
 document.querySelectorAll('[data-kana-answer]').forEach(button=>button.onclick=()=>submitKanaPractice(button.dataset.kanaAnswer));
 $('kanaLearnNext')?.addEventListener('click',nextKanaPractice);
 $('kanaLearnAgain')?.addEventListener('click',()=>startKanaPractice(currentLearnDefaults()));
 $('kanaLearnSettings')?.addEventListener('click',()=>{kanaPractice=null;render()});
 $('kanaLearnExit')?.addEventListener('click',()=>{kanaPractice=null;render()});
 $('kanaGameStart')?.addEventListener('click',()=>{
  const config=currentGameDefaults();
  config.script=kanaSubject==='kanji'?'kanji':$('kanaGameScript').value;
  config.group=kanaSubject==='kanji'?kanjiLevel:$('kanaGameGroup').value;
  if(kanaSubject==='kanji')config.material=$('kanaGameMaterial').value;
  config.duration=Number($('kanaGameDuration').value);
  startKanaGame(config);
 });
 $('kanaSprintForm')?.addEventListener('submit',event=>{
  event.preventDefault();advanceKanaGame(false);
 });
 $('kanaSprintInput')?.addEventListener('input',event=>{
  if(event.isComposing||!kanaGame||kanaGame.status!=='playing')return;
  const input=event.currentTarget,answer=input.value.normalize('NFKC').trim().toLowerCase();
  const accepted=kanaSprintAcceptedAnswers(kanaGameItem(0));
  if(accepted.includes(answer)){advanceKanaGame(true);return}
  if(answer&&!accepted.some(expected=>expected.startsWith(answer)))input.value='';
 });
 $('kanaSprintForm')?.addEventListener('keydown',event=>{
  if(event.key==='Enter'&&(event.isComposing||event.keyCode===229))return;
  if(!isKanaSkipKey(event))return;
  event.preventDefault();
  if(event.repeat||kanaSkipHeld)return;
  kanaSkipHeld=true;
  advanceKanaGame(false);
 });
 $('kanaGameAgain')?.addEventListener('click',()=>startKanaGame(kanaGame.config));
 $('kanaGameSettings')?.addEventListener('click',()=>{
  clearInterval(kanaTimer);kanaTimer=null;kanaGame=null;kanaSkipHeld=false;render();
 });
}

function kanaMiniGamePage(subject){
 kanaSubject=subject;
 kanaView='game';
 return `<div class="panel minigame-options-page kana-sprint-page">
  <div class="row wraprow minigame-options-header">${kanaGame
   ?`<button type="button" class="ghost" id="kanaGameSettings">← Opsi ${subject==='kanji'?'Kanji':'Kana'}</button>`
   :'<button type="button" class="ghost" data-minigame-hub>← Minigame</button>'}
   <span class="badge">${subject==='kanji'?'漢 Kanji Sprint':'あ Kana Sprint'}</span></div>
  ${subject==='kanji'&&!kanaGame?kanjiLevelTabs():''}
  ${kanaGame?kanaGamePage():kanaGameSetup()}
 </div>`;
}

function leaveKanaMiniGame(){
 clearInterval(kanaTimer);kanaTimer=null;kanaGame=null;kanaSkipHeld=false;
}

window.PanyaMiniGames=window.PanyaMiniGames||{};
window.PanyaMiniGames.kana={page:()=>kanaMiniGamePage('kana'),bind:bindKana,beforeExit:leaveKanaMiniGame};
window.PanyaMiniGames.kanji={page:()=>kanaMiniGamePage('kanji'),bind:bindKana,beforeExit:leaveKanaMiniGame};
