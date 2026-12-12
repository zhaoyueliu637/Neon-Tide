let mount = null,
  garage = [],
  arcade = false,
  lastBoost = false,
  scanner = false;
const fleet = ['离子巡航', '电弧机车', '荒原四驱', '天梭'];
const stats = [
  [49, 25, 2.16],
  [56, 32, 2.55],
  [35, 16, 1.47],
  [70, 39, 1.89],
];
function park(type, x, z, a, y = 0) {
  let o = [() => makeCar(0xfa2649), bike, rover, spacecraft][type]();
  o.rotation.y = -a;
  o.position.set(x, y + elevation(x, z), z);
  garage.push({ type, o, a });
}
for (let r of [
  [1, 7.8, 5, -0.32],
  [2, -8.3, -19, 0.08],
  [0, 8.2, -52, 0],
  [3, 20, 84, 1.57, 1.2],
  [1, 92, 112, 0],
  [2, -174, 3, -1.56],
  [1, -169, -81, 1.5],
  [3, 251, 58, 0, 1.22],
  [0, 243, 208, 0],
  [2, 80, -162, 1.57],
  [1, -160, 201, 0],
  [0, -84, -14, 0],
  [3, 0, 237, 3.14, 1.25],
])
  park(...r);
let parkedDefault = makeCar(paints[0]);
parkedDefault.visible = false;
let own = { type: 0, o: parkedDefault, a: 0, default: true, active: false };
garage.push(own);
function closestRide() {
  let best = null,
    d = 5.4;
  for (let g of garage)
    if (g !== mount && (!g.default || g.active)) {
      let k = g.o.position.distanceTo(pos);
      if (k < d) {
        d = k;
        best = g;
      }
    }
  return best;
}
function dropRide() {
  if (mount) {
    mount.a = yaw;
    mount.o.position.set(pos.x, elevation(pos.x, pos.z) + (mount.type === 3 ? 1.23 : 0), pos.z);
    mount.o.rotation.set(0, -yaw, 0);
    mount = null;
  }
}
function leave() {
  if (mode === 2) nearestStreet();
  if (!mount && mode === 1) {
    own.o.position.copy(pos);
    own.a = yaw;
    own.active = true;
    own.o.rotation.set(0, -yaw, 0);
  }
  dropRide();
  let dir = cos(yaw),
    side = sin(yaw);
  for (let r of [2.5, -2.5, 4, -4])
    if (!hits(pos.x + r * dir, pos.y, pos.z + r * side, 0.98)) {
      pos.x += dir * r;
      pos.z += side * r;
      break;
    }
  pos.y = elevation(pos.x, pos.z);
  mode = 0;
  resetMotion();
  configure();
  cue('enter');
}
function enter() {
  if (aboard || atPier()) return board();
  if (eventMode || arcade) return;
  let g = closestRide();
  if (!g) {
    if (mode) return leave();
    message('靠近地图上的蓝色车标', 1.7);
    return;
  }
  dropRide();
  mount = g;
  mode = g.type === 3 ? 2 : 1;
  pos.copy(g.o.position);
  yaw = g.a;
  if (mode === 2) pos.y += 4;
  if (g.default) {
    mount = null;
    own.active = false;
  }
  resetMotion();
  configure();
  cue('enter');
  message(g.default ? '极夜 R-07' : fleet[g.type], 1.55);
}
function showRides() {
  for (let g of garage) {
    let active = g === mount;
    g.o.visible =
      playing &&
      !eventMode &&
      (!g.default || g.active) &&
      (!active || !fp || photo) &&
      (active || g.o.position.distanceTo(pos) < 135);
    if (active) {
      let base = mode === 2 ? ship : car;
      g.o.position.copy(base.position);
      g.o.rotation.copy(base.rotation);
      base.visible = false;
      if (g.type === 1) g.o.rotation.z = bank * 6;
    }
  }
  if (boost > 0.18 && !lastBoost) cue('boost');
  lastBoost = boost > 0.18;
  let near = playing && !eventMode && !arcade ? closestRide() : null;
  $('near').hidden = !near;
  if (playing && atPier() && !aboard) {
    $('near').hidden = false;
    $('near').textContent = 'E　登上摩天轮';
    return;
  }
  if (near) $('near').textContent = 'E　' + (near.default ? '极夜 R-07' : fleet[near.type]);
}
let blips = [],
  shotAt = 0,
  beamType = 0,
  combo = 0,
  points = 0,
  arcLeft = 0,
  spawnAt = 0,
  chainEnd = 0,
  fx = [],
  lastPointer = null;
let markerMat = shader(
  worldV,
  `varying vec3 C;void main(){gl_FragColor=vec4(C,.85);}`,
  {},
  { transparent: true, depthTest: false, depthWrite: false, blending: T.AdditiveBlending },
);
function digital() {
  let o = group(),
    l = new Batch();
  for (let i = 0; i < 8; i++) {
    let a = (i * PI) / 4;
    ring(l, 0, 0, 0, 0.83, 0.075, teal, true, a, a + 0.58);
  }
  let p = (i) => [cos((i * PI) / 2) * 0.54, sin((i * PI) / 2) * 0.54, 0];
  for (let i = 0; i < 4; i++)
    l.quad(p(i), [0, 0, 0.4], p(i + 1), [0, 0, -0.4], i % 2 ? 0xff106f : 0xab0758);
  let m = l.done(markerMat, o);
  m.renderOrder = 33;
  o.visible = false;
  return o;
}
for (let i = 0; i < 8; i++) blips.push(digital());
for (let i = 0; i < 10; i++) {
  let b = new Batch();
  ring(b, 0, 0, 0, 0.9, 0.045, lime, true);
  ring(b, 0, 0, 0, 0.66, 0.032, ice, true);
  let o = b.done(markerMat);
  o.renderOrder = 35;
  o.visible = false;
  fx.push(o);
}
function beginGame() {
  if (aboard) board();
  if (eventMode || job >= 0) {
    message('请先结束当前任务');
    return;
  }
  arcade = !arcade;
  arcLeft = 45;
  combo = points = 0;
  spawnAt = t;
  locate = false;
  if (arcade) message('光脉冲　·　点击光核，右键释放震荡波', 3);
  else message('已退出脉冲挑战');
  configure();
}
function pulse(e) {
  if (!playing || overlay || photo || !arcade || t < shotAt) return;
  let broad = e.button === 2,
    q = (e.clientX / innerWidth) * 2 - 1,
    w = 1 - (e.clientY / innerHeight) * 2;
  if (broad && charge < 0.34) return;
  if (broad) charge -= 0.34;
  shotAt = t + (broad ? 0.43 : 0.105);
  cue('pulse', q);
  let hits = 0;
  for (let o of blips)
    if (o.visible) {
      let p = o.position.clone().project(cam);
      if (p.z > 1 || hypot((p.x - q) * cam.aspect, p.y - w) > (broad ? 0.524 : 0.137)) continue;
      o.visible = false;
      hits++;
      combo = (t < chainEnd ? combo : 0) + 1;
      chainEnd = t + 1.95;
      points += 100 * min(6, combo);
      if (!broad) charge = min(1, charge + 0.13);
      if (!broad) break;
    }
  if (hits) cue('hit', q);
  else combo = 0;
  let f = fx.find((o) => !o.visible) || fx[0];
  f.userData = { start: t, q, w, broad };
  f.visible = true;
}
function pulseView(dt) {
  if (arcade && !photo && !overlay) {
    arcLeft -= dt;
    if (arcLeft <= 0) {
      arcade = false;
      save.pulse = max(save.pulse || 0, points);
      persist();
      message('得分 ' + points + '　·　最佳 ' + save.pulse, 5);
      configure();
      cue('hit');
    }
    if (spawnAt <= t) {
      let o = blips.find((a) => !a.visible) || blips[0];
      o.userData = { start: t, q: rnd(-0.48, 0.48), w: rnd(-0.33, 0.44) };
      o.visible = true;
      spawnAt = t + max(0.39, 0.83 - (45 - arcLeft) * 0.009);
    }
  }
  for (let o of [...blips, ...fx])
    if (o.visible) {
      let { start, q, w, broad } = o.userData,
        dt = t - start,
        burst = broad !== undefined;
      if (!arcade || dt > (burst ? 0.29 : 3.37)) {
        o.visible = false;
        continue;
      }
      if (!burst) {
        q += 0.113 * sin(dt * 1.6 + start);
        w += 0.14 * sin(dt * 2.14);
      }
      o.position.copy(
        V(q, w, 0.4).unproject(cam).sub(cam.position).multiplyScalar(90).add(cam.position),
      );
      o.quaternion.copy(cam.quaternion);
      o.rotateZ(dt * 1.4);
      o.scale.setScalar(burst ? 0.28 + dt * (broad ? 18 : 5) : min(1, dt * 9));
    }
}
