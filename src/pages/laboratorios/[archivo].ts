// Publica los archivos .m de src/laboratorios/ para descargarlos desde el sitio.
// Hay una sola copia de cada laboratorio: la misma que se muestra en la guía.
import type { APIRoute } from 'astro';

const archivos = import.meta.glob('../../laboratorios/*.m', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

export function getStaticPaths() {
  return Object.keys(archivos).map((ruta) => ({ params: { archivo: ruta.split('/').pop()! } }));
}

export const GET: APIRoute = ({ params }) => {
  const ruta = Object.keys(archivos).find((r) => r.endsWith('/' + params.archivo))!;
  return new Response(archivos[ruta], { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
