const glass = canvas(512, 1024);
glass.fillStyle = '#10132a';
glass.fillRect(0, 0, 512, 1024);
for (let j = 0; j < 32; j++) {
  let tone = pick(['#b9ffff', '#6897ff', '#ffa58c', '#807cdf', '#ffdeba', '#54e6ff']);
  for (let i = 0; i < 16; i++) {
    let x = i * 32,
      y = j * 32;
    glass.globalAlpha = 1;
    glass.fillStyle = pick(['#1d2442', '#252643', '#151733']);
    glass.fillRect(x, y, 31, 28);
    if (rnd() < 0.62) continue;
    glass.globalAlpha = pick([0.12, 0.26, 0.4, 0.55, 0.93]);
    glass.fillStyle = tone;
    glass.fillRect(x + 2, y + 4, 28, 18);
    glass.fillStyle = '#090922';
    glass.fillRect(x + 16, y + 4, 2, 18);
    glass.fillRect(x + 2, y + 17, rnd(8, 26), 5);
  }
}
const facade = surface(
  texture(glass),
  `
vec3 n=normalize(cross(dFdx(P),dFdy(P))),r=reflect(normalize(P-cameraPosition),n);
vec2 cell=v*vec2(16.,32.);
vec2 loc=fract(cell),aa=fwidth(cell);
float reflection=.5+.5*cos(r.x*14.+r.z*19.+sin(r.y*11.));
float line=max(1.-smoothstep(.015,.037+aa.x*.7,abs(loc.x-.5)),1.-smoothstep(.018,.047+aa.y*.68,abs(loc.y-.84)));
float band=1.-smoothstep(.0,.23+aa.y,abs(loc.y-.87));
float louver=sin(cell.y*48.)*smoothstep(.8,1.,c.r);
c+=vec3(.059,.085,.154)*(.72+reflection)*(.82+.48*r.y);
c=mix(c,vec3(.05,.053,.108),band*.74);
c=mix(c,vec3(.106,.134,.215),line*(1.-smoothstep(.2,1.,aa.x))*.86);
c+=vec3(.12,.094,.067)*louver;
c+=vec3(.11,.14,.22)*pow(max(.0,reflection),16.)*max(0.,r.y);
c*=.59+.5*smoothstep(10.,39.,P.y);`,
);
let win = facade;
const atlas = canvas(2048, 2048);
let brands = [
  '夜行電波',
  '霓潮',
  '新世界',
  '無重力',
  '星港',
  '深夜食堂',
  '極楽',
  '雲上',
  'VOID // 09',
  'NEON TIDE',
  '電  子  商  会',
  '夜  市  24H',
  'ORBITAL',
  'HYPER  FM',
  '拉 麺  横 丁',
  '夢境機関',
];
for (let i = 0; i < 16; i++) {
  let a = atlas;
  a.save();
  a.translate((i % 4) * 512, floor(i / 4) * 512);
  let fg = [
    '#ff2779',
    '#61fbff',
    '#fff1ae',
    '#ff81ff',
    '#46d6ff',
    '#ff5629',
    '#fc2d91',
    '#bffcff',
    '#78feff',
    '#ffebc1',
    '#e38dff',
    '#ff427a',
    '#5afbff',
    '#c9ff37',
    '#ff8654',
    '#fdd8ff',
  ][i];
  let bg = [
    '#300429',
    '#071235',
    '#ad104c',
    '#3b0f86',
    '#13226d',
    '#270822',
    '#350d31',
    '#196bb5',
    '#082249',
    '#d21352',
    '#381261',
    '#420922',
    '#1d1385',
    '#151335',
    '#4f122d',
    '#c81567',
  ][i];
  a.fillStyle = bg;
  a.fillRect(0, 0, 512, 512);
  a.lineWidth = 5;
  a.strokeStyle = fg;
  a.strokeRect(12, 12, 488, 488);
  a.fillStyle = fg;
  a.textAlign = 'center';
  a.textBaseline = 'middle';
  function txt(s, x, y, w, h) {
    a.save();
    a.translate(x, y);
    a.font = '900 100px Microsoft YaHei,Arial';
    a.scale(w / a.measureText(s).width, h / 100);
    a.fillText(s, 0, 0);
    a.restore();
  }
  if (i < 8) {
    txt('N ° 0' + i + '   /   N E O', 256, 35, 340, 20);
    a.shadowBlur = 15;
    a.shadowColor = fg;
    let s = brands[i];
    [...s].forEach((c, j) => txt(c, 256, 60 + ((j + 0.5) * 388) / s.length, 368, 337 / s.length));
    txt(['RADIO', 'TIDE', 'FUTURE', 'ZERO G', 'PORT', 'DINER', 'EDEN', 'SKY'][i], 256, 474, 280, 23);
  } else {
    txt(brands[i], 256, 232, 440, 244);
    txt('N E O   •   T O K Y O     /     2 0 8 9', 256, 419, 395, 46);
    for (let j = 0; j < 24; j++) a.fillRect(42 + j * 18, 46, rnd(2, 16), 26);
  }
  a.fillStyle = '#06031b26';
  for (let j = 0; j < 512; j += 5) a.fillRect(0, j, 512, 1);
  a.restore();
}
let billboard = surface(texture(atlas), 'c*=.98+.07*sin(P.y*7.+time*4.);');
const blocks = [],
  S = 84;
function panel(B, x, y, z, a, w, h, col, id) {
  let l = w * 0.5 * cos(a),
    d = w * 0.5 * sin(a),
    u = (id % 4) * 0.25,
    v = 0.75 - floor(id / 4) * 0.25;
  B.quad(
    [x - l, y - h / 2, z + d],
    [x + l, y - h / 2, z - d],
    [x + l, y + h / 2, z - d],
    [x - l, y + h / 2, z + d],
    col,
    u + 0.002,
    v + 0.002,
    u + 0.248,
    v + 0.248,
  );
}
let lights = [];
function glow(x, y, z, c, r) {
  lights.push(x, y, z, ...rgb(c), r);
}
function district(x, z) {
  return hillZone(x, z)
    ? 5
    : x > 240 && z > -102
      ? 6
      : z < -125
        ? x < 0
          ? 2
          : 1
        : z > 125
          ? x > 0
            ? 4
            : 3
          : abs(x) < 125
            ? 0
            : x < 0
              ? 2
              : 1;
}
let names = ['潮汐中央区', '天穹港', '紫电工业区', '赤霞夜市', '极光湾', '风岚岭', '星环海岸'];
for (let i = -5; i < 5; i++)
  for (let j = -5; j < 5; j++) {
    let startB = blocks.length,
      startL = lights.length;
    let X = (i + 0.5) * S,
      Z = (j + 0.5) * S,
      id = district(X, Z),
      accent = [teal, 0x418cff, violet, red, 0x26fbc9, violet, teal][id],
      B = new Batch(),
      F = new Batch(),
      A = new Batch();
    B.box(X, 0.105, Z, 62, 0.21, 62, 0x24213c);
    B.box(X, 0.195, Z, 61, 0.12, 61, 0x191732);
    function tower(x, z, w, d, y, h, c, lux) {
      blocks.push({ x, z, w: w / 2, d: d / 2, y, h: y + h });
      if (y > 0) {
        rnd();
        rnd();
        let cap = h > 22 ? rnd(0.26, 0.7) : 0.58,
          spire = h > 22 && rnd() < 0.72 ? rnd(7, 25) : 0;
        if (id < 5)
          towerShell(
            B,
            F,
            x,
            z,
            w,
            d,
            y,
            h,
            c,
            lux,
            cap,
            spire,
            abs(round(x * 0.41 + z * 0.69 + h)) % 4,
          );
        return;
      }
      B.box(x, y + h * 0.5, z, w - 0.05, h, d - 0.05, 0x16142a);
      for (let s of [-1, 1]) {
        let l = x + s * w * 0.5,
          r = x - s * w * 0.5,
          m = z + s * d * 0.5,
          n = z - s * d * 0.5;
        F.quad([r, y, m], [l, y, m], [l, y + h, m], [r, y + h, m], lux, 0, 0, w / 30, h / 73);
        F.quad([l, y, m], [l, y, n], [l, y + h, n], [l, y + h, m], rgb(lux, 0.79), 0, 0, d / 30, h / 73);
        B.box(l, y + h / 2, m, 0.56, h, 0.56, 0x131127);
        if (rnd() < 0.65) B.box(l, y + h * 0.62, m, 0.63, h * 0.7, 0.63, rgb(c, 0.84));
      }
      B.box(x, y + h, z, w + 0.7, 1, d + 0.7, 0x211932);
      B.box(x, y + h - 0.8, z, w + 0.3, 0.36, d + 0.3, c);
      if (h > 22) {
        let f = rnd(0.22, 0.7);
        B.box(x, y + h + 1.6, z, w * f, 3.2, d * f, 0x192246);
        B.box(x, y + h + 3.3, z, w * f, 0.18, d * f, c);
        if (rnd() < 0.72) {
          let l = rnd(6, 24);
          B.box(x, y + h + l * 0.5, z, 0.36, l, 0.36, 0x212041);
          B.box(x, y + h + l, z, 0.34, 1, 0.34, red);
          glow(x, y + h + l, z, red, 4);
        }
        for (let k = 1; k < h / 13; k++) B.box(x, y + k * 13, z, w + 0.24, 0.38, d + 0.24, 0x101125);
      }
    }
    tower(X, Z, 53, 53, 0, 11, accent, 0x9585aa);
    for (let a of [-1, 1])
      for (let b of [-1, 1]) {
        let x = X + a * 13.2,
          z = Z + b * 13.2,
          h = rnd(16, 119) * (id === 3 ? 0.55 : 1);
        if (abs(x) < 33 && z < 0) h *= 0.54;
        let c = pick([accent, ...palette]);
        tower(x, z, rnd(18, 25), rnd(18, 25), 11, h, c, pick([0xb7b9e4, 0x6866a8, 0xaca7dd, 0xbbd3fa]));
        if (rnd() < 0.46) tower(x, z, 14, 14, h + 14, rnd(7, 32), accent, 0x998aca);
      }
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
      let c = pick([accent, pink, amber, teal]);
      bx(0, 0.27, 30.6, 59, 0.07, 0.14, c);
      bx(0, 4.9, 27.4, 53, 0.6, 2.2, 0x1c1c37);
      bx(0, 4.89, 28.54, 52, 0.125, 0.12, c);
      for (let s = -2; s <= 2; s++) {
        let dx = s * 10.5,
          cl = pick(palette);
        bx(dx, 2.45, 26.6, 9.9, 4.4, 0.38, rgb(cl, 0.36));
        bx(dx, 3.94, 26.88, 9.7, 0.18, 0.1, ice);
        for (let m = -2; m <= 2; m++) bx(dx + m * 2, 2.28, 26.94, 0.14, 4.2, 0.38, 0x11112a);
        bx(dx, 1, 26.94, 9.8, 1.5, 0.38, 0x20162c);
        sign(dx, 6.94, 26.88, 9.8, 2.95, 8 + (((s + 2) * 3 + k + i * 4 + j * 3 + 80) % 8));
        rnd();
      }
      for (let s of [-1, 1]) {
        let dx = s * 22.7,
          y = rnd(13, 19),
          n = floor(rnd(0, 8));
        if (X === 42 && Z === -42 && k === 3) {
          n = s === 1 ? 0 : 1;
          y = 14;
        }
        bx(dx, y, 27.6, 4.95, 19, 1.6, 0x15122a);
        sign(dx, y, 28.45, 4.55, 18.6, n);
        let [x, z] = pos(dx, 28.53);
        glow(x, y, z, [pink, teal, pink, violet, teal, red, pink, teal][n], 14);
        if (id < 5) placeLight(pos(s * 25, 30.33), a);
        [x, z] = pos(s * 25, 33.5);
        glow(x, 7.36, z, ice, 4.3);

        if (id < 5) for (let q = 0; q < 4; q++) placePole(pos(s * (q * 5 + 3), 30), a);
      }
      if (rnd() < 0.72) {
        bx(0, 15, 26, 17, 6, 1.4, 0x111122);
        sign(0, 15, 26.75, 16.7, 5.8, floor(rnd(8, 16)));
      }
    }
    if (id >= 5) {
      blocks.length = startB;
      lights.length = startL;
      continue;
    }
    street(X, Z, id);
    B.done();
    F.done(win);
    A.done(billboard);
  }
skyRoutes();
streetTextures();
cables();
let distant = new Batch();
for (let i = 0; i < 440; i++) {
  let a = rnd(0, 2 * PI),
    r = rnd(532, 765),
    x = r * sin(a),
    z = r * cos(a),
    h = rnd(48, 278);
  if (abs(x) < 110 && z < 0) h *= 0.21;
  distant.box(x, h / 2 - 3, z, rnd(16, 48), h, 28, 0x151237);
  distant.box(x, h, z, 19, 0.9, 29, pick(palette));
}
distant.done(
  surface(
    null,
    `if(C.r<.3&&length(vec2(dFdx(P.y),dFdy(P.y)))>.005){
vec2 w=vec2((P.x+P.z)*.33,P.y*.29);float rnd=fract(sin(dot(floor(w),vec2(1.334,32.537)))*3824.);
c+=vec3(.19,.35,.64)*step(.72,rnd)*step(.51,fract(w.y))*step(.25,fract(w.x));}`,
  ),
);
function ring(B, x, y, z, r, w, col, vertical = false, start = 0, end = 2 * PI) {
  function p(a, l) {
    return [x + l * cos(a), y + (vertical ? l * sin(a) : 0), z + (vertical ? 0 : l * sin(a))];
  }
  for (let j = 0; j < 96; j++) {
    let a = mix(start, end, j / 96),
      b = mix(start, end, (j + 1) / 96);
    B.quad(p(a, r), p(b, r), p(b, r + w), p(a, r + w), col);
  }
}
let landmarks = [];
for (let [x, z, y, c] of [
  [210, -210, 171, teal],
  [-210, -42, 166, violet],
  [210, 210, 150, 0x29ffae],
  [-126, 210, 112, amber],
]) {
  let b = new Batch();
  for (let k = 0; k < 4; k++) ring(b, 0, k * 2, 0, 25 + k * 1.7, 0.62, c);
  for (let k = 0; k < 12; k++) ring(b, 0, 7, 0, 32, 4, ice, false, (k * PI) / 6, (k * PI) / 6 + 0.25);
  for (let i = 0; i < 4; i++) {
    let a = (i * PI) / 2;
    b.beam([15 * cos(a), -85, 15 * sin(a)], [0, 36, 0], 1, c);
  }
  let o = b.done();
  o.position.set(x, y, z);
  landmarks.push(o);
}
function flares(arr, parent = scene) {
  let g = new T.BufferGeometry(),
    p = [],
    uv = [],
    idx = [],
    c = [];
  for (let i = 0; i < arr.length; i += 7) {
    let n = p.length / 3;
    for (let j = 0; j < 4; j++) {
      p.push(...arr.slice(i, i + 3));
      c.push(...arr.slice(i + 3, i + 6));
    }
    let r = arr[i + 6];
    uv.push(-r, -r, r, -r, r, r, -r, r);
    idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  for (let [a, v, n] of [
    ['position', p, 3],
    ['uv', uv, 2],
    ['tint', c, 3],
  ])
    g.setAttribute(a, new T.Float32BufferAttribute(v, n));
  g.setIndex(idx);
  return mesh(
    g,
    shader(
      `attribute vec3 tint;varying vec3 c;varying vec2 v;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);c=tint*exp(-length(p.xyz)*.008);p.xy+=uv*.5;p.z+=min(.32,abs(uv.x)*.05);v=sign(uv);gl_Position=projectionMatrix*p;}`,
      `varying vec2 v;varying vec3 c;void main(){float d=length(v);gl_FragColor=vec4(c*(.36*exp(-d*4.)+.52*exp(-d*15.)+.14*exp(-abs(v.y)*45.-abs(v.x)*3.)),1.);}`,
      {},
      { transparent: true, depthWrite: false, blending: T.AdditiveBlending },
    ),
    parent,
  );
}
flares(lights);
let rainGeo = new T.BufferGeometry(),
  drops = [];
for (let i = 0; i < 4200; i++) {
  let x = rnd(-23, 23),
    z = rnd(-23, 23),
    y = rnd(0, 25);
  drops.push(x, y, z, x + 0.04, y + 0.36, z);
}
rainGeo.setAttribute('position', new T.Float32BufferAttribute(drops, 3));
let rain = new T.LineSegments(
  rainGeo,
  shader(
    `uniform float time;varying float d;void main(){vec3 p=position-cameraPosition;p.xz=mod(p.xz+vec2(23.+time*1.3,23.),46.)-23.;p.y=mod(p.y-time*19.,25.)-9.;d=1.-smoothstep(3.,22.,length(p));gl_Position=projectionMatrix*viewMatrix*vec4(p+cameraPosition,1.);}`,
    `varying float d;void main(){gl_FragColor=vec4(.57,.79,1.,d*.27);}`,
    {},
    { transparent: true, depthWrite: false, blending: T.AdditiveBlending },
  ),
);
rain.frustumCulled = false;
scene.add(rain);
