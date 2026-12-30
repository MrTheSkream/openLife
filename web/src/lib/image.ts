export type Shot = { media: 'image/jpeg', data: string, url: string }
/** Makes a photo small enough to send. Drawing it again also drops what the phone wrote inside, such as the place it was taken. */
export async function shrink(file: Blob, max = 1568): Promise<Shot> {
  const img = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k)); c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); img.close()
  const url = c.toDataURL('image/jpeg', 0.85); return { media: 'image/jpeg', data: url.slice(url.indexOf(',') + 1), url }
}
