/** Looks for a barcode in the current video frame. */
export type Detect = (video: HTMLVideoElement) => Promise<string | null>

// Not in TypeScript's DOM types yet, as only some browsers have it.
type NativeDetector = { detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]> }
type NativeDetectorClass = {
  new (options: { formats: string[] }): NativeDetector
  getSupportedFormats: () => Promise<string[]>
}

const NATIVE_FORMATS = ['ean_13', 'ean_8', 'upc_a']

async function nativeDetector(): Promise<Detect | null> {
  const Detector = (globalThis as { BarcodeDetector?: NativeDetectorClass }).BarcodeDetector
  if (!Detector) return null
  // The class can exist without support for any format, for example in Chrome on Windows.
  const supported = await Detector.getSupportedFormats()
  const formats = NATIVE_FORMATS.filter((f) => supported.includes(f))
  if (!formats.includes('ean_13')) return null
  const detector = new Detector({ formats })
  return async (video) => (await detector.detect(video))[0]?.rawValue ?? null
}

/** ZXing compiled to WebAssembly (about 1 MB), loaded only where the browser has no reader of its own. */
async function zxingDetector(): Promise<Detect> {
  const [{ prepareZXingModule, readBarcodes }, { default: wasmUrl }] = await Promise.all([
    import('zxing-wasm/reader'),
    import('zxing-wasm/reader/zxing_reader.wasm?url'),
  ])
  // Served by the app itself; the library would otherwise fetch it from a CDN and fail offline.
  await prepareZXingModule({ overrides: { locateFile: () => wasmUrl }, fireImmediately: true })

  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('No canvas to read the camera with')

  return async (video) => {
    // No picture yet.
    if (video.videoWidth === 0) return null
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    context.drawImage(video, 0, 0)
    const image = context.getImageData(0, 0, canvas.width, canvas.height)
    const results = await readBarcodes(image, { formats: ['EAN13', 'EAN8', 'UPCA'], maxNumberOfSymbols: 1 })
    return results[0]?.text ?? null
  }
}

/** The browser's own barcode reader where there is one (Android), otherwise ZXing (iPhone). */
export async function createDetector(): Promise<Detect> {
  const native = await nativeDetector().catch(() => null)
  return native ?? zxingDetector()
}
