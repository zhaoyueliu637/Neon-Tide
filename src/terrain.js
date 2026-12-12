function hillZone(x, z) {
  return x < -181 && abs(z) < 156;
}
function seaZone(x, z) {
  return x > 265 && z > -102;
}
function seaWater(x, z) {
  return seaZone(x, z) && !(x <= 310 && abs(z - 83) < 3.08) && min(abs(z), abs(z - 168)) > 8;
}
function easeHill(v) {
  v = clamp(v, 0, 1);
  return v * v * (3 - 2 * v);
}
function trailZ(x) {
  return 23 * sin((x + 181) * 0.047);
}
function elevation(x, z) {
  if (!hillZone(x, z)) return 0;
  let t = easeHill((-181 - x) / 149) * easeHill((156 - abs(z)) / 78);
  return (
    t *
    (39 +
      sin(x * 0.063) * 2 +
      easeHill((abs(trailZ(x) - z) - 9) / 45) *
        (12 + 9 * cos(z * 0.089 + x * 0.103) + sin(z * 0.22) * 3.5))
  );
}
function grade(x, z, a) {
  return Math.atan(
    (elevation(x + sin(a) * 1.8, z - cos(a) * 1.8) - elevation(x - sin(a) * 1.8, z + cos(a) * 1.8)) /
      3.6,
  );
}
let mountain = new Batch(),
  woods = new Batch(),
  turbines = [],
  coast = new Batch();
function positionHill(x, z) {
  return [x, elevation(x, z) + 0.04, z];
}
for (let x = -441; x < -181; x += 2)
  for (let z = -156; z < 156; z += 2) {
    let p = positionHill(x, z),
      q = positionHill(x + 2, z),
      r = positionHill(x + 2, z + 2),
      s = positionHill(x, z + 2);
    let h = (p[1] + q[1] + r[1] + s[1]) / 4;
    mountain.quad(
      p,
      q,
      r,
      s,
      rgb(h > 38 ? 0x433876 : h > 17 ? 0x223663 : 0x123c51, 0.8 + rnd(0, 0.16) + (p[1] - r[1]) * 0.19),
    );
  }
mountain.done(
  surface(
    null,
    `
float z=abs(P.z-23.*sin((P.x+181.)*.047));
float facet=abs(dot(normalize(cross(dFdx(P),dFdy(P))),normalize(vec3(.51,.91,.2))));
float mask=sin(P.z*1.84+sin(P.x*1.23))*sin(P.x*.39-P.z);
c*=.39+facet*.61+mask*.119;
if(z<8.5){
c=vec3(.081,.089,.15);
c+=.012*mask+.019*cos(P.x*.55);
c+=vec3(.016,.013,.03)*sin(z*4.);
c*=1.-.46*exp(-abs(z-4.8)*2.36);
if(z>7.85||z<.15&&mod(P.x,6.)<3.)c=vec3(.32,.88,1.);
if(z>6.3&&z<6.54)c=vec3(.98,.38,.13);
}
c*=.96+.08*fract(sin(dot(floor(P.xz*19.),vec2(38.8,84.7)))*3781.);
vec2 v=P.xz-carPos.xz;
vec2 loc=vec2(dot(v,carDir.zx*vec2(-1.,1.)),dot(v,carDir.xz));float shadow=length(loc/vec2(1.65,2.86));
c=mix(c,c*.11,carOn*(1.-smoothstep(.69,1.3,shadow)));
c+=carOn*(vec3(.0,.48,.93)*exp(-abs(shadow-.9)*7.)*.43+vec3(.92,.007,.081)*exp(-abs(loc.y+2.5)-abs(loc.x)*1.13));
if(z<8.5)c+=vec3(.05,.35,.65)*.62*exp(-abs(z-7.9)*1.6);
`,
  ),
);
for (let x = -185; x >= -346; x -= 6)
  for (let s of [-1, 1]) {
    let z = trailZ(x) + s * 8.9,
      y = elevation(x, z);
    placePole([x, z], 0, y);
  }
function fir(x, y, z, h, c) {
  cedar(x, y, z, h, c);
}
for (let i = 0; i < 300; i++) {
  let x = rnd(-406, -190),
    z = rnd(-149, 149);
  if (abs(z - trailZ(x)) < 15) continue;
  fir(x, elevation(x, z), z, rnd(3.4, 13.5), pick([0x103845, 0x0d263e, 0x15495a, 0x4d2266, 0x6045a1]));
}
for (let [x, z] of [
  [-243, 74],
  [-312, -62],
  [-348, 73],
  [-259, -91],
  [-366, -118],
]) {
  let y = elevation(x, z),
    b = new Batch();
  woods.beam([x, y - 1, z], [x, y + 37, z], 1.2, 0xabbdea);
  woods.box(x, y + 37, z, 4, 2.3, 2.2, 0x7284a0);
  woods.box(x, y + 38.3, z, 0.49, 0.49, 0.4, red);
  for (let i = 0; i < 3; i++) {
    let p = (ang, r) => [0, r * cos(ang), r * sin(ang)],
      a = (i * PI * 2) / 3;
    b.quad(p(a - 0.26, 1), p(a - 0.3, 5), p(a + 0.04, 17), p(a + 0.1, 5), 0x7699d9);
    b.beam(p(a - 0.02, 13), p(a + 0.04, 17), 0.21, teal);
  }
  let o = b.done();
  o.position.set(x + 2.2, y + 37, z);
  turbines.push(o);
}
woods.done();
for (let z of [0, 168])
  for (let s of [-1, 1]) {
    coast.box(344, 0.29, z + s * 8.91, 158, 0.56, 0.31, 0x1b2846);
    coast.box(344, 0.62, z + s * 8.91, 158, 0.084, 0.32, teal);
    for (let i = 0; i < 12; i++) {
      let x = 268 + i * 13;
      coast.box(x, 0.98, z + s * 9, 0.36, 1.95, 0.37, 0x101334);
      coast.box(x, 1.97, z + s * 9, 0.37, 0.55, 0.37, amber);
    }
  }
for (let z = -92; z < 393; z += 4)
  if (min(abs(z), abs(z - 168)) > 12 && abs(z - 83) > 4) {
    coast.box(264.7, 0.42, z, 0.53, 0.86, 3.8, 0x171530);
    coast.box(264.7, 0.9, z, 0.4, 0.07, 3.4, teal);
  }
for (let z of [-76, 17, 72, 122, 189, 239, 288, 330]) {
  palm(262.82, z);
}
const wheel = group(),
  rim = new Batch();
wheel.position.set(319, 39, 83);
wheel.rotation.y = -PI / 2;
for (let s of [-1, 1]) {
  for (let o of [-1, 1]) coast.beam([319 + s * 8, 0, 83 + o * 17], [319 + s * 2, 39, 83], 1.3, 0x52437c);
  ring(rim, 0, 0, s * 1.2, 31, 0.49, teal, true);
  ring(rim, 0, 0, s * 1.2, 33, 0.38, pink, true);
  ring(rim, 0, 0, s * 1.2, 5, 1.4, ice, true);
}
for (let i = 0; i < 32; i++) {
  let a = (i * PI) / 16,
    x = 32 * sin(a),
    y = 32 * cos(a);
  rim.beam([0, 0, 0], [x, y, 0], 0.15, i % 2 ? 0x9454fa : teal);
  ring(rim, 0, 0, 0, 28, 1.06, i % 2 ? pink : amber, true, a, a + 0.132);
}
rim.done(solid, wheel);
coast.done();
let snowG = new T.BufferGeometry();
snowG.setAttribute(
  'position',
  new T.Float32BufferAttribute(
    drops.filter((_, i) => i % 6 < 3),
    3,
  ),
);
const snow = new T.Points(
  snowG,
  shader(
    `uniform float time;varying float a;void main(){
 vec3 p=position-cameraPosition;p.xz=mod(p.xz+vec2(23.+sin(time+position.z)*.74+time*.67,23.),46.)-23.;p.y=mod(p.y-time*2.7,25.)-9.;
 vec4 q=viewMatrix*vec4(p+cameraPosition,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(43./-q.z,1.4,12.);a=1.-smoothstep(12.,24.,length(p));}`,
    `varying float a;void main(){gl_FragColor=vec4(.76,.96,1.,a*(1.-smoothstep(.21,.5,distance(gl_PointCoord,vec2(.5)))));}`,
    {},
    { transparent: true, depthWrite: false },
  ),
);
scene.add(snow);
snow.frustumCulled = false;
function scenery() {
  wheel.rotation.z = t * 0.105;
  for (let o of turbines) o.rotation.x = t * 0.61;
  snow.visible = envID === 2 && wet > 0;
  for (let { o, flying } of traffic)
    if (!flying && (seaWater(o.position.x, o.position.z) || hillZone(o.position.x, o.position.z)))
      o.visible = false;
}
