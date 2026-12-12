let paints = [0x809ccc, 0xff363d, 0xc6ff23, 0x8f49ff, 0x13d6cb],
  paint = 0;
const lacquer = surface(
  null,
  `
vec3 n=normalize(cross(dFdx(P),dFdy(P))),eye=normalize(P-cameraPosition),r=reflect(eye,n);
float f=1.-abs(dot(n,eye));
c=C*(.33+.33*max(0.,n.y)+.15*n.x);
float w=r.x*3.+r.z*4.+r.y+P.x*.07;
c+=vec3(.04,.31,.53)*pow(abs(sin(w)),14.)+vec3(.6,.024,.22)*pow(abs(sin(w*1.6+.5)),11.);
c+=vec3(.32,.38,.65)*f*f+vec3(.01,.015,.06);c=min(c,vec3(.81,.84,.92));
`,
);
function hull(B, sections, c) {
  for (let s of [-1, 1])
    for (let i = 1; i < sections.length; i++) {
      let pts = ([z, w, b, h, m]) => [
        [0, b, z],
        [s * w * 0.92, b, z],
        [s * w, h - 0.09, z],
        [s * w * 0.83, h, z],
        [0, m || h, z],
      ];
      let a = pts(sections[i - 1]),
        b = pts(sections[i]);
      for (let k = 0; k < 4; k++)
        B.quad(a[k], a[k + 1], b[k + 1], b[k], rgb(c, [0.4, 0.75, 1.15, 1][k]));
      for (let e of [a, b])
        if ((e === a && i === 1) || (e === b && i === sections.length - 1)) {
          B.quad(e[0], e[1], e[2], e[3], c);
          B.quad(e[0], e[3], e[4], e[0], c);
        }
    }
}
function group(parent = scene) {
  let o = new T.Group();
  parent.add(o);
  return o;
}
let car = makeCar(paints[0]);
function spacecraft() {
  let o = group();
  shipBody(o);
  for (let s of [-1, 1]) {
    let g = new T.ConeGeometry(0.34, 1, 16, 1, true).translate(0, 0.5, 0).rotateX(PI / 2);
    let m = shader(
      `varying float f;void main(){f=position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      `varying float f;void main(){gl_FragColor=vec4(mix(vec3(.02,.95,1.),vec3(.48,.06,1.),f),.52*(1.-f));}`,
      {},
      { transparent: true, depthWrite: false, blending: T.AdditiveBlending },
    );
    let plume = mesh(g, m, o);
    plume.name = 'exhaust';
    plume.position.set(s * 1.64, 0.033, 2.68);
  }
  return o;
}
let ship = spacecraft();
ship.visible = false;
let traffic = [],
  trafficShapes = [0, 1, 2, 3].map(airPod);
for (let i = 0; i < 68; i++) {
  let B = new Batch(),
    flying = i > 24,
    c = pick(palette),
    l = flying ? rnd(4, 11) : 4.3;
  let o = trafficShapes[flying && i % 4 === 0 ? 3 : i % 3].clone();
  scene.add(o);
  let s = pick([-1, 1]),
    xAxis = i % 2 === 0;
  o.rotation.y = (xAxis ? PI / 2 : 0) + (s < 0 ? PI : 0);
  traffic.push({
    o,
    xAxis,
    lane: round(rnd(-4, 4)) * 84 + s * (xAxis ? -4 : 4),
    y: flying ? rnd(12, 70) : 0,
    z: rnd(-400, 400),
    v: rnd(9, 19) * s,
    flying,
  });
}
function animateCity() {
  for (let o of landmarks) o.rotation.y = t * 0.14;
  for (let { o, xAxis, lane, y, z, v, flying } of traffic) {
    let d = ((((z + t * v + 420) % 840) + 840) % 840) - 420;
    o.position.set(xAxis ? d : lane, y, xAxis ? lane : d);
    o.visible = flying || (!eventMode && o.position.distanceTo(pos) > 8 && playing);
  }
}
