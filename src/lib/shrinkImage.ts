import { fitWithin } from './photos.ts'

const FULL_SIDE = 1280
const THUMB_SIDE = 360
// A Firestore document holds at most 1 MiB; this leaves a good margin.
const MAX_BYTES = 700_000

export type ShrunkImage = { full: Uint8Array; thumb: Uint8Array }

/**
 * Makes a picture from the phone small enough for the database. Drawing it anew also drops what the
 * camera stored with it, such as where it was taken. Throws when the browser cannot read the file.
 */
export async function shrinkImage(file: Blob): Promise<ShrunkImage> {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    let full = await toJpeg(image, FULL_SIDE, 0.8)
    if (full.length > MAX_BYTES) full = await toJpeg(image, FULL_SIDE, 0.5)
    return { full, thumb: await toJpeg(image, THUMB_SIDE, 0.7) }
  } finally {
    URL.revokeObjectURL(url)
  }
}

async function toJpeg(image: HTMLImageElement, side: number, quality: number): Promise<Uint8Array> {
  const canvas = document.createElement('canvas')
  const { width, height } = fitWithin(image.naturalWidth, image.naturalHeight, side)
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('No canvas')
  context.drawImage(image, 0, 0, width, height)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
  if (!blob) throw new Error('Could not write the picture')
  return new Uint8Array(await blob.arrayBuffer())
}
