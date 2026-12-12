const whale = group(),
  wh = new Batch();
function bodyPoint(u, a) {
  let r = 1.72 * Math.pow(sin(PI * Math.pow(u, 0.63)), 0.52) * (1.3 - 1.18 * u) + 0.095;
  return [u * 14 - 7, r * sin(a) + 0.59 * cos(u * PI * 1.85), r * cos(a)];
}
for (let i = 0; i < 56; i++)
  for (let j = 0; j < 36; j++) {
    let p = (k, l) => bodyPoint(k / 56, (l * PI) / 18);
    let col = j < 18 ? 0x119aff : 0x6bfffa;
    wh.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), col, i, j, i + 1, j + 1);
  }
for (let s of [-1, 1]) {
  function fin(tail, u, h) {
    return tail
      ? [
          6.1 + u * (2.9 - h * 1.4) + sin(u * PI) * h * 1.6,
          0.5 + u * 1.4 * s + 0.21 * h,
          s * (u * 3.4 + 0.12),
        ]
      : [-3.36 + u * 4.6 + h * 1.26 * (1 - u), -0.46 - u * 2.85 + 0.52 * u * u, s * (1 + 3.05 * u)];
  }
  for (let f = 0; f < 2; f++)
    for (let i = 0; i < 13; i++) {
      let p = (k, h) => fin(f, k / 13, h);
      wh.quad(p(i, 0), p(i + 1, 0), p(i + 1, 1), p(i, 1), teal, i, 0, i + 1, 4);
    }
}
wh.quad([1, 0.69, 0], [2.8, 1.29, 0], [2.51, 0.74, 0], [3.3, 0.12, 0], teal);
for (let i = 0; i < 300; i++) {
  let [x, y, z] = bodyPoint(rnd(0.05, 0.84), rnd(0, PI * 2));
  wh.box(x, y, z, 0.044, 0.044, 0.044, ice);
}
const whV = worldV
  .replace(
    'vec4(position,1.)',
    'vec4(position+vec3(0.,(.17+.014*position.x*position.x)*sin(position.x*.52+time*1.8),.2*cos(position.x*.5+time)),1.)',
  )
  .replace('attribute', 'uniform float time;attribute');
wh.done(
  shader(
    whV,
    mist +
      `
varying vec3 C,P;varying vec2 v;
void main(){
vec3 n=normalize(cross(dFdx(P),dFdy(P)));
float edge=pow(1.-abs(dot(n,normalize(cameraPosition-P))),2.);
vec2 k=abs(fract(v)-.5);
float grid=smoothstep(.4,.51,max(k.x,k.y));
float stripe=.4+.6*pow(.5+.5*sin(P.y*57.-time*5.),3.);
gl_FragColor=vec4(haze(C*(.14+.24*grid+.13*stripe+edge*.69)+vec3(.32,.59,.68)*edge,P),.7);}`,
    {},
    { transparent: true, depthWrite: false, blending: T.AdditiveBlending },
  ),
  whale,
);
let trail = new Batch();
for (let i = 0; i < 19; i++) {
  let x = rnd(6, 16),
    y = rnd(-1.8, 1.3),
    z = rnd(-2, 2);
  trail.beam([x, y, z], [x + rnd(0.03, 0.75), y, z], 0.02, teal);
}
trail.done(solid, whale);
const markings = new Batch();
for (let s of [-1, 1]) {
  const curve = (u, a, spread = 0.025) => {
    let [x, y, z] = bodyPoint(u, a);
    return [x, y, z * s + s * spread];
  };
  for (let j = 0; j < 8; j++) {
    let pts = sample(23, (k) =>
      curve(0.012 + k * (0.39 - j * 0.024), -0.27 - j * 0.146 - 0.174 * sin(PI * k), 0.047),
    );
    for (let i = 1; i < pts.length; i++)
      markings.beam(pts[i - 1], pts[i], 0.011, j === 0 ? 0xc8faff : 0x297cd8);
  }
  for (let j = 0; j < 17; j++) {
    let u = 0.289 + j * 0.034,
      p = curve(u, 0.46 + sin(j * 0.56) * 0.11);
    markings.beam(p, [p[0] + 0.035, p[1], p[2]], 0.042, ice);
  }
  let [x, y, z] = curve(0.191, 0.057, 0.069);
  for (let i = 0; i < 20; i++) {
    let p = (j, r) => [x + cos((j * PI) / 10) * r, y + sin((j * PI) / 10) * r, z];
    markings.quad(p(i, 0.126), p(i + 1, 0.126), p(i + 1, 0.061), p(i, 0.061), 0xffc875);
    markings.quad(p(i, 0.06), p(i + 1, 0.06), [x, y, z], [x, y, z], 0x07102a);
  }
}
markings.done(
  shader(whV, mist + `varying vec3 C,P;void main(){gl_FragColor=vec4(haze(C,P),1.);}`),
  whale,
);
whale.rotation.set(-0.24, 0.38, -0.035);
function swim() {
  whale.position.set(1.3 + sin(t * 0.19) * 1.7, 15.5 + sin(t * 0.53) * 0.39, -25 + sin(t * 0.23) * 1.1);
}
