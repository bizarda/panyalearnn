const PANYALEARN_THEMES={malam:'🌙 Malam',sakura:'🌸 Sakura',laut:'🌊 Laut',pantai:'🏖️ Pantai',alam:'🌿 Alam',nightcity:'🌃 Night City'};

function setPanyalearnTheme(name){
 if(!Object.prototype.hasOwnProperty.call(PANYALEARN_THEMES,name))return false;
 document.documentElement.dataset.theme=name;
 try{localStorage.setItem('tema',name)}catch(e){}
 return true;
}

(()=>{
 // Muat tema.css sendiri, jadi tidak perlu baris <link> di index.html.
 const link=document.createElement('link');
 link.rel='stylesheet';
 link.href='panyalearn%20data/tema.css?v=14';
 document.head.appendChild(link);
 let saved='malam';
 try{saved=localStorage.getItem('tema')||saved}catch(e){}
 if(!Object.prototype.hasOwnProperty.call(PANYALEARN_THEMES,saved))saved='malam';
 setPanyalearnTheme(saved);
})();
/* HP: pindahkan menu ke paling atas */
if(matchMedia('(max-width:600px)').matches){
 const menu=document.querySelector('.nav'),atas=document.querySelector('.top');
 if(menu&&atas)atas.before(menu);
}