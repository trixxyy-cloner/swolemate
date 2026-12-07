import { useEffect, useRef, useState } from 'react'
import { readBarcode } from '../../lib/barcode.ts'
import { t, type TextKey } from '../../lib/i18n.ts'
import { createDetector } from '../../lib/scanner.ts'

type CameraProps = {
  /** Called once with the first valid code. Must be stable, or the camera restarts. */
  onCode: (code: string) => void
}

type CameraState = 'starting' | 'on' | 'denied' | 'unsupported'

const MESSAGES: Record<CameraState, TextKey> = {
  starting: 'Startar kameran …',
  on: 'Rikta kameran mot streckkoden',
  denied: 'Appen kommer inte åt kameran. Tillåt den i telefonens inställningar, eller skriv siffrorna här nedanför.',
  unsupported: 'Skanningen gick inte att starta. Starta om appen, eller skriv siffrorna här nedanför.',
}

const SCAN_INTERVAL_MS = 150

/** The live picture with a frame to aim with; the camera is on only while this is shown. */
export function Camera({ onCode }: CameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [state, setState] = useState<CameraState>('starting')

  useEffect(() => {
    let stopped = false
    let stream: MediaStream | null = null
    let timer: ReturnType<typeof setTimeout> | undefined

    async function start() {
      const detect = await createDetector().catch((error: unknown) => {
        console.error('Could not start the barcode reader', error)
        return null
      })
      if (stopped) return
      // mediaDevices is missing on pages without https.
      if (!detect || !('mediaDevices' in navigator)) {
        setState('unsupported')
        return
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        })
        const video = videoRef.current
        // Closed while the person was answering the camera question.
        if (stopped || !video) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        video.srcObject = stream
        await video.play()
      } catch (error) {
        console.error('Could not open the camera', error)
        if (!stopped) setState('denied')
        return
      }
      if (stopped) return
      setState('on')

      const scan = async () => {
        const video = videoRef.current
        if (stopped || !video) return
        // A single frame can fail, for example while the app is in the background; the next one is tried.
        const text = await detect(video).catch(() => null)
        if (stopped) return
        const code = text === null ? null : readBarcode(text)
        if (code !== null) onCode(code)
        else timer = setTimeout(() => void scan(), SCAN_INTERVAL_MS)
      }
      void scan()
    }

    void start()
    return () => {
      stopped = true
      clearTimeout(timer)
      stream?.getTracks().forEach((track) => track.stop())
    }
  }, [onCode])

  const corner = 'absolute size-8.5 border-chalk'

  return (
    <div className="relative flex h-85 shrink-0 items-center justify-center overflow-hidden bg-plate-black">
      <video ref={videoRef} muted playsInline aria-hidden="true" className="absolute inset-0 size-full object-cover" />
      {state === 'on' && (
        <div aria-hidden="true" className="relative h-37.5 w-65">
          <span className={`${corner} top-0 left-0 rounded-tl-lg border-t-4 border-l-4`} />
          <span className={`${corner} top-0 right-0 rounded-tr-lg border-t-4 border-r-4`} />
          <span className={`${corner} bottom-0 left-0 rounded-bl-lg border-b-4 border-l-4`} />
          <span className={`${corner} right-0 bottom-0 rounded-br-lg border-r-4 border-b-4`} />
          <span className="absolute inset-x-4 top-1/2 h-0.75 rounded-full bg-plate-yellow" />
        </div>
      )}
      <p
        role="status"
        className={`px-8 text-center text-chalk ${state === 'on' ? 'absolute inset-x-0 bottom-8 text-shadow-md' : 'relative'}`}
      >
        {t(MESSAGES[state])}
      </p>
    </div>
  )
}
