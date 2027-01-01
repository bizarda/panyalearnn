/* Maskot interaktif V8.2 - gabungan */
'use strict';

const Maskot = {
  timer: null, idleTimer: null, chatTimer: null, nengokTimer: null,
  scrollCooldown: 0, sedangTidur: false, dragged: false, riwayat: [],
  ekspresi: { diam: './panyalearn%20data/img/cat.gif', senang: './panyalearn%20data/img/cat.gif', salah: './panyalearn%20data/img/cat.gif', tidur: './panyalearn%20data/img/cat-sleep.gif' },

  komentarTema: {
    malam: ['Tema Malam adem di mata buat belajar larut malam 🌙','Lagi di tema Malam nih. Jangan begadang terus ya!','Suasana gelap gini bikin fokus naik. Mantap!','Kalau mau suasana lebih cerah, coba tema Sakura atau Pantai deh!','Yoru (夜) artinya malam. Cocok banget sama tema sekarang.','Di Jepang, malam hari waktunya minum teh hangat sambil baca catatan.','Tenang banget ya suasana tema Malam ini.','Mata masih aman kan? Jangan terlalu dekat ke layar!','Hoshi (星) artinya bintang. Coba hafal 1 kanji sebelum tidur!','Belajar malam itu sunyi, jadi gampang banget masuk ke ingatan.','Oyasumi (おやすみ) buat nanti kalau kamu sudah selesai belajar.','Tema Malam gini paling enak sambil dengerin lagu Jepang santai.'],
    sakura: ['Wah, tema Sakura! Kelopak bunganya bikin berasa di Jepang 🌸','Haru (春) itu musim semi—pas banget sama tema Sakura ini!','Suasana Sakura bikin hati tenang buat hafal kosakata.','Di Jepang ada tradisi hanami (花見), piknik sambil lihat sakura!','Sakura mekar cuma sebentar, jadi semangat belajarmu jangan ikut sebentar ya!','Warna pink lembutnya bikin betah buka flashcard.','Kalau lihat bunga sakura, orang Jepang sering bilang "kirei!" (きれい).','Mau coba suasana beda? Sekali-kali intip tema Laut atau Alam!','Hanabira (花びら) artinya kelopak bunga. Cantik ya!','Suasana romantis dan kalem gini enak buat baca contoh kalimat.','Pernah bayangin jalan di bawah pohon sakura di Kyoto?','Pink lembut + kosakata Jepang = kombinasi paling aesthetic!'],
    laut: ['Tema Laut! Umi (海) artinya laut dalam bahasa Jepang 🌊','Ombaknya kalem banget, enak buat fokus review flashcard.','Di tema Laut ini serasa belajar di bawah permukaan samudra.','Nami (波) artinya ombak. Sambil belajar sambil kebayang suara pantai ya!','Biru laut itu bikin pikiran lebih jernih saat hafal kanji.','Jepang itu negara kepulauan, jadi budaya lautnya kuat banget.','Kalau lagi panas, tema Laut ini kelihatan segar banget!','Tetap fokus ya, jangan sampai tenggelam di lautan kosakata!','Sakana (魚) artinya ikan. Sushi paling enak ya dari ikan segar!','Ao (青) artinya biru. Warna tema ini beneran menenangkan.','Suasana bawah laut gini cocok buat marathon review kartu.','Kujira (鯨) artinya paus. Jangan lupa selesaikan target kecil hari ini!'],
    pantai: ['Tema Pantai! Cerah banget bikin semangat naik ☀️','Natsu (夏) itu musim panas—cocok buat vibe Pantai ini!','Cahaya mataharinya bikin suasana belajar jadi santai.','Di Jepang, musim panas identik sama kembang api (hanabi / 花火).','Sore-sore di pantai sambil minum es teh, wah enak banget!','Sunahama (砂浜) artinya pantai berpasir.','Energi tema Pantai ini cocok buat kejar target review harian!','Kalau silau saat malam, ganti aja ke tema Malam atau Alam.','Taiyou (太陽) artinya matahari. Semangatmu juga harus secerah ini!','Kakigoori (かき氷) itu es serut Jepang yang wajib pas musim panas.','Suasana liburan gini bikin belajar nggak terasa kayak beban.','Akarui (明るい) artinya terang dan ceria—persis tema ini!'],
    alam: ['Tema Alam! Mori (森) artinya hutan yang rimbun 🌲','Nuansa hijau gunung & pohon bikin mata lebih rileks.','Belajar di tengah suasana hutan kayak gini asyik banget!','Yama (山) artinya gunung, kawa (川) artinya sungai.','Di Jepang ada istilah shinrin-yoku (森林浴), mandi udara hutan buat melepas stres.','Hijau begini enak banget buat sesi belajar panjang.','Suasana tenang gini pas banget buat baca materi tata bahasa.','Jangan lupa tarik napas dalam-dalam biar tetap rileks!','Midori (緑) artinya hijau. Adem banget kan dipandang?','Ki (木) artinya pohon. Coba ingat kanji 木 -> 林 -> 森!','Fujisan (富士山) itu gunung paling ikonik di Jepang.','Suasana pegunungan sejuk bikin otak makin gampang nyerep ilmu.'],
    nightcity: ['Tema Night City! Lampunya keren buat teman belajar 🌃','Yakei (夜景) artinya pemandangan malam. Pas banget sama tema ini!','Machi (街) artinya kota. Serasa belajar di tengah Tokyo!','Neon kota menyala, semangat belajarmu juga ya!','Akari (明かり) artinya cahaya lampu. Coba hafalkan!','Eki (駅) artinya stasiun. Bayangin naik kereta malam di Shibuya.','Kota boleh sibuk, kamu tetap fokus satu kartu dulu.','Sudah larut? Jangan lupa istirahat matanya ya.']
  },

  komentarMusim: {
    semi: ['Sekarang lagi musim semi (春 / haru) di Jepang! Waktunya awal semester baru.','Musim semi itu identik sama sakura dan angin sejuk.','Atatakai (暖かい) artinya hangat—cocok buat suasana musim semi!','Di Jepang, tahun ajaran baru dan masuk kerja baru dimulai pas musim semi.','Hanami (花見) adalah tradisi duduk di bawah pohon sakura bareng teman.','Mochi sakura (桜餅) itu kue tradisional yang dibungkus daun sakura asin!','Cuaca musim semi enak banget buat jalan kaki sambil dengar podcast Jepang.','Sore hari di musim semi udaranya pas, nggak terlalu panas atau dingin.','Haru no kaze (春の風) artinya angin musim semi.','Waktunya mekar seperti sakura—pelan-pelan tapi pasti makin jago!'],
    panas: ['Sekarang musim panas (夏 / natsu) di Jepang. Identik sama festival & hanabi!','Atsui (暑い) artinya panas. Jangan lupa minum air yang banyak ya!','Musim panas di Jepang rame banget sama suara tonggeret (semi / 蝉).','Natsumatsuri (夏祭り) itu festival musim panas lengkap dengan yukata.','Suika (スイカ) artinya semangka. Di Jepang sering dimakan dingin-dingin.','Somen (そうめん) adalah mi tipis dingin yang populer banget pas panas.','Suasana musim panas bikin semangat belajar jadi ikut membara!','Kalau di luar gerah, belajar di dalam ruangan sambil buka tema Laut enak banget.','Hanabi (花火) secara harfiah berarti "bunga api". Keren ya kanjinya!','Jangan lupa istirahat biar nggak capek di cuaca panas.'],
    gugur: ['Sekarang musim gugur (秋 / aki) di Jepang! Daun berubah merah (momiji / 紅葉).','Suzushii (涼しい) artinya sejuk—pas banget buat rajin membaca.','Di Jepang, musim gugur itu terkenal sebagai musim nafsu makan dan belajar!','Dokusho no aki (読書の秋) artinya musim gugur adalah waktu terbaik buat membaca.','Ubi bakar (yakiimo / 焼き芋) itu jajanan paling dicari pas musim gugur.','Warna daun oranye dan merah di Kyoto bikin pemandangan jadi magis.','Udara sejuk bikin fokus belajar bertahan lebih lama.','Tsukimi (月見) itu tradisi menikmati bulan purnama di musim gugur.','Momiji (紅葉) artinya daun maple merah yang gugur.','Suasana kalem musim gugur pas banget buat merapikan catatan flashcard.'],
    dingin: ['Sekarang musim dingin (冬 / fuyu) di Jepang! Dingin-dingin enaknya makan ramen.','Samui (寒い) artinya dingin. Yuki (雪) artinya salju!','Musim dingin di Jepang identik sama kotatsu (meja berpemanas) dan jeruk mikan.','Akhir tahun di Jepang ada tradisi makan Toshikoshi Soba buat panjang umur.','Hatsumode (初詣) itu kunjungan pertama ke kuil di awal tahun baru.','Mandi air panas (onsen / 温泉) pas musim dingin rasanya luar biasa!','Nabe (鍋) itu masakan panci panas bareng-bareng pas cuaca dingin.','Fuyuyasumi (冬休み) artinya libur musim dingin.','Suasana dingin bikin makin nyaman belajar sambil minum cokelat atau teh hangat.','Kaze wo hikanai you ni (風邪をひかないように) — jaga kesehatan biar nggak masuk angin!']
  },

  kataAcak: [
      'がんばって！ Sedikit-sedikit lama-lama jadi bukit.',
      'Sudah minum air belum? Otak juga butuh hidrasi buat hafal kanji!',
      'Coba baca satu kata Jepang hari ini dengan suara keras.',
      'Jangan takut salah, salah itu tanda kamu lagi mencoba.',
      'Otsukaresama! お疲れ様です！',
      'Kunci hafal kanji: sering lihat, jangan dipaksa hafal sekali duduk.',
      'Istirahat mata 20 detik ya kalau sudah lama lihat layar.',
      'Yoshi! よし！ Hari ini targetmu berapa kartu?',
      'Bahasa Jepang itu seru kalau dipakai ngobrol atau dengar vlog.',
      'Fun fact: kata "tsundere" dan "kawaii" itu aslinya dari Jepang lho!',
      'Kalau lagi bosen, coba dengerin satu video pendek Japanese with Shun.',
      'Tau nggak? Di Jepang, makan mi sambil diseruput (slurp) itu dianggap sopan!',
      'Nekomimi (猫耳) artinya telinga kucing. Lucu banget kan?',
      'Tadaima (ただいま) artinya aku pulang, okaeri (おかえり) artinya selamat datang kembali.',
      'Pernah kepikiran liburan ke Kyoto, Tokyo, atau Osaka nggak?',
      'Makanan Jepang favoritmu apa? Ramen, sushi, takoyaki, atau kare?',
      'Satu review kecil hari ini lebih baik daripada nunggu libur panjang.',
      'Coba sebutkan 3 benda di sekitarmu pakai bahasa Jepang!',
      'Shinkansen (新幹線) itu kereta peluru super cepat dan super tepat waktu.',
      'Di Jepang, orang bilang "itadakimasu" (いただきます) sebelum makan.',
      'Kalau mengantuk, peregangan bahu sebentar yuk biar segar lagi.',
      'Naruhodo (なるほど) artinya "begitu ya / masuk akal juga".',
      'Daijoubu (大丈夫) artinya "tidak apa-apa". Semangat terus!',
      'Sumimasen (すみません) itu kata ajaib: bisa berarti permisi, maaf, atau terima kasih.',
      'Konbini (コンビニ) seperti 7-Eleven dan Lawson di Jepang itu lengkap banget!',
      'Di Jepang ada vending machine hampir di setiap sudut jalan.',
      'Kawaii (かわいい) artinya lucu, kakkoii (かっこいい) artinya keren.',
      'Sugoi (すごい) itu "hebat / luar biasa". Kamu juga sugoi karena rajin belajar!',
      'Shouganai (しょうがない) artinya "mau gimana lagi".',
      'Komorebi (木漏れ日) itu istilah puitis untuk cahaya matahari yang menembus celah daun.',
      'Tsundoku (積ん読) adalah kebiasaan beli buku tapi cuma ditumpuk belum dibaca.',
      'Wabi-sabi (侘寂) mengajarkan keindahan dalam ketidaksempurnaan.',
      'Jangan lupa bilang "gochisousama deshita" (ごちそうさまでした) setelah selesai makan.',
      'Bento (弁当) artinya bekal makan siang yang disusun rapi.',
      'Di Jepang, angka 4 (shi) sering dihindari karena bunyinya mirip kata kematian.',
      'Neko (猫) artinya kucing. Nyaa~!',
      'Anime favoritmu apa? Kadang frasa anime beda sama bahasa sehari-hari lho.',
      'Kalau bingung baca kanji, jangan langsung nyerah—cek furigananya dulu.',
      'Konsistensi 10 menit tiap hari jauh lebih kuat daripada belajar 3 jam sebulan sekali.',
      'Omedetou! (おめでとう) buat setiap kata baru yang berhasil kamu kuasai hari ini!'
    ],

  komentarTab: {
    home: [
      'Balik ke Beranda! Sudah cek streak hari ini? 🔥',
      'Beranda! Pilih mau lanjut pelajaran atau review flashcard.',
      'Selamat datang kembali di beranda belajar!',
      'Cek dulu ringkasan progresmu di sini.',
      'Mau mulai dari mana nih? Pilih aja yang lagi kamu pengin.',
      'Kalau bingung, buka Review Flash dulu biar nggak numpuk!'
    ],
    lessons: [
      'Waktunya pelajaran baru! Pelan-pelan yang penting paham.',
      'Jangan lupa catat pola kalimat yang menurutmu menarik.',
      'Satu pelajaran selesai itu sudah kemajuan besar.',
      'Kalau ada kosakata baru di pelajaran, langsung simpan ya!',
      'Baca contoh kalimatnya pelan-pelan sambil dibayangkan situasinya.',
      'Fokus ke pemahaman dulu, nanti hafalan ikut nyusul.'
    ],
    vocabulary: [
      'Banyak kosakata seru nih. Cari kata yang sering kamu dengar!',
      'Kalau ketemu kata susah, langsung jadikan flashcard aja.',
      'Coba ucapkan bacaannya biar lidah makin terbiasa.',
      'Pilih 5 kata hari ini yang paling kepakai buat ngobrol.',
      'Baca kanji + artinya secara bergantian biar makin nempel.',
      'Kosakata itu pondasi. Makin banyak tahu, makin pede ngomong!'
    ],
    flashcards: [
      'Pilih folder flashcard yang mau kamu rapikan atau pelajari.',
      'Folder yang rapi bikin belajar makin enak!',
      'Mau tambah kartu baru atau langsung mulai belajar?',
      'Coba kelompokkan kartu berdasarkan topik biar gampang dicari.',
      'Satu folder kecil yang sering diulang lebih mantap daripada ratusan kartu diam.',
      'Yuk beresin kartu yang sudah lama nggak disentuh!'
    ],
    review: [
      'Saatnya Review! Jujur ya, pilih Ulangi kalau masih ragu.',
      'Mantap, waktunya menguji ingatan hari ini!',
      'Fokus dulu, selesaikan kartu yang jatuh tempo ya.',
      'Jangan buru-buru membalik kartu, coba ingat 3 detik dulu!',
      'Kalau benar tanpa ragu, langsung tandai mantap.',
      'Konsisten review itu rahasia anti lupa!'
    ],
    grammar: [
      'Tata bahasa! Coba bikin 1 kalimat pakai pola ini.',
      'Pahami fungsinya, bukan cuma dihafal mati ya.',
      'Pola kalimat Jepang itu unik, semangat!',
      'Bandingkan dua pola yang mirip supaya nggak tertukar.',
      'Partikel kecil kayak は dan が memang butuh dibiasakan.',
      'Coba baca contoh kalimatnya pakai nada bicara natural!'
    ],
    quiz: [
      'Waktunya kuis! Tarik napas dulu sebelum menjawab.',
      'Ayo buktiin hasil belajarmu di sini!',
      'Tenang aja, kalau salah nanti bisa belajar dari penjelasannya.',
      'Baca soalnya baik-baik sebelum klik jawaban.',
      'Kuis itu cara paling cepat tahu mana yang masih perlu diulang.',
      'Fokus dan percaya diri! がんばって！'
    ],
    saved: [
      'Ini daftar favorit dan catatan pribadimu.',
      'Cek lagi kata yang dulu kamu tandai—sudah hafal belum?',
      'Catatan kecilmu bakal berguna banget nanti.',
      'Kalau sudah hafal banget, boleh dilepas dari daftar favorit.',
      'Review daftar tersimpan sesekali biar nggak numpuk.',
      'Kumpulan materi andalanmu ada di sini semua!'
    ],
    shun: [
      'Asyik, nonton Japanese with Shun! Dengar baik-baik ya.',
      'Latihan listening lewat vlog itu paling efektif!',
      'Kalau ada kalimat keren dari Shun, langsung bikin flashcard!',
      'Coba tangkap kata kunci yang sudah pernah kamu pelajari.',
      'Nggak harus paham 100% langsung, nikmati dulu alur ceritanya.',
      'Shadowing (ikut menirukan ucapan) bikin pengucapanmu makin natural!'
    ],
    admin: [
      'Halo Admin! Mau tambah materi baru apa hari ini?',
      'Semangat kelola konten buat belajar!',
      'Pastikan format materinya rapi biar enak dibaca.',
      'Satu materi baru = satu langkah lebih lengkap.',
      'Jangan lupa simpan perubahan sebelum pindah tab.',
      'Mantap, makin lengkap aja aplikasi belajarmu!'
    ]
  },

  suntikCSS() { document.getElementById('maskot-extra-css')?.remove(); },
  renderKarakter(tipe = 'diam') {
    const el = document.getElementById('maskot-karakter');
    const src = this.ekspresi[tipe] || this.ekspresi.diam;
    if (el) el.innerHTML = `<img src="${src}" alt="Maskot" class="maskot-img" draggable="false">`;
  },
  pilih(arr) {
    if (!arr?.length) return '';
    const baru = arr.filter(x => !this.riwayat.includes(x));
    const pool = baru.length ? baru : arr;
    const hasil = pool[Math.floor(Math.random() * pool.length)];
    this.riwayat.push(hasil);
    if (this.riwayat.length > 10) this.riwayat.shift();
    return hasil;
  },
  temaAktif() { return document.documentElement.getAttribute('data-theme') || 'malam'; },
  musimJepang() {
    const b = new Date().getMonth() + 1;
    if (b >= 3 && b <= 5) return 'semi';
    if (b >= 6 && b <= 8) return 'panas';
    if (b >= 9 && b <= 11) return 'gugur';
    return 'dingin';
  },

  init() {
    const box = document.getElementById('maskot-box');
    const elKarakter = document.getElementById('maskot-karakter');
    if (!box || !elKarakter) return;
    this.suntikCSS();
    this.renderKarakter('diam');

    let sx = 0, sy = 0, ol = 0, ot = 0, dragging = false;
    const mulai = (x, y) => { dragging = true; this.dragged = false; const r = box.getBoundingClientRect(); sx = x; sy = y; ol = r.left; ot = r.top; };
    const geser = (x, y) => {
      if (!dragging) return;
      const dx = x - sx, dy = y - sy;
      if (Math.hypot(dx, dy) > 5) this.dragged = true;
      if (!this.dragged) return;
      box.style.left = Math.max(8, Math.min(window.innerWidth - box.offsetWidth - 8, ol + dx)) + 'px';
      box.style.top = Math.max(8, Math.min(window.innerHeight - box.offsetHeight - 8, ot + dy)) + 'px';
      box.style.right = box.style.bottom = 'auto';
    };
    const selesai = () => { dragging = false; };
    elKarakter.addEventListener('mousedown', e => mulai(e.clientX, e.clientY));
    window.addEventListener('mousemove', e => geser(e.clientX, e.clientY));
    window.addEventListener('mouseup', selesai);
    elKarakter.addEventListener('touchstart', e => mulai(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
    window.addEventListener('touchmove', e => { if (dragging) geser(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    window.addEventListener('touchend', selesai);

    elKarakter.addEventListener('dblclick', () => this.tampil('Nyaa~ makasih sudah dielus! Semangat terus ya 🐾', 'senang', 3600, true));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearTimeout(this.chatTimer);
      else { this.mulaiObrolOtomatis(); this.tampil('Selamat datang lagi! Lanjut belajarnya ya ✨', 'senang', 3500, false); }
    });
    window.addEventListener('scroll', () => {
      const now = Date.now();
      if (now - this.scrollCooldown < 45000) return;
      if ((window.scrollY + window.innerHeight) / document.documentElement.scrollHeight > 0.75) {
        this.scrollCooldown = now;
        this.tampil('Sudah sampai bawah nih, jangan lupa catat poin pentingnya!', 'diam', 3500, false);
      }
    }, { passive: true });
    document.addEventListener('copy', () => {
      if (Date.now() - this.scrollCooldown < 3000) return;
      this.tampil('Wah, nyalin catatan ya? Jangan lupa dipahami juga 📋', 'diam', 3000, false);
    });
    ['click', 'touchstart', 'keydown', 'scroll'].forEach(ev => window.addEventListener(ev, () => {
      if (!window.MaskotSetting?.cfg.sleepMode) return;
      if (this.sedangTidur) this.bangunkan();
      this.resetIdle();
    }, { passive: true }));
    window.addEventListener('resize', () => this.resetPosisi());
    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-page], [data-jump]');
      if (btn) setTimeout(() => this.sapaTab(btn.dataset.page || btn.dataset.jump), 150);
    });
    new MutationObserver(() => {
      const daftar = this.komentarTema[this.temaAktif()];
      if (daftar) this.tampil(this.pilih(daftar), 'senang', 4200, false);
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    setTimeout(() => this.sapaWaktu(), 1200);
    this.mulaiObrolOtomatis();
    this.mulaiNengok();
  },

  resetPosisi() {
    const box = document.getElementById('maskot-box');
    if (box) Object.assign(box.style, { left: '', top: '', right: '14px', bottom: '14px' });
  },
  mulaiNengok() {
    clearTimeout(this.nengokTimer);
    if (window.MaskotSetting?.cfg.autoLook === false) return;
    this.nengokTimer = setTimeout(() => {
      const el = document.getElementById('maskot-karakter');
      if (el && !this.sedangTidur) {
        const kiri = Math.random() < 0.5;
        el.classList.toggle('reaksi-nengok-kiri', kiri);
        el.classList.toggle('reaksi-nengok-kanan', !kiri);
      }
      this.mulaiNengok();
    }, 4000 + Math.floor(Math.random() * 5000));
  },
  mulaiObrolOtomatis() {
    clearTimeout(this.chatTimer);
    if (window.MaskotSetting?.cfg.autoChat === false) return;
    this.chatTimer = setTimeout(() => {
      const balon = document.getElementById('maskot-balon');
      if (balon && !this.sedangTidur && !balon.classList.contains('tampil')) {
        const r = Math.random();
        if (r < 0.25) this.sapaTema();
        else if (r < 0.45) this.sapaMusim();
        else if (r < 0.8) this.tampil(this.pilih(this.kataAcak), 'diam', 4500, false);
        else this.acakKosakata(false);
      }
      this.mulaiObrolOtomatis();
    }, 12000 + Math.floor(Math.random() * 8000));
  },
  sapaTema() { this.tampil(this.pilih(this.komentarTema[this.temaAktif()] || this.komentarTema.malam), 'diam', 4500, false); },
  sapaMusim() { this.tampil(this.pilih(this.komentarMusim[this.musimJepang()]), 'diam', 4500, false); },
  sapaTab(tab) { this.tampil(this.pilih(this.komentarTab[tab] || this.kataAcak), 'diam', 3600, false); },

  resetIdle() {
    this.sedangTidur = false;
    clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => this.tidurkan(), 45000);
  },
  tidurkan() {
    const el = document.getElementById('maskot-karakter');
    if (!el) return;
    this.sedangTidur = true;
    document.getElementById('maskot-balon')?.classList.remove('tampil');
    this.renderKarakter('tidur');
    el.classList.remove('reaksi-senang', 'reaksi-salah', 'reaksi-nengok-kiri', 'reaksi-nengok-kanan');
    el.classList.add('reaksi-tidur');
  },
  bangunkan() {
    this.sedangTidur = false;
    clearTimeout(this.idleTimer);
    this.renderKarakter('diam');
    document.getElementById('maskot-karakter')?.classList.remove('reaksi-tidur');
  },
  reaksiJawaban(benar) {
    if (benar) this.tampil('Sugoi! Jawabanmu tepat 🎉', 'senang', 3200, false);
    else this.tampil('Belum tepat, nggak apa-apa. Coba cek lagi ya!', 'salah', 3600, false);
  },

  tampil(pesan, tipe = 'diam', durasi = 4500, tampilTombol = false) {
    const elKarakter = document.getElementById('maskot-karakter');
    const elBalon = document.getElementById('maskot-balon');
    if (!elKarakter || !elBalon) return;
    this.sedangTidur = false;
    this.renderKarakter(tipe);
    elKarakter.classList.remove('reaksi-tidur', 'reaksi-senang', 'reaksi-salah');
    const lengkap = tampilTombol ? `<button type="button" onclick="event.stopPropagation(); Maskot.acakKosakata(true)">あ Kosakata</button>
        <button type="button" onclick="event.stopPropagation(); Maskot.cekStreak()">🔥 Streak</button>
        <button type="button" onclick="event.stopPropagation(); Maskot.sapaTema()">🎨 Tema</button>
        <button type="button" onclick="event.stopPropagation(); Maskot.sapaMusim()">🍂 Musim</button>
        <button type="button" onclick="event.stopPropagation(); MaskotSetting.bukaPanel()">⚙️ Setting</button>
        <button type="button" onclick="event.stopPropagation(); Maskot.tutup()">✕</button>` : '';
    const isi = `<div>${pesan}</div><div class="maskot-aksi">${lengkap}
        <button type="button" onclick="event.stopPropagation(); MaskotSetting.sembunyikan()">🙈 Sembunyikan</button>
      </div>`;
    elBalon.innerHTML = isi;
    elBalon.classList.add('tampil');
    void elKarakter.offsetWidth;
    if (tipe === 'senang') elKarakter.classList.add('reaksi-senang');
    if (tipe === 'salah') elKarakter.classList.add('reaksi-salah');
    clearTimeout(this.timer);
    if (durasi > 0) this.timer = setTimeout(() => this.tutup(), durasi);
  },
  tutup() {
    const el = document.getElementById('maskot-karakter');
    document.getElementById('maskot-balon')?.classList.remove('tampil');
    if (el) { this.renderKarakter('diam'); el.classList.remove('reaksi-senang', 'reaksi-salah'); }
  },
  sapaWaktu() {
    const now = new Date(), j = now.getHours(), h = now.getDay();
    const sapa = j < 4 ? 'Masih bangun? Jangan lupa istirahat ya!' : j < 11 ? 'おはよう！ Selamat pagi' :
      j < 15 ? 'こんにちは！ Selamat siang' : j < 18 ? 'こんにちは！ Selamat sore' : 'こんばんは！ Selamat malam';
    const tambah = h === 0 || h === 6 ? ' Akhir pekan nih, santai tapi tetap produktif!' : ' Klik aku kalau butuh teman belajar.';
    this.tampil(sapa + '!' + tambah, 'diam', 6000, true);
  },
  acakKosakata(tampilTombol = true) {
    if (typeof data !== 'undefined' && data.vocabulary?.length) {
      const w = this.pilih(data.vocabulary);
      this.tampil(`<b>${w.japanese}</b>${w.reading ? ' (' + w.reading + ')' : ''}<br>= ${w.meaning}`, 'senang', 6000, tampilTombol);
      return;
    }
    this.tampil(this.pilih(this.kataAcak), 'senang', 6000, tampilTombol);
  },
  cekStreak() {
    const n = typeof currentStreak === 'function'
      ? currentStreak()
      : (typeof data !== 'undefined' && data.streak?.current_streak) || 0;
    this.tampil(n > 0 ? `Streak kamu <b>${n} hari</b>! Pertahankan terus ya!` : 'Yuk review 1 flashcard hari ini biar streak mulai menyala! 🔥', n > 0 ? 'senang' : 'diam', 6000, true);
  },
  klikAcak() {
    if (this.dragged) { this.dragged = false; return; }
    window.MaskotSetting?.playRandomVoice();
    const r = Math.random();
    if (r < 0.25) return this.acakKosakata(true);
    let daftar = this.kataAcak;
    if (r < 0.5) daftar = this.komentarMusim[this.musimJepang()];
    else if (r < 0.75) daftar = this.komentarTema[this.temaAktif()] || this.komentarTema.malam;
    this.tampil(this.pilih(daftar), 'diam', 6000, true);
  }
};

document.addEventListener('DOMContentLoaded', () => Maskot.init());

/* ===== SETTING MASKOT ===== */
(() => {
  const KEY = 'maskotSettingsV1';
  const DEFAULT = { scale: 1, autoChat: true, autoLook: true, sleepMode: false, hidden: false };
  const VOICES = [
    { id: 'miaw-01', label: 'Miaw ceria mungil', src: './panyalearn%20data/suara%20maskot/miaw_ceria_01_mungil.wav' },
    { id: 'miaw-02', label: 'Miaw ceria klasik', src: './panyalearn%20data/suara%20maskot/miaw_ceria_02_klasik.wav' },
    { id: 'miaw-03', label: 'Miaw ceria genit', src: './panyalearn%20data/suara%20maskot/miaw_ceria_03_genit.wav' },
    { id: 'miaw-04', label: 'Miaw ceria semangat', src: './panyalearn%20data/suara%20maskot/miaw_ceria_04_semangat.wav' },
    { id: 'ngeong-02', label: 'Ngeong genit manja', src: './panyalearn%20data/suara%20maskot/ngeong_genit_02_manja_sedang.wav' }
  ];
  const load = () => {
    try {
      const cfg = { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
      delete cfg.voice;
      delete cfg.mascotAvatar;
      return cfg;
    }
    catch { return { ...DEFAULT }; }
  };
  const save = cfg => {
    try { localStorage.setItem(KEY, JSON.stringify(cfg)); return true; }
    catch { return false; }
  };

  const MaskotSetting = {
    cfg: load(),
    voices: VOICES,
    audio: null,
    async playRandomVoice() {
      const voice = this.voices[Math.floor(Math.random() * this.voices.length)];
      if (!voice?.src) return false;
      try {
        if (this.audio) {
          this.audio.pause();
          this.audio.currentTime = 0;
        }
        const audio = new Audio(new URL(voice.src, document.baseURI).href);
        audio.volume = 0.65;
        this.audio = audio;
        await audio.play();
        return true;
      } catch (error) {
        console.warn('Suara maskot gagal diputar:', error);
        return false;
      }
    },
    apply() {
      const box = document.getElementById('maskot-box');
      if (box) {
        box.style.transformOrigin = 'bottom right';
        box.style.transform = `scale(${this.cfg.scale})`;
        box.style.display = this.cfg.hidden ? 'none' : '';
      }
      const muncul = document.getElementById('maskot-muncul-btn');
      if (muncul) muncul.style.display = this.cfg.hidden ? '' : 'none';
      Maskot.mulaiObrolOtomatis();
      Maskot.mulaiNengok();
      if (this.cfg.sleepMode) Maskot.resetIdle();
      else Maskot.bangunkan();
      save(this.cfg);
    },
    setScale(val) { this.cfg.scale = Math.max(0.6, Math.min(1.6, Number(val) || 1)); this.apply(); },
    toggle(key) { if (key in this.cfg) { this.cfg[key] = !this.cfg[key]; this.apply(); } },
    sembunyikan() { this.cfg.hidden = true; this.apply(); },
    reset() { this.cfg = { ...DEFAULT }; Maskot.resetPosisi(); this.apply(); },
    bukaPanel() {
      const panel = document.getElementById('maskot-setting-panel');
      if (!panel) return;
      panel.querySelector('#maskot-scale-range').value = this.cfg.scale;
      panel.querySelector('#maskot-scale-val').textContent = `${Math.round(this.cfg.scale * 100)}%`;
      panel.querySelectorAll('input[data-k]').forEach(cb => { cb.checked = this.cfg[cb.dataset.k]; });
      panel.style.display = 'block';
      Maskot.tutup();
    },
    renderPanel() {
      if (document.getElementById('maskot-setting-panel')) return;
      const panel = document.createElement('div');
      panel.id = 'maskot-setting-panel';
      panel.style.cssText = 'position:fixed;right:14px;bottom:76px;z-index:30;display:none;background:#181a20;color:#fff;padding:12px;border-radius:12px;font-size:13px;min-width:210px;box-shadow:0 8px 24px rgba(0,0,0,.35)';
      const cek = (k, label) => `<label style="display:flex;gap:6px;align-items:center;margin-bottom:6px"><input type="checkbox" data-k="${k}" style="width:auto"> ${label}</label>`;
      panel.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <b>⚙️ Setting Maskot</b>
          <button type="button" id="maskot-close-btn" style="padding:2px 8px">✕</button>
        </div>
        <label style="display:block;margin-bottom:8px">Ukuran: <span id="maskot-scale-val"></span>
          <input id="maskot-scale-range" type="range" min="0.7" max="1.4" step="0.05" style="width:100%">
        </label>
        ${cek('autoChat', 'Obrolan otomatis')}${cek('autoLook', 'Nengok kanan-kiri')}${cek('sleepMode', 'Mode tidur idle')}
        <div style="display:flex;gap:6px;margin-top:8px">
          <button type="button" id="maskot-reset-btn" style="flex:1;padding:6px">Reset</button>
          <button type="button" id="maskot-hide-btn" style="flex:1;padding:6px">Sembunyi</button>
        </div>`;
      const muncul = document.createElement('button');
      muncul.type = 'button';
      muncul.id = 'maskot-muncul-btn';
      muncul.textContent = '🐱';
      muncul.title = 'Munculkan maskot';
      muncul.style.cssText = 'position:fixed;right:14px;bottom:76px;z-index:21;font-size:18px;padding:8px 10px;display:none';
      muncul.onclick = () => { this.cfg.hidden = false; this.apply(); };
      const tutupPanel = () => { panel.style.display = 'none'; };
      panel.querySelector('#maskot-close-btn').onclick = tutupPanel;
      panel.querySelector('#maskot-scale-range').oninput = e => {
        this.setScale(e.target.value);
        panel.querySelector('#maskot-scale-val').textContent = `${Math.round(this.cfg.scale * 100)}%`;
      };
      panel.querySelectorAll('input[data-k]').forEach(cb => { cb.onchange = () => this.toggle(cb.dataset.k); });
      panel.querySelector('#maskot-reset-btn').onclick = () => { this.reset(); tutupPanel(); };
      panel.querySelector('#maskot-hide-btn').onclick = () => { this.cfg.hidden = true; this.apply(); tutupPanel(); };
      document.body.append(panel, muncul);
    }
  };

  window.MaskotSetting = MaskotSetting;
  document.addEventListener('DOMContentLoaded', () => { MaskotSetting.renderPanel(); MaskotSetting.apply(); });
})();
