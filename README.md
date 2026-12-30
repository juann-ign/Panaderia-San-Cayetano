# Panadería San Cayetano · Gobernador Gregores

La versión actual de esta rama está en [web/](web/). Incluye la portada y el menú en español e inglés, horarios en hora local, indicaciones, reseñas y una lista para mostrar en el mostrador. El visitante puede elegir productos sin enviar pedidos ni registrar una cuenta.

## Desarrollo local

Con Node.js 24, desde esta rama ejecutá estos comandos.

```sh
cd web
npm ci
npm run dev
```

Abrí [la portada](http://localhost:3000/es) o [el menú](http://localhost:3000/en/menu). Para validar el proyecto usá `npm run check`. Para preparar el sitio estático usá `npm run build:pages`.

[Guía de contenido, pruebas y publicación](web/README.md) · [Catálogo](web/lib/menu.json)

La raíz conserva los archivos HTML, CSS, JavaScript y PHP del sitio anterior. Publicá únicamente el contenido de `web/out/` para la versión estática.

<details>
<summary>Documentación histórica del sitio anterior</summary>

## 📖 Descripción

Sitio web institucional y de presentación para **Panadería San Cayetano**, negocio familiar fundado en 2002 en el corazón geográfico de la Patagonia argentina. El sitio comunica la identidad del local, muestra su catálogo de productos artesanales y facilita el contacto con clientes tanto locales como turistas de paso hacia El Calafate.

Primer proyecto web desarrollado completamente de forma **end-to-end**: desde el diseño visual hasta el deploy en producción, incluyendo dominio personalizado, compresión de assets y configuración del servidor.

---

## ✨ Funcionalidades

- **Navegación fija con menú responsive** — drawer lateral animado en mobile con manejo de foco accesible y trap de teclado (Tab / Shift+Tab / Escape)
- **Hero section** con llamadas a la acción y responsive por breakpoints
- **Sección "Nosotros"** con tarjetas animadas mediante `animation-timeline: view()` (Scroll-Driven Animations, nativa CSS)
- **Catálogo de productos** en grilla CSS adaptable (3 → 2 → 1 columnas)
- **Carrusel de reseñas** con Swiper.js: loop, paginación dinámica y navegación por botones
- **Galería fotográfica** con efecto zoom en hover
- **Mapa interactivo** embebido de Google Maps con la ubicación real del local
- **Formulario de contacto** con validación en cliente y envío por PHP (`mail()`) con cabeceras anti-spam
- **Footer** con redes sociales y links legales

---

## 🛠️ Stack Tecnológico

| Categoría | Tecnología | Detalle |
|---|---|---|
| Estructura | **HTML5** | Semántica, ARIA roles, Open Graph |
| Estilos | **CSS3** | Custom Properties, Grid, Flexbox, Scroll-Driven Animations |
| Lógica | **Vanilla JavaScript** | DOM, eventos, accesibilidad del menú mobile |
| Backend | **PHP** | Procesamiento y envío del formulario de contacto |
| Librería JS | **Swiper.js** | Carrusel de testimonios (self-hosted, sin CDN) |
| Tipografías | **Poppins + Miniver** | Self-hosted en `.woff2`, con `font-display: swap` |
| Iconografía | **Font Awesome 7** | Self-hosted (Brands, Regular, Solid) |
| Servidor | **Apache / Hostinger** | `.htaccess` con cache, GZIP y Brotli |

> Todas las dependencias (Swiper, Font Awesome, fuentes) están **self-hosted**. El sitio no realiza ninguna petición a CDNs externos, lo que mejora la privacidad y la velocidad de carga.

---

## ⚡ Performance y Optimización

### Carga de recursos
- **`<link rel="preload">`** para las 4 variantes de Poppins y Miniver — evita FOUT (Flash of Unstyled Text)
- **`font-display: swap`** en todos los `@font-face` — el texto es visible de inmediato mientras cargan las fuentes
- **`fetchpriority="high"`** en la imagen hero (LCP) — el navegador la prioriza antes que otros recursos
- **`loading="lazy"`** en todas las imágenes fuera del viewport inicial

### Imágenes
- Servidas con elemento `<picture>` + `<source>` para distintos breakpoints
- Formatos modernos: `.webp` y `.avif` donde corresponde
- Versiones redimensionadas (`-small`, `-medium`, `-xs`) para evitar cargar imágenes sobredimensionadas en mobile

### Servidor (`/.htaccess`)
```apache
# Cache de 1 año para assets estáticos
Header set Cache-Control "public, max-age=31536000, immutable"

# Compresión GZIP para HTML, CSS, JS y fuentes
AddOutputFilterByType DEFLATE text/html text/css application/javascript font/woff2

# Brotli (cuando está disponible en el servidor)
AddOutputFilterByType BROTLI_COMPRESS text/html text/css application/javascript
```

---

## ♿ Accesibilidad

El menú de navegación mobile implementa un **focus trap completo** siguiendo las pautas WCAG 2.1:

- Al abrir el menú, el foco se mueve automáticamente al botón de cierre
- Tab y Shift+Tab ciclan únicamente dentro del menú mientras está abierto
- Escape cierra el menú y devuelve el foco al botón de apertura
- `aria-expanded`, `aria-controls` y `aria-label` actualizados dinámicamente
- `aria-hidden` en el nav cuando está cerrado para lectores de pantalla

```js
// Ejemplo: detección de elementos enfocables en el nav
const FOCUSABLE_SELECTORS = 
  'a[href], input:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function trapFocus(e) {
  if (e.key === 'Escape') { closeMenu(); return; }
  if (e.key === 'Tab') {
    // ciclar entre primer y último elemento enfocable
  }
}
```

---

## 🎨 Sistema de Diseño (CSS Custom Properties)

```css
:root {
  /* Paleta */
  --primary-color:    #3b141c;   /* bordó oscuro — identidad de marca */
  --secondary-color:  #f3961c;   /* naranja cálido — acento principal */
  --light-pink-color: #faf4f5;   /* fondo secciones claras */
  --dark-color:       #252525;   /* fondo menú y footer */

  /* Tipografía escalada */
  --font-size-s:   0.9rem;
  --font-size-n:   1rem;
  --font-size-m:   1.12rem;
  --font-size-l:   1.5rem;
  --font-size-xl:  2em;
  --font-size-xxl: 2.3rem;

  /* Layout */
  --site-max-width: 1300px;
}
```

---

## 📐 Responsive Design

El sitio tiene **tres breakpoints** bien definidos:

| Breakpoint | Cambios principales |
|---|---|
| `≤ 1024px` | Ajuste de padding en navbar, desactiva parallax en location |
| `≤ 900px` | Menú mobile activado, hero en columna, grilla de menú 2 columnas |
| `≤ 640px` | Grilla de menú 1 columna, galería en columna, footer apilado |

---

## 📂 Estructura del proyecto

```
panaderia-san-cayetano/
│
├── index.html              # Estructura principal del sitio
├── style.css               # Estilos globales y responsive
├── fonts.css               # @font-face y clases de Font Awesome (self-hosted)
├── scripts.js              # Lógica del menú mobile + Swiper + validación form
├── send.php                # Endpoint PHP para envío del formulario de contacto
├── .htaccess               # Cache, GZIP y Brotli para Apache
│
├── images/                 # Assets de imagen optimizados
│   ├── *.jpg / *.png       # Versiones full y responsive (-small, -medium, -xs)
│   ├── *.webp / *.avif     # Formatos modernos para mejor compresión
│   └── San-Cayetano.ico    # Favicon
│
├── fonts/
│   └── fonts-woff2/        # Poppins (Regular, Medium, SemiBold, Bold, Italic) + Miniver
│
├── font-awesome/
│   └── webfonts/           # fa-brands-400, fa-regular-400, fa-solid-900 (.woff2)
│
└── swiper/
    ├── swiper-bundle.min.css
    └── swiper-bundle.min.js
```

---

</details>

## 👤 Autor

**Juan Ignacio Atencio**
Estudiante de Ingeniería en Sistemas de Información — UTN FRLP

[![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/juann-ign)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/juan-atencio)

---

## 📄 Licencia

Este proyecto fue desarrollado con fines educativos y profesionales para un cliente real.
© 2025 Panadería San Cayetano. Todos los derechos reservados.
