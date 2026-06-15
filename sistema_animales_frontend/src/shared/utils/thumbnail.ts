/**
 * Obtiene la URL de la miniatura a partir de la URL de la imagen original.
 * Esta función asume que el backend guarda las miniaturas en 'uploads/thumbnails/'.
 * 
 * @param url La URL completa o ruta de la imagen
 * @returns La URL de la miniatura, o la original si no es de '/uploads/'
 */
export function getThumbnailUrl(url?: string): string | undefined {
  if (!url) return undefined;

  // Si la URL es una foto almacenada en local o servidor mediante '/uploads/'
  if (url.includes('path=uploads/')) {
    // Reemplazar la ruta para apuntar a la carpeta de thumbnails
    return url.replace('path=uploads/', 'path=uploads/thumbnails/');
  }

  // Si no cumple el patrón, devolver la URL original (ej. URLs externas, o data:image)
  return url;
}
