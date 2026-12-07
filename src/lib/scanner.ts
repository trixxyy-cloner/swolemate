/** Looks for a barcode in the current video frame. */
export type Detect = (video: HTMLVideoElement) => Promise<string | null>

// Not in TypeScript's DOM types yet, as only some browsers have it.
type NativeDetector = { detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]> }
type NativeDetectorClass = {
  new (options: { formats: string[] }): NativeDetector
  getSupportedFormats: () => Promise<string[]>
}

const FORMATS = ['ean_13', 'ean_8', 'upc_a']

/** The browser's own barcode reader, or null when it has none. */
export async function createDetector(): Promise<Detect | null> {
  const Detector = (globalThis as { BarcodeDetector?: NativeDetectorClass }).BarcodeDetector
  if (!Detector) return null
  // The class can exist without support for any format, for example in Chrome on Windows.
  const supported = await Detector.getSupportedFormats()
  const formats = FORMATS.filter((f) => supported.includes(f))
  if (!formats.includes('ean_13')) return null
  const detector = new Detector({ formats })
  return async (video) => (await detector.detect(video))[0]?.rawValue ?? null
}
