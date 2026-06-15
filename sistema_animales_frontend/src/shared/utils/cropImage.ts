export const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image()
    image.addEventListener('load', () => resolve(image))
    image.addEventListener('error', (error) => reject(error))
    image.setAttribute('crossOrigin', 'anonymous')
    image.src = url
  })

export async function getCroppedImg(
  imageSrc: string,
  pixelCrop: { x: number; y: number; width: number; height: number },
  fileName: string = 'cropped-image.jpg'
): Promise<File | null> {
  const image = await createImage(imageSrc)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    return null
  }

  // Limit dimensions to max 1024px to compress image
  const MAX_SIZE = 1024;
  let finalWidth = pixelCrop.width;
  let finalHeight = pixelCrop.height;

  if (finalWidth > MAX_SIZE || finalHeight > MAX_SIZE) {
    if (finalWidth > finalHeight) {
      finalHeight = Math.round((finalHeight * MAX_SIZE) / finalWidth);
      finalWidth = MAX_SIZE;
    } else {
      finalWidth = Math.round((finalWidth * MAX_SIZE) / finalHeight);
      finalHeight = MAX_SIZE;
    }
  }

  // Set canvas dimensions
  canvas.width = finalWidth;
  canvas.height = finalHeight;

  // Draw the cropped image onto the canvas, scaling down if necessary
  ctx.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    finalWidth,
    finalHeight
  )

  // As a blob
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Canvas is empty'))
        return
      }
      const file = new File([blob], fileName.replace(/\.[^/.]+$/, ".jpg"), { type: 'image/jpeg' })
      resolve(file)
    }, 'image/jpeg', 0.8) // Reduced quality from 0.9 to 0.8 for better compression
  })
}
