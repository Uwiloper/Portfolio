// Colecciones de contenido: los proyectos siguen viviendo en src/data/proyectos.json (lo lee también
// el detalle en el navegador), pero aquí se validan con un esquema. Si a un proyecto le falta un campo
// o un enlace está mal escrito, `npm run build` falla diciendo cuál, antes de llegar a Vercel.
import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

// Rutas de public/ ("/images/...") o enlaces completos; vacío = no hay
const ruta = z.string().refine((v) => v === '' || v.startsWith('/') || /^https?:\/\//.test(v), 'Debe empezar con / o con http(s)://');
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Color en hex, ej. #1dd382');

const proyectos = defineCollection({
  loader: file('src/data/proyectos.json', { parser: (texto) => JSON.parse(texto).proyectos }),
  schema: z.object({
    id: z.string(),
    // Dirección de su página: /proyectos/<slug>
    slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Solo minúsculas, números y guiones'),
    titulo: z.string().min(1),
    categoria: z.string(),
    año: z.string(),
    colorPrincipal: color,
    imagen1: ruta,
    imagen2: ruta,
    // Horizontal 1200×630 en JPG para compartir /proyectos/<slug>; sin ella se usa la portada (vertical, sale recortada)
    imagenSocial: ruta.optional(),
    descripcion: z.string().min(1),
    estilo: z.object({
      tema: z.enum(['default', 'noir', 'tech', 'taller', 'thriller', 'cubico']),
      paleta: z.object({ primario: color, secundario: color, fondo: color, panel: color, texto: color }),
      tipografia: z.object({ googleFonts: z.string(), titulo: z.string(), etiquetas: z.string(), texto: z.string() }),
      etiquetas: z.object({ sinopsis: z.string(), reto: z.string(), resultados: z.string(), tech: z.string() }),
      sello: z.string().optional(),
      // Nombre del proyecto dibujado (PNG o WebP sin fondo): encabeza la ficha
      logo: ruta.optional(),
      etiquetaFoto: z.string().optional(),
      voz: z.object({ quien: z.string(), frase: z.string(), audios: z.array(ruta).min(1) }).optional(),
    }),
    detalle: z.object({
      lomo: z.object({ codigo: z.string(), subtitulo: z.string() }),
      portada: z.object({ imagen: ruta, textoBoton: z.string(), linkBoton: ruta, director: z.string() }),
      contraportada: z.object({
        badge: z.string(),
        badgeIcono: z.string(),
        fraseItalica: z.string(),
        sinopsis: z.string(),
        reto: z.string(),
        resultados: z.array(z.object({ valor: z.string(), etiqueta: z.string() })),
        techCredits: z.array(z.object({ nombre: z.string(), icono: ruta })),
        fotos: z.array(ruta),
        // Comparador que se arrastra: las dos fotos con el mismo encuadre y tamaño
        antesDespues: z.object({ antes: ruta, despues: ruta, pie: z.string() }).optional(),
      }),
    }),
  }),
});

export const collections = { proyectos };
