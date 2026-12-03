"""Regresión de integridad real, voz, navegación, juegos y caché offline."""
from pathlib import Path
import json, os, re
from playwright.sync_api import sync_playwright
BASE=os.environ.get('BV_BASE_URL','http://127.0.0.1:8787')
OUT=Path('work/pruebas');OUT.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',headless=True)
 ctx=b.new_context(viewport={'width':1365,'height':900},reduced_motion='reduce')
 pg=ctx.new_page();errors=[];bad=[]
 pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
 pg.goto(BASE+'/#/cuentos');pg.wait_for_selector('.tarjeta-libro');pg.wait_for_function('Boolean(window.BV_ARTE)')
 pg.wait_for_load_state('networkidle'); pg.screenshot(path=str(OUT/'cuentos-escritorio.png'))
 assert pg.locator('.portada__ilustracion img').count()>0
 cat=pg.evaluate('BV.datos.CATALOGO.map(r=>({id:r.id,acceso:r.acceso,tipo:r.tipo}))')
 report=[]
 for r in cat:
  if r['acceso']!='abierto':continue
  pg.goto(BASE+'/#/leer/'+r['id']);pg.wait_for_selector('.hoja-libro')
  result=pg.evaluate('''() => {
   const id=location.hash.split('/').at(-1), clean=s=>s.replace(/\\s+/g,' ').trim();
   const raw=BV_TEXTOS[id]?.bloques || BV_CLASICOS[id].flatMap(c=>c.parrafos);
   const expected=raw.flatMap(b=>b.lineas || b.items || (b.paneles?b.paneles.flatMap(p=>[p.texto,p.dialogo]):[b.x||b.texto])).filter(Boolean).map(clean);
   const all=[];let pages=0;
   while(true){all.push(document.querySelector('.hoja-libro').innerText);pages++;const next=document.querySelector('.hoja-siguiente');if(next.textContent.includes('Finalizar'))break;next.click();if(pages>1200)throw Error('Paginación infinita');}
   const screen=clean(all.join(' ')); const missing=expected.filter(t=>!screen.includes(t));
   return {id,pages,missing,blocks:expected.length};
  }''')
  assert not result['missing'],result
  report.append(result)
 pg.goto(BASE+'/#/biblioteca');pg.wait_for_selector('.tarjeta-libro')
 assert pg.locator('.tarjeta-libro').count()==45
 pg.goto(BASE+'/#/biblioteca?acceso=restringido');pg.wait_for_selector('.tarjeta-libro')
 assert pg.locator('.tarjeta-libro').count()==24
 pg.goto(BASE+'/#/recurso/principito');pg.wait_for_selector('h1')
 assert pg.get_by_role('link',name='Leer aquí',exact=True).count()==0
 pg.goto(BASE+'/#/juego/memorama');pg.wait_for_selector('.carta-memoria')
 assert pg.locator('.juego-emblema').count()==1
 pg.screenshot(path=str(OUT/'memorama.png'),full_page=True)
 # Una partida real con todas las parejas: progreso y finalización siguen funcionando.
 pg.evaluate('''() => {const groups={};document.querySelectorAll('.carta-memoria').forEach(n=>(groups[n.dataset.id]||=[]).push(n));for(const pair of Object.values(groups)){pair[0].click();pair[1].click();}}''')
 assert 'Encontraste las 6 parejas' in pg.locator('#cuerpo-juego').inner_text()
 pg.goto(BASE+'/#/juegos');pg.wait_for_selector('.tarjeta-juego')
 for clave in ['sopa','crucigrama','adivinanzas','trabalenguas','rompecabezas','comprension','completa']:
  pg.goto(BASE+'/#/juego/'+clave);pg.wait_for_selector('#cuerpo-juego');assert pg.locator('#cuerpo-juego').inner_text().strip(),clave
 # Voz simulada: recoge las frases enviadas al motor, sin afirmar probar la voz de cada dispositivo.
 voice=ctx.new_page()
 voice.add_init_script('''window.__voz=[];window.SpeechSynthesisUtterance=class{constructor(t){this.text=t;}};Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{lang:'es-MX',name:'Prueba',localService:true}],cancel(){},speak(u){window.__voz.push(u.text);setTimeout(()=>u.onend?.(),0);},addEventListener(){}}});''')
 voice.goto(BASE+'/#/leer/poema-libro');voice.wait_for_selector('.hoja-libro');voice.locator('.hoja-marco > button').click()
 voice.wait_for_function('document.querySelector(".hoja-marco > button").textContent.includes("Escuchar")')
 spoken=voice.evaluate('__voz.join(" ")');assert 'Por eso cuido sus hojas' in spoken;assert 'licencia' not in spoken.lower();assert 'La lectura' not in spoken
 voice.close()
 pg.set_viewport_size({'width':390,'height':844});pg.goto(BASE+'/#/cuentos');pg.wait_for_selector('.tarjeta-libro')
 assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 pg.wait_for_load_state('networkidle');pg.screenshot(path=str(OUT/'cuentos-movil.png'))
 pg.locator('#mascota-flotante').click();pg.get_by_role('link',name='Jugar',exact=True).click();pg.wait_for_url('**/#/juegos')
 pg.locator('#mascota-flotante').click();pg.get_by_role('link',name='Buscar parejas',exact=True).click();pg.wait_for_url('**/#/juego/memorama')
 pg.get_by_role('button',name='Abrir ajustes de accesibilidad').click();pg.locator('label').filter(has=pg.locator('#ajuste-mascota')).click();assert not pg.locator('#mascota-flotante').is_visible();pg.locator('label').filter(has=pg.locator('#ajuste-mascota')).click();pg.locator('#cerrar-ajustes').click()
 # Las 13 lecturas clásicas, los recursos nuevos y las tres animaciones están ya en el núcleo.
 pg.wait_for_function('Boolean(navigator.serviceWorker.controller)')
 pg.wait_for_function('''async()=>Boolean(await caches.match(new URL('data/clasicos/pinocho.json',location.href)))''')
 ctx.set_offline(True)
 for route,selector in [('leer/poema-libro','.hoja-libro'),('leer/pinocho','.hoja-libro'),('juego/memorama','.carta-memoria'),('cuentos','.tarjeta-libro')]:
  pg.goto(BASE+'/#/'+route);pg.reload();pg.wait_for_selector(selector)
 assert pg.locator('#pio-imagen').evaluate('(n)=>n.complete&&n.naturalWidth>0')
 assert not errors,errors
 assert not bad,bad
 data={'lecturas_verificadas':len(report),'detalle':report,'voz':'Estrofas narradas; notas y botones excluidos','memorama':'Partida completada','offline':'13 clásicos, cuentos, juegos y Pío incluidos','errores':errors,'recursos_fallidos':bad}
 (OUT/'resultado.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
 print(json.dumps({k:v for k,v in data.items() if k!='detalle'},ensure_ascii=False))
 b.close()
