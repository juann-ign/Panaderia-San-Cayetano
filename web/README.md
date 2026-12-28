# Panadería San Cayetano · Web v2

Aplicación mobile first en Next.js, React, TypeScript y Tailwind CSS.
La web original sigue en la raíz del repositorio. Ejecutá npm dentro de `web/`.

## Primera vez

Con Git y Node.js 24 LTS instalados, desde la raíz del clon y con el árbol de trabajo limpio:

```sh
git fetch origin
git switch feat/web-v2
git pull --ff-only
cd web
npm ci
npm run dev
```

Abrí [la portada en inglés](http://localhost:3000/en) o [en español](http://localhost:3000/es). El menú está en [inglés](http://localhost:3000/en/menu) y [español](http://localhost:3000/es/menu). La raíz redirige a inglés. No hacen falta claves, archivos de entorno ni base de datos.

Para probarlo en un celular de la misma red de confianza, usá la dirección de red que muestra Next al iniciar el servidor. En el teléfono, localhost apunta al propio teléfono.

## Cambios de contenido

- En `lib/galleries.ts`, ordená las fotos de portada (`hero`) y del álbum familiar (`story`). Subí copias WebP a `public/gallery/` y actualizá la ruta, el encuadre `focus` (horizontal y vertical), el texto alternativo en inglés y español y los epígrafes del álbum. Solo la primera foto de portada se precarga. Para las nuevas tomas conviene dejar aire a la derecha en portada, donde aparece el título en escritorio. Comprobá el recorte en ambas vistas.
- En `lib/menu.json`, mantené el identificador de cada producto al editarlo. Lo usan los favoritos y los enlaces desde el inicio. Cada ficha lleva nombre en español, descripciones en ambos idiomas, categoría y una lista de fotos. Las categorías están en `lib/site.ts`.
- Para agregar la foto del pan dulce guardá una copia web optimizada en `public/menu/pan-dulce.webp` y cambiá el campo de esa ficha a `"photos": ["pan-dulce"]`. Para productos sin foto dejá `[]`. Mantené los originales fuera del repositorio público. Las variantes de la galería tienen etiquetas bilingües en `lib/selection.ts`.
- Usá una foto de 1440 × 1200 px por variedad. El nombre del archivo puede ser la clave de la variedad o llevar el identificador del producto como prefijo, por ejemplo `alfajor-grande-maicena.webp`. Para sumar la tarta con chocolate negro, agregá `dulce-negro.webp` y dejá `"photos": ["dulce-blanco", "dulce-negro"]`. La exportación estática genera miniaturas de 720 px en `out/menu/thumbs/`.
- En `lib/hours.ts` se definen los horarios de la panadería y la cafetería en la zona horaria de Santa Cruz. Los feriados siguen el horario semanal. Actualizá las pruebas de límite si cambia la apertura o el cierre.
- En `lib/site.ts` están la ubicación y los enlaces de Google. Si cambia el enlace de reseñas, regenerá también `public/review.svg` y cotejá el destino en un teléfono antes de imprimirlo.

## Guardados y mostrador

En el [menú en inglés](http://localhost:3000/en/menu), abrí Alfajor chico y guardá dos variedades desde sus fotos. Entrá en Saved, ajustá cantidades, elegí Take away y tocá Show in Spanish. Usá Edit list para volver y modificá una cantidad. Recargá y comprobá que se conserve. Alterná ES y EN desde una foto y probá volver con el navegador.

La selección queda en el navegador del visitante. Se recuperan los marcadores de la versión anterior. Si el navegador bloquea el almacenamiento, se avisa que la selección es temporal. La lista sirve para mostrarla en persona, sin precios ni envío de pedidos. Los enlaces de las fichas solo conservan la categoría, el producto, la foto y la vista.

Las variedades, los tamaños y los productos cuya cantidad se acuerda en el mostrador se mantienen en `lib/selection.ts`. Revisá esos datos junto con la carta cuando cambie la oferta. Para guardar dos tamaños del mismo jugo, elegí primero un tamaño y tocá Add another option.

## Trabajo en equipo

Antes de una sesión sincronizá la rama con `git pull --ff-only`. Si tenés cambios locales, revisalos y guardalos antes de cambiar de rama. Coordiná los cambios entre Work y VS Code por commit. Para tareas simultáneas usá ramas diferentes.

```sh
npm run check
```

Este comando ejecuta los tests del catálogo, la lista, la navegación, las galerías y los horarios, comprueba TypeScript y compila para producción. Para probar esa compilación usá `npm start`.

La integración a `develop` queda para revisión. Antes de publicar, configurá el hosting con raíz `web/` y soporte de Next.js, probá los enlaces externos y revisá los contenidos con la panadería. Probá el desplazamiento lateral en ambas galerías, las flechas del teclado, el scroll vertical desde una foto y la preferencia de reducir movimiento. Las fotos de los demás productos y el eventual video se incorporan por separado.

## Vista previa estática

En Bash ejecutá `SC_STATIC_PREVIEW=1 npm run build` dentro de `web/`. El resultado en `out/` tiene las rutas `/en/` y `/es/` con sus menús. El alojamiento estático debe redirigir la raíz a `/en/`. La compilación normal de Next.js mantiene su propia redirección y la optimización de imágenes.
