const storeAtlas = canvas(2048, 2048);
function buildStores() {
  let a = storeAtlas;
  for (let i = 0; i < 16; i++) {
    a.save();
    a.translate((i % 4) * 512, floor(i / 4) * 512);
    a.beginPath();
    a.rect(0, 0, 512, 512);
    a.clip();
    let color = ['#48eaff', '#e975ff', '#ff4c46', '#ffc672'][i % 4];
    function rect(x, y, w, h, c) {
      a.fillStyle = c;
      a.fillRect(x, y, w, h);
    }
    function label(text, x, y, size, c) {
      a.fillStyle = c;
      a.font = 'bold ' + size + 'px Microsoft YaHei';
      a.fillText(text, x, y);
    }
    rect(0, 0, 512, 512, '#0a0c22');
    let vending = i > 11;
    if (vending) {
      rect(0, 0, 512, 512, color);
      rect(12, 16, 488, 480, '#242848');
      label(['SODA', 'MINT', 'KOLA', '茶   LAB'][i - 12], 42, 70, 57, '#e9fdff');
      rect(22, 82, 468, 294, '#8b92ab');
    }
    if (!vending) {
      let l = a.createLinearGradient(0, 0, 0, 512);
      l.addColorStop(0, '#0c1024');
      l.addColorStop(0.6, color);
      l.addColorStop(1, '#232239');
      rect(0, 0, 512, 512, l);
      for (let j = 0; j < 9; j++) rect(j * 65, 0, 52, 512, '#0a0e29da');
      rect(0, 0, 512, 39, '#080b1d');
      rect(0, 486, 512, 26, '#080b1d');
      if (i < 4) {
        for (let k = 0; k < 4; k++) {
          rect(k * 128 + 25, 28, 102, 140, '#ead3c5');
          for (let j = 0; j < 5; j++) rect(k * 128 + 38, 46 + j * 24, rnd(30, 72), 10, '#5d2636');
          rect(k * 128 + 25, 168, 102, 8, '#b6183c');
        }
        rect(0, 415, 512, 80, '#1c1529');
      } else if (i < 8) {
        for (let j = 0; j < 3; j++) {
          let x = 32 + j * 158;
          rect(x, 125, 138, 204, '#161432');
          rect(x + 9, 144, 120, 140, color);
          rect(x + 17, 152, 104, 124, '#110f21');
          label(['✧', '◉', '愛', '猫'][i % 4], x + 29, 246, 73, color);
          rect(x, 321, 138, 97, '#272c4e');
          rect(x, 346, 138, 6, color);
          for (let k = 0; k < 4; k++) rect(x + 61 + k * 16, 335, 10, 6, '#ff8574');
        }
      } else {
        rect(46, 70, 420, 365, '#08112a');
        for (let j = 0; j < 18; j++) rect(65, 90 + 18 * j, rnd(18, 370), 6, color + 'ac');
        label(['夜', '電', '港', '夢'][i % 4], 114, 366, 270, color);
      }
    }
    if (vending || i < 4)
      for (let j = 0; j < 3; j++) {
        let y = (vending ? 165 : 246) + j * (vending ? 93 : 81);
        rect(14, y, 484, 14, '#151431');
        rect(20, y, 472, 4, color);
        for (let k = 0; k < 9; k++) {
          let x = 32 + k * 51,
            h = rnd(39, 64);
          let c = pick(['#ff5f55', '#cbff6a', '#3af8ff', '#e890ff', '#1d2055', '#ffbd55']);
          rect(x, y - h, 32, h, c);
          rect(x + 6, y - h - 6, 20, 6, '#28283c');
          rect(x + 4, y - h + 3, 5, h - 9, '#ffffff70');
          rect(x, y - h * 0.72, 32, 17, '#fff7e5ab');
          rect(x + 4, y - h * 0.72 + 5, 19, 6, '#28283c');
        }
      }
    if (vending) {
      rect(48, 411, 263, 48, '#090c1c');
      rect(358, 410, 113, 30, color);
      label('PAY', 365, 434, 25, '#131735');
    }
    a.fillStyle = '#b5fbff18';
    a.beginPath();
    a.moveTo(157, 0);
    a.lineTo(293, 0);
    a.lineTo(142, 512);
    a.lineTo(0, 512);
    a.fill();
    a.restore();
  }
}
let keepSeed = seed;
buildStores();
seed = keepSeed;
const storeMat = surface(texture(storeAtlas)),
  localDetails = [],
  people = [];
function street(X, Z, id) {
  let B = new Batch(),
    A = new Batch(),
    saveSeed = seed;
  for (let k = 0; k < 4; k++) {
    let a = (k * PI) / 2,
      u = cos(a),
      v = sin(a),
      pos = (dx, dz) => [X + dx * u + dz * v, Z + dz * u - dx * v];
    function bx(dx, y, dz, w, h, d, c) {
      let [x, z] = pos(dx, dz);
      B.box(x, y, z, w, h, d, c, a);
    }
    function sign(dx, y, dz, w, h, n) {
      let [x, z] = pos(dx, dz);
      panel(A, x, y, z, a, w, h, 0xffffff, n);
    }
    for (let s = -2; s <= 2; s++) {
      let dx = s * 10.5,
        kind = floor(rnd(0, 12));
      placeDoor(pos(dx, 27.24), a);
      placeFrame(pos(dx, 27.083), a);
      if (s === 0 && (k % 2 === 1 || id === 3)) placeNoodle(pos(dx + 4.75, 29.662), a);
      if (id === 3 || kind < 4) placeAwning(pos(dx, 26.94), a);
      for (let j = -2; j <= 2; j++) {
        let x = dx + j * 2;
        sign(x, 2.83, 26.83, 1.97, 2.21, j === 0 ? 10 : (kind + abs(j) - 1) % 12);
        if (j === 0) {
          bx(x, 1.23, 27.18, 1.86, 1.85, 0.08, 0x14132a);
          bx(x + 0.6, 1.51, 27.28, 0.06, 0.56, 0.08, ice);
          bx(x, 1, 27.26, 1.74, 0.04, 0.08, pick(palette));
        }
      }
      for (let j = -2; j <= 2; j++) bx(dx + j * 2.06, 0.77, 27.18, 1.9, 0.26, 0.13, 0x101123);
    }
    for (let s of [-1, 1]) {
      let dx = s * 16;
      for (let i = 0; i < 2; i++) {
        let x = dx + i * 1.52;
        placeTerminal(pos(x, 27.7), a);
        bx(x, 1.49, 27.7, 1.48, 2.44, 1.09, 0x111525);
        sign(x, 1.52, 28.26, 1.37, 2.27, floor(rnd(12, 16)));
      }
      if (id === 3 || rnd() < 0.52) {
        for (let j = 0; j < 7; j++) {
          let x = s * (2.8 + j * 1.53),
            c = id === 3 ? 0xff421b : 0xff2463;
          placeLantern(pos(x, 28.98), a);
        }
      }
      let [x, z] = pos(12 * s, 29.3);
      people.push({ x, z, a });
    }
  }
  localDetails.push({ x: X, z: Z, list: [A.done(storeMat), B.done()] });
  seed = saveSeed;
}
function robot() {
  let o = group(),
    b = new Batch();
  b.box(0, 1.41, 0, 0.72, 0.52, 0.53, 0x717aa9);
  b.box(0, 1.43, 0.28, 0.61, 0.34, 0.04, 0x0c1132);
  b.box(0, 0.92, 0, 0.43, 0.38, 0.38, 0x1d1a3a);
  b.box(0, 0.77, 0, 0.37, 0.07, 0.37, teal);
  for (let s of [-1, 1]) {
    b.box(s * 0.145, 1.45, 0.31, 0.061, 0.137, 0.026, teal);
    b.box(s * 0.35, 1.41, 0, 0.1, 0.28, 0.38, 0x223158);
    b.box(s * 0.34, 0.96, 0, 0.13, 0.33, 0.27, 0xff7138);
  }
  b.beam([0.17, 1.66, 0], [0.24, 1.96, 0], 0.017, 0xff76af);
  b.box(0.24, 1.96, 0, 0.072, 0.074, 0.074, pink);
  b.done(solid, o);
  return o;
}
let robots = Array.from({ length: 15 }, messenger);
function animateDetails() {
  let near = 0;
  for (let { x, z, list } of localDetails) {
    let vis = hypot(x - cam.position.x, z - cam.position.z, cam.position.y) < 132;
    for (let o of list) o.visible = vis;
  }
  if (cam.position.y < 22)
    for (let { x, z, a } of people) {
      if (near === robots.length) break;
      if (hypot(x - pos.x, z - pos.z) > 72) continue;
      let o = robots[near++],
        d = sin(t * 0.51 + x) * 6;
      o.visible = true;
      o.position.set(x + cos(a) * d, 0.16 + sin(t * 2.4 + x) * 0.13, z - sin(a) * d);
      o.rotation.y = a + cos(t * 0.51 + x) * 1.3;
    }
  for (; near < robots.length; near++) robots[near].visible = false;
}
