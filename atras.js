// En la app de Android el botón «atrás» lo lleva la página: desde aquí vuelve al juego.
window.__atras=()=>location.replace('./');
// En el navegador no se juega: el enlace de arriba lleva a la portada.
try{if(!/RebufoApp\//.test(navigator.userAgent)&&!localStorage.getItem('rebufo.pase')){const a=document.querySelector('.top a');if(a)a.textContent='Inicio'}}catch(e){}
