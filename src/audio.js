// Lindenhaven, 08:15. All music and sounds are original to this game,
// synthesized locally with no external recordings or attribution required.
// Each melody entry in the swung 32-bar tune is
// [eighth-note onset, MIDI pitch, length in eighth notes] within one bar.
const chords = {
  G: [43, 59, 62, 69], Bm: [35, 57, 62, 66], C: [36, 59, 64, 67],
  D7: [38, 60, 66, 71], E7: [40, 56, 62, 71], Am: [45, 59, 60, 67],
  Cdim: [37, 58, 64, 67], GD: [38, 59, 64, 67], Em: [40, 55, 62, 66],
  A7: [45, 55, 61, 66], D: [38, 57, 61, 66], Dm: [38, 57, 60, 65],
  G7: [43, 59, 65, 69], Cm: [36, 57, 63, 67],
}
const theme = [
  ['G',  [[0,71,2],[3,74,1],[4,76,2],[6,74,1],[7,71,1]]],
  ['Bm', [[0,69,3],[3,66,1],[4,69,2]]],
  ['C',  [[1,67,1],[2,71,2],[4,72,1],[5,71,1],[6,67,2]]],
  ['D7', [[0,66,3],[5,62,1],[6,66,1],[7,69,1]]],
  ['Bm', [[0,71,3],[3,74,1],[4,78,2],[7,76,1]]],
  ['E7', [[0,74,2],[2,71,1],[3,68,3]]],
  ['Am', [[0,69,2],[3,72,1],[4,76,2],[6,72,2]]],
  ['D7', [[0,69,3],[4,66,1],[5,67,1],[6,69,2]]],
]
const reprise = [
  ...theme.slice(0, 3),
  ['Cdim', [[0,70,2],[2,67,1],[3,64,3],[7,69,1]]],
  ['GD', [[0,71,2],[3,74,1],[4,79,3]]],
  ['E7', [[0,76,1],[1,74,1],[2,71,2],[5,68,1],[6,71,2]]],
  ['Am', [[0,72,2],[2,71,1],[3,69,1],[4,66,2],[6,69,2]]],
  ['G', [[0,67,5]]],
]
const score = [...theme, ...reprise,
  ['Em', [[1,64,1],[2,67,2],[5,71,2],[7,74,1]]],
  ['A7', [[0,76,4],[5,73,1],[6,69,2]]],
  ['D',  [[0,66,2],[3,69,1],[4,73,3]]],
  ['D',  [[0,74,2],[3,69,2]]],
  ['Dm', [[0,65,2],[3,69,1],[4,72,2],[6,76,2]]],
  ['G7', [[0,74,3],[3,71,1],[5,67,2]]],
  ['C',  [[0,64,3],[3,67,1],[4,71,3]]],
  ['Cm', [[0,72,2],[3,69,1],[4,67,2],[7,66,1]]],
  ...reprise,
]

const hz = note => 440 * 2 ** ((note - 69) / 12)
const random = (low, high) => low + Math.random() * (high - low)
const beat = 60 / 112
const swing = n => (n * 0.5 + (n % 2) * 0.075) * beat
const sin = Math.sin

// Render just one root sample per instrument. Repitching shortens higher
// notes naturally and keeps the number of active oscillators small on phones.
function instruments(ctx) {
  function sample(root, seconds, voice) {
    const rate = 24000
    const buffer = ctx.createBuffer(1, seconds * rate, rate)
    const data = buffer.getChannelData(0)
    const omega = hz(root) * 2 * Math.PI
    for (let i = 0; i < data.length; i++) {
      const t = i / rate
      data[i] = voice(t * omega, t) * Math.min(1, (seconds - t) * 20)
    }
    return { buffer, root }
  }
  return {
    keys: sample(72, 2, (x,t) => Math.exp(-1.9*t) *
      (0.72*sin(x + 0.38*Math.exp(-6*t)*sin(2*x)) + 0.28*sin(x*1.003)
        + 0.24*Math.exp(-13*t)*sin(4.01*x))),
    pluck: sample(62, 1.4, (x,t) => Math.exp(-3.3*t) *
      (0.76*sin(x) + 0.24*sin(1.004*x) + Math.exp(-7*t) *
        (0.48*sin(x*2) + 0.2*sin(x*3.003) + 0.11*sin(x*5.01)))),
    bass: sample(40, 1.8, (x,t) => Math.exp(-2.8*t) *
      (sin(x - 0.8*Math.exp(-48*t)) + 0.38*sin(2*x) + 0.2*Math.exp(-10*t)*sin(3*x))),
    chime: sample(79, 2.4, (x,t) => Math.exp(-2.1*t) *
      (0.84*sin(x) + 0.16*sin(x*1.006) + 0.22*Math.exp(-7*t)*sin(2.76*x)
        + 0.12*Math.exp(-10*t)*sin(5.41*x))),
    // Two slightly detuned reeds with a gentle vibrato on held notes.
    reed: sample(71, 2.2, (x,t) => {
      const a = x + 0.43*sin(32*t)*Math.min(t*3,1)
      return (1-Math.exp(-45*t))*Math.exp(-0.74*t) *
        (0.52*sin(a) + 0.29*sin(1.004*a) + 0.17*sin(2*a) + 0.085*sin(3*a))
    }),
    // Little vowel sounds. The voices use different resonant harmonics.
    ah: sample(60, 0.2, (x,t) => Math.exp(-5*t) *
      (0.37*sin(x) + 0.32*sin(2*x) + 0.39*sin(3*x) + 0.12*sin(5*x))),
    oo: sample(60, 0.2, (x,t) => Math.exp(-6*t) *
      (0.62*sin(x) + 0.37*sin(2*x) + 0.14*sin(4*x))),
    // A heel strike starts bright and rapidly settles into a low thump.
    sole: sample(51, 0.18, (x,t) => {
      const a = x - 5*Math.exp(-210*t)
      return Math.exp(-33*t)*(0.65*sin(a) + 0.36*sin(2.23*a) + 0.25*sin(3.92*a))
    }),
    air: sample(60, 2, () => random(-1, 1)),
  }
}

export class Sound {
  constructor() {
    this.music = this.sfx = true
    this.paused = false
    this.measure = this.next = this.chain = 0
    this.lastStep = this.lastCoin = this.lastTalk = -1
    this.foot = 1
  }

  unlock() {
    if (this.paused || this.unavailable) return
    try {
      if (!this.ctx || this.ctx.state === 'closed') {
        const Audio = window.AudioContext || window.webkitAudioContext
        const ctx = this.ctx = new Audio()
        this.next = this.measure = 0
        this.lastStep = this.lastCoin = this.lastTalk = -1
        ctx.onstatechange = () => this._schedule()
        // Start output in the gesture itself, before synthesizing samples.
        // Some touch browsers allow audio on touchend but not pointerdown.
        this._wake()
        this.band = ctx.createGain()
        this.effects = ctx.createGain()
        this.duck = ctx.createGain()
        this.band.gain.value = +this.music
        this.effects.gain.value = +this.sfx
        const master = ctx.createDynamicsCompressor()
        master.threshold.value = -13
        master.knee.value = 12
        master.ratio.value = 5
        master.connect(ctx.destination)
        this.band.connect(this.duck).connect(master)
        this.effects.connect(master)
        // Quiet late reflection gives the small ensemble a shared space.
        const wall = ctx.createDelay()
        const room = ctx.createGain()
        wall.delayTime.value = 0.105
        room.gain.value = 0.095
        this.duck.connect(wall)
        this.effects.connect(wall)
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

  set({ music = this.music, sfx = this.sfx } = {}) {
    this.music = !!music
    this.sfx = !!sfx
    if (!this.ctx) return
    const t = this.ctx.currentTime
    this.band.gain.setTargetAtTime(+this.music, t, 0.04)
    this.effects.gain.setTargetAtTime(+this.sfx, t, 0.012)
    this._schedule()
  }

  pause(hidden) {
    this.paused = !!hidden
    if (!this.ctx) return
    if (hidden) {
      this.ctx.suspend().catch(() => {})
      this._schedule()
    } else {
      this.ctx.resume().catch(() => {})
      this._schedule()
    }
  }

  _sound(kind, note, at, duration, volume, pan = 0, dest = this.effects, end = note, attack = 0.006) {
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
    gain.gain.linearRampToValueAtTime(volume, at + attack)
    const release = kind === 'air' ? duration * 0.7 : Math.min(0.13, duration * 0.7)
    gain.gain.setValueAtTime(volume, at + Math.max(attack, duration - release))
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
    if (this.paused || !this.music || this.ctx.state !== 'running') return
    const now = this.ctx.currentTime
    if (this.next < now + 0.22) {
      const t = Math.max(this.next, now + 0.025)
      this._bar(this.measure++, t)
      this.next = t + 4 * beat
    }
    this.timer = setTimeout(() => this._schedule(), 1000 * (this.next - now - 0.2))
  }

  _bar(index, t) {
    const i = index % score.length
    const [name, melody] = score[i]
    const [bass, ...notes] = chords[name]
    const bridge = i >= 16 && i < 24
    const light = (index % 64 >= 32) !== bridge
    const play = (voice, pitch, offset, length, volume, pan, end, attack) =>
      this._sound(voice, pitch, t + offset, length, volume * random(1.29,1.42), pan, this.band, end, attack)

    for (const [step, pitch, length] of melody) {
      const duration = swing(step + length) - swing(step)
      const lead = bridge ? 'reed' : light ? 'pluck' : 'keys'
      play(lead, pitch, swing(step), duration + 0.08, step % 2 ? 0.066 : 0.085, 0.1)
      if (i < 8 && length >= 2) play('reed', pitch, swing(step)+0.014, duration, 0.036, -0.18)
      if (i >= 24 && step === 0) play('chime', pitch + 12, 0.01, 0.6, 0.025, -0.3)
    }
    play('bass', bass, 0, 0.79, 0.118, 0)
    if (i % 8 !== 7) play('bass', bass + (bass >= 42 ? -5 : 7), 2 * beat, 0.59, 0.09, 0)
    if (i % 4 === 3 && i !== 31) {
      const next = chords[score[i + 1][0]][0]
      play('bass', next - 1, swing(7), 0.26, 0.08, 0)
    }
    for (const step of (bridge ? [0,5] : i % 2 ? [1,4,7] : [0,3,6])) {
      const harmony = i % 8 === 6 && step >= 4 ? chords.D7.slice(1) : notes
      harmony.forEach((p,j) => play(light ? 'keys' : 'pluck', p, swing(step) + j*0.014,
        bridge ? 0.75 : 0.39, step === 7 ? 0.019 : 0.033, -0.3))
    }
    if (i % 8 !== 7) {
      for (const s of [2,6]) play('air', 91, swing(s), 0.135, 0.026, 0.28, 79)
      if (!bridge) for (const s of [0,3,4,7]) play('air', 111, swing(s), 0.07, 0.011, -0.18)
    }
    if (i % 8 === 7) {
      // Water at the quay, and an occasional short bird call in a phrase break.
      play('air', 81, 0, 1.95, 0.021, 0.34, 64, 1.1)
      if (i === 15) {
        play('chime', 89, 1.39, 0.12, 0.014, -0.55, 98, 0.035)
        play('chime', 98, 1.54, 0.22, 0.012, -0.53, 90, 0.02)
      }
    }
  }

  // Called as each letter appears. Articulate short syllables at speech
  // speed even if a frame reveals several characters at once.
  talk(speaker, character) {
    if (!this.ctx || this.paused || !this.sfx || !character || !/[\p{L}\p{N}]/u.test(character)) return
    const t = this.ctx.currentTime
    if (t - this.lastTalk < 0.091) return
    if (speaker !== this.speaker || t - this.lastTalk > 0.38) {
      this.speaker = speaker
      this.syllable = 0
      let hash = 0
      for (const c of String(speaker)) hash = (hash * 31 + c.codePointAt(0)) >>> 0
      this.voice = 57 + (hash % 10)
    }
    this.lastTalk = t
    const i = this.syllable++ % 6
    const pitch = this.voice + [0,2,4,0,2,-1][i]
    const kind = /[aeiy]/i.test(character) || i === 1 || i === 4 ? 'ah' : 'oo'
    this._sound(kind, pitch, t, i === 0 ? 0.081 : 0.064, 0.105, 0, this.effects,
      pitch + (i % 3 === 0 ? 3 : -2), 0.008)
  }

  play(name, winter = false) {
    if (!this.ctx || this.paused || !this.sfx) return
    const t = this.ctx.currentTime
    const note = (kind, pitch, offset, length, volume, end, attack) =>
      this._sound(kind, pitch, t + offset, length, volume, 0, this.effects, end, attack)
    const duckMusic = seconds => {
      const gain = this.duck.gain
      gain.cancelScheduledValues(t)
      gain.setTargetAtTime(0.38, t, 0.035)
      gain.setTargetAtTime(1, t + seconds, 0.22)
    }
    const flourish = (pitches, spacing, root) => {
      duckMusic(spacing * pitches.length)
      note('bass', root, 0, 0.68, 0.13)
      pitches.forEach((p,i) => {
        note('keys', p, i*spacing, 0.52, 0.12)
        note('chime', p+12, i*spacing + 0.009, 0.72, 0.05)
      })
    }
    switch (name) {
      case 'click':
        note('pluck', 76, 0, 0.08, 0.083, 73)
        note('air', 92, 0, 0.04, 0.046)
        break
      case 'step': {
        if (t - this.lastStep < 0.095) return
        this.lastStep = t
        this.foot *= -1
        const pan = this.foot*0.14
        const pitch = 52 + this.foot*1.4 + random(-1,1)
        this._sound('sole', pitch, t, 0.103, winter ? 0.073 : 0.14, pan, this.effects, pitch-4, 0.002)
        this._sound('air', random(89,96), t, 0.061, 0.142, pan, this.effects, 77, 0.003)
        if (winter) {
          this._sound('air', 105, t+0.026, 0.143, 0.081, pan, this.effects, 83, 0.028)
        } else {
          this._sound('sole', pitch+4, t+0.046, 0.059, 0.049, pan, this.effects, pitch)
        }
        break
      }
      case 'coin': case 'combo': {
        if (t - this.lastCoin < 0.04 && name === 'coin') return
        this.chain = t - this.lastCoin > 1 ? 0 : (this.chain + 1) % 6
        this.lastCoin = t
        const p = [72,74,76,79,81,83][this.chain]
        note('pluck', p-12, 0, 0.16, 0.09)
        note('chime', p, 0, 0.2, 0.128)
        note('chime', p+7, 0.066, 0.35, 0.087)
        if (name === 'combo') note('chime', p+12, 0.13, 0.51, 0.085)
        break
      }
      case 'dash':
        note('air', 60, 0, 0.36, 0.151, 94, 0.079)
        note('keys', 49, 0, 0.2, 0.068, 72)
        break
      case 'talk':
        note('pluck', 64, 0, 0.09, 0.073, 66)
        note('pluck', 71, 0.07, 0.13, 0.065)
        break
      case 'arrival':
        // A harbour breeze, two bells and the opening phrase of the theme.
        note('air', 64, 0, 1.56, 0.061, 85, 0.39)
        note('chime', 67, 0, 1.51, 0.1)
        note('chime', 74, 0.09, 1.3, 0.061)
        if (this.music) {
          duckMusic(1.52)
          note('bass', 43, 0, 1.47, 0.11)
          for (const [at,p,len] of [[0,71,0.42],[0.34,74,0.16],[0.46,76,0.31],[0.74,74,0.2],[0.94,79,0.75]]) {
            note('reed', p, at, len, 0.122)
            note('keys', p, at, len+0.09, 0.079)
          }
        }
        break
      case 'cat':
        note('pluck', 70, 0, 0.16, 0.115, 78, 0.055)
        note('keys', 78, 0.118, 0.34, 0.13, 67, 0.052)
        break
      case 'page':
        note('air', 78, 0, 0.14, 0.096, 101, 0.043)
        note('air', 91, 0.098, 0.184, 0.079, 60)
        break
      case 'bell':
        note('chime', 67, 0, 1.66, 0.131)
        note('chime', 74, 0.04, 1.32, 0.074)
        break
      case 'hit':
        note('bass', 56, 0, 0.2, 0.178, 34)
        note('air', 86, 0, 0.124, 0.111, 54)
        break
      case 'fail':
        note('keys', 67, 0, 0.18, 0.14, 66)
        note('keys', 64, 0.165, 0.18, 0.14, 63)
        note('pluck', 59, 0.32, 0.53, 0.14, 54)
        break
      case 'win': flourish([71,74,79], 0.084, 43); break
      case 'publish': flourish([67,71,74,78,81], 0.096, 43); break
      case 'level': flourish([64,67,71,74,79,83], 0.086, 40); break
      case 'dance': {
        const tick = 0.116
        duckMusic(17 * tick)
        // A little disco break for the victory dance.
        for (const i of [0,4,8,12,16]) {
          note('bass', 53, i*tick, 0.14, 0.135, 32)
          note('bass', i === 8 ? 38 : 43, i*tick, 0.3, 0.13)
          if (i === 16) break
          note('air', 105, (i+2)*tick, 0.14, 0.051, 88)
          if (i % 8) note('air', 84, i*tick, 0.135, 0.1, 72)
          for (const p of [59,64,69]) note('pluck', p, (i+2)*tick, 0.118, 0.06)
        }
        for (const [i,p] of [[0,71],[3,74],[6,76],[7,79],[10,81],[12,76],[14,74],[16,79]]) {
          note('keys', p, i*tick, i === 16 ? 0.65 : 0.2, 0.125)
        }
        note('chime', 86, 16*tick, 0.74, 0.071)
        break
      }
      case 'finish':
        flourish([67,71,74,79,76,74,71,74,79], 0.14, 43)
        note('bass', 38, 0.56, 0.5, 0.13)
        note('bass', 43, 1.12, 1.36, 0.16)
        for (const p of [59,62,69,74]) note('keys', p, 1.12, 1.56, 0.067)
        break
    }
  }
}
