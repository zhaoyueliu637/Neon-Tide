// Suspension viaduct and coastal lights
const viaduct = new Batch(),
  coastLights = [];
for (let z of [-54, 74, 202, 330]) {
  for (let x of [382, 406]) {
    viaduct.beam([x, 0, z], [x, 62, z], 1.7, 0x426186);
    viaduct.beam([x - 1.73, 12, z], [x - 1.73, 61, z], 0.16, x === 382 ? teal : pink);
    viaduct.box(x, 62, z, 0.9, 1.6, 0.82, red);
    coastLights.push(x, 62, z, 1, 0.13, 0.28, 8);
    if (z < 330) {
      let c = (i) => [x, 23 + 38 * (i / 16 - 1) ** 2, z + i * 4];
      for (let i = 0; i < 32; i++) {
        viaduct.beam(c(i), c(i + 1), 0.24, x === 382 ? ice : amber);
        viaduct.beam(c(i), [x, 18, z + i * 4], 0.093, 0xb88ad6);
      }
    }
  }
  for (let j = 0; j < 2; j++) {
    viaduct.beam([382, 38 + j * 11, z], [406, 47 + j * 11, z], 0.74, 0x734aad);
    viaduct.beam([406, 38 + j * 11, z], [382, 47 + j * 11, z], 0.74, 0x734aad);
  }
}
viaduct.box(394, 17, 136, 25, 1.9, 462, 0x2a2951);
viaduct.box(381.38, 17, 136, 0.14, 0.21, 462, pink);
for (let z = -90; z < 365; z += 11) {
  viaduct.box(381, 18, z, 0.61, 0.37, 3, ice);
  coastLights.push(381, 18, z, 0.08, 0.65, 1, 4.5);
}
viaduct.done();
flares(coastLights);
let flora = new Batch(),
  blossomLights = [];
function crown(x, y, z, rx, ry, rz, col) {
  blossom(x, y, z, rx, ry, rz, col);
  for (let j = 0; j < 32; j++) rnd();
}
for (let x = -199; x >= -339; x -= 14) {
  let s = pick([-1, 1]),
    z = trailZ(x) + s * rnd(13, 17),
    y = elevation(x, z),
    h = rnd(5, 9);
  flora.beam([x, y - 0.52, z], [x + 1, y + h * 0.78, z], 0.47, 0x471e3b);
  for (let j = 0; j < 5; j++) {
    let a = j * PI * 0.4,
      r = rnd(1.9, 4.3),
      p = [x + r * cos(a), y + h + rnd(-1.5, 1.5), z + r * sin(a)];
    flora.beam([x + 0.83, y + h * 0.58, z], p, 0.21, 0x66294e);
    crown(
      ...p,
      rnd(2.1, 3.6),
      rnd(1.43, 2.43),
      rnd(2, 3.7),
      pick([0xd42d82, 0xfc80ba, 0xef3e92, 0xffaeec]),
    );
  }
  for (let i = 0; i < 38; i++) {
    let dx = x + rnd(-6, 6),
      dz = z + rnd(-5, 5);
    flora.box(dx, elevation(dx, dz) + rnd(0.5, h), dz, 0.093, 0.078, 0.107, pick([pink, 0xffc1da]));
  }
  blossomLights.push(x, y + h, z, 1, 0.07, 0.38, 14);
}
for (let i = 0; i < 1780; i++) {
  let x = rnd(-346, -182),
    z = trailZ(x) + pick([-1, 1]) * rnd(8.72, 23);
  let y = elevation(x, z),
    c = pick([0x246283, 0x5d4072, 0x24796e, 0x97497c]);
  for (let j = -2; j <= 2; j++) {
    let h = rnd(0.175, 0.694),
      r = j * 0.154,
      a = rnd(-0.6, 0.6);
    flora.quad(
      [x - 0.047, y - 0.045, z],
      [x + 0.059, y - 0.045, z],
      [x + r, y + h, z + a],
      [x + 0.31 * r - 0.047, y + h * 0.67, z + a * 0.51],
      rgb(c, rnd(0.41, 1.21)),
    );
  }
}
finishLandscape();
flora.done();
flares(blossomLights);
let stand = [];
for (let g of garage) {
  let o = mesh(
    new T.PlaneGeometry(1, 1).rotateX(-PI / 2),
    shader(
      `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      `varying vec2 v;void main(){gl_FragColor=vec4(.009,.008,.05,.82*(1.-smoothstep(.25,.5,length(v-.5))));}`,
      {},
      { transparent: true, depthWrite: false },
    ),
  );
  let w = [3.9, 1.8, 4.5, 8][g.type];
  o.scale.set(w, 1, w * 1.7);
  stand.push({ g, o });
}
function extras() {
  for (let { g, o } of stand) {
    o.visible = g.o.visible && g !== mount;
    if (o.visible) {
      o.position.copy(g.o.position);
      o.position.y = elevation(o.position.x, o.position.z) + 0.085;
      o.rotation.set(grade(o.position.x, o.position.z, g.a), -g.a, 0, 'YXZ');
    }
  }
}
