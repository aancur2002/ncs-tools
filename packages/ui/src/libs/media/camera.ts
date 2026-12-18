import { checkPermission } from '@/libs/media/permission.ts'

type WakeLockSentinelLike = { release: () => Promise<void> }

// Keeps the controlling computer's screen on while remote video is showing, and
// reopens the capture device automatically if its stream ends unexpectedly
// (USB power glitch, port suspend, dongle reset).
const RECONNECT_DELAYS_MS = [500, 1000, 2000, 3000, 5000, 5000, 5000, 10000]

class Camera {
  id: string = ''
  width: number = 1920
  height: number = 1080
  audioId: string = ''
  stream: MediaStream | null = null
  private generation = 0
  private wakeLock: WakeLockSentinelLike | null = null
  private visibilityHooked = false

  public async open(id: string, width: number, height: number, audioId?: string) {
    if (!id && !this.id) {
      return
    }

    this.close()

    const video = {
      deviceId: { exact: id },
      width: { ideal: width },
      height: { ideal: height },
      frameRate: { ideal: 60 },
      latency: { ideal: 0 },
      resizeMode: 'none'
    }

    const isMicGranted = await checkPermission('microphone')
    const audio =
      isMicGranted && audioId
        ? {
            deviceId: { exact: audioId },
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
            sampleRate: 48000,
            latency: 0
          }
        : false

    this.id = id
    this.width = width
    this.height = height
    if (audioId) this.audioId = audioId

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ video, audio })
    } catch {
      this.stream = await navigator.mediaDevices.getUserMedia({ video, audio: false })
    }

    const gen = ++this.generation
    this.stream.getVideoTracks()[0]?.addEventListener('ended', () => {
      if (gen === this.generation) void this.reconnect(gen)
    })
    void this.acquireWakeLock()
  }

  /** Capture stream ended without close(): reopen the same device and re-attach it. */
  private async reconnect(gen: number): Promise<void> {
    console.warn('video stream ended unexpectedly; reconnecting')
    for (const wait of RECONNECT_DELAYS_MS) {
      await new Promise((resolve) => setTimeout(resolve, wait))
      if (gen !== this.generation) return // closed or reopened meanwhile
      try {
        await this.open(this.id, this.width, this.height, this.audioId || undefined)
        const el = document.getElementById('video')
        if (el instanceof HTMLVideoElement) el.srcObject = this.stream
        console.info('video stream reconnected')
        return
      } catch (err) {
        console.warn('video reconnect attempt failed:', err)
        gen = this.generation
      }
    }
  }

  private async acquireWakeLock(): Promise<void> {
    const wl = (navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<WakeLockSentinelLike> } }).wakeLock
    if (!wl || this.wakeLock || document.visibilityState !== 'visible') return
    try {
      this.wakeLock = await wl.request('screen')
      ;(this.wakeLock as unknown as EventTarget).addEventListener?.('release', () => {
        this.wakeLock = null
      })
    } catch {
      this.wakeLock = null // e.g. battery saver or browser policy; not fatal
    }
    if (!this.visibilityHooked) {
      this.visibilityHooked = true
      // The browser drops the wake lock when the tab is hidden; take it back on return.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && this.stream) void this.acquireWakeLock()
      })
    }
  }

  public async updateResolution(width: number, height: number) {
    return this.open(this.id, width, height, this.audioId)
  }

  public close(): void {
    this.generation++
    if (this.wakeLock) {
      void this.wakeLock.release().catch(() => {})
      this.wakeLock = null
    }
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop())
      this.stream = null
    }
  }

  public getStream(): MediaStream | null {
    return this.stream
  }

  public isOpen(): boolean {
    return this.stream !== null
  }
}

export const camera = new Camera()
