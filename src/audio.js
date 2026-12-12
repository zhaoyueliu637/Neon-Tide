// Original scores. A sixteenth-note clock runs independently of the render loop.
let mixLevels = save.mix || [66, 70, 55],
  radio = save.radio || 0,
  muted = save.muted || false;
let desk,
  noiseBed,
  verbs,
  echo,
  engine,
  foley,
  beatNo = 0,
  beatAt = 0,
  station = -1,
  lastGear = 0,
  lastStep = 0,
  lastPass = 0,
  lastHit = -10;
const stations = ['自动', '潮汐', '赤线', '浮空'];
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
function gain(v, to) {
  let g = AC.createGain();
  g.gain.value = v;
  if (to) g.connect(to);
  return g;
}
function filterNode(type, f, q = 0.55) {
  let b = AC.createBiquadFilter();
  b.type = type;
  b.frequency.value = f;
  b.Q.value = q;
  return b;
}
function panTo(x, to) {
  let p = AC.createStereoPanner();
  p.pan.value = clamp(x, -1, 1);
  p.connect(to);
  return p;
}
function smooth(p, v, r = 0.055) {
  p.setTargetAtTime(v, AC.currentTime, r);
}
function initAudio() {
  if (AC) return;
  AC = new AudioContext({ latencyHint: 'interactive' });
  let comp = AC.createDynamicsCompressor();
  comp.threshold.value = -13;
  comp.knee.value = 11;
  comp.ratio.value = 5;
  comp.attack.value = 0.004;
  comp.release.value = 0.21;
  let out = gain(0.82, AC.destination);
  comp.connect(out);
  bus = gain(0, comp);
  desk = mixLevels.map((v) => gain(v / 100, bus));
  function buffer(d, ir = false) {
    let a = AC.createBuffer(2, floor(AC.sampleRate * d), AC.sampleRate);
    for (let i = 0; i < 2; i++) {
      let v = a.getChannelData(i),
        prev = 0;
      for (let j = 0; j < v.length; j++) {
        let k = Math.random() * 2 - 1;
        prev = 0.4 * prev + 0.6 * k;
        v[j] = ir ? prev * (1 - j / v.length) ** 3.5 : k;
      }
    }
    return a;
  }
  noiseBed = buffer(3.37);
  let cv = AC.createConvolver();
  cv.buffer = buffer(2.75, true);
  verbs = gain(0.41, cv);
  cv.connect(desk[0]);
  echo = gain(0.26);
  for (let side of [-1, 1]) {
    let d = AC.createDelay(1);
    d.delayTime.value = side < 0 ? 0.321 : 0.48;
    let f = filterNode('lowpass', 3100);
    echo.connect(d);
    d.connect(f);
    f.connect(panTo(side * 0.73, desk[0]));
    f.connect(gain(0.32, d));
  }
  engine = [];
  for (let i = 0; i < 5; i++) {
    let o = AC.createOscillator(),
      f = filterNode('lowpass', 360),
      g = gain(0, panTo([0, -0.28, 0.28, 0.102, -0.18][i], desk[1]));
    o.type = ['triangle', 'sawtooth', 'sawtooth', 'sine', 'sine'][i];
    o.connect(f).connect(g);
    o.start();
    engine.push({ o, f, g });
  }
  foley = [];
  for (let [type, f, src] of [
    ['highpass', 2500, 2],
    ['lowpass', 380, 2],
    ['bandpass', 450, 1],
    ['highpass', 1400, 1],
    ['bandpass', 880, 2],
  ]) {
    let o = AC.createBufferSource(),
      b = filterNode(type, f),
      g = gain(0, desk[src]);
    o.buffer = noiseBed;
    o.loop = true;
    o.playbackRate.value = 0.75 + foley.length * 0.134;
    o.connect(b).connect(g);
    o.start();
    foley.push({ g, b });
  }
  setInterval(scoreTick, 35);
}
function soundIcon() {
  let enabled = !muted;
  $('sound').textContent = enabled ? '♫　声音 开' : '♫　声音 关';
}
function startAudio() {
  if (muted || !window.AudioContext) return;
  initAudio();
  AC.resume();
  audioOn = true;
  smooth(bus.gain, 1, 0.14);
  soundIcon();
  scoreTick();
}
function sound() {
  muted = !muted;
  save.muted = muted;
  persist();
  if (muted) {
    audioOn = false;
    if (bus) smooth(bus.gain, 0, 0.04);
  } else startAudio();
  soundIcon();
}
function voice(
  at,
  n,
  len,
  amp,
  type = 'sine',
  pan = 0,
  attack = 0.01,
  end = 0,
  dest = 0,
  send = false,
  cut = 0,
) {
  if (!audioOn || amp < 0.00001) return;
  let o = type === 'noise' ? AC.createBufferSource() : AC.createOscillator();
  if (type === 'noise') {
    o.buffer = noiseBed;
    o.loop = true;
  } else {
    o.type = type;
    o.frequency.setValueAtTime(n, at);
    if (end) o.frequency.exponentialRampToValueAtTime(end, at + len * 0.86);
  }
  let env = gain(0.00001),
    p = panTo(pan, desk[dest]);
  env.connect(p);
  if (cut) {
    let f = filterNode(cut < 0 ? 'highpass' : type === 'noise' ? 'bandpass' : 'lowpass', abs(cut), 0.78);
    o.connect(f).connect(env);
  } else o.connect(env);
  if (send) {
    p.connect(verbs);
    if (send === 2) p.connect(echo);
  }
  env.gain.setValueAtTime(0.00001, at);
  env.gain.linearRampToValueAtTime(amp, at + attack);
  env.gain.exponentialRampToValueAtTime(0.00001, at + len);
  if (type === 'noise') o.start(at, Math.random() * 2);
  else o.start(at);
  o.stop(at + len + 0.02);
  return p;
}
function tone(n, l, w = 0, type = 'sine', v = 0.24) {
  if (audioOn) voice(AC.currentTime + w, n, l, v, type, 0, 0.009, 0, 1);
}
function cue(id, pan = 0) {
  if (!audioOn) return;
  let now = AC.currentTime;
  if (id === 'enter') {
    voice(now, 108, 0.34, 0.54, 'triangle', pan, 0.003, 39, 1);
    voice(now + 0.09, 360, 0.48, 0.13, 'sine', pan, 0.022, 808, 1);
  }
  if (id === 'thud' && now - lastHit > 0.4) {
    lastHit = now;
    voice(now, 110, 0.29, 0.48, 'sine', 0, 0.004, 38, 1);
    voice(now, 0, 0.44, 0.29, 'noise', pan, 0.01, 0, 1, false, 420);
  }
  if (id === 'pulse') {
    voice(now, 1290, 0.34, 0.153, 'sine', pan, 0.006, 98, 1);
    voice(now, 404, 0.41, 0.18, 'triangle', pan, 0.004, 58, 1);
    voice(now, 0, 0.31, 0.13, 'noise', pan, 0.016, 0, 1, false, 5400);
  }
  if (id === 'hit') {
    [76, 83, 88].forEach((k, i) => voice(now + i * 0.052, hz(k), 0.67, 0.14, 'sine', pan, 0.003, 0, 1));
  }
  if (id === 'boost') {
    voice(now, 65, 1.07, 0.24, 'triangle', 0, 0.08, 270, 1);
    voice(now, 0, 0.96, 0.28, 'noise', 0, 0.064, 0, 1, false, 970);
  }
}
const tunes = [
  [
    96,
    [38, 34, 41, 36, 38, 34, 43, 36],
    [
      [0, 3, 7, 10, 14],
      [0, 4, 7, 11, 14],
      [0, 4, 7, 11, 14],
      [0, 4, 7, 9, 14],
    ],
    [
      81, 0, 77, 0, 76, 74, 0, 72, 74, 0, 0, 77, 0, 76, 0, 0, 69, 0, 72, 0, 74, 0, 0, 76, 77, 0, 81, 0,
      79, 76, 0, 0,
    ],
  ],
  [
    132,
    [33, 33, 29, 31, 33, 36, 29, 31],
    [
      [0, 3, 7, 10],
      [0, 3, 7, 14],
      [0, 4, 7, 11],
      [0, 4, 7, 9],
    ],
    [
      76, 0, 76, 72, 0, 69, 72, 0, 79, 0, 76, 0, 72, 0, 71, 0, 69, 72, 76, 0, 81, 0, 79, 0, 76, 0, 74,
      72, 0, 71, 0, 67,
    ],
  ],
  [
    80,
    [36, 43, 40, 41, 36, 43, 45, 41],
    [
      [0, 4, 7, 11, 14],
      [0, 4, 7, 9, 14],
      [0, 3, 7, 10, 14],
      [0, 4, 7, 11, 14],
    ],
    [
      79, 0, 0, 83, 0, 84, 0, 0, 86, 0, 0, 83, 81, 0, 0, 0, 76, 0, 79, 0, 83, 0, 0, 81, 79, 0, 76, 0, 74,
      0, 0, 0,
    ],
  ],
];
function scoreTick() {
  if (!audioOn || AC.state !== 'running') return;
  let choice = radio ? radio - 1 : eventMode === 1 || arcade ? 1 : mode === 2 && playing ? 2 : 0;
  if (station !== choice) {
    station = choice;
    beatNo = 0;
    beatAt = AC.currentTime + 0.04;
  }
  let [tempo, bass, chords, mel] = tunes[station],
    d = 15 / tempo;
  if (beatAt < AC.currentTime) beatAt = AC.currentTime + 0.02;
  while (beatAt < AC.currentTime + 0.22) {
    let at = beatAt,
      k = beatNo % 16,
      bar = floor(beatNo / 16) % 32,
      r = bass[bar % 8],
      ch = chords[bar % 4],
      hot = station === 1,
      air = station === 2,
      breakdown = bar >= 16 && bar < 20;
    if (k === 0) {
      for (let [i, v] of ch.entries())
        for (let s of [-1, 1]) {
          let n = hz(r + 12 + v) * (1 + s * 0.0022);
          voice(
            at + i * 0.027,
            n,
            d * 35,
            0.038,
            air ? 'triangle' : 'sawtooth',
            s * (0.32 + 0.12 * i),
            d * 3,
            0,
            0,
            1,
            620 + i * 260,
          );
        }
    }
    if (!breakdown) {
      if (k % 4 === 0 && (!air || k % 8 === 0)) {
        voice(at, 158, 0.48, 0.62, 'sine', 0, 0.002, 31);
        voice(at, 1230, 0.056, 0.16, 'triangle', 0, 0.001, 51);
      }
      if (hot ? k % 2 === 1 : [0, 3, 6, 10, 12, 14].includes(k)) {
        let f = hz(r + (k === 14 || k === 7 ? 12 : 0));
        voice(at + 0.013, f, d * 3.8, 0.32, 'sine');
        voice(at + 0.014, f * 2, d * 2.9, 0.105, 'sawtooth', 0.02, 0.01, 0, 0, false, 420);
      }
      if (k === 4 || k === 12) {
        voice(at, 195, 0.21, 0.22, 'triangle', 0, 0.002, 105);
        for (let i = 0; i < 3; i++)
          voice(
            at + i * 0.011,
            0,
            0.27 + i * 0.04,
            0.125,
            'noise',
            i * 0.27 - 0.27,
            0.003,
            0,
            0,
            1,
            1850 + i * 470,
          );
      }
      if (k % 2 === 0 || hot || bar % 4 === 3)
        voice(
          at + (k % 2 ? 0.009 : 0),
          0,
          k % 4 === 2 ? 0.27 : 0.086,
          k % 2 ? 0.033 : 0.066,
          'noise',
          k % 4 === 2 ? 0.39 : -0.35,
          0.002,
          0,
          0,
          false,
          -7600,
        );
    }
    if (k % 2 === 0) {
      let n = mel[(bar % 4) * 8 + k / 2];
      if (n && bar % 8 < 6) {
        if (bar >= 20 && bar <= 23) n += 12;
        voice(at, hz(n), d * 6, 0.122, 'triangle', 0.23, 0.016, 0, 0, 2, 4300);
        voice(at, hz(n + 12) * 0.998, d * 2.7, 0.037, 'sine', -0.37, 0.004, 0, 0, 2);
      }
    }
    if ((hot || bar % 8 > 3) && !breakdown && k % 2 === 1)
      voice(
        at,
        hz(r + 24 + ch[(k + bar) % ch.length]),
        d * 2.9,
        0.054,
        'triangle',
        sin(k * 1.2) * 0.74,
        0.005,
        0,
        0,
        2,
      );
    beatNo++;
    beatAt += d;
  }
}
function soundtrack() {
  if (!audioOn) return;
  let v = abs(speed),
    active = playing && !overlay && !photo,
    air = mode === 2,
    gear = floor(v / 13),
    rpm = air ? 57 + v * 0.85 : 32 + v * 0.87 + (v % 13) * 2.7;
  if (mount?.type === 1) rpm *= 1.65;
  if (active && gear > lastGear && mode === 1)
    voice(AC.currentTime, 126, 0.19, 0.27, 'triangle', 0, 0.008, 54, 1);
  lastGear = gear;
  let amp = active && mode ? 0.058 + v * 0.00125 + boost * 0.033 : 0;
  for (let [i, { o, g, f }] of engine.entries()) {
    smooth(o.frequency, rpm * (air ? [1, 2.005, 3.006, 4, 4.047] : [1, 2, 2.018, 3, 0.51])[i], 0.034);
    smooth(g.gain, amp * (air ? [0.6, 0.25, 0.15, 0.37, 0.33] : [1, 0.37, 0.27, 0.45, 0.45])[i]);
    smooth(f.frequency, 250 + v * 9 + boost * 240);
  }
  let sea = clamp((pos.x - 214) / 62, 0, 1);
  let params = [
    envID === 2 ? 0.013 : envID === 0 ? 0.077 : 0.002,
    0.095 + sea * (0.25 + 0.09 * sin(t * 1.8)),
    active ? v * 0.0035 : 0,
    active && mode === 1 && held('Space') ? min(0.26, v * 0.009) : 0,
    sea * (0.046 + 0.03 * sin(t * 1.6)),
  ];
  for (let [i, { g }] of foley.entries()) smooth(g.gain, params[i], 0.17);
  smooth(desk[0].gain, (mixLevels[0] / 100) * (overlay ? 0.45 : 1), 0.21);
  if (!active) return;
  let now = AC.currentTime;
  if (!mode && v > 1 && grounded && now > lastStep) {
    lastStep = now + 2.1 / v;
    voice(now, 104, 0.155, 0.16, 'triangle', 0, 0.005, 46, 1);
    voice(now, 0, 0.211, 0.19, 'noise', sin(now * 12) * 0.23, 0.01, 0, 1, false, wet ? 1840 : 560);
  }
  if (now > lastPass) {
    for (let { o } of traffic)
      if (o.visible && pos.distanceTo(o.position) < 18) {
        let side = clamp(
          ((o.position.x - pos.x) * cos(yaw)) / 12 + ((o.position.z - pos.z) * sin(yaw)) / 12,
          -0.88,
          0.88,
        );
        let p = voice(now, 139, 0.93, 0.165, 'triangle', side, 0.21, 63, 2);
        p.pan.linearRampToValueAtTime(-side, now + 0.85);
        voice(now, 0, 1.28, 0.25, 'noise', side, 0.21, 0, 2, false, 570);
        lastPass = now + 1.5;
        break;
      }
  }
}
soundIcon();
