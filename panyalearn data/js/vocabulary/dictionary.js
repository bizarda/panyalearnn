(function(){
const DICTIONARY_PAGE_SIZE=40;
// [kalimat, bacaan, terjemahan]
const EXAMPLES={
見せる:['私は友達に写真を見せます。','わたしはともだちにしゃしんをみせます。','Saya menunjukkan foto kepada teman.'],
食べる:['朝ご飯を食べます。','あさごはんをたべます。','Saya makan sarapan.'],
見る:['毎晩テレビを見ます。','まいばんテレビをみます。','Saya menonton televisi setiap malam.'],
起きる:['毎朝六時に起きます。','まいあさろくじにおきます。','Saya bangun pukul enam setiap pagi.'],
寝る:['今日は早く寝ます。','きょうははやくねます。','Hari ini saya tidur lebih awal.'],
教える:['先生が学生に日本語を教えます。','せんせいががくせいににほんごをおしえます。','Guru mengajari siswa bahasa Jepang.'],
開ける:['窓を開けます。','まどをあけます。','Saya membuka jendela.'],
閉める:['ドアを閉めます。','どあをしめます。','Saya menutup pintu.'],
忘れる:['宿題を忘れました。','しゅくだいをわすれました。','Saya lupa membawa tugas.'],
借りる:['図書館で本を借ります。','としょかんでほんをかります。','Saya meminjam buku di perpustakaan.'],
出る:['毎朝七時に家を出ます。','まいあさしちじにいえをでます。','Saya berangkat dari rumah pukul tujuh setiap pagi.'],
覚える:['新しい漢字を覚えます。','あたらしいかんじをおぼえます。','Saya menghafal kanji baru.'],
着る:['冬にコートを着ます。','ふゆにコートをきます。','Saya memakai mantel saat musim dingin.'],
降りる:['次の駅で電車を降ります。','つぎのえきででんしゃをおります。','Saya turun dari kereta di stasiun berikutnya.'],
決める:['旅行の日を決めます。','りょこうのひをきめます。','Saya menentukan tanggal perjalanan.'],
始める:['これから勉強を始めます。','これからべんきょうをはじめます。','Saya akan mulai belajar sekarang.'],
続ける:['日本語の勉強を続けます。','にほんごのべんきょうをつづけます。','Saya melanjutkan belajar bahasa Jepang.'],
書く:['名前を書きます。','なまえをかきます。','Saya menulis nama.'],
聞く:['音楽を聞きます。','おんがくをききます。','Saya mendengarkan musik.'],
話す:['友達と日本語で話します。','ともだちとにほんごではなします。','Saya berbicara bahasa Jepang dengan teman.'],
待つ:['駅で友達を待ちます。','えきでともだちをまちます。','Saya menunggu teman di stasiun.'],
飲む:['水を飲みます。','みずをのみます。','Saya minum air.'],
読む:['本を読みます。','ほんをよみます。','Saya membaca buku.'],
遊ぶ:['公園で遊びます。','こうえんであそびます。','Saya bermain di taman.'],
帰る:['六時に家へ帰ります。','ろくじにいえへかえります。','Saya pulang ke rumah pukul enam.'],
走る:['毎朝公園を走ります。','まいあさこうえんをはしります。','Saya berlari di taman setiap pagi.'],
買う:['スーパーで野菜を買います。','スーパーでやさいをかいます。','Saya membeli sayur di supermarket.'],
会う:['駅で友達に会います。','えきでともだちにあいます。','Saya bertemu teman di stasiun.'],
使う:['箸を使います。','はしをつかいます。','Saya menggunakan sumpit.'],
持つ:['かばんを持ちます。','かばんをもちます。','Saya membawa tas.'],
死ぬ:['人はいつか死にます。','ひとはいつかしにます。','Setiap orang akan meninggal suatu saat.'],
行く:['毎日学校へ行きます。','まいにちがっこうへいきます。','Saya pergi ke sekolah setiap hari.'],
泳ぐ:['夏に海で泳ぎます。','なつにうみでおよぎます。','Saya berenang di laut saat musim panas.'],
急ぐ:['遅れそうなので急ぎます。','おくれそうなのでいそぎます。','Saya bergegas karena sepertinya akan terlambat.'],
立つ:['ここに立ってください。','ここにたってください。','Silakan berdiri di sini.'],
知る:['その人を知っています。','そのひとをしっています。','Saya mengenal orang itu.'],
入る:['部屋に入ります。','へやにはいります。','Saya masuk ke kamar.'],
取る:['本を棚から取ります。','ほんをたなからとります。','Saya mengambil buku dari rak.'],
送る:['友達にメールを送ります。','ともだちにメールをおくります。','Saya mengirim email kepada teman.'],
住む:['東京に住んでいます。','とうきょうにすんでいます。','Saya tinggal di Tokyo.'],
歩く:['駅まで歩きます。','えきまであるきます。','Saya berjalan kaki sampai stasiun.'],
呼ぶ:['先生を呼びます。','せんせいをよびます。','Saya memanggil guru.'],
貸す:['友達に傘を貸します。','ともだちにかさをかします。','Saya meminjamkan payung kepada teman.'],
選ぶ:['好きな本を選びます。','すきなほんをえらびます。','Saya memilih buku yang disukai.'],
する:['毎日日本語を勉強します。','まいにちにほんごをべんきょうします。','Saya belajar bahasa Jepang setiap hari.'],
来る:['友達が家に来ます。','ともだちがいえにきます。','Teman datang ke rumah.']
};

/* ---------- Jenis kata ---------- */
const CLASSES={
 verb:'動詞 (dōshi) · Kata kerja',
 noun:'名詞 (meishi) · Kata benda',
 iadj:'い形容詞 (i-keiyōshi) · Sifat-i',
 naadj:'な形容詞 (na-keiyōshi) · Sifat-na',
 other:'その他 (sonota) · Lainnya'
};
const GROUPS={
 godan:'五段動詞 (godan) · Golongan 1',
 ichidan:'一段動詞 (ichidan) · Golongan 2',
 suru:'サ変動詞 (sahen) · Golongan 3 する',
 kuru:'カ変動詞 (kahen) · Golongan 3 来る'
};
const GODAN_RU='帰る 入る 走る 知る 切る 要る 減る 滑る 喋る しゃべる 蹴る 焦る 限る 握る 参る 混じる 交じる 照る 散る 練る'.split(' ');
const NA_ADJ='好き 嫌い きれい 綺麗 有名 静か 賑やか にぎやか 便利 不便 元気 親切 簡単 大変 大切 大事 上手 下手 暇 安全 危険 丈夫 立派 必要 自由 複雑 特別 色々 いろいろ 真面目 まじめ 熱心 丁寧 素敵 すてき 大丈夫 得意 苦手 楽 変 無理 駄目 だめ'.split(' ');
const I_NOUNS='違い 匂い 思い 願い 祝い 戦い 迷い 笑い 払い 手伝い 兄弟 きょうだい'.split(' ');

function classify(entry){
 const word=entry.japanese,reading=entry.readings[0]||word;
 const pos=String(entry.pos||'').toLowerCase();
 const meanings=entry.meanings;
 if(/verb|kerja|動詞/.test(pos)&&!/adverb/.test(pos))return 'verb';
 if(/na.?adj|な形/.test(pos))return 'naadj';
 if(/adj|sifat|形容/.test(pos))return 'iadj';
 if(/noun|benda|名詞/.test(pos))return 'noun';
 if(/[。、！？]/.test(word))return 'other';
 if(NA_ADJ.includes(word))return 'naadj';
 const uEnding=/[うくぐすつぬぶむる]$/.test(reading);
 if(uEnding&&(EXAMPLES[word]||meanings.some(m=>/^to\b/i.test(m)||/^(meng|mem|men|ber)[a-z]{3}/i.test(m))))return 'verb';
 if(/い$/.test(word)&&/い$/.test(reading)&&!I_NOUNS.includes(word))return 'iadj';
 if(meanings.length&&meanings.every(m=>/^(very|not|always|sometimes|often|already|still|soon|sangat|selalu|kadang|sudah|masih)\b/i.test(m)))return 'other';
 return 'noun';
}

function verbGroup(word,reading){
 if(reading.endsWith('する'))return 'suru';
 if(word.endsWith('来る')||(reading==='くる'&&word==='くる'))return 'kuru';
 if(/[いきぎしじちにひびぴみりえけげせぜてでねへべぺめれ]る$/.test(reading)&&!GODAN_RU.includes(word))return 'ichidan';
 return 'godan';
}

/* ---------- 18 bentuk konjugasi ---------- */
const FORMS=[
 ['辞書形','jisho-kei','Bentuk kamus'],
 ['ます形','masu-kei','Sopan, sekarang/akan'],
 ['ません','masen','Sopan negatif'],
 ['ました','mashita','Sopan lampau'],
 ['ませんでした','masen deshita','Sopan lampau negatif'],
 ['て形','te-kei','Penghubung / permintaan'],
 ['た形','ta-kei','Lampau biasa'],
 ['ない形','nai-kei','Negatif biasa'],
 ['なかった形','nakatta-kei','Lampau negatif'],
 ['可能形','kanō-kei','Bisa / dapat'],
 ['受身形','ukemi-kei','Pasif (di-)'],
 ['使役形','shieki-kei','Menyuruh / membiarkan'],
 ['使役受身形','shieki-ukemi-kei','Dipaksa melakukan'],
 ['意向形','ikō-kei','Ajakan / niat (ayo)'],
 ['命令形','meirei-kei','Perintah'],
 ['禁止形','kinshi-kei','Larangan (jangan)'],
 ['ば形','ba-kei','Pengandaian (jika)'],
 ['たら形','tara-kei','Jika / setelah']
];

function conjugate(word,group){
 let masu,te,nai,potential,passive,causative,causPass,volition,command,ba,dict=word;
 if(group==='godan'){
  const stem=word.slice(0,-1),last=word.slice(-1),n='うくぐすつぬぶむる'.indexOf(last);
  if(n<0)return null;
  const a=stem+'わかがさたなばまら'[n],e=stem+'えけげせてねべめれ'[n];
  masu=stem+'いきぎしちにびみり'[n];
  te=/(行|い)く$/.test(word)?stem+'って':stem+['って','いて','いで','して','って','んで','んで','んで','って'][n];
  nai=word==='ある'?'':a;
  potential=e+'る';passive=a+'れる';causative=a+'せる';causPass=a+'せられる';
  volition=stem+'おこごそとのぼもろ'[n]+'う';command=e;ba=e+'ば';
 }else if(group==='ichidan'){
  const s=word.slice(0,-1);
  masu=s;te=s+'て';nai=s;potential=passive=s+'られる';causative=s+'させる';causPass=s+'させられる';
  volition=s+'よう';command=s+'ろ';ba=s+'れば';
 }else if(group==='suru'){
  const p=word.slice(0,-2);
  masu=p+'し';te=p+'して';nai=p+'し';potential=p+'できる';passive=p+'される';causative=p+'させる';causPass=p+'させられる';
  volition=p+'しよう';command=p+'しろ';ba=p+'すれば';
 }else{
  const kanji=word.endsWith('来る'),p=word.slice(0,-2);
  const ki=p+(kanji?'来':'き'),ko=p+(kanji?'来':'こ'),ku=p+(kanji?'来':'く');
  masu=ki;te=ki+'て';nai=ko;potential=passive=ko+'られる';causative=ko+'させる';causPass=ko+'させられる';
  volition=ko+'よう';command=ko+'い';ba=ku+'れば';
 }
 const ta=te.slice(0,-1)+(te.endsWith('で')?'だ':'た');
 return [dict,masu+'ます',masu+'ません',masu+'ました',masu+'ませんでした',te,ta,nai+'ない',nai+'なかった',potential,passive,causative,causPass,volition,command,dict+'な',ba,ta+'ら'];
}

function conjugationSection(entry){
 if(entry.wordClass!=='verb')return '';
 const reading=entry.readings[0]||entry.japanese;
 const group=verbGroup(entry.japanese,reading);
 const kana=conjugate(reading,group),kanji=conjugate(entry.japanese,group)||kana;
 if(!kana)return '';
 return `<details class="dictionary-detail-section dictionary-conjugation-details" open>
  <summary>活用 (katsuyō) · 18 bentuk konjugasi</summary>
  <p><span class="badge">${esc(GROUPS[group])}</span></p>
  <div class="dictionary-conjugation-table-wrap"><table class="dictionary-conjugation-table">
   <thead><tr><th>Bentuk</th><th>日本語</th><th>Kana / Romaji</th></tr></thead>
   <tbody>${FORMS.map(([jp,ro,arti],i)=>`<tr><th scope="row"><span lang="ja">${jp}</span><br><small>${ro}<br>${arti}</small></th><td lang="ja">${esc(kanji[i])}</td><td><span lang="ja">${esc(kana[i])}</span><br><small>${esc(kanaToRomaji(kana[i]))}</small></td></tr>`).join('')}</tbody>
  </table></div>
 </details>`;
}

/* ---------- Data ---------- */
let entriesCache=null,kanjiCache=null;
let searchValue='',selectedKey='',classFilter='all',visibleLimit=DICTIONARY_PAGE_SIZE;
const normalize=v=>String(v??'').normalize('NFKC').trim().toLowerCase();
const toArray=v=>(Array.isArray(v)?v:[v]).filter(x=>x!=null&&String(x).trim());
function unique(values){
 const seen=new Set();
 return values.filter(v=>{const k=normalize(v);if(!k||seen.has(k))return false;seen.add(k);return true});
}

function getEntries(){
 if(entriesCache)return entriesCache;
 const map=new Map();
 const add=(item,custom)=>{
  const japanese=String((custom&&item.japanese)||item.word||'').trim();
  if(!japanese)return;
  const key=normalize(japanese),old=map.get(key);
  const readings=unique([...(old?.readings||[]),...toArray(custom?item.reading:item.readings)]);
  const levels=unique([...(old?.levels||[]),...toArray(item.level)]);
  map.set(key,{
   ...old,key,japanese:custom?japanese:old?.japanese||japanese,readings,levels,level:levels.join(', '),
   meanings:unique([...(old?.meanings||[]),...toArray(custom?item.meaning:item.meanings)]),
   romaji:unique([...(old?.romaji||[]),...(custom?readings.map(r=>kanaToRomaji(r)):toArray(item.romaji))]),
   pos:item.part_of_speech||item.pos||item.type||old?.pos||'',
   source:!custom?'Kosakata JLPT':old?'JLPT + kosakata saya':'Kosakata saya',
   exampleJapanese:item.example_japanese||old?.exampleJapanese||'',
   exampleReading:item.example_reading||old?.exampleReading||'',
   exampleMeaning:item.example_meaning||old?.exampleMeaning||''
  });
 };
 if(typeof KANJI_VOCAB_DATA!=='undefined'&&Array.isArray(KANJI_VOCAB_DATA))KANJI_VOCAB_DATA.forEach(i=>add(i,false));
 if(typeof data!=='undefined'&&Array.isArray(data.vocabulary))data.vocabulary.forEach(i=>add(i,true));
 entriesCache=[...map.values()].sort((a,b)=>a.japanese.localeCompare(b.japanese,'ja'));
 entriesCache.forEach(e=>{e.wordClass=classify(e)});
 return entriesCache;
}

function getExample(entry){
 if(entry.exampleJapanese)return {japanese:entry.exampleJapanese,reading:entry.exampleReading,translation:entry.exampleMeaning};
 const c=EXAMPLES[entry.japanese];
 if(c)return {japanese:c[0],reading:c[1],translation:c[2]};
 return {japanese:`「${entry.japanese}」という言葉を覚えます。`,reading:`「${entry.readings[0]||entry.japanese}」ということばをおぼえます。`,translation:`Saya menghafal kata "${entry.japanese}".`,generated:true};
}

function kanjiHtml(word){
 if(!kanjiCache){
  const list=typeof KANJI_DATA!=='undefined'&&Array.isArray(KANJI_DATA)?KANJI_DATA:[];
  kanjiCache=new Map(list.map(i=>[i.character,i]));
 }
 const chars=[...new Set(Array.from(word).filter(c=>/[\u3400-\u9fff\uf900-\ufaff]/.test(c)))];
 if(!chars.length)return '<p class="muted small">Tidak ada kanji pada kata ini.</p>';
 return `<div class="dictionary-kanji-list">${chars.map(c=>{
  const i=kanjiCache.get(c);
  if(!i)return `<div class="dictionary-kanji-card"><b lang="ja">${esc(c)}</b><small>Data karakter belum tersedia.</small></div>`;
  return `<div class="dictionary-kanji-card"><b lang="ja">${esc(c)}</b><span>${PanyaI18n.mark((i.meanings||[]).slice(0,3).join('; '),'en')}</span><small>音 On: ${esc((i.onyomi||[]).join('、')||'—')}<br>訓 Kun: ${esc((i.kunyomi||[]).join('、')||'—')}</small></div>`;
 }).join('')}</div>`;
}

/* ---------- Tampilan ---------- */
function filtered(){
 const q=normalize(searchValue);
 return getEntries().filter(e=>(classFilter==='all'||e.wordClass===classFilter)&&
  (!q||[e.japanese,...e.readings,...e.romaji,...e.meanings,e.level].some(v=>normalize(v).includes(q))));
}

function countLabel(count,total){
 const locale=window.PanyaI18n?.getLanguage()==='en'?'en-US':'id-ID';
 const label=total===undefined?`${count.toLocaleString(locale)} kosakata`:`${count.toLocaleString(locale)} hasil dari ${total.toLocaleString(locale)} kata`;
 return window.PanyaI18n?.text(label)||label;
}

const meaningHtml=(entry,text)=>entry.source==='Kosakata JLPT'?PanyaI18n.mark(text,'en'):esc(text);

function resultHtml(e){
 return `<button type="button" class="secondary dictionary-result ${e.key===selectedKey?'selected':''}" data-dictionary-entry="${esc(e.key)}">
  <b lang="ja">${esc(e.japanese)}</b>
  <span>${esc(e.readings.join('、')||'Bacaan belum tersedia')}</span>
  <small>${esc(CLASSES[e.wordClass].split(' (')[0])} · ${meaningHtml(e,e.meanings.slice(0,2).join('; '))}${e.level?` · ${esc(e.level)}`:''}</small>
 </button>`;
}

function detailHtml(e){
 const ex=getExample(e);
 const readings=e.readings.length?e.readings:[e.japanese];
 const translation=ex.translation?(e.source==='Kosakata JLPT'?PanyaI18n.mark(ex.translation,'id'):esc(ex.translation)):'';
 return `<article class="dictionary-detail">
  <header class="dictionary-word-heading">
   <div><h2 lang="ja">${esc(e.japanese)}</h2><p>${esc(readings.map((r,i)=>`${r}${e.romaji[i]?` · ${e.romaji[i]}`:''}`).join(' / '))}</p></div>
   <span class="badge">${esc(e.level||e.source)}</span>
  </header>
  <p><span class="badge">${esc(CLASSES[e.wordClass])}</span></p>
  <section class="dictionary-detail-section"><h3>意味 (imi) · Arti</h3><p>${meaningHtml(e,e.meanings.join('; ')||'Arti belum tersedia.')}</p></section>
  ${conjugationSection(e)}
  <details class="dictionary-detail-section dictionary-kanji-details" open><summary>漢字 (kanji) dalam kata</summary>${kanjiHtml(e.japanese)}</details>
  <section class="dictionary-example">
   <h3>例文 (reibun) · Contoh kalimat ${ex.generated?'<span class="badge">Generik otomatis</span>':''}</h3>
   <p class="dictionary-example-japanese" lang="ja">${esc(ex.japanese)}</p>
   ${ex.reading?`<p class="dictionary-example-reading" lang="ja">${esc(ex.reading)}<br><small>${esc(kanaToRomaji(ex.reading))}</small></p>`:''}
   ${translation?`<p class="dictionary-example-translation">${translation}</p>`:''}
  </section>
 </article>`;
}

function view(){
 const matches=filtered();
 if(matches.length&&!matches.some(e=>e.key===selectedKey))selectedKey=matches[0].key;
 const selected=matches.find(e=>e.key===selectedKey);
 const shown=matches.slice(0,visibleLimit);
 const more=matches.length-shown.length;
 return {
  count:countLabel(matches.length,getEntries().length),
  list:(shown.length?shown.map(resultHtml).join(''):'<p class="muted">Kata tidak ditemukan.</p>')+
   (more>0?`<button type="button" class="secondary dictionary-load-more" data-dictionary-more>Muat ${Math.min(DICTIONARY_PAGE_SIZE,more)} kata lagi</button>`:''),
  detail:selected?detailHtml(selected):'<div class="empty">Pilih kata untuk melihat detailnya.</div>'
 };
}

function chipsHtml(){
 return Object.entries({all:'全部 (zenbu) · Semua',...CLASSES}).map(([k,label])=>`<button type="button" class="${k===classFilter?'':'secondary'}" data-dictionary-class="${k}" aria-pressed="${k===classFilter}">${label}</button>`).join('');
}

function update(){
 const list=document.querySelector('[data-dictionary-results]'),detail=document.querySelector('[data-dictionary-detail]');
 if(!list||!detail)return;
 const v=view();
 list.innerHTML=v.list;detail.innerHTML=v.detail;
 document.querySelector('[data-dictionary-count]').textContent=v.count;
 document.querySelector('[data-dictionary-classes]').innerHTML=chipsHtml();
 window.PanyaI18n?.localize(document.body);
}

function scrollToDetailOnMobile(){
 if(window.matchMedia('(max-width:760px)').matches){
  document.querySelector('[data-dictionary-detail]')?.scrollIntoView({behavior:'auto',block:'start'});
 }
}

function dictionaryPage(){
 entriesCache=null;visibleLimit=DICTIONARY_PAGE_SIZE;
 const v=view();
 return `<div class="panel dictionary-page">
  <div class="row wraprow"><h2 class="title">辞書 · Kamus Jepang</h2><span class="badge">${esc(countLabel(getEntries().length))}</span></div>
  <p class="muted">Cari berdasarkan kanji, bacaan, romaji, arti, atau level.</p>
  <label class="dictionary-search">Cari kosakata
   <input id="dictionarySearch" type="search" value="${esc(searchValue)}" placeholder="Contoh: 日本, nihon, Japan" autocomplete="off">
  </label>
  <div class="row wraprow" data-dictionary-classes>${chipsHtml()}</div>
  <p class="dictionary-count" data-dictionary-count>${esc(v.count)}</p>
  <div class="dictionary-layout">
   <div class="dictionary-results" data-dictionary-results>${v.list}</div>
   <div data-dictionary-detail>${v.detail}</div>
  </div>
 </div>`;
}

function bindDictionary(){
 const search=document.querySelector('#dictionarySearch');
 const results=document.querySelector('[data-dictionary-results]');
 const chips=document.querySelector('[data-dictionary-classes]');
 if(!search||!results||!chips)return;
 search.oninput=()=>{searchValue=search.value;visibleLimit=DICTIONARY_PAGE_SIZE;update()};
 chips.onclick=event=>{
  const b=event.target.closest('[data-dictionary-class]');
  if(!b)return;
  classFilter=b.dataset.dictionaryClass;visibleLimit=DICTIONARY_PAGE_SIZE;update();
  scrollToDetailOnMobile();
 };
 results.onclick=event=>{
  if(event.target.closest('[data-dictionary-more]')){visibleLimit+=DICTIONARY_PAGE_SIZE;update();return}
  const b=event.target.closest('[data-dictionary-entry]');
  if(b){selectedKey=b.dataset.dictionaryEntry;update();scrollToDetailOnMobile()}
 };
}

window.PanyaDictionary={page:dictionaryPage,bind:bindDictionary};
})();
