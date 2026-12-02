# Demo Rosazul Detalles | Florería y desayunos sorpresa

Landing demo (estática, mobile first) preparada por IGNIS para Rosazul Detalles (@rosazul_detalles_ec). **No es el sitio oficial.**

URL: https://rjaramilloestrada.github.io/rosazul-demo/

## Qué resuelve
Hoy, para enviar un detalle, el cliente recorre 14 historias destacadas y luego pregunta precio y envío por WhatsApp. Aquí elige la ocasión, el detalle, escribe la tarjeta (vista previa escrita a mano), fecha y franja, sector y dirección, y el pedido llega armado a WhatsApp 593986954737. El valor del envío lo confirma Rosazul según el sector.

## Diseño
Newsreader (títulos, itálicas) + Figtree (texto) + Caveat (tarjeta a mano) + Pinyon Script (solo logo y firma). Papel crema, rosa y azul planos ("Rosa + azul"), verde hoja de toque.

Movimiento por sección (GSAP 3.13 + ScrollTrigger + Lenis en `vendor/`, Lenis solo escritorio):
1. Cinta de temporada continua (CSS).
2. Hero: el ramo se abre en máscara circular sobre discos rosa y azul.
3. Ocasiones: carrusel que avanza con el scroll en escritorio; deslizamiento nativo con flechas en celular.
4. Más pedidos: las fotos "florecen" desde el centro, una vez.
5. Arma tu detalle: tarjeta que se escribe a mano mientras se tipea, frase sugerida por ocasión, firma anónima opcional, ficha que se llena en vivo.
6. Entregas: Guayaquil, Samborondón y Durán se iluminan en secuencia.
Con `prefers-reduced-motion` todo se ve estático y completo.

## Reglas de datos
Única fuente: `PLAN_ROSAZUL.md`, sección 1.1. Todo el contenido está en `data.json`.
- Solo el bouquet pequeño de girasoles lleva precio ($11,99, promoción). El resto: "Consulta precio".
- `temporada.fecha_limite: null` → "Fecha límite: PENDIENTE". Poner la fecha como texto (ej. "20 de diciembre") cuando la confirmen.
- Sin horarios ni costos de envío inventados.
- Fotos referenciales de Unsplash (`assets/img/CREDITOS.md`).

## Medición
`medicion.meta_pixel_id` / `medicion.ga4_id` vacíos = no se carga ningún script. Con IDs: `whatsapp_click`, `select_occasion`, `select_product`, `form_submit` (Pixel: Contact / Lead).

## Local
```bash
python3 -m http.server 8000
```

## Despliegue
`.github/workflows/pages.yml` publica en GitHub Pages con cada push a `claude-rjp/great-feynman-iih9sq`. Lleva `noindex` y `robots.txt` con `Disallow: /`.
