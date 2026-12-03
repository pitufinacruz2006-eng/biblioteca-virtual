/* Pío: animación prerenderizada, rutas locales y movimiento accesible. Sin servicios externos. */
(function () {
  'use strict';
  function iniciar() {
    const b=document.getElementById('mascota-flotante'), p=document.getElementById('burbuja-mascota'), img=document.getElementById('pio-imagen');
    if(!b||!p||!img)return;
    const reducido=matchMedia('(prefers-reduced-motion: reduce)');
    const opcion=document.getElementById('ajuste-mascota');
    let visible=true, pos=null, drag=null, movido=false, cancelarClick=false, timer, gestoTimer, ultimoAnimo=0;
    const leer=(k)=>{try{return localStorage.getItem(k);}catch(e){return null;}};
    const guardar=(k,v)=>{try{localStorage.setItem(k,v);}catch(e){}};
    visible=leer('bv:pio-visible')!=='0'; opcion.checked=visible;
    const quieto=()=>reducido.matches||document.body.classList.contains('sin-movimiento')||document.hidden;
    function imagen(gesto='reposo') {img.src=`assets/img/pio-${quieto()?'quieto':gesto}.webp`;}
    function cerrar(){clearTimeout(timer);p.hidden=true;b.setAttribute('aria-expanded','false');}
    function limites(){return {w:b.offsetWidth||88,h:b.offsetHeight||100,m:innerWidth<=900&&!document.body.classList.contains('lector-paginado')?100:12};}
    function colocar(x,y){const {w,h,m}=limites();pos=[Math.max(6,Math.min(innerWidth-w-6,x)),Math.max(6,Math.min(innerHeight-h-m,y))];b.style.setProperty('left',pos[0]+'px','important');b.style.setProperty('top',pos[1]+'px','important');b.style.setProperty('right','auto','important');b.style.setProperty('bottom','auto','important');colocarPanel();}
    function colocarPanel(){if(p.hidden)return;const r=b.getBoundingClientRect(),w=Math.min(300,innerWidth-24),h=p.offsetHeight||190; p.style.width=w+'px';p.style.left=Math.max(12,Math.min(innerWidth-w-12,r.right-w))+'px';p.style.top=Math.max(12,Math.min(innerHeight-h-12,r.top>h+20?r.top-h-8:r.bottom+8))+'px';p.style.right='auto';p.style.bottom='auto';}
    function consejo(titulo,texto,acciones=[],auto=false){if(!visible||document.hidden||document.querySelector('dialog[open]'))return;cerrar();document.getElementById('burbuja-titulo').textContent=titulo;document.getElementById('burbuja-texto').textContent=texto;const zona=document.getElementById('burbuja-acciones');zona.replaceChildren();for(const [txt,ruta]of acciones){const a=document.createElement('a');a.className='boton boton--primario boton--pequeno';a.textContent=txt;a.href=ruta;a.addEventListener('click',cerrar);zona.append(a);}p.hidden=false;b.setAttribute('aria-expanded','true');colocarPanel();imagen('saludo');clearTimeout(gestoTimer);gestoTimer=setTimeout(()=>imagen(),1800);if(auto)timer=setTimeout(cerrar,6500);}
    function contextual(){const ruta=location.hash;if(ruta.startsWith('#/juego/'))consejo('¡Tú puedes!','Observa con calma. Si te equivocas, prueba otra vez: aquí venimos a aprender.');else if(ruta.startsWith('#/leer/'))consejo('A tu ritmo','Puedes escuchar la lectura, cambiar el tamaño de letra y continuar otro día.');else if(ruta.startsWith('#/juegos'))consejo('¿Jugamos?','Unas parejas para entrenar la memoria o un reto para descubrir palabras.',[['Buscar parejas','#/juego/memorama'],['Sopa de letras','#/juego/sopa']]);else consejo('¡Hola! Soy Pío','¿Qué te gustaría hacer? Tú eliges y yo te acompaño.',[['Leer un cuento','#/cuentos'],['Jugar','#/juegos']]);}
    b.addEventListener('pointerdown',e=>{if(e.button!==0)return;const r=b.getBoundingClientRect();drag={x:e.clientX,y:e.clientY,l:r.left,t:r.top};movido=false;b.setPointerCapture(e.pointerId);});
    b.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>7)movido=true;if(movido)colocar(drag.l+dx,drag.t+dy);});
    function soltar(){if(movido){cancelarClick=true;guardar('bv:pio-pos',JSON.stringify(pos));setTimeout(()=>cancelarClick=false,300);}drag=null;}
    b.addEventListener('pointerup',soltar);b.addEventListener('pointercancel',soltar);
    b.addEventListener('click',e=>{if(cancelarClick){e.preventDefault();return;}if(!p.hidden)cerrar();else contextual();});
    b.addEventListener('keydown',e=>{if(!e.altKey||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const r=b.getBoundingClientRect();colocar(r.left+(e.key==='ArrowRight'?20:e.key==='ArrowLeft'?-20:0),r.top+(e.key==='ArrowDown'?20:e.key==='ArrowUp'?-20:0));guardar('bv:pio-pos',JSON.stringify(pos));});
    document.getElementById('cerrar-burbuja').addEventListener('click',()=>{cerrar();b.focus();});
    opcion.addEventListener('change',()=>{visible=opcion.checked;guardar('bv:pio-visible',visible?'1':'0');b.hidden=!visible;cerrar();});
    document.getElementById('pio-restablecer').addEventListener('click',()=>{pos=null;guardar('bv:pio-pos','null');b.removeAttribute('style');cerrar();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')cerrar();});
    document.addEventListener('bv:ruta',()=>{cerrar();imagen();if(pos)requestAnimationFrame(()=>colocar(...pos));});
    document.addEventListener('bv:reto',e=>{if(quieto()||Date.now()-ultimoAnimo<25000)return;ultimoAnimo=Date.now();if(e.detail?.final){imagen('celebrar');gestoTimer=setTimeout(()=>imagen(),1800);}else consejo('Una pareja más','¡Bien observado! Sigue buscando con calma.',[],true);});
    window.addEventListener('resize',()=>{if(pos)colocar(...pos);else colocarPanel();});
    document.addEventListener('visibilitychange',()=>{imagen();if(document.hidden)cerrar();});
    reducido.addEventListener('change',()=>imagen());
    new MutationObserver(()=>imagen()).observe(document.body,{attributes:true,attributeFilter:['class']});
    b.hidden=!visible;imagen();try{const v=JSON.parse(leer('bv:pio-pos'));if(Array.isArray(v)&&v.length===2&&v.every(Number.isFinite))colocar(...v);}catch(e){}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();
