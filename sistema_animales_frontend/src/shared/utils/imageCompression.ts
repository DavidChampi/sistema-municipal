/**
 * Comprime una imagen en el lado del cliente usando Canvas
 * @param file El archivo de imagen original
 * @param maxWidthHeight Dimensión máxima (ancho o alto) en píxeles. Por defecto 1024.
 * @param quality Calidad JPEG (0.0 a 1.0). Por defecto 0.8.
 * @returns Una Promesa que resuelve al nuevo archivo comprimido (File)
 */
export async function compressImage(
  file: File,
  maxWidthHeight: number = 1024,
  quality: number = 0.8
): Promise<File> {
  // Solo procesar imágenes
  if (!file.type.startsWith('image/')) {
    return file;
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;

      img.onload = () => {
        let { width, height } = img;

        // Calcular nuevas dimensiones manteniendo la relación de aspecto
        if (width > height) {
          if (width > maxWidthHeight) {
            height = Math.round((height * maxWidthHeight) / width);
            width = maxWidthHeight;
          }
        } else {
          if (height > maxWidthHeight) {
            width = Math.round((width * maxWidthHeight) / height);
            height = maxWidthHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return resolve(file); // Fallback: si falla canvas, devolver original
        }

        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              return resolve(file);
            }
            // Retornar como File (convertido a jpeg para mayor compresión)
            const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, ".jpg"), {
              type: 'image/jpeg',
              lastModified: Date.now(),
            });
            resolve(compressedFile);
          },
          'image/jpeg',
          quality
        );
      };

      img.onerror = () => {
        resolve(file); // Si hay un error, devolvemos el archivo original
      };
    };

    reader.onerror = () => {
      resolve(file); // Si hay un error, devolvemos el archivo original
    };
  });
}
