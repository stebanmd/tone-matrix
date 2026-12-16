const NOTE_GAIN = 0.15
const OVERTONE_RATIO = 3.01
const OVERTONE_LEVEL = 0.3
const DECAY_SECONDS = 1.2
const REVERB_SECONDS = 2
const REVERB_WET = 0.3

function createImpulse(context: AudioContext): AudioBuffer {
  const length = context.sampleRate * REVERB_SECONDS
  const impulse = context.createBuffer(2, length, context.sampleRate)
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel)
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3
  }
  return impulse
}

export function createAudioEngine(): { context: AudioContext; playNote(frequency: number, time: number): void } {
  const context = new AudioContext()
  const master = context.createGain()
  const compressor = context.createDynamicsCompressor()
  const reverb = context.createConvolver()
  const wet = context.createGain()
  reverb.buffer = createImpulse(context)
  wet.gain.value = REVERB_WET
  master.connect(compressor)
  master.connect(reverb).connect(wet).connect(compressor)
  compressor.connect(context.destination)

  function partial(frequency: number, level: number, time: number) {
    const oscillator = context.createOscillator()
    const envelope = context.createGain()
    oscillator.frequency.value = frequency
    envelope.gain.setValueAtTime(NOTE_GAIN * level, time)
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + DECAY_SECONDS)
    oscillator.connect(envelope).connect(master)
    oscillator.start(time)
    oscillator.stop(time + DECAY_SECONDS + 0.1)
  }

  return {
    context,
    playNote(frequency, time) {
      partial(frequency, 1, time)
      partial(frequency * OVERTONE_RATIO, OVERTONE_LEVEL, time)
    },
  }
}
