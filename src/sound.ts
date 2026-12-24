import warning from './assets/warning.mp3'
import finish from './assets/finish.mp3'

let context: AudioContext | undefined
const sounds = new Map<string, AudioBuffer>()
// Decode both embedded Sound recordings on the first user gesture, including on iOS.
export function unlock() {
  if (!window.AudioContext) return
  if (!context) {
    context = new AudioContext()
    const ctx = context
    for (const [key, url] of Object.entries({ warning, finish })) {
      fetch(url)
        .then((r) => r.arrayBuffer())
        .then((a) => ctx.decodeAudioData(a))
        .then((buffer) => sounds.set(key, buffer))
        .catch(() => {})
    }
  }
  if (context.state !== 'running') void context.resume().catch(() => {})
}
export function play(key: 'warning' | 'finish') {
  const buffer = sounds.get(key)
  if (!context || !buffer) return
  const source = context.createBufferSource()
  source.buffer = buffer
  source.connect(context.destination)
  source.start()
}
