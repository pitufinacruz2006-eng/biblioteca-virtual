/* Biblioteca Virtual · Service Worker (caché local, sin rastreo) */
const VERSION = "bv-v9-editorial-pio";
const NUCLEO = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/adaptable.css?v=9",
  "./css/base.css?v=9",
  "./css/editorial.css?v=9",
  "./css/juegos.css?v=9",
  "./css/lector.css?v=9",
  "./css/paginas.css?v=9",
  "./js/app.js?v=9",
  "./js/componentes.js?v=9",
  "./js/contenido.js?v=9",
  "./js/juegos.js?v=9",
  "./js/lector.js?v=9",
  "./js/nucleo.js?v=9",
  "./js/pdf-local.js?v=9",
  "./js/pio.js?v=9",
  "./js/secciones.js?v=9",
  "./js/texto-voz.js?v=9",
  "./data/arte-editorial.js?v=9",
  "./data/catalogo.js?v=9",
  "./data/clasicos/alicia.json",
  "./data/clasicos/barba-azul.json",
  "./data/clasicos/bella-bestia.json",
  "./data/clasicos/blancanieves.json",
  "./data/clasicos/camisa.json",
  "./data/clasicos/caperucita.json",
  "./data/clasicos/durmiente.json",
  "./data/clasicos/espejo.json",
  "./data/clasicos/habichuelas.json",
  "./data/clasicos/margarita.json",
  "./data/clasicos/pinocho.json",
  "./data/clasicos/pulgarcito.json",
  "./data/clasicos/ruisenor.json",
  "./data/fuentes.json",
  "./data/generos.js?v=9",
  "./data/ilustraciones.js?v=9",
  "./data/juegos.js?v=9",
  "./data/logros.js?v=9",
  "./data/textos.js?v=9",
  "./assets/arte/adivinanzas-50.svg",
  "./assets/arte/alicia.svg",
  "./assets/arte/barba-azul.svg",
  "./assets/arte/bella-bestia.svg",
  "./assets/arte/blancanieves.svg",
  "./assets/arte/camisa.svg",
  "./assets/arte/caperucita.svg",
  "./assets/arte/chistes-cortos.svg",
  "./assets/arte/colmos-inicial.svg",
  "./assets/arte/colmos-villegas.svg",
  "./assets/arte/cuentos-mundo.svg",
  "./assets/arte/de-dioses.svg",
  "./assets/arte/durmiente.svg",
  "./assets/arte/espejo.svg",
  "./assets/arte/fabulas-ciro.svg",
  "./assets/arte/fichas-trabalenguas.svg",
  "./assets/arte/habichuelas.svg",
  "./assets/arte/hubo-vez.svg",
  "./assets/arte/leyendas-amazonia.svg",
  "./assets/arte/leyendas-ecuador.svg",
  "./assets/arte/leyendas-guatemala.svg",
  "./assets/arte/leyendas-urbanas.svg",
  "./assets/arte/margarita.svg",
  "./assets/arte/me-parto-risa.svg",
  "./assets/arte/mitos-mexico.svg",
  "./assets/arte/pack-adivinanzas.svg",
  "./assets/arte/pinocho.svg",
  "./assets/arte/poemario-cassi.svg",
  "./assets/arte/poesia-chicos-grandes.svg",
  "./assets/arte/poesia-con-ninos.svg",
  "./assets/arte/poesia-ninos.svg",
  "./assets/arte/principito.svg",
  "./assets/arte/pulgarcito.svg",
  "./assets/arte/ruisenor.svg",
  "./assets/arte/silbon.svg",
  "./assets/arte/trabalenguas-150.svg",
  "./assets/arte/trabalenguas-asun.svg",
  "./assets/fuentes/baloo-2-latin.woff2",
  "./assets/fuentes/google-fonts.css",
  "./assets/fuentes/nunito-latin.woff2",
  "./assets/arte/archivo-futuro.webp",
  "./assets/arte/cigarra-hormiga.webp",
  "./assets/arte/ciudad-memoria.webp",
  "./assets/arte/colibri.webp",
  "./assets/arte/comic-draco.webp",
  "./assets/arte/dragon-pompas.webp",
  "./assets/arte/estacion-orbita.webp",
  "./assets/arte/gatito-colores.webp",
  "./assets/arte/huerto-escuela.webp",
  "./assets/arte/isla-energia.webp",
  "./assets/arte/jardin-numeros.webp",
  "./assets/arte/leon-raton.webp",
  "./assets/arte/leyenda-llorona.webp",
  "./assets/arte/leyenda-silbon.webp",
  "./assets/arte/luciernagas.webp",
  "./assets/arte/luna-papel.webp",
  "./assets/arte/mapa-rio.webp",
  "./assets/arte/misterio-biblioteca.webp",
  "./assets/arte/mito-maiz.webp",
  "./assets/arte/nube.webp",
  "./assets/arte/pio-luna.webp",
  "./assets/arte/poema-estrella.webp",
  "./assets/arte/poema-libro.webp",
  "./assets/arte/poema-lluvia.webp",
  "./assets/arte/puente-papel.webp",
  "./assets/arte/robot-jardin.webp",
  "./assets/arte/semilla-valiente.webp",
  "./assets/arte/teatro-asamblea.webp",
  "./assets/arte/tortuga-liebre.webp",
  "./assets/arte/tortuga-puente.webp",
  "./assets/arte/tren-numeros.webp",
  "./assets/arte/zorro-uvas.webp",
  "./assets/img/icono-192.png",
  "./assets/img/icono-512.png",
  "./assets/img/icono-biblioteca.svg",
  "./assets/img/og-biblioteca.png",
  "./assets/img/pio-celebrar.webp",
  "./assets/img/pio-quieto.webp",
  "./assets/img/pio-reposo.webp",
  "./assets/img/pio-saludo.webp",
  "./assets/portadas/alicia.webp",
  "./assets/portadas/barba-azul.webp",
  "./assets/portadas/bella-bestia.webp",
  "./assets/portadas/blancanieves.webp",
  "./assets/portadas/camisa.webp",
  "./assets/portadas/caperucita.webp",
  "./assets/portadas/durmiente.webp",
  "./assets/portadas/espejo.webp",
  "./assets/portadas/habichuelas.webp",
  "./assets/portadas/margarita.webp",
  "./assets/portadas/pinocho.webp",
  "./assets/portadas/pulgarcito.webp",
  "./assets/portadas/ruisenor.webp",
  "./assets/svg/escena-bosque.svg",
  "./assets/svg/escena-castillo.svg",
  "./assets/svg/escena-mar.svg",
  "./assets/svg/hero-biblioteca.svg",
  "./assets/svg/iconos.svg",
  "./assets/svg/ilu-biblioteca-noche.svg",
  "./assets/svg/ilu-bosque-cuento.svg",
  "./assets/svg/ilu-castillo-magico.svg",
  "./assets/svg/ilu-conejo.svg",
  "./assets/svg/ilu-dragon.svg",
  "./assets/svg/ilu-espejo.svg",
  "./assets/svg/ilu-estrellas.svg",
  "./assets/svg/ilu-fabula.svg",
  "./assets/svg/ilu-jardin.svg",
  "./assets/svg/ilu-luna.svg",
  "./assets/svg/ilu-maiz.svg",
  "./assets/svg/ilu-mar.svg",
  "./assets/svg/ilu-marioneta.svg",
  "./assets/svg/ilu-nube.svg",
  "./assets/svg/lucide-sprite.svg",
  "./assets/svg/mascota-draco.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(NUCLEO)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((claves) => Promise.all(claves.filter((c) => c.startsWith("bv-v") && c !== VERSION).map((c) => caches.delete(c))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;

  if (req.mode === "navigate") {
    event.respondWith(fetch(req).then((res) => {
      if (!res.ok) throw new Error("Navigation failed");
      return res;
    }).catch(() => caches.match("./index.html")));
    return;
  }

  event.respondWith(
    caches.match(req).then((guardado) => {
      if (guardado) return guardado;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const copia = res.clone();
          caches.open(VERSION).then((cache) => cache.put(req, copia));
        }
        return res;
      });
    })
  );
});
