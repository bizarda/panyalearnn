(function(){
const CACHE_KEY='panyalearn:built-in-translations:v1';
const SUPPORTED_LANGUAGES=new Set(['id','en']);
const TEXT_TRANSLATIONS=[
 ['🏠 Beranda','🏠 Home'],['📖 Kamus','📖 Dictionary'],['🎯 Aktivitas','🎯 Activities'],
 ['📖 Kamus Jepang','📖 Japanese Dictionary'],['漢 Belajar Kanji','漢 Learn Kanji'],
 ['📚 Pelajaran','📚 Lessons'],['📁 Flashcard','📁 Flashcards'],['🔁 Review Flash','🔁 Flash Review'],
 ['📦 Paket','📦 Packages'],['🎮 Minigame','🎮 Mini-games'],['🏆 Ranking','🏆 Leaderboard'],
 ['🎬 Video Shun','🎬 Shun Videos'],['★ Favorit & Catatan','★ Favorites & Notes'],['👤 Profil','👤 Profile'],
 ['⚙️ Admin','⚙️ Admin'],['あ Hiragana & Katakana','あ Hiragana & Katakana'],
 ['Masuk','Sign in'],['Daftar','Sign up'],['Buat akun','Create account'],['Password','Password'],
 ['Email','Email'],['Nama tampilan','Display name'],['Memproses...','Processing...'],
 ['Profil Pengguna','User Profile'],['Akun dan ringkasan belajar Panyalearn.','Panyalearn account and learning summary.'],
 ['Ubah nama/foto','Edit name/photo'],['Bahasa aplikasi','App language'],['Bahasa tampilan','Display language'],
 ['Pilih bahasa aplikasi','Choose app language'],['Pilih tema','Choose a theme'],['Bahasa Indonesia','Indonesian'],
 ['Tema','Theme'],['🌙 Malam','🌙 Night'],['🌸 Sakura','🌸 Sakura'],['🌊 Laut','🌊 Ocean'],
 ['🏖️ Pantai','🏖️ Beach'],['🌿 Alam','🌿 Nature'],['Progres belajar','Learning progress'],['Kosakata dari materi selesai','Vocabulary from completed lessons'],
 ['materi selesai · kata unik','completed lessons · unique words'],['Flashcard dikuasai','Mastered flashcards'],
 ['rating terakhir Ingat/Mudah','last rating was Good/Easy'],['Hari belajar','Study days'],
 ['hari dengan aktivitas tersimpan','days with saved activity'],['Streak saat ini','Current streak'],
 ['berdasarkan streak aplikasi','based on your app streak'],['Kosakata dihitung dari kata unik di pelajaran yang sudah ditandai selesai, bukan dari jumlah materi.','Vocabulary counts unique words in completed lessons, not the number of lessons.'],
 ['Soal kuis dijawab','Quiz questions answered'],['Akurasi keseluruhan','Overall accuracy'],
 ['Statistik kuis JLPT','JLPT quiz statistics'],['Statistik kuis belum dapat dimuat.','Quiz statistics could not be loaded.'],
 ['Sebagian riwayat aktivitas tidak dapat dimuat. Pastikan migration activity log sudah dijalankan di Supabase SQL Editor.','Some activity history could not be loaded. Make sure the activity log migration has been run in the Supabase SQL Editor.'],
 ['Aktivitas terakhir','Recent activity'],['Pengaturan akun','Account settings'],['Ganti kata sandi','Change password'],
 ['Streak belajar','Study streak'],['Rekor terpanjang','Longest streak'],['🗓️ Lihat kalender','🗓️ View calendar'],['Kalender streak','Streak calendar'],
 ['🔥 hari streak · angka = Review Flash per hari','🔥 streak day · number = Flashcard reviews per day'],
 ['Tren Review Flash','Flashcard review trend'],['Klik untuk melihat tren 90 hari','Click to view the 90-day trend'],
 ['7 hari','7 days'],['1 bulan','1 month'],['3 bulan','3 months'],['6 bulan','6 months'],['1 tahun','1 year'],['Semua','All'],
 ['Flashcard direview','Flashcards reviewed'],['Soal kuis dijawab','Quiz questions answered'],
 ['Materi ditandai selesai','Lessons completed'],['Latihan Kana/Kanji','Kana/Kanji practice'],
 ['Minigame paket','Package mini-games'],['Favorit, catatan, video','Favorites, notes, videos'],
 ['Tren aktivitas','Activity trend'],['Total aktivitas harian tersimpan; tekan legenda untuk memilih seri.','Total saved daily activity; select a legend item to toggle a series.'],
 ['Tren belajar','Learning trends'],['Aktivitas dan hasil kuis ditampilkan terpisah.','Activity and quiz results are shown separately.'],
 ['Aktivitas harian','Daily activity'],['Jumlah aktivitas per hari; tekan legenda untuk memilih seri.','Activity count per day; select legend items to toggle series.'],
 ['Tren akurasi kuis','Quiz accuracy trend'],['Jawaban kuis tersimpan per hari; hari tanpa kuis tidak dihitung 0%.','Saved quiz answers per day; days without quizzes are not counted as 0%.'],
 ['Belum ada jawaban kuis pada rentang ini.','No quiz answers in this date range.'],['Akurasi kuis belum dapat dimuat. Periksa koneksi atau izin database.','Quiz accuracy could not be loaded. Check your connection or database permissions.'],
 ['Rata-rata memakai jawaban kuis umum dan Kuis Paket yang tersimpan; Kuis Flashcard belum mencatat hasil per jawaban. Arah grafik harian perlu dilihat bersama jumlah soal.','The average uses saved standard-quiz and Package Quiz answers; Flashcard Quiz does not yet save per-answer results. Interpret the daily chart alongside the number of questions.'],
 ['Grafik akurasi kuis harian','Daily quiz accuracy chart'],['Tidak ada kuis','No quiz'],['benar','correct'],
 ['Hijau: naik · merah: turun · abu-abu: sama dibanding hari sebelumnya. Ini jumlah aktivitas, bukan nilai kemampuan; data hari ini masih berjalan.','Green: up · red: down · gray: unchanged from the previous day. This shows activity counts, not skill scores; today’s data is still accumulating.'],
 ['Belum ada hari pembanding untuk menentukan naik atau turun. Ini jumlah aktivitas, bukan nilai kemampuan.','There is no previous day to compare yet. This shows activity counts, not skill scores.'],
 ['Materi dihitung dari tanggal progres terakhir yang tersimpan; riwayat perubahan materi lama tidak tersedia.','Lessons are counted from the last saved progress date; historical lesson changes are unavailable.'],
 ['Pilih setidaknya satu jenis aktivitas untuk melihat garis tren.','Select at least one activity type to view the trend line.'],
 ['Grafik total aktivitas belajar harian','Chart of total daily learning activity'],
 ['Latihan Kana','Kana practice'],['Latihan Kanji','Kanji practice'],['Kana Sprint','Kana Sprint'],['Kanji Sprint','Kanji Sprint'],
 ['Ulangi pintar','Smart review'],['Cocokkan paket','Match package'],['Kuis paket','Package quiz'],
 ['Teka-teki silang','Crossword'],['Konjugasi','Conjugation'],['Favorit','Favorite'],['Catatan','Note'],['Video','Video'],['Belajar','Study'],
 ['Susun Kalimat','Sentence Builder'],['Susun terjemahan kalimat','Build the sentence translation'],
 ['Baca contoh kalimat Jepang dari materi, lalu susun arti Indonesianya dari kartu kata.','Read a Japanese example from the lesson, then arrange its Indonesian meaning using the word tiles.'],
 ['Pilih level JLPT','Choose a JLPT level'],['contoh','examples'],['Satu sesi berisi','A session contains'],
 ['soal dari materi','questions from'],['Mulai latihan','Start practice'],['Belum ada contoh kalimat dan terjemahan pada materi','No example sentences with translations in the'],
 ['contoh kalimat dari materi level JLPT','example sentences from JLPT-level lessons'],['Susun kata','Arrange the words'],
 ['Ketuk kata-kata di bawah sesuai urutan arti kalimatnya.','Tap the words below in the order of the sentence translation.'],
 ['Ketuk kartu untuk menyusun jawaban','Tap the tiles to build your answer'],['Susunan jawaban','Answer order'],['Kata yang tersedia','Available words'],
 ['Periksa','Check'],['Hapus susunan','Clear answer'],['Benar! Terjemahannya sesuai.','Correct! The translation matches.'],
 ['Belum tepat. Ketuk kartu yang sudah dipilih untuk mengubah urutannya.','Not quite. Tap a selected tile to change its position.'],
 ['Latihan selesai!','Practice complete!'],['benar','correct'],['Mantap! Semua terjemahan tersusun tepat.','Great! Every translation is in the right order.'],
 ['Bagus, terus latihan agar makin terbiasa dengan pola kalimat.','Good work. Keep practicing to get familiar with sentence patterns.'],
 ['Menyimpan hasil ke aktivitas belajar…','Saving your result to learning activity…'],['Hasil tersimpan di aktivitas belajar.','Result saved to learning activity.'],
 ['Hasil sesi ini belum tersimpan.','This session result was not saved.'],['Main lagi','Play again'],['Pilih level','Choose level'],
 ['Susun Kalimat','Sentence Builder'],['terjemahan benar','translations correct'],
 ['Kucing Panyalearn','Panyalearn Cat'],['manusia ksatria','Human Knight'],['manusia penyihir','Human Wizard'],
 ['manusia petani','Human Farmer'],['manusia koki roti','Human Baker'],['manusia ninja','Human Ninja'],
 ['hewan kucing oren','Orange Cat'],['hewan shiba inu','Shiba Inu'],['hewan katak','Frog'],
 ['hewan burung hantu','Owl'],['hewan kapibara','Capybara'],['bajak laut kapten','Pirate Captain'],
 ['bajak laut kru','Pirate Crew'],['bajak laut kakaktua','Pirate Parrot'],['bajak laut anak kabin','Cabin Boy'],
 ['bajak laut tengkorak','Pirate Skeleton'],['elf pemanah','Elf Archer'],['elf penyihir bulan','Moon Elf Mage'],
 ['dwarf pandai besi','Dwarf Blacksmith'],['dwarf ksatria','Dwarf Knight'],['dwarf penambang','Dwarf Miner'],
 ['Keluar','Sign out'],['Hapus akun','Delete account'],['Bergabung','Joined'],['Belum ada aktivitas belajar yang tercatat.','No learning activity has been recorded yet.'],
 ['Kamus Jepang','Japanese Dictionary'],['kosakata','vocabulary entries'],['Cari kosakata','Search vocabulary'],
 ['Cari kata berdasarkan kanji, bacaan, romaji, arti, atau level. Data dicari langsung di perangkat.','Search by kanji, reading, romaji, meaning, or level. Searches run on this device.'],
 ['Arti','Meaning'],['Kanji dalam kata','Kanji in this word'],['Contoh kalimat','Example sentence'],
 ['18 bentuk konjugasi','18 conjugation forms'],['Bentuk','Form'],['Memuat bentuk konjugasi...','Loading conjugations...'],
 ['Bentuk konjugasi gagal dimuat. Tutup lalu buka ulang untuk mencoba lagi.','Could not load conjugations. Close and reopen to retry.'],
 ['Generik otomatis','Generic example'],['Data karakter belum tersedia.','Character data is not available.'],
 ['Tidak ada kanji pada kata ini.','This word has no kanji.'],['Bacaan belum tersedia','Reading unavailable'],
 ['Muat','Load'],['kata lagi','more words'],['Kata tidak ditemukan.','No matching words.'],
 ['Pilih kata untuk melihat detailnya.','Choose a word to see its details.'],
 ['Contoh otomatis memakai pola kutipan untuk menjaga kalimat tetap umum; bukan contoh konteks asli kata.','This auto-generated example uses a quotation pattern; it is not an authentic usage example.'],
 ['Pelajaran','Lessons'],['Semua level','All levels'],['Daftar pelajaran','Lesson list'],['Buka','Open'],
 ['Lainnya','Other'],['selesai','completed'],['Belum ada pelajaran di level ini.','No lessons are available at this level.'],
 ['1. Pola kalimat','1. Sentence patterns'],['2. Kosakata','2. Vocabulary'],['3. Latihan','3. Practice'],
 ['Periksa jawaban','Check answers'],['Benar','Correct'],['dari','of'],['Coba lagi ya.','Try again.'],
 ['Semua benar! Pelajaran selesai 🎉','All correct! Lesson completed 🎉'],['✓ Selesai','✓ Completed'],
 ['✓ Ulangi','✓ Review again'],['▶ Mulai','▶ Start'],['Tandai selesai','Mark complete'],
 ['☆ Favorit','☆ Favorite'],['★ Favorit','★ Favorite'],['Edit','Edit'],['Hapus','Delete'],
 ['Kosakata','Vocabulary'],['Cari kata Jepang, bacaan, atau arti...','Search Japanese words, readings, or meanings...'],
 ['Kosakata belum tersedia.','No vocabulary is available.'],['Tambah kosakata','Add vocabulary'],
 ['Tambah kosakata','Add vocabulary'],['Edit kosakata','Edit vocabulary'],['Kata Jepang','Japanese word'],
 ['Bacaan','Reading'],['Arti Indonesia','Indonesian meaning'],['Contoh Jepang','Japanese example'],
 ['Bacaan contoh','Example reading'],['Arti contoh','Example meaning'],['Jenis kata','Part of speech'],
 ['Formal','Formal'],['Informal','Informal'],['Tidak ditentukan','Not specified'],['Pelajaran','Lesson'],
 ['Tanpa pelajaran','No lesson'],['Catatan','Notes'],['+ Buat flashcard','+ Create flashcard'],
 ['Tata bahasa','Grammar'],['Tambah tata bahasa','Add grammar'],['Tambah pola','Add pattern'],
 ['Judul','Title'],['Pola','Pattern'],['Penjelasan','Explanation'],['Materi tata bahasa belum tersedia.','No grammar material is available.'],
 ['🎯 Kuis pilihan ganda','🎯 Multiple-choice quiz'],['← Minigame','← Mini-games'],['Mode waktu','Time mode'],
 ['Nyawa · aktif berarti tanpa ranking','Lives · enabling this disables rankings'],['Semua','All'],
 ['⏱ Klasik','⏱ Classic'],['🧘 Santai','🧘 Relaxed'],['⚡ Kilat','⚡ Blitz'],['Campur','Mixed'],
 ['🛡️ Tanpa nyawa','🛡️ No lives'],['♾️ Nyawa bebas','♾️ Unlimited lives'],
 ['Kategori soal khusus tidak masuk ranking.','Specific question categories are not ranked.'],
 ['Mode latihan ini tidak masuk ranking.','This practice mode is not ranked.'],['Kuis utama','Main quiz'],
 ['Pilih jumlah soal untuk sesi ini.','Choose the number of questions for this session.'],
 ['tanpa batas waktu','no time limit'],['Ketik jawaban Anda di sini','Type your answer here'],
 ['Pilih level','Choose a level'],['Pilih kategori','Choose a category'],
 ['Ranking tersedia per level untuk mode Kilat, Klasik, dan Santai dengan sesi 5 atau 10 soal jika nyawa nonaktif dan kategori Campur dipilih.','Rankings are available by level for Blitz, Classic, and Relaxed modes with 5- or 10-question sessions when lives are off and Mixed is selected.'],
 ['Mode nyawa tidak masuk ranking. Pilih jumlah soal untuk sesi ini.','Life modes are not ranked. Choose the number of questions for this session.'],
 ['soal tersedia','questions available'],['detik per soal','seconds per question'],['Belum ada soal di level ini.','No questions are available at this level.'],
 ['Belum ada soal kategori ini. Admin dapat mengatur kategori di Kelola soal.','No questions are available in this category. An admin can configure it under Manage questions.'],
 ['Kelola soal','Manage questions'],['+ Tambah kuis','+ Add quiz'],['Tanpa level','No level'],
 ['Minggu ini','This week'],['Sepanjang masa','All time'],['Belum ada skor. Jadilah yang pertama!','No scores yet. Be the first!'],
 ['Kembali','Back'],['Lihat hasil','See results'],['Lanjut ke soal berikutnya →','Next question →'],
 ['Gagal memuat:','Could not load:'],['Poin','Points'],['benar','correct'],
 ['Benar!','Correct!'],['Belum tepat.','Not quite.'],['Waktu habis!','Time is up!'],
 ['Jawaban:','Answer:'],['Keluar dari kuis','Exit quiz'],['🏆 Selesai!','🏆 Finished!'],
 ['Main lagi','Play again'],['Main','Play'],['soal','questions'],['Lihat ranking','View leaderboard'],
 ['📁 Flashcard','📁 Flashcards'],['Kelompokkan kartu berdasarkan jenis atau topik.','Group cards by type or topic.'],
 ['+ Tambah folder','+ Add folder'],['Buka folder','Open folder'],['Ubah nama','Rename'],
 ['📚 Buat 700 dari Kamus','📚 Create 700 from Dictionary'],['📚 Tambah 700 dari Kamus','📚 Add 700 from Dictionary'],
 ['Buat 700 flashcard dari Kamus','Create 700 flashcards from the Dictionary'],
 ['Pilih folder tujuan. Kartu yang sudah ada di folder akan dilewati. Arti akan mengikuti bahasa profil.','Choose a destination folder. Cards already in the folder will be skipped. Meanings follow your profile language.'],
 ['Buat 700 kartu','Create 700 cards'],
 ['Hapus folder','Delete folder'],['Belum ada folder.','No folders yet.'],['← Semua folder','← All folders'],
 ['+ Tambah kartu','+ Add card'],['Mulai belajar','Start studying'],['flashcard','flashcards'],
 ['Folder ini masih kosong. Tambahkan kartu atau import CSV.','This folder is empty. Add cards or import a CSV.'],
 ['Buat folder','Create folder'],['Ubah folder','Edit folder'],['Nama folder','Folder name'],
 ['Simpan folder','Save folder'],['Import flashcard dari CSV','Import flashcards from CSV'],
 ['Folder tujuan','Destination folder'],['Pilih file CSV','Choose a CSV file'],['Klik untuk memilih file','Click to choose a file'],
 ['Belum ada file yang dipilih','No file selected'],['File berhasil dipilih','File selected'],
 ['File siap diimpor.','File is ready to import.'],['Import kartu','Import cards'],['Unduh template CSV','Download CSV template'],
 ['Favorit & Catatan','Favorites & Notes'],['Favorit pelajaran','Favorite lessons'],['Favorit kosakata','Favorite vocabulary'],
 ['Catatan saya','My notes'],['Belum ada.','Nothing here yet.'],['Belum ada catatan.','No notes yet.'],
 ['Tambah catatan','Add a note'],['Simpan catatan','Save note'],
 ['あ Hiragana & Katakana','あ Hiragana & Katakana'],['Belajar Hiragana &amp; Katakana','Learn Hiragana &amp; Katakana'],
 ['Tabel','Chart'],['Belajar','Learn'],['Minigame','Mini-game'],['Vokal','Vowels'],['Baris','Row'],
 ['Tidak ada karakter','No character'],['Belajar lewat permainan singkat.','Learn through quick games.'],
 ['Game dimuat saat dipilih agar halaman awal lebih ringan.','Games load on demand to keep the home page fast.'],
 ['Beranda belajar 🇯🇵','Japanese Learning Home 🇯🇵'],['Selamat belajar,','Happy studying,'],
 ['Review Flash','Flash Review'],['Flashcard','Flashcard'],['Selesai','Completed'],
 ['Lanjutkan pelajaran','Continue lesson'],['Data Review Flash belum tersedia','Flash Review data is unavailable'],
 ['Belum ada 100 kartu aktif','No active 100-card set yet'],['Kartu aktif tidak ditemukan','No active cards found'],
 ['Folder yang direview','Folder to review'],['Semua folder','All folders'],['Belum pernah direview','Never reviewed'],
 ['Lihat pertanyaan','Show question'],['Tampilkan jawaban','Show answer'],['Sebelumnya','Previous'],
 ['Berikutnya','Next'],['Sulit','Hard'],['Ingat','Good'],['✓ Ingat','✓ Good'],['😕 Lupa','😕 Forgot'],
 ['😓 Sulit','😓 Hard'],['✓ Mudah','✓ Easy'],['⚡ Mudah','⚡ Easy'],['🔁 Ulangi','🔁 Again'],['Mudah','Easy'],['Ulangi','Again'],
 ['Tidak ada kartu untuk saat ini. 🎉','No cards to review right now. 🎉'],['➕ Tambah 10 kartu baru','➕ Add 10 new cards'],
 ['← Review terjadwal','← Scheduled review'],['Latihan semua kartu','Practice all cards'],
 ['Review terjadwal','Scheduled review'],['Latihan semua','Practice all'],
 ['Kartu terjadwal bisa dipilih meski sudah direview hari ini. Nilai baru akan memperbarui jadwal berikutnya.','Scheduled cards can be selected even if reviewed today. New ratings update the next schedule.'],
 ['Tidak ada kartu terjadwal dalam kategori Sulit, Mudah, atau Ingat saat ini.','There are no scheduled cards in the Hard, Easy, or Good categories right now.'],
 ['Paket belajar','Study packages'],['Paket aktif dan paket yang sudah selesai. Ulangi pintar, permainan, dan kuis tidak mengubah jadwal review.','Active and completed packages. Smart review, games, and quizzes do not change the review schedule.'],
 ['Belum ada paket belajar.','No study packages yet.'],['🎯 Pilih hari & mulai paket 100 kartu','🎯 Choose a day & start a 100-card package'],
 ['Permainan cocokkan memerlukan minimal 2 kartu.','Matching game requires at least 2 cards.'],
 ['Paket ini belum memiliki bacaan furigana yang cukup.','This package does not have enough furigana readings.'],
 ['Paket ini belum memiliki pilihan arti yang cukup.','This package does not have enough meaning choices.'],
 ['Cocok!','Matched!'],['Belum cocok, coba lagi.','Not matched; try again.'],['Soal berikutnya','Next question'],
 ['Paket selesai!','Package complete!'],['Jadwal review','Review schedule'],['Hari ini:','Today:'],
 ['Target 90%','90% target'],['Dinilai:','Rated:'],['Lanjut','Continue'],['Lanjutkan','Resume'],
 ['Paket aktif','Active package'],['Sesi selesai','Session complete'],['Kembali ke paket','Back to package'],
 ['Pasangkan kata Jepang dengan artinya. Tidak mengubah jadwal review.','Match the Japanese words with their meanings. This does not change the review schedule.'],
 ['Soal dibuat dari materi paket ini. Kartu tanpa bacaan tidak masuk kuis furigana.','Questions are created from this package. Cards without readings are excluded from the furigana quiz.'],
 ['Pilih cara baca yang benar.','Choose the correct reading.'],['Pilih arti yang benar.','Choose the correct meaning.'],
 ['🎉 Semua pasangan cocok!','🎉 All pairs matched!'],
 ['Penilaian ini hanya untuk progres paket dan tidak mengubah jadwal SRS.','This rating only affects package progress and does not change the SRS schedule.'],
 ['Japanese with Shun','Japanese with Shun'],['Vlog berbahasa Jepang mudah dari channel','Easy Japanese vlogs from the channel'],
 ['← Semua video','← All videos'],['Latihan:','Practice:'],['Sembunyikan','Hide'],['Tampilkan','Show'],
 ['arti','meaning'],['Edit subtitle dan info','Edit subtitles and details'],['Judul','Title'],
 ['Deskripsi','Description'],['Baris: waktu | Jepang | cara baca | arti','Lines: time | Japanese | reading | meaning'],
 ['⏱ Catat waktu sekarang','⏱ Add current timestamp'],['belum ada duit jadi liat di yt aja langsung cc nya','No transcript yet. Turn on captions in YouTube.'],
 ['Tingkat','Level'],['Ukuran kotak','Grid size'],['🔊 Ucapkan kata setelah terjawab','🔊 Pronounce the word after answering'],
 ['Belum selesai','In progress'],['kosakata cocok','matching words'],['Menerjemahkan petunjuk…','Translating clues…'],
 ['Menyiapkan bahasa petunjuk…','Preparing clue language…'],
 ['Buat teka-teki','Create puzzle'],['Lanjutkan','Resume'],['Hapus puzzle','Delete puzzle'],
 ['Belum ada puzzle tersimpan.','No saved puzzles yet.'],['Satu kata awal sudah diisi sebagai pembuka.','One starting word has been filled in.'],
 ['🧩 Teka-teki silang','🧩 Crossword'],['🔤 Konjugasi','🔤 Conjugation'],
 ['← Kembali ke paket','← Back to package'],['Mulai puzzle baru','Start a new puzzle'],
 ['Coba simpan ke Profil','Retry saving to Profile'],['Pengaturan teka-teki tidak dapat dibaca.','Could not read crossword settings.'],
 ['Pengaturan tidak dapat disimpan di perangkat ini.','Could not save settings on this device.'],
 ['Puzzle tersimpan tidak dapat dibaca.','Could not read saved puzzles.'],['Puzzle belum dapat disimpan di perangkat ini.','Could not save the puzzle on this device.'],
 ['Petunjuk gagal diterjemahkan. Periksa koneksi internet.','Clues could not be translated. Check your internet connection.'],
 ['Belum tepat. Periksa lagi bacaannya.','Not quite. Check the reading again.'],
 ['Petunjuk tetap dalam bahasa aslinya karena terjemahan otomatis gagal. Coba lagi nanti.','Clues remain in their original language because automatic translation failed. Try again later.'],
 ['Huruf awal:','Starting letter:'],['Periksa lagi bacaannya.','Check the reading again.'],['Benar!','Correct!'],
 ['Mulai latihan','Start practice'],['Atur soal','Question settings'],['Periksa','Check'],['Petunjuk','Hint'],
 ['Suara gagal diputar. Pastikan suara Jepang tersedia dan volume perangkat aktif.','Audio could not play. Make sure Japanese speech is available and your device volume is on.'],
 ['Browser ini tidak mendukung suara otomatis. Coba gunakan Chrome atau Edge terbaru.','This browser does not support automatic speech. Try the latest Chrome or Edge.'],
 ['Suara Jepang belum tersedia di perangkat ini. Tambahkan Japanese voice di pengaturan sistem.','Japanese speech is unavailable on this device. Add a Japanese voice in system settings.'],
 ['Ketik jawaban Anda di sini','Type your answer here'],['Ketik hiragana atau romaji.','Type hiragana or romaji.'],
 ['Saya tidak tahu','I don’t know'],['Pilih minimal satu bentuk konjugasi untuk memulai.','Select at least one conjugation form to start.'],
 ['Latihan konjugasi kata kerja','Verb conjugation practice'],
 ['Latih','Practice'],['bentuk umum—mulai dari bentuk kamus hingga potensial, pasif, dan kausatif. Jawaban boleh ditulis dalam hiragana atau romaji.','common forms—from dictionary to potential, passive, and causative. Answers may be entered in hiragana or romaji.'],
 ['Latihan selesai!','Practice complete!'],['Progres sudah dicatat di Profil.','Progress saved to Profile.'],
 ['Pencatatan progres ke Profil belum berhasil.','Could not save progress to Profile.'],['Skor','Score'],
 ['Teka-teki silang','Crossword'],['Isi kotak berpotongan dengan kana atau romaji berdasarkan petunjuk arti.','Fill the intersecting squares with kana or romaji using the meaning clues.'],
 ['Mulai teka-teki silang','Start crossword'],['Konjugasi kata kerja','Verb conjugation'],['Latih perubahan kata kerja ke bentuk negatif, lampau, dan bentuk て.','Practice negative, past, and て verb forms.'],
 ['🎉 Puzzle selesai!','🎉 Puzzle complete!'],['Romaji atau kana','Romaji or kana'],
 ['Mulai konjugasi','Start conjugation'],['Latihan kosakata','Vocabulary practice'],['Latihan tata bahasa','Grammar practice'],
 ['Buat teka-teki baru','Create a new puzzle'],['Ukuran papan','Board size'],['Kecil','Small'],['Sedang','Medium'],
 ['Besar','Large'],['Penuh','Full'],['Mulai permainan','Start game'],['Kamus kata kerja','Verb dictionary'],
 ['Atur soal','Question settings'],['Muat minigame…','Loading mini-game…'],['Game gagal dimuat. Periksa koneksi lalu coba lagi.','The game failed to load. Check your connection and try again.'],
 ['Pilihan bentuk konjugasi','Choose conjugation forms'],['Pilih semua','Select all'],['Hapus pilihan','Clear selection'],
 ['Semua bentuk','All forms'],['jumlah soal','questions'],['Bentuk kamus (positif)','Dictionary form (positive)'],
 ['Sopan ます','Polite ます'],['Sopan negatif ません','Polite negative ません'],['Sopan lampau ました','Polite past ました'],
 ['Sopan negatif lampau ませんでした','Polite negative past ませんでした'],
 ['Negatif ない','Negative ない'],['Lampau た','Past た'],['Bentuk て','て form'],['Potensial (bisa)','Potential (can)'],
 ['Negatif lampau なかった','Negative past なかった'],['Pasif','Passive'],['Kausatif (menyuruh / membiarkan)','Causative (make / let)'],
 ['Kausatif-pasif','Causative-passive'],['Ajakan / niat','Volitional'],
 ['Kondisional ば','Conditional ば'],['Kondisional たら','Conditional たら'],['Perintah','Command'],
 ['Keinginan たい','Desire たい'],['Ulangi pintar','Smart review'],['Cocokkan paket','Match package'],
 ['Kuis paket','Package quiz'],['Teka-teki silang','Crossword'],['Konjugasi','Conjugation'],
 ['Profil dan ringkasan belajar','Profile and learning summary'],['Simpan perubahan','Save changes'],
 ['Pilih salah satu avatar dari folder profil, lalu simpan perubahan.','Choose an avatar from the profile folder, then save your changes.'],
 ['Inisial nama','Name initials'],['Avatar saat ini','Current avatar'],['Foto profil','Profile photo'],
 ['Pilih salah satu avatar','Choose an avatar'],['Nama pengguna','Username'],['Ubah profil','Edit profile'],
 ['Ganti kata sandi','Change password'],['Kata sandi baru','New password'],['Ulangi kata sandi baru','Repeat new password'],
 ['Perbarui kata sandi','Update password'],['Pilih jumlah soal','Choose question count'],
 ['Jumlah soal','Question count'],['Petunjuk','Clue'],['Suara','Sound'],['Dengarkan','Listen'],
 ['Contoh: 食べる, taberu, makan','Example: 食べる, taberu, eat'],
 ['Antarmuka dan materi bawaan mengikuti bahasa ini. Konten pribadi tidak dikirim ke layanan penerjemah.','The interface and built-in learning content use this language. Personal content is never sent to translation services.'],
 ['Terjemahan otomatis tidak tersedia; teks asli ditampilkan. Coba lagi nanti.','Automatic translation is unavailable; the original text is shown. Try again later.'],
 ['Lihat tabel contoh lengkap: 書く · かく (menulis)','View the full example table: 書く · かく (to write)'],
 ['Belajar bahasa Jepang lewat permainan singkat.','Learn Japanese through quick games.'],
 ['Menyimpan pilihan bahasa...','Saving language preference...'],['Gagal menyimpan bahasa:','Could not save language:']
];
const normalize=value=>String(value||'').replace(/\s+/g,' ').trim().toLowerCase();
const UI_EN=new Map(TEXT_TRANSLATIONS.map(([source,target])=>[normalize(source),target]));
const textOriginals=new WeakMap(),attributeOriginals=new WeakMap();
const cache=new Map();
let cacheLoaded=false,cacheWarning='',lastRequestAt=0,localizeGeneration=0,localizeTimer=null;
const providerCooldown=new Map();

function getLanguage(){
 return SUPPORTED_LANGUAGES.has(appLanguage)?appLanguage:'id';
}

function setCurrentLanguage(language){
 appLanguage=SUPPORTED_LANGUAGES.has(language)?language:'id';
 document.documentElement.lang=appLanguage;
}

function text(value){return getLanguage()==='en'?uiTranslation(value)||value:value}

function mark(textValue,source='auto'){
 if(textValue==null||String(textValue)==='')return '';
 const language=source==='en'||source==='id'||source==='auto'?source:'auto';
 // Only mark built-in/shared strings; never send private user content to translation providers.
 return `<span data-panya-i18n-content data-panya-i18n-source="${language}">${esc(textValue)}</span>`;
}

function loadCache(){
 if(cacheLoaded)return;
 cacheLoaded=true;
 try{
  const stored=JSON.parse(localStorage.getItem(CACHE_KEY)||'{}');
  if(!stored||typeof stored!=='object'||Array.isArray(stored))throw new TypeError('Invalid built-in translation cache');
  Object.entries(stored).forEach(([key,value])=>{
   if(typeof value==='string'&&value.trim())cache.set(key,value.trim());
  });
 }catch(error){
  cacheWarning='read';
  console.warn('Unable to read built-in translation cache',error);
 }
}

function saveCache(){
 try{
  const stored=Object.fromEntries([...cache.entries()].slice(-2500));
  localStorage.setItem(CACHE_KEY,JSON.stringify(stored));
  cacheWarning='';
 }catch(error){
  cacheWarning='save';
  console.warn('Unable to save built-in translation cache',error);
 }
}

function cacheKey(source,target,value){
 return `${source}>${target}:${value}`;
}

function delay(milliseconds){
 return new Promise(resolve=>setTimeout(resolve,milliseconds));
}

async function fetchWithRateLimit(url,provider){
 if(Date.now()<(providerCooldown.get(provider)||0))throw new Error(`${provider} is temporarily rate-limited.`);
 const wait=Math.max(0,350-(Date.now()-lastRequestAt));
 if(wait)await delay(wait);
 lastRequestAt=Date.now();
 const response=await fetch(url);
 if(response.status===429)providerCooldown.set(provider,Date.now()+45000);
 return response;
}

function readGoogleTranslations(result,count){
 const textResult=(Array.isArray(result?.[0])?result[0]:[])
  .map(segment=>Array.isArray(segment)?segment[0]||'':'').join('');
 const lines=textResult.split(/\r?\n/).map(value=>value.trim()).filter(Boolean);
 if(count===1&&textResult.trim())return [textResult.trim()];
 if(lines.length!==count)throw new Error('Translation service returned an unexpected number of results.');
 return lines;
}

async function googleTranslateBatch(values,source,target){
 const query=values.map(value=>value.replace(/\r?\n/g,' ').trim()).join('\n');
 const sourceCode=source==='auto'?'auto':source;
 const url=`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceCode}&tl=${target}&dt=t&q=${encodeURIComponent(query)}`;
 const response=await fetchWithRateLimit(url,'google');
 if(!response.ok)throw new Error(`Google Translate HTTP ${response.status}`);
 return readGoogleTranslations(await response.json(),values.length);
}

async function myMemoryTranslate(value,source,target){
 const pair=`${source}%7C${target}`;
 const url=`https://api.mymemory.translated.net/get?q=${encodeURIComponent(value)}&langpair=${pair}`;
 const response=await fetchWithRateLimit(url,'mymemory');
 if(!response.ok)throw new Error(`MyMemory HTTP ${response.status}`);
 const result=await response.json();
 if(result.responseStatus!==200||typeof result.responseData?.translatedText!=='string'){
  throw new Error(`MyMemory service status ${result.responseStatus}`);
 }
 return result.responseData.translatedText.trim();
}

async function translateBatch(values,source,target){
 try{
  return await googleTranslateBatch(values,source,target);
 }catch(googleError){
  if(values.length>1){
   try{
    const translations=[];
    for(const value of values)translations.push(...await googleTranslateBatch([value],source,target));
    return translations;
   }catch(singleError){
    googleError=new Error(`${googleError.message}; individual requests: ${singleError.message}`);
   }
  }
  if(source==='auto')throw new Error(`Google Translate: ${googleError.message}`);
  try{
   const translations=[];
   for(const value of values)translations.push(await myMemoryTranslate(value,source,target));
   return translations;
  }catch(memoryError){
   throw new Error(`Google Translate: ${googleError.message}; MyMemory: ${memoryError.message}`);
  }
 }
}

function containsJapanese(value){
 return /[\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/.test(value);
}

async function translateBuiltInTexts(values,source,target){
 if(!['en','id'].includes(source)||!SUPPORTED_LANGUAGES.has(target))throw new Error('Unsupported translation language pair.');
 const originals=values.map(value=>String(value??''));
 if(source===target||!originals.some(value=>value.trim()))return originals;
 loadCache();
 const missing=new Map();
 originals.forEach(value=>{
  if(!value.trim())return;
  const key=cacheKey(source,target,value);
  if(!cache.has(key))missing.set(key,{key,value});
 });
 const groups=[];
 let group=[],length=0;
 for(const item of missing.values()){
  const itemLength=item.value.length+1;
  if(group.length&&(group.length>=8||length+itemLength>1500)){groups.push(group);group=[];length=0}
  group.push(item);length+=itemLength;
 }
 if(group.length)groups.push(group);
 for(const batch of groups){
  const translations=await translateBatch(batch.map(item=>item.value),source,target);
  if(translations.length!==batch.length||translations.some(value=>!value))throw new Error('Translation service returned incomplete results.');
  batch.forEach((item,index)=>cache.set(item.key,translations[index]));
  saveCache();
 }
 return originals.map(value=>value.trim()?cache.get(cacheKey(source,target,value))||value:value);
}

function uiTranslation(value){
 const source=String(value||'').replace(/\s+/g,' ').trim();
 const key=normalize(source);
 if(UI_EN.has(key))return UI_EN.get(key);
 let match=source.match(/^Muat (\d+) kata lagi$/i);
 if(match)return `Load ${match[1]} more words`;
 match=source.match(/^(\d[\d.]*) hasil dari (\d[\d.]*) kata$/i);
 if(match)return `${match[1]} results out of ${match[2]} entries`;
 match=source.match(/^(\d+)\/(\d+) selesai$/i);
 if(match)return `${match[1]}/${match[2]} completed`;
 match=source.match(/^(\d+) flashcard$/i);
 if(match)return `${match[1]} flashcards`;
 match=source.match(/^Pilih bentuk konjugasi \((\d+)\/(\d+)\)$/i);
 if(match)return `Choose conjugation forms (${match[1]}/${match[2]})`;
 match=source.match(/^Semua (\d+) bentuk akan muncul satu kali\.$/i);
 if(match)return `All ${match[1]} forms will appear once.`;
 match=source.match(/^Semua (\d+) bentuk akan muncul; sisanya mengulang bentuk terpilih\.$/i);
 if(match)return `All ${match[1]} forms will appear; remaining questions repeat selected forms.`;
 match=source.match(/^Putaran ini memilih (\d+) dari (\d+) bentuk secara acak\.$/i);
 if(match)return `This round randomly selects ${match[1]} of ${match[2]} forms.`;
 match=source.match(/^(\d+) soal tersedia · (\d+) detik per soal$/i);
 if(match)return `${match[1]} questions available · ${match[2]} seconds per question`;
 match=source.match(/^(\d+) dari (\d+)$/i);
 if(match)return `${match[1]} of ${match[2]}`;
 match=source.match(/^Bergabung (.+)$/i);
 if(match)return `Joined ${match[1]}`;
 match=source.match(/^Selamat belajar, (.+)\.$/i);
 if(match)return `Happy studying, ${match[1]}.`;
 match=source.match(/^Latih (\d+) bentuk umum—mulai dari bentuk kamus hingga potensial, pasif, dan kausatif\. Jawaban boleh ditulis dalam hiragana atau romaji\.$/i);
 if(match)return `Practice ${match[1]} common forms—from dictionary to potential, passive, and causative. Answers may be entered in hiragana or romaji.`;
 match=source.match(/^(\d+) hari$/i);
 if(match)return `${match[1]} ${match[1]==='1'?'day':'days'}`;
 match=source.match(/^(\d+) materi selesai · kata unik$/i);
 if(match)return `${match[1]} completed lessons · unique words`;
 match=source.match(/^(\d+) kartu baru · (\d+) ulangan jatuh tempo$/i);
 if(match)return `${match[1]} new cards · ${match[2]} reviews due`;
 match=source.match(/^(\d+) kartu( · \d+ menunggu diulang)?$/i);
 if(match)return `${match[1]} cards${match[2]?` · ${match[2].match(/\d+/)[0]} waiting to repeat`:''}`;
 match=source.match(/^Terakhir: (.+)$/i);
 if(match)return `Last reviewed: ${match[1]}`;
 match=source.match(/^➕ Tambah (\d+) kartu terjadwal$/i);
 if(match)return `➕ Add ${match[1]} scheduled cards`;
 match=source.match(/^🔁 Ulangi sekarang \((\d+)\)$/i);
 if(match)return `🔁 Repeat now (${match[1]})`;
 match=source.match(/^Paket (\d+)$/i);
 if(match)return `Package ${match[1]}`;
 match=source.match(/^(\d+) materi · (\d+) dinilai · Ingat (\d+) · Lupa (\d+)$/i);
 if(match)return `${match[1]} items · ${match[2]} rated · Good ${match[3]} · Forgot ${match[4]}`;
 match=source.match(/^(\d+) soal$/i);
 if(match)return `${match[1]} questions`;
 match=source.match(/^(\d+) kosakata cocok$/i);
 if(match)return `${match[1]} matching words`;
 match=source.match(/^(\d+)\/(\d+) kata$/i);
 if(match)return `${match[1]}/${match[2]} words`;
 match=source.match(/^([\d.,]+) kosakata$/i);
 if(match)return `${match[1]} vocabulary entries`;
 match=source.match(/^([\d.,]+) hasil dari ([\d.,]+) kata$/i);
 if(match)return `${match[1]} results out of ${match[2]} entries`;
 match=source.match(/^🔁 Ulangi pintar (\d+)$/i);
 if(match)return `🔁 Smart review ${match[1]}`;
 match=source.match(/^Ulangi pintar (\d+)$/i);
 if(match)return `Smart review ${match[1]}`;
 match=source.match(/^Terjemahan (.+)$/i);
 if(match)return `Translation ${match[1]==='semua'?'all':match[1]}`;
 match=source.match(/^Furigana (.+)$/i);
 if(match)return `Furigana ${match[1]==='semua'?'all':match[1]}`;
 match=source.match(/^Mulai latihan · (\d+) soal$/i);
 if(match)return `Start practice · ${match[1]} questions`;
 match=source.match(/^Kartu (\d+)\/(\d+) · acak · tidak mengubah jadwal review$/i);
 if(match)return `Card ${match[1]}/${match[2]} · random · does not change the review schedule`;
 match=source.match(/^Ingat (\d+) · Lupa (\d+)$/i);
 if(match)return `Good ${match[1]} · Forgot ${match[2]}`;
 match=source.match(/^Soal tersedia: terjemahan (\d+) · furigana (\d+)$/i);
 if(match)return `Questions available: translation ${match[1]} · furigana ${match[2]}`;
 match=source.match(/^(\d+) pasangan · Percobaan: (\d+)$/i);
 if(match)return `${match[1]} pairs · Attempts: ${match[2]}`;
 match=source.match(/^Soal (\d+)\/(\d+) · Benar (\d+) · tidak mengubah jadwal review$/i);
 if(match)return `Question ${match[1]}/${match[2]} · Correct ${match[3]} · does not change the review schedule`;
 match=source.match(/^Main (\d+) soal$/i);
 if(match)return `Play ${match[1]} questions`;
 match=source.match(/^Main semua (\d+) soal$/i);
 if(match)return `Play all ${match[1]} questions`;
 match=source.match(/^(\d+) detik per soal$/i);
 if(match)return `${match[1]} seconds per question`;
 match=source.match(/^([0-9]+)\/([0-9]+) benar$/i);
 if(match)return `${match[1]}/${match[2]} correct`;
 match=source.match(/^([0-9]+) poin$/i);
 if(match)return `${match[1]} points`;
 match=source.match(/^Kurang (\d+) poin untuk naik satu peringkat\.$/i);
 if(match)return `${match[1]} more points to move up one rank.`;
 match=source.match(/^(N[1-5]) · (.+) · hanya soal Kuis utama$/i);
 if(match)return `${match[1]} · ${UI_EN.get(normalize(match[2]))||match[2]} · Main quiz questions only`;
 match=source.match(/^🏆 Lihat ranking (N[1-5]) · (.+)$/i);
 if(match)return `🏆 View ${match[1]} leaderboard · ${UI_EN.get(normalize(match[2]))||match[2]}`;
 match=source.match(/^(\d+)% akurasi$/i);
 if(match)return `${match[1]}% accuracy`;
 match=source.match(/^Huruf awal: (.+) · (\d+) kana\.$/i);
 if(match)return `Starting letter: ${match[1]} · ${match[2]} kana.`;
 match=source.match(/^(\d+) kosakata cocok$/i);
 if(match)return `${match[1]} matching words`;
 match=source.match(/^🔁 Ulangi pintar · Paket (\d+)$/i);
 if(match)return `🔁 Smart review · Package ${match[1]}`;
 match=source.match(/^🎮 Cocokkan terjemahan · Paket (\d+)$/i);
 if(match)return `🎮 Match translations · Package ${match[1]}`;
 match=source.match(/^✍️ Kuis (Furigana|Terjemahan) · Paket (\d+)$/i);
 if(match)return `✍️ ${match[1]==='Furigana'?'Furigana quiz':'Translation quiz'} · Package ${match[2]}`;
 match=source.match(/^Skor (\d+)(\/\d+)?$/i);
 if(match)return `Score ${match[1]}${match[2]||''}`;
 match=source.match(/^\/ (\d+) benar$/i);
 if(match)return `/ ${match[1]} correct`;
 match=source.match(/^(\d+)\/(\d+) pasangan · Percobaan: (\d+)$/i);
 if(match)return `${match[1]}/${match[2]} pairs · Attempts: ${match[3]}`;
 match=source.match(/^Soal (\d+)\/(\d+) · Benar (\d+) · tidak mengubah jadwal review$/i);
 if(match)return `Question ${match[1]}/${match[2]} · Correct ${match[3]} · does not change the review schedule`;
 match=source.match(/^Benar (\d+) dari (\d+)\. Coba lagi ya\.$/i);
 if(match)return `Correct: ${match[1]} of ${match[2]}. Try again.`;
 match=source.match(/^Benar (\d+) dari (\d+) \((\d+)%\) · combo terbaik (\d+)x$/i);
 if(match)return `Correct: ${match[1]} of ${match[2]} (${match[3]}%) · best combo ${match[4]}x`;
 return null;
}

function applyStaticUi(root){
 const language=getLanguage();
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 let node;
 while((node=walker.nextNode())){
  const parent=node.parentElement;
  if(!parent||parent.closest('script,style,[data-panya-i18n-content]'))continue;
  let originals=textOriginals.get(node);
  if(!originals){originals=node.nodeValue;textOriginals.set(node,originals)}
  if(language==='id'){node.nodeValue=originals;continue}
  const trimmed=originals.trim(),translated=uiTranslation(trimmed);
  if(translated===null){node.nodeValue=originals;continue}
  const start=originals.indexOf(trimmed);
  node.nodeValue=`${originals.slice(0,start)}${translated}${originals.slice(start+trimmed.length)}`;
 }
 const elements=[root,...root.querySelectorAll('*')];
 elements.forEach(element=>{
  if(element.closest?.('[data-panya-i18n-content]'))return;
  ['placeholder','title','aria-label'].forEach(attribute=>{
   if(!element.hasAttribute(attribute))return;
   let values=attributeOriginals.get(element);
   if(!values){values=new Map();attributeOriginals.set(element,values)}
   if(!values.has(attribute))values.set(attribute,element.getAttribute(attribute));
   const original=values.get(attribute);
   element.setAttribute(attribute,language==='en'?uiTranslation(original)||original:original);
  });
 });
}

function showTranslationNotice(root,language,message){
 const page=document.querySelector('#page');
 const host=page||root;
 let notice=host.querySelector?.('[data-panya-translation-notice]');
 if(!notice){
  notice=document.createElement('p');
  notice.className='notice small';
  notice.setAttribute('data-panya-translation-notice','');
  notice.setAttribute('role','status');
  host.prepend(notice);
 }
 notice.textContent=message||(
  language==='en'
   ?'Automatic translation is unavailable; the original text is shown. Try again later.'
   :'Terjemahan otomatis tidak tersedia; teks asli ditampilkan. Coba lagi nanti.'
 );
 if(cacheWarning==='read')notice.textContent+=language==='en'
  ?' The local translation cache could not be read.'
  :' Cache terjemahan lokal tidak dapat dibaca.';
 if(cacheWarning==='save')notice.textContent+=language==='en'
  ?' Translations work, but the local cache could not be saved.'
  :' Terjemahan berhasil, tetapi cache lokal tidak dapat disimpan.';
}

async function translateMarkedContent(root,language,generation){
 loadCache();
 const nodes=[...root.querySelectorAll('[data-panya-i18n-content]')];
 const pendingByKey=new Map();
 nodes.forEach(element=>{
  const original=element.dataset.panyaI18nOriginal??element.textContent;
  element.dataset.panyaI18nOriginal=original;
  const source=element.dataset.panyaI18nSource||'auto';
  if(containsJapanese(original)||(source!=='auto'&&source===language)){
   element.textContent=original;return;
  }
  const key=cacheKey(source,language,original);
  if(cache.has(key)){element.textContent=cache.get(key);return}
  element.textContent=original;
  if(!pendingByKey.has(key))pendingByKey.set(key,{key,source,target:language,value:original,elements:[]});
  pendingByKey.get(key).elements.push(element);
 });
 if(!pendingByKey.size){
  document.querySelector('[data-panya-translation-notice]')?.remove();
  return;
 }
 const groups=[];
 const bySource=new Map();
 pendingByKey.forEach(item=>{
  if(!bySource.has(item.source))bySource.set(item.source,[]);
  bySource.get(item.source).push(item);
 });
 bySource.forEach(items=>{
  let group=[],length=0;
  for(const item of items){
   const itemLength=item.value.length+1;
   if(group.length&&(group.length>=8||length+itemLength>1500)){groups.push(group);group=[];length=0}
   group.push(item);length+=itemLength;
  }
  if(group.length)groups.push(group);
 });
 try{
  for(const batch of groups){
   const source=batch[0].source;
   const values=batch.map(item=>item.value);
   const translations=await translateBatch(values,source,language);
   if(translations.length!==batch.length||translations.some(value=>!value)){
    throw new Error('Translation service returned incomplete results.');
   }
   batch.forEach((item,index)=>cache.set(item.key,translations[index]));
   saveCache();
   if(generation===localizeGeneration){
    batch.forEach((item,index)=>item.elements.forEach(element=>{
     if(element.isConnected)element.textContent=translations[index];
    }));
   }
  }
  if(generation===localizeGeneration){
   if(cacheWarning)showTranslationNotice(root,language,'');
   else document.querySelector('[data-panya-translation-notice]')?.remove();
  }
 }catch(error){
  console.error('Unable to translate built-in learning content',error);
  if(generation===localizeGeneration)showTranslationNotice(root,language);
 }
}

function localize(root=document.body){
 if(!root)return;
 const language=getLanguage(),generation=++localizeGeneration;
 applyStaticUi(root);
 clearTimeout(localizeTimer);
 localizeTimer=setTimeout(()=>translateMarkedContent(root,language,generation),250);
}

async function saveLanguage(language){
 if(!SUPPORTED_LANGUAGES.has(language))throw new Error('Unsupported language.');
 if(!user?.id)throw new Error('Sign in before changing the language.');
 const result=await db.auth.updateUser({data:{preferred_language:language}});
 if(result.error)throw new Error(result.error.message);
 if(!result.data?.user)throw new Error('The updated account was not returned.');
 user=result.data.user;
 setCurrentLanguage(language);
 render();
}

window.PanyaI18n={
 getLanguage,setCurrentLanguage,saveLanguage,localize,mark,text,translateBuiltInTexts
};
setCurrentLanguage(getLanguage());
})();
