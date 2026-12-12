// "A Sunday in Doodlebrook", a quiet original waltz for felt piano and guitar.
// All sounds are synthesized here. No downloads or sampled recordings.
// Bars contain one harmony and a few [eighth, MIDI pitch, length] notes.
// Skipping a bar leaves room for the previous notes to ring out.
const chords = {
  F:  [41, 57, 60, 64],  FC: [48, 57, 62, 65], Am: [45, 55, 60, 64],
  Bb: [46, 57, 62, 65],  C:  [48, 55, 60, 64], C7: [48, 55, 58, 64],
  Gm: [43, 53, 58, 62],  Dm: [50, 57, 60, 65], D7: [50, 54, 60, 66],
  A7: [45, 55, 61, 64],  Eb: [51, 55, 62, 67], Bbm:[46, 56, 61, 65],
}
const theme = [
  ['F',  [[1,65,2],[3,69,1],[4,72,2]]],
  ['Am', [[0,71,1],[1,69,2]]],
  ['Bb', [[0,67,2],[2,65,3]]],
  ['C',  [[2,64,2],[5,60,1]]],
  ['Dm', [[0,62,2],[2,65,1],[3,69,2]]],
  ['Gm', [[0,67,4]]],
  ['C7', [[1,64,2],[3,62,1],[4,60,2]]],
  ['F',  [[0,65,4]]],
]
const score = [
  ...theme, null,
  ...theme.slice(0,3),
  ['C',  [[0,64,3],[4,67,2]]],
  ['Am', [[0,72,2],[3,69,1],[4,67,2]]],
  ['D7', [[0,66,2],[2,62,3]]],
  ['Gm', [[0,67,4]]],
  ['C7', []], null,
  // A lower answer, like someone humming along from the next room.
  ['Dm', [[0,65,2],[3,64,1],[4,62,2]]],
  ['A7', [[0,61,3]]],
  ['Dm', [[1,62,2],[4,65,2]]],
  ['Eb', [[0,67,3],[4,65,1]]],
  ['Bb', [[0,62,4]]],
  ['Bbm',[[2,61,3]]],
  ['FC', [[0,60,5]]],
  ['C7', [[4,67,1],[5,69,1]]],
  ...theme.slice(0,4),
  ['Bb', [[0,62,2],[2,65,1],[4,69,2]]],
  ['Bbm',[[0,68,2],[3,65,2]]],
  ['FC', [[0,67,3]]],
  ['C7', [[2,64,1],[3,62,1],[4,60,2]]],
  ['F',  [[0,65,5]]], null, null,
]

const hz = note => 440 * 2 ** ((note - 69) / 12)
const random = (low, high) => low + Math.random() * (high - low)
const beat = 60 / 76
const barLength = 3 * beat
const sin = Math.sin
function volume(value, fallback) {
  if (typeof value === 'string' && value.trim()) value = Number(value)
  return Number.isFinite(value) ? Math.min(100, Math.max(0, Math.round(value))) : fallback
}

// Synthesize each instrument once. The sample's attack and decay scale
// with its pitch, as on a small acoustic piano.
function instruments(ctx) {
  function sample(root, seconds, voice) {
    const rate = 24000
    const buffer = ctx.createBuffer(1, Math.ceil(seconds * rate), rate)
    const data = buffer.getChannelData(0)
    const omega = hz(root) * 2 * Math.PI
    for (let i = 0; i < data.length; i++) {
      const t = i / rate
      data[i] = voice(t * omega, t) * Math.min(1, (seconds - t) * 20)
    }
    return { buffer, root }
  }
  return {
    keys: sample(65, 3.2, (x,t) =>
      Math.exp(-1.25*t) * (0.53*sin(x) + 0.26*sin(x*1.0016)) +
      Math.exp(-3.2*t) * (0.18*sin(2.002*x) + 0.08*sin(3.008*x))),
    pluck: sample(60, 2.8, (x,t) =>
      Math.exp(-1.8*t) * (0.68*sin(x) + 0.14*sin(1.002*x)) +
      Math.exp(-6.2*t) * (0.28*sin(x*2) + 0.09*sin(x*3.002))),
    bass: sample(45, 2.5, (x,t) =>
      Math.exp(-1.7*t) * (0.68*sin(x) + 0.29*sin(2*x) + 0.12*sin(3*x))),
    chime: sample(74, 2, (x,t) => Math.exp(-3.5*t) *
      (0.76*sin(x) + 0.18*sin(x*1.005) + 0.12*Math.exp(-10*t)*sin(2.74*x))),
    murmur: sample(57, 0.24, (x,t) => Math.exp(-5*t) *
      (0.68*sin(x) + 0.18*sin(2*x) + 0.045*sin(3*x))),
    sole: sample(50, 0.16, (x,t) => Math.exp(-29*t) *
      (0.56*sin(x) + 0.19*sin(2.19*x))),
    air: sample(60, 2, () => random(-1, 1)),
  }
}

export class Sound {
  constructor() {
    this.music = this.sfx = true
    this.musicVolume = 28
    this.sfxVolume = 40
    this.paused = false
    this.measure = this.next = this.chain = 0
    this.lastStep = this.lastCoin = this.lastTalk = this.lastClick = -1
    this.foot = 1
  }

  unlock() {
    if (this.paused || this.unavailable) return
    try {
      if (!this.ctx || this.ctx.state === 'closed') {
        const Audio = window.AudioContext || window.webkitAudioContext
        const ctx = this.ctx = new Audio()
        this.next = this.measure = 0
        this.lastStep = this.lastCoin = this.lastTalk = this.lastClick = -1
        ctx.onstatechange = () => this._schedule()
        // Start output in the gesture itself, before synthesizing samples.
        // Some touch browsers allow audio on touchend but not pointerdown.
        this._wake()
        this.band = ctx.createGain()
        this.effects = ctx.createGain()
        this.band.gain.value = this.music ? this.musicVolume / 100 : 0
        this.effects.gain.value = this.sfx ? this.sfxVolume / 100 : 0
        const master = ctx.createDynamicsCompressor()
        master.threshold.value = -18
        master.knee.value = 12
        master.ratio.value = 5
        master.connect(ctx.destination)
        this.band.connect(master)
        this.effects.connect(master)
        // A single, low reflection keeps the piano in the background.
        const wall = ctx.createDelay()
        const room = ctx.createGain()
        wall.delayTime.value = 0.071
        room.gain.value = 0.072
        this.band.connect(wall)
        wall.connect(room).connect(master)
        this.bank = instruments(ctx)
      } else if (this.ctx.state !== 'running') this._wake()
      this._schedule()
    } catch {
      // No audio device, or audio blocked by the browser. Keep playing silently.
      this.unavailable = true
      this.ctx = null
    }
  }

  _wake() {
    const ctx = this.ctx
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
    const pulse = ctx.createBufferSource()
    pulse.buffer = ctx.createBuffer(1, 1, ctx.sampleRate)
    pulse.connect(ctx.destination)
    pulse.start()
  }

  set({ music = this.music, sfx = this.sfx, musicVolume, sfxVolume } = {}) {
    this.music = !!music
    this.sfx = !!sfx
    this.musicVolume = volume(musicVolume, this.musicVolume)
    this.sfxVolume = volume(sfxVolume, this.sfxVolume)
    if (!this.ctx) return
    const t = this.ctx.currentTime
    this.band.gain.setTargetAtTime(this.music ? this.musicVolume / 100 : 0, t, 0.04)
    this.effects.gain.setTargetAtTime(this.sfx ? this.sfxVolume / 100 : 0, t, 0.018)
    this._schedule()
  }

  pause(hidden) {
    this.paused = !!hidden
    if (!this.ctx) return
    if (hidden) this.ctx.suspend().catch(() => {})
    else this.ctx.resume().catch(() => {})
    this._schedule()
  }

  _sound(kind, note, at, duration, level, pan = 0, dest = this.effects, end = note, attack = 0.011) {
    const ctx = this.ctx
    const {buffer, root} = this.bank[kind]
    const source = ctx.createBufferSource()
    source.buffer = buffer
    let node = source
    if (kind === 'air') {
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.setValueAtTime(hz(note), at)
      filter.frequency.exponentialRampToValueAtTime(hz(end), at + duration)
      node = source.connect(filter)
    } else {
      source.playbackRate.setValueAtTime(hz(note) / hz(root), at)
      if (note !== end) source.playbackRate.exponentialRampToValueAtTime(hz(end) / hz(root), at + duration)
    }
    const gain = ctx.createGain()
    // AudioBufferSource can round its onset to the preceding sample. Keep
    // the gain at zero before the envelope to avoid full-volume clicks.
    gain.gain.value = 0
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(level, at + attack)
    const release = kind === 'air' ? duration * 0.7 : Math.min(0.25, duration * 0.7)
    gain.gain.setValueAtTime(level, at + Math.max(attack, duration - release))
    gain.gain.linearRampToValueAtTime(0, at + duration)
    node.connect(gain)
    if (pan && ctx.createStereoPanner) {
      const stereo = ctx.createStereoPanner()
      stereo.pan.value = pan
      gain.connect(stereo).connect(dest)
    } else gain.connect(dest)
    source.start(at, kind === 'air' ? random(0, 2 - duration) : 0)
    source.stop(at + duration)
  }

  _schedule() {
    if (!this.ctx) return
    clearTimeout(this.timer)
    if (this.paused || !this.music || !this.musicVolume || this.ctx.state !== 'running') return
    const now = this.ctx.currentTime
    if (this.next < now + 0.22) {
      const t = Math.max(this.next, now + 0.025)
      this._bar(this.measure++, t)
      this.next = t + barLength
    }
    this.timer = setTimeout(() => this._schedule(), 1000 * (this.next - now - 0.2))
  }

  _bar(index, t) {
    const i = index % score.length
    if (!score[i]) return
    const [name, melody] = score[i]
    const [root, low, middle, high] = chords[name]
    const guitarLeads = (i >= 9 && i < 17) || Math.floor(index / score.length) % 2 === 1
    const lead = guitarLeads ? 'pluck' : 'keys'
    const answer = guitarLeads ? 'keys' : 'pluck'
    // Let each new phrase breathe. No percussion, high trills or constant beat.
    this._sound('bass', root, t, 1.72, 0.057, 0, this.band, root, 0.029)
    this._sound(answer, low, t + 0.047, 1.59, 0.034, -0.15, this.band)
    this._sound(answer, middle, t + 0.091, 1.53, 0.032, -0.15, this.band)
    if (score[i + 1] && i % 2 === 0) {
      this._sound(answer, high, t + beat, 1.1, 0.024, -0.13, this.band)
    }
    for (const [at, pitch, length] of melody) {
      const onset = t + at*beat/2 + random(0.005,0.023)
      const level = length === 1 ? 0.057 : 0.073
      this._sound(lead, pitch, onset, length*beat/2 + 0.24, level, 0.12, this.band, pitch, 0.018)
    }
  }

  // A short, soft inflection at the start of each line. Leave most of the
  // dialogue quiet, including when a slow frame reveals many letters at once.
  talk(speaker, character) {
    if (!this.ctx || this.paused || !this.sfx || !this.sfxVolume ||
        !character || !/[\p{L}\p{N}]/u.test(character)) return
    const t = this.ctx.currentTime
    if (t - this.lastTalk < 0.19) return
    if (speaker !== this.speaker || t - this.lastTalk > 0.6) {
      this.speaker = speaker
      this.syllable = 0
      let hash = 0
      for (const c of String(speaker)) hash = (hash * 31 + c.codePointAt(0)) >>> 0
      this.voice = 53 + (hash % 7)
    }
    this.lastTalk = t
    if (this.syllable >= 3) return
    const i = this.syllable++
    const pitch = this.voice + [0,3,2][i]
    this._sound('murmur', pitch, t, i === 0 ? 0.114 : 0.086,
      [0.039,0.032,0.027][i], 0, this.effects, pitch - 1, 0.019)
  }

  play(name, winter = false) {
    if (!this.ctx || this.paused || !this.sfx || !this.sfxVolume) return
    const t = this.ctx.currentTime
    const note = (kind, pitch, offset, length, level, end, attack) =>
      this._sound(kind, pitch, t + offset, length, level, 0, this.effects, end, attack)
    const flourish = pitches => {
      pitches.forEach((p,i) => note('keys', p, i*0.149, 0.72, i === 0 ? 0.068 : 0.056))
    }
    switch (name) {
      case 'click':
        if (t - this.lastClick < 0.09) return
        this.lastClick = t
        note('pluck', 61, 0, 0.1, 0.045, 59)
        break
      case 'step': {
        if (t - this.lastStep < 0.18) return
        this.lastStep = t
        this.foot *= -1
        const pan = this.foot*0.08
        const pitch = 49 + this.foot*0.8 + random(-0.75,0.75)
        this._sound('sole', pitch, t, 0.096, winter ? 0.018 : 0.028, pan, this.effects, pitch-2)
        if (winter) this._sound('air', 86, t+0.013, 0.109, 0.024, pan, this.effects, 72, 0.024)
        break
      }
      case 'coin': case 'combo': {
        if (t - this.lastCoin < 0.11) return
        this.chain = t - this.lastCoin > 1.4 ? 0 : (this.chain + 1) % 5
        this.lastCoin = t
        const p = [62,65,67,69,72][this.chain]
        note('pluck', p, 0, 0.27, 0.061)
        if (name === 'combo') note('chime', p + 5, 0.098, 0.42, 0.038)
        break
      }
      case 'dash': note('air', 58, 0, 0.37, 0.084, 80, 0.077); break
      case 'talk': this.talk('Guide', 'a'); break
      case 'arrival':
        note('air', 66, 0, 1.21, 0.022, 75, 0.34)
        note('chime', 65, 0, 1.3, 0.053)
        note('chime', 72, 0.32, 0.9, 0.036)
        break
      case 'cat':
        note('murmur', 66, 0, 0.145, 0.068, 71, 0.038)
        note('murmur', 71, 0.1, 0.19, 0.063, 63, 0.031)
        break
      case 'page':
        note('air', 77, 0, 0.23, 0.055, 89, 0.055)
        note('air', 84, 0.114, 0.16, 0.048, 63)
        break
      case 'bell': note('chime', 65, 0, 1.24, 0.058); break
      case 'hit':
        note('bass', 51, 0, 0.29, 0.075, 41)
        note('air', 75, 0, 0.136, 0.047, 54)
        break
      case 'fail':
        note('keys', 65, 0, 0.31, 0.066)
        note('keys', 62, 0.2, 0.45, 0.063)
        break
      case 'win': flourish([65,69,72]); break
      case 'publish': flourish([65,69,72,74]); break
      case 'level': flourish([62,65,69,72]); break
      case 'dance':
        // The same waltz motif with a little syncopation for the café.
        for (const [offset,pitch] of [[0,65],[1,69],[1.5,72],[2,74],[3.5,72],[4,69],[5,65]]) {
          note('pluck', pitch, offset*0.34, 0.48, 0.055)
        }
        note('bass', 41, 0, 0.69, 0.053)
        note('bass', 48, 1.02, 0.69, 0.053)
        break
      case 'finish':
        flourish([65,69,72,74,72])
        note('bass', 41, 0.57, 1.28, 0.064)
        note('keys', 69, 0.61, 1.24, 0.027)
        break
    }
  }
}
