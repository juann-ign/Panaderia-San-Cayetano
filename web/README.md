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

Abrí [la portada en inglés](http://localhost:3000/en) o [en español](http://localhost:3000/es). La carta de salón está en [inglés](http://localhost:3000/en/menu) y [español](http://localhost:3000/es/menu). La raíz redirige a español. No hacen falta claves, archivos de entorno ni base de datos.

Para probarlo en un celular de la misma red de confianza, usá la dirección de red que muestra Next al iniciar el servidor. En el teléfono, localhost apunta al propio teléfono.

## Cambios de contenido

- En `lib/galleries.ts`, ordená las fotos de portada (`hero`) y del álbum familiar (`story`). Subí copias WebP a `public/gallery/` y actualizá la ruta, el encuadre `focus` (horizontal y vertical), el texto alternativo en inglés y español y los epígrafes del álbum. Solo la primera foto de portada se precarga. Para las nuevas tomas conviene dejar aire a la derecha en portada, donde aparece el título en escritorio. Comprobá el recorte en ambas vistas.
- El QR de las mesas apunta a `/es/menu/`. Conservá esa dirección. Los precios en pesos enteros y las descripciones de la carta salen de `lib/salon.json`. Usá `prices: []` para Consultar y los valores chico y grande en ese orden para el café para llevar. Los cambios en Drive requieren actualizar este archivo y volver a desplegar.
- Las fotos y los favoritos están en `/es/catalogo/` y `/en/catalogo/`. Los enlaces anteriores al menú con filtros, productos o guardados se abren en el catálogo.
- En `lib/menu.json`, mantené el identificador de cada producto al editarlo. Lo usan los favoritos y los enlaces desde el inicio. Cada ficha lleva nombre en español, descripciones en ambos idiomas, categoría y una lista de fotos. Las categorías están en `lib/site.ts`.
- Para cambiar el orden de la web editá `lib/menu-order.ts`. `highlights` define los primeros pares de Todo y `picks` los destacados de cada categoría. Los demás mantienen su orden dentro de la categoría. Esto no cambia los códigos ni el orden de exportación.
- Cada ficha tiene al menos una imagen. Las que comienzan con `ref-` son ilustraciones temporales generadas con IA. Si hay imágenes ilustrativas en los resultados, se muestra una sola aclaración al pie del menú en el idioma elegido. El catálogo indica su origen en `origen_foto` y la guía privada sigue marcándolas como pendientes.
- Para reemplazar una referencia guardá la copia web optimizada con un nombre nuevo, por ejemplo `public/menu/pan-dulce.webp`. En `lib/menu.json` cambiá `"photos": ["ref-pan-dulce"]` por `"photos": ["pan-dulce"]`. Quitá del repositorio la ilustración que dejó de usarse. Mantené los originales fuera del repositorio público. Las variantes de la galería tienen etiquetas bilingües en `lib/selection.ts`.
- Usá una foto de 1440 × 1200 px por variedad. El nombre del archivo puede ser la clave de la variedad o llevar el identificador del producto como prefijo, por ejemplo `alfajor-grande-maicena.webp`. Para sumar la tarta con chocolate negro, agregá `dulce-negro.webp` y dejá `"photos": ["dulce-blanco", "dulce-negro"]`. La exportación estática genera miniaturas de 720 px en `out/menu/thumbs/`.
- En `lib/hours.ts` se definen los horarios de la panadería y la cafetería en la zona horaria de Santa Cruz. Los feriados siguen el horario semanal. Actualizá las pruebas de límite si cambia la apertura o el cierre.
- En `lib/site.ts` están la ubicación y los enlaces de Google. Si cambia el enlace de reseñas, regenerá también `public/review.svg` y cotejá el destino en un teléfono antes de imprimirlo.

## Guardados y mostrador

En el menú, el botón al lado de Guardados alterna entre cuadrícula y lista compacta. Probá `/es/menu?category=lunch&layout=list` y cambiá de idioma con una ficha abierta. Si una búsqueda solo tiene resultados en otra categoría, podés verlos sin volver a escribir.

En el [catálogo en inglés](http://localhost:3000/en/catalogo), abrí Alfajor chico y guardá dos variedades desde sus fotos. Entrá en Saved, ajustá cantidades, elegí Take away y tocá Show in Spanish. Usá Edit list para volver y modificá una cantidad. Recargá y comprobá que se conserve. Alterná ES y EN desde una foto y probá volver con el navegador.

La selección queda en el navegador del visitante. Se recuperan los marcadores de la versión anterior. Si el navegador bloquea el almacenamiento, se avisa que la selección es temporal. La lista sirve para mostrarla en persona, sin precios ni envío de pedidos. Los enlaces de las fichas solo conservan la categoría, el producto, la foto y la vista.

Las variedades, los tamaños y los productos cuya cantidad se acuerda en el mostrador se mantienen en `lib/selection.ts`. Revisá esos datos junto con la carta cuando cambie la oferta. Para guardar medialunas dulces y saladas, elegí primero una variedad y tocá Otra opción.

## Catálogo para ventas y control de fotos

Desde `web/` con Node 22.18 o posterior, usá estos comandos en Bash. La exportación vuelve a leer el menú y sus opciones.

```sh
node scripts/catalog.mjs > San-Cayetano-Catalogo.csv
npm run fotos
```

El CSV usa UTF-8 con BOM y separador de punto y coma. En Excel importá las columnas como texto. Hay una fila por variante o una por producto simple. Conservá `codigo` como referencia externa estable al importar o actualizar el catálogo. `foto_web` indica la imagen que se muestra en la lista de guardados y puede ser una imagen general del producto. El listado de fotos separa fichas sin imagen de variedades sin cobertura.

Antes de registrar ventas, definí en el sistema interno las unidades de venta, precios vigentes y costos. Guardá el precio aplicado en cada línea del ticket para conservar los importes históricos al modificar la lista. Mantené los datos comerciales fuera de este repositorio público.

Para preparar la lista de tomas en una vista previa privada, después de compilar el sitio estático, ejecutá `mkdir -p out/fotos && node scripts/catalog.mjs --sesion > out/fotos/index.html`. La lista se arma con las fotos pendientes y guarda las marcas solo en el navegador. El sitio de clientes se compila sin esta página.

## Trabajo en equipo

Antes de una sesión sincronizá la rama con `git pull --ff-only`. Si tenés cambios locales, revisalos y guardalos antes de cambiar de rama. Coordiná los cambios entre Work y VS Code por commit. Para tareas simultáneas usá ramas diferentes.

```sh
npm run check
```

Este comando ejecuta los tests del catálogo, la lista, la navegación, las galerías y los horarios, comprueba TypeScript y compila para producción. Para probar esa compilación usá `npm start`.

La integración a `develop` queda para revisión. Antes de publicar, configurá el hosting con raíz `web/` y soporte de Next.js, probá los enlaces externos y revisá los contenidos con la panadería. Probá el desplazamiento lateral en ambas galerías, las flechas del teclado, el scroll vertical desde una foto y la preferencia de reducir movimiento. Las fotos de los demás productos y el eventual video se incorporan por separado.

## Vista previa estática

En Bash ejecutá `SC_STATIC_PREVIEW=1 npm run build` dentro de `web/`. El resultado en `out/` tiene las rutas `/en/` y `/es/` con sus menús y un índice que redirige a español. La compilación normal de Next.js mantiene su propia redirección y la optimización de imágenes.

## Dominio público

Dejá `SITE_URL` sin definir en las vistas previas. Las páginas llevan `noindex` y se desactiva el rastreo. Esto no sustituye los controles de acceso privados. Solo en producción, configurá `SITE_URL` antes de compilar con el origen HTTPS definitivo sin ruta, parámetros ni fragmentos. Comprobá que `/robots.txt` apunte a `/sitemap.xml`, que el mapa incluya las seis páginas y que el enlace canónico y la vista previa de cada menú usen ese dominio.

## Cómo publicar la web en Cloudflare Pages

1. En Workers & Pages, creá un proyecto de Pages e importá el repositorio de GitHub. Autorizá solo este repositorio. Elegí un nombre libre para el subdominio y comprobá el nombre final asignado.
2. Esta versión está en `feat/web-v2`. Elegí como producción la rama que quieras publicar una vez revisada. Si integrás la versión en otra rama, verificá que incluya `web/` y actualizá también el filtro de ramas del flujo de GitHub.
3. Usá la siguiente configuración para que el alojamiento genere las miniaturas y valide el resultado.

| Opción | Valor |
| --- | --- |
| Framework | Next.js (Static HTML Export) o sin preset si configurás los campos a mano |
| Directorio raíz | `web` |
| Comando | `npm run build:pages` |
| Directorio de salida | `out` |
| Node | 24, fijado en `.node-version` |
| Variable de producción | `SITE_URL` con la URL HTTPS definitiva |

4. Desactivá las vistas previas de otras ramas si no querés exponer borradores. El subdominio de Pages es público de manera predeterminada. Si asignás `SITE_URL` después de la primera compilación, volvé a desplegar.
5. Comprobá en un teléfono las rutas `/en/`, `/es/`, `/en/menu/`, `/es/menu/`, la redirección desde `/`, una URL inexistente, Google Maps y el botón de reseñas. Para Google Business Profile usá el dominio estable de producción.

El comando revisa los enlaces internos, fotos, miniaturas, fichas, metadatos, límites de archivos y la ausencia de material interno en la exportación. Solo se publica `web/out/`. Dejá la caja, las credenciales, los datos de ventas y las copias de seguridad en el entorno privado de gestión.

Referencias de Cloudflare para [Next.js estático](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/), [configuración de compilación](https://developers.cloudflare.com/pages/configuration/build-configuration/), [ramas](https://developers.cloudflare.com/pages/configuration/branch-build-controls/) y [límites](https://developers.cloudflare.com/pages/platform/limits/).

### Comprobar Web Analytics después de publicar

Al activar [Web Analytics en Pages](https://developers.cloudflare.com/pages/how-to/web-analytics/), Cloudflare incorpora el script a partir del siguiente despliegue. Evitá agregar otra copia en el código de Next.js.

1. Abrí la carta del QR en el dominio de producción con la pestaña Red del navegador abierta y sin bloqueadores para esa prueba.
2. Verificá que se cargue una sola copia de `beacon.min.js` y que el navegador envíe una solicitud de medición a `/cdn-cgi/rum`. Si hace falta, cambiá de pestaña para completar la medición.
3. Revisá el panel Web Analytics con el dominio de producción seleccionado. Las vistas de `/es/menu/` y `/en/menu/` incluyen accesos por cualquier enlace a la carta.
