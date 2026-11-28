# UWIL · Portafolio VHS

Portafolio de **Wilmer Carrasco (Uwil)**, developer y diseñador, construido como una cinta VHS: preloader de encendido de videocasetera, estática y scanlines de fondo, HUD de grabación y un carrete para cambiar de sección.

**En vivo:** https://uwil.vercel.app

## Secciones

| Sección | Qué tiene |
| :-- | :-- |
| Sobre mí | Presentación y stack principal |
| Experiencia | Trabajos con su rol, descripción y tecnologías (rueda o flechas para recorrerlos) |
| Proyectos | Carrusel y repisa de cintas; cada proyecto abre su "carátula" con tema propio, fotos con visor y créditos |
| Contacto | Redes y formas de escribirme |
| Lobby | Un televisor con videocasetera y una pila de VHS: eliges una cinta y se reproduce |

## Editar el contenido

Todo el texto vive en `src/data/`, no hace falta tocar componentes:

| Archivo | Para |
| :-- | :-- |
| `proyectos.json` | Proyectos: carátulas, tema (paleta, fuentes, etiquetas), fotos, stack y, si quieres, un aviso con sonido (`estilo.voz`) |
| `experiencia.json` | Trabajos. Sin `botonTexto` no se muestra botón de enlace |
| `tv.json` | Las cintas del Lobby: etiqueta, color y el id del video de YouTube |
| `contacto.json`, `intro.json`, `navigation.json` | Contacto, presentación y menú |

Las imágenes van en `public/images/` (en WebP) y los íconos de tecnologías en `public/icons/` (SVG de un solo color: se pintan con máscara). El fondo toma solo la portada y las dos primeras fotos de cada proyecto.

## Desarrollo

```sh
npm install
npm run dev      # http://localhost:4321
npm run check    # tipos y errores de Astro
npm run build    # sitio estático en ./dist
npm run preview  # ver el build en local
```

Al publicar en `master`, Vercel despliega solo. Las visitas y la velocidad real se ven en Vercel Analytics y Speed Insights.

## Hecho con

- [Astro](https://astro.build) (sitio estático) y [Tailwind CSS](https://tailwindcss.com)
- TypeScript sin frameworks de UI: el JavaScript que llega al navegador es poco y por componente
- Canvas 2D para la estática VHS, Web Audio para los sonidos del deck, la API de YouTube (solo se carga al meter una cinta) para el Lobby

## Rendimiento

Los efectos están siempre activos, así que se cuidan en el celular: el fondo alterna dos imágenes en vez de apilarlas, las scanlines se mueven con `transform`, la estática no usa blur ni mezcla en pantallas chicas y el carrusel no mide el layout en cada cuadro.
