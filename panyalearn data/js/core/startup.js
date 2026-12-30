/* Session restore and Supabase auth-state listener.
   Classic script: loaded in order from index.html to preserve shared app state. */

(async()=>{
 let s=await db.auth.getSession();
 if(s.data.session)await boot(s.data.session.user);
 else $('authView').classList.remove('hidden');

 db.auth.onAuthStateChange((event,session)=>{
  if(event==='SIGNED_OUT'){
   user=null;profile=null;
   $('appView').classList.add('hidden');
   $('authView').classList.remove('hidden');
  }else if(session&&!user)setTimeout(()=>boot(session.user));
 });
})();
