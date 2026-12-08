/**
 * Web Audio API utilities for Focus mode:
 * - playFocusBell(): gentle 3-note chime when a focus/break session ends
 * - startAmbientSound(preset, volume) / stopAmbientSound() / setAmbientVolume(volume):
 *   zero-asset procedural ambient audio ('lofi' | 'rain' | 'brown')
 */

let audioCtx = null
let activeNodes = null

function getAudioContext() {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) {
    audioCtx = new Ctx()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

export function playFocusBell() {
  const ctx = getAudioContext()
  if (!ctx) return

  const now = ctx.currentTime
  // Soft C5 -> E5 -> G5 chime
  const notes = [523.25, 659.25, 783.99]

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const start = now + idx * 0.16

    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, start)

    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(0.18, start + 0.03)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.2)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(start)
    osc.stop(start + 1.25)
  })
}

export function stopAmbientSound() {
  if (!activeNodes) return
  try {
    activeNodes.sources.forEach((node) => {
      try { node.stop?.() } catch { /* ignore */ }
      try { node.disconnect?.() } catch { /* ignore */ }
    })
    activeNodes.masterGain?.disconnect?.()
  } catch {
    // ignore
  }
  activeNodes = null
}

export function setAmbientVolume(volume) {
  if (!activeNodes?.masterGain || !audioCtx) return
  const clamped = Math.max(0, Math.min(1, Number(volume) || 0))
  activeNodes.masterGain.gain.setTargetAtTime(clamped * 0.35, audioCtx.currentTime, 0.05)
}

export function startAmbientSound(preset = 'lofi', volume = 0.5) {
  stopAmbientSound()
  const ctx = getAudioContext()
  if (!ctx) return false

  const masterGain = ctx.createGain()
  const clamped = Math.max(0, Math.min(1, Number(volume) || 0))
  masterGain.gain.setValueAtTime(clamped * 0.35, ctx.currentTime)
  masterGain.connect(ctx.destination)

  const sources = []

  if (preset === 'lofi') {
    // Warm Fmaj7 ambient pad (F3, A3, C4, E4) through gentle low-pass filter
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(620, ctx.currentTime)
    filter.connect(masterGain)

    // Slow LFO modulating filter cutoff for subtle breathing warmth
    const lfo = ctx.createOscillator()
    const lfoGain = ctx.createGain()
    lfo.type = 'sine'
    lfo.frequency.setValueAtTime(0.12, ctx.currentTime)
    lfoGain.gain.setValueAtTime(160, ctx.currentTime)
    lfo.connect(lfoGain)
    lfoGain.connect(filter.frequency)
    lfo.start()
    sources.push(lfo, lfoGain, filter)

    const freqs = [174.61, 220.0, 261.63, 329.63]
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator()
      const oscGain = ctx.createGain()
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle'
      osc.frequency.setValueAtTime(f, ctx.currentTime)
      osc.detune.setValueAtTime((idx - 1.5) * 4, ctx.currentTime)
      oscGain.gain.setValueAtTime(0.16, ctx.currentTime)
      osc.connect(oscGain)
      oscGain.connect(filter)
      osc.start()
      sources.push(osc, oscGain)
    })
  } else {
    // Procedural noise buffer (2 seconds looped) for 'rain' or 'brown'
    const bufferSize = ctx.sampleRate * 2
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const output = buffer.getChannelData(0)

    if (preset === 'brown') {
      let lastOut = 0
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1
        output[i] = (lastOut + 0.02 * white) / 1.02
        lastOut = output[i]
        output[i] *= 3.2
      }
    } else {
      // Soft pink-like rain noise
      let b0 = 0, b1 = 0, b2 = 0
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1
        b0 = 0.99765 * b0 + white * 0.099046
        b1 = 0.963 * b1 + white * 0.2965164
        b2 = 0.57 * b2 + white * 1.0526913
        output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.16
      }
    }

    const noise = ctx.createBufferSource()
    noise.buffer = buffer
    noise.loop = true

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(preset === 'brown' ? 360 : 1400, ctx.currentTime)

    noise.connect(filter)
    filter.connect(masterGain)
    noise.start()
    sources.push(noise, filter)
  }

  activeNodes = { sources, masterGain }
  return true
}
