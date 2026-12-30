function adminPage(){
 return `<div class="panel">
 <h2 class="title">Panel Admin</h2>
 <p class="muted">Kelola konten pembelajaran.</p>
 <div class="grid">
 <button id="newCategory">+ Kategori</button>
 <button id="newLesson">+ Pelajaran</button>
 <button id="newWord">+ Kosakata</button>
 <button id="newGrammar">+ Tata bahasa</button>
 <button id="newQuiz">+ Kuis</button>
 </div>
 <h3>Pengaturan aplikasi</h3>
 <p class="small muted">Tabel app_settings hanya dapat dikelola admin melalui kebijakan SQL.</p>
 </div>`;
}

function bindAdmin(){
 ['newCategory','newLesson','newWord','newGrammar','newQuiz'].forEach(id=>{
  if($(id))$(id).onclick=()=>({
   newCategory:categoryForm,newLesson:lessonForm,newWord:wordForm,
   newGrammar:grammarForm,newQuiz:quizForm
  })[id]();
 });

}
