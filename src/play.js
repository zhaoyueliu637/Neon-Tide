let playing = false,
  eventMode = 0,
  mode = 1,
  pos = V(),
  vel = V(),
  yaw = 0,
  speed = 0,
  turn = 0,
  charge = 1,
  boost = 0,
  bank = 0,
  vertical = 0,
  orbit = 0,
  pitch = 0,
  distance = 1,
  fp = false,
  drag = false,
  heading = 0,
  camYaw = 0,
  grounded = true;
let keys = {},
  overlay = '',
  frozen = false,
  photo = false,
  assist = true,
  showFPS = false,
  audioOn = false;
const held = (...a) => (a.some((k) => keys[k]) ? 1 : 0);
let save = {};
try {
  save = JSON.parse(localStorage.neontide3 || '{}');
} catch {}
function persist() {
  try {
    localStorage.neontide3 = JSON.stringify(save);
  } catch {}
}
let found = new Set(save.found || []),
  crystals = [];
for (let [x, y, z] of [
  [0, 1, -48],
  [84, 1, 84],
  [-168, 1, 84],
  [252, 1, -84],
  [-84, 1, -252],
  [0, 1, 252],
  [-252, 1, 252],
  [336, 1, 0],
  [0, 26, -168],
  [168, 53, -168],
  [-168, 83, 0],
  [0, 116, 168],
  [210, 205, -210],
  [-210, 202, -42],
  [-126, 149, 210],
  [210, 183, 210],
]) {
  let o = group(),
    b = new Batch();
  for (let j = 0; j < 6; j++) {
    let p = (k) => [0.57 * cos((k * PI) / 3), 0, 0.57 * sin((k * PI) / 3)];
    b.quad(p(j), [0, 1, 0], p(j + 1), [0, -1, 0], j % 2 ? lime : 0x6ab429);
  }
  ring(b, 0, 0, 0, 0.89, 0.045, 0xecff92, true);
  b.done(solid, o);
  flares([0, 0, 0, 0.72, 1, 0.15, 5], o);
  o.position.set(x, y, z);
  crystals.push({ o, x, y, z });
}
let corners = [
  [0, 42],
  [0, -168],
  [168, -168],
  [168, 0],
  [84, 0],
  [84, 168],
  [-168, 168],
  [-168, 0],
  [0, 0],
  [0, 42],
].map(([x, z]) => V(x, 0, z));
// Closed street circuit, sampled at approximately one metre intervals
let path = [corners[0]],
  checks = [];
function addSegment(b) {
  let a = path.at(-1),
    n = Math.ceil(a.distanceTo(b));
  for (let i = 1; i <= n; i++) path.push(a.clone().lerp(b, i / n));
}
for (let i = 1; i < corners.length - 1; i++) {
  let p = corners[i],
    a = p.clone().lerp(corners[i - 1], 17 / p.distanceTo(corners[i - 1])),
    b = p.clone().lerp(corners[i + 1], 17 / p.distanceTo(corners[i + 1]));
  addSegment(a);
  checks.push(path.length - 1);
  let bend = new T.QuadraticBezierCurve3(a, p, b);
  for (let k = 1; k <= 27; k++) path.push(bend.getPoint(k / 27));
}
addSegment(corners.at(-1));
checks.push(path.length - 1);
let finish = path.length - 1;
const point = (i) => path[clamp(round(i), 0, finish)],
  direction = (a, b) => atan2(b.x - a.x, a.z - b.z),
  tangent = (i) => direction(point(i - 2), point(i + 2));
let startAir = V(0, 22, 128);
let air = [
  [0, 24, 58],
  [0, 38, -56],
  [0, 68, -158],
  [52, 98, -168],
  [155, 127, -168],
  [230, 151, -92],
  [249, 167, 44],
  [161, 177, 151],
  [40, 154, 168],
  [-77, 124, 168],
  [-84, 80, 91],
  [-84, 46, -23],
  [-84, 27, -142],
].map((a) => V(...a));
let rivals = [0xd71960, 0xfe8b20, 0x18dbff].map((c, i) => ({
  o: makeCar(c),
  d: 0,
  offset: [-5, 4, 0][i],
  v: [36, 42, 47][i],
}));
let roadGates = group(),
  flightGates = group(),
  arch = [],
  hoops = [];
for (let idx of checks) {
  let o = group(roadGates),
    b = new Batch();
  for (let s of [-1, 1]) {
    b.box(s * 9.78, 3.8, 0, 0.28, 7.6, 0.38, lime);
    b.box(s * 9.25, 3.8, 0, 0.08, 7.6, 0.16, ice);
    for (let j = 0; j < 5; j++) b.box(s * 8.75, 0.6 + j * 0.81, 0, 0.5, 0.31, 0.16, lime);
  }
  b.box(0, 7.6, 0, 19.8, 0.21, 0.4, lime);
  for (let j = -9; j <= 9; j++) b.box(j, 7.07, 0, 0.76, 0.38, 0.16, j % 2 ? lime : 0x19283b);
  b.done(solid, o);
  o.position.copy(path[idx]);
  o.rotation.y = -tangent(idx);
  arch.push(o);
}
for (let [i, p] of air.entries()) {
  let o = group(flightGates),
    b = new Batch();
  ring(b, 0, 0, 0, 10, 0.38, teal, true);
  for (let j = 0; j < 16; j++)
    ring(b, 0, 0, 0, 10.65, 1, j % 4 ? 0x48a4ff : lime, true, (j * PI) / 8, ((j + 0.77) * PI) / 8);
  b.done(solid, o);
  o.position.copy(p);
  o.rotation.y = -direction(air[i - 1] || startAir, air[i + 1] || p);
  hoops.push(o);
}
let arrows = new Batch();
for (let i = 6; i < finish; i += 9) {
  let p = path[i],
    a = tangent(i);
  for (let s of [-1, 1])
    arrows.beam(
      [p.x + sin(a), 0.062, p.z - cos(a)],
      [p.x + s * cos(a) - sin(a), 0.062, p.z + s * sin(a) + cos(a)],
      0.075,
      0x89fe76,
    );
}
arrows.done(solid, roadGates);
let clock = 0,
  cp = 0,
  progress = 0,
  rank = 4,
  done = false,
  toastTime = 0,
  after = 0,
  respawnTimer = 0;
function resetMotion() {
  vel.set(0, 0, 0);
  turn = vertical = speed = boost = bank = orbit = pitch = 0;
  charge = distance = 1;
  fp = false;
  camYaw = yaw;
  heading = yaw;
}
function spawn(e) {
  aboard = false;
  dropRide();
  arcade = false;
  own.active = false;
  job = -1;
  locate = false;
  eventMode = e;
  playing = true;
  done = false;
  photo = false;
  overlay = '';
  $('modal').hidden = true;
  keys = {};
  toastTime = 0;
  mode = e === 2 ? 2 : 1;
  clock = e ? -3 : 0;
  cp = progress = 0;
  rank = 4;
  yaw = 0;
  pos.copy(e === 2 ? startAir : e ? path[0] : V(0, 0, 8));
  resetMotion();
  rivals.forEach((a, i) => (a.d = i * 5 + 5));
  configure();
  if (!e) message('M　地图与目的地　　 H　操作指南');
}
function configure() {
  $('home').hidden = playing;
  $('hud').hidden = !playing || photo;
  $('bar').hidden = !!eventMode || arcade || aboard;
  $('dial').hidden = !mode || arcade;
  $('guide').hidden = true;
  $('view').style.cursor = arcade ? 'crosshair' : 'default';
  document.querySelector('[data-m="1"]').innerHTML =
    '<b>2</b>' + (mount?.type === 1 ? '机车' : mount?.type === 2 ? '四驱' : '跑车');
  document.querySelectorAll('[data-m]').forEach((o, i) => o.classList.toggle('on', mode === i));
  $('guide').innerHTML =
    '<kbd>WASD</kbd> ' +
    [
      '移动　<kbd>鼠标拖动</kbd> 转头　<kbd>空格</kbd> 跳跃',
      '驾驶　<kbd>空格</kbd> 漂移　<kbd>V</kbd> 视角',
      '飞行　<kbd>空格</kbd> 升　<kbd>Q</kbd> 降',
    ][mode] +
    '<br><kbd>Shift</kbd> ' +
    (mode ? '加速' : '冲刺') +
    '　' +
    (eventMode ? '<kbd>R</kbd> 回到赛道' : '<kbd>M</kbd> 地图') +
    '　<kbd>Esc</kbd> 菜单';
  $('vehicle').textContent = mount
    ? fleet[mount.type]
    : ['WALK　/　步行', 'R-07　/　极夜', 'X-9　/　流星'][mode];
}
function message(s, d = 3) {
  toastTime = d;
  $('toast').textContent = s;
}
function nearestStreet() {
  pos.x = clamp(pos.x, -340, 340);
  pos.z = clamp(pos.z, -340, 340);
  let x = round(pos.x / 84) * 84,
    z = round(pos.z / 84) * 84;
  if (hillZone(pos.x, pos.z)) {
    pos.y = elevation(pos.x, pos.z);
    return;
  }
  if (seaWater(pos.x, pos.z)) {
    pos.x = 252;
    pos.y = 0;
    return;
  }
  if (abs(pos.x - x) < abs(pos.z - z)) pos.x = x;
  else pos.z = z;
  pos.y = 0;
}
function change(m) {
  if (aboard) board();
  if (eventMode || arcade || m === mode) return;
  if (m === 0) return leave();
  dropRide();
  own.active = false;
  cue('enter');
  if (m === 2) {
    nearestStreet();
    pos.y += 8;
  } else if (mode === 2 || m === 1) nearestStreet();
  mode = m;
  resetMotion();
  configure();
  message(
    [
      '步行　·　按住左键环顾，Shift 冲刺',
      '极夜 R-07　·　按 C 切换车漆',
      '流星 X-9　·　空格上升，Q 下降',
    ][m],
    2.6,
  );
}
function recover() {
  if (eventMode === 1) {
    progress = cp ? checks[cp - 1] + 12 : 0;
    pos.copy(point(progress));
    yaw = tangent(progress);
  } else if (eventMode === 2) {
    pos.copy(air[cp - 1] || startAir);
    yaw = direction(pos, air[cp]);
  } else {
    nearestStreet();
    yaw = 0;
    if (mode === 2) pos.y += 10;
  }
  resetMotion();
  message('已重置位置', 1.3);
}
function nearest() {
  let d = 1e8,
    p = progress;
  for (let i = max(0, progress - 32); i <= min(progress + 42, checks[cp] + 10, finish); i++) {
    let k = path[i].distanceToSquared(pos);
    if (k < d) {
      d = k;
      p = i;
    }
  }
  progress = p;
}
function hits(x, y, z, r) {
  if (abs(x) > 346 || abs(z) > 346) return true;
  if (hillZone(x, z)) return mode === 2 && y < elevation(x, z) + 1.9;
  if (seaZone(x, z)) return mode !== 2 && seaWater(x, z);
  if (y < 10) return abs(x - round(x / 84) * 84) > 15.5 - r && abs(z - round(z / 84) * 84) > 15.5 - r;
  for (let b of blocks)
    if (y >= b.y - r && y < b.h + r && abs(x - b.x) < b.w + r && abs(z - b.z) < b.d + r) return true;
  return false;
}
function step(dt) {
  let throttle = held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown'),
    steer = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft'),
    lift = held('Space') - held('KeyX', 'KeyQ'),
    shift = held('ShiftLeft', 'ShiftRight'),
    slip = mode === 1 && held('Space');
  let auto = eventMode && assist && throttle > 0 && !steer && !slip;
  if (eventMode === 1) nearest();
  let target = eventMode === 1 ? point(progress + clamp(9 + speed * 0.25, 9, 22)) : air[cp];
  let delta = eventMode ? angle(direction(pos, target) - yaw) : 0;
  if (auto) steer = clamp(delta * 3.9, -1, 1);
  let accelerating = shift && throttle > 0 && charge > 0.01;
  if (!shift || !throttle) charge = min(1, charge + dt * 0.16);
  if (accelerating) charge = max(0, charge - dt * 0.284);
  boost = mix(boost, +accelerating, 1 - exp(-dt * 7));
  turn = mix(turn, steer, 1 - exp(-dt * (auto ? 13 : 8)));
  if (mode === 0) {
    yaw += dt * (held('ArrowRight') - held('ArrowLeft')) * 2;
    let strafe = held('KeyD') - held('KeyA'),
      mag = (shift ? 12 : 5.5) / max(1, hypot(throttle, strafe));
    vel.x = mix(vel.x, (sin(yaw) * throttle + cos(yaw) * strafe) * mag, 1 - exp(-dt * 14));
    vel.z = mix(vel.z, (-cos(yaw) * throttle + sin(yaw) * strafe) * mag, 1 - exp(-dt * 14));
    speed = hypot(vel.x, vel.z);
    if (held('Space') && grounded) vertical = 7.2;
    vertical -= 19 * dt;
    pos.y += vertical * dt;
  } else {
    let plane = mode === 2;
    let spec = mount ? stats[mount.type] : null;
    let top = (spec ? spec[0] : plane ? 58 : 42) + boost * (plane ? 38 : 24);
    if (auto) top *= 1 - min(0.59, abs(delta) * 0.84);
    let acc = spec ? spec[1] : plane ? 33 : 19;
    if (slip) {
      speed *= exp(-dt * 0.95);
      top *= 0.7;
    }
    let aim = throttle > 0 ? top : throttle < 0 ? -top * 0.37 : 0;
    speed += clamp(aim - speed, -dt * (throttle < 0 ? 38 : auto ? 50 : 14), dt * (acc + boost * 17));
    yaw +=
      dt *
      turn *
      (plane
        ? spec
          ? spec[2]
          : 1.72
        : (slip ? 2.82 : auto ? 2.54 : spec ? spec[2] : 1.96) *
          clamp(abs(speed) / 5, 0.01, 1) *
          Math.sign(speed));
    heading += angle(yaw - heading) * (1 - exp(-dt * (plane ? 8 : slip ? 2.6 : auto ? 18 : 10)));
    bank = mix(bank, -turn * clamp(speed / 21, -1, 1) * (plane ? 0.53 : 0.05), 1 - exp(-dt * 5));
    vel.x = sin(heading) * speed;
    vel.z = -cos(heading) * speed;
    if (plane) {
      let up = lift * 32;
      if (eventMode === 2 && assist && !lift && throttle > 0)
        up = clamp(
          (target.y - pos.y) * max(0.92, speed / max(1, hypot(target.x - pos.x, target.z - pos.z))),
          -40,
          40,
        );
      vertical = mix(vertical, up, 1 - exp(-dt * 6));
      let y = clamp(pos.y + vertical * dt, 3, 285);
      if (!hits(pos.x, y, pos.z, 2)) pos.y = y;
      else vertical = 0;
    }
  }
  let r = [0.98, 3.45, 2.6][mode],
    impact = 0;
  if (!hits(pos.x + vel.x * dt, pos.y, pos.z, r)) pos.x += vel.x * dt;
  else impact = abs(vel.x);
  if (!hits(pos.x, pos.y, pos.z + vel.z * dt, r)) pos.z += vel.z * dt;
  else impact = max(impact, abs(vel.z));
  if (mode === 0) {
    let g = elevation(pos.x, pos.z);
    grounded = pos.y <= g;
    if (grounded) {
      pos.y = g;
      vertical = 0;
    }
  } else if (mode === 1) pos.y = elevation(pos.x, pos.z);
  if (impact > 7 && mode) cue('thud');
  if (impact > 4 && mode) {
    speed *= exp(-4 * dt);
    if (impact > 10) message('接近障碍　·　R 重置位置', 1);
  }
  if (!drag) orbit *= exp(-dt * 3.8);
  camYaw += angle(yaw - camYaw) * (1 - exp(-dt * (mode ? 8 : 35)));
  if (!eventMode) {
    delivery(dt);
    for (let [i, g] of crystals.entries())
      if (!found.has(i) && hypot(pos.x - g.x, pos.y + 1 - g.y, pos.z - g.z) < (mode === 2 ? 7 : 3.2)) {
        found.add(i);
        save.found = [...found];
        persist();
        charge = 1;
        message(
          found.size === 16
            ? '全部收集完成　·　霓潮领航员'
            : '获得潮汐晶体　' + found.size + ' / 16　·　能量充满',
        );
        tone(920, 0.32);
      }
    return;
  }
  if (eventMode === 1) {
    for (let [i, a] of rivals.entries()) {
      let curv = abs(angle(tangent(a.d + 16) - tangent(a.d)));
      a.d += dt * a.v * (0.5 + 0.5 * min(1, clock / 1.7)) * (1 - min(0.58, curv * 0.5));
    }
    rank = 1 + rivals.filter((a) => a.d > progress).length;
    if (pos.distanceTo(point(checks[cp])) < 10.8) {
      cp++;
      tone(530 + cp * 45, 0.16);
      if (cp === checks.length) complete();
    }
  } else if (pos.distanceTo(air[cp]) < 10.5) {
    cp++;
    tone(440 + cp * 42, 0.2);
    charge = min(1, charge + 0.32);
    if (cp === air.length) complete();
  }
}
function complete() {
  done = true;
  let best = save['best' + eventMode];
  if (!best || clock < best) {
    save['best' + eventMode] = clock;
    persist();
  }
  tone(1175, 0.6);
  panelUI('result');
}
function models() {
  roadGates.visible = eventMode === 1;
  flightGates.visible = eventMode === 2;
  arch.forEach((o, i) => (o.visible = i >= cp));
  hoops.forEach((o, i) => {
    o.visible = i >= cp;
    o.rotation.z = t * 0.22;
  });
  for (let a of rivals) {
    a.o.visible = eventMode === 1 && a.d < finish;
    if (a.o.visible) {
      let h = tangent(a.d);
      a.o.position.copy(point(a.d)).add(V(cos(h) * a.offset, 0, sin(h) * a.offset));
      a.o.rotation.y = -h;
    }
  }
  for (let [i, g] of crystals.entries()) {
    g.o.visible = playing && !eventMode && !found.has(i);
    g.o.position.y = g.y + sin(t * 2 + i) * 0.21;
    g.o.rotation.y = t * 1.54;
  }
  car.visible = !playing || (mode === 1 && (!fp || photo));
  ship.visible = playing && mode === 2 && (!fp || photo);
  if (playing) {
    let o = mode === 2 ? ship : car;
    o.position.copy(pos);
    o.rotation.set(mode === 2 ? vertical * 0.006 : grade(pos.x, pos.z, yaw), -yaw, bank, 'YXZ');
    if (mode === 2) {
      o.position.y += 0.11 * sin(t * 3);
      for (let p of ship.children)
        if (p.name === 'exhaust')
          p.scale.z = 0.67 + abs(speed) * 0.029 + boost * 2.9 + 0.13 * sin(37 * t);
    }
    let h = aboard ? yaw + orbit : photo ? yaw + orbit : camYaw + orbit,
      first = aboard || ((fp || !mode) && !photo);
    let d = first ? 0 : (mode === 2 ? 13.8 : 8.6) * distance;
    let elev = first ? 0 : clamp(0.245 - pitch, -0.12, 1.41);
    let cy = first
      ? mode === 2
        ? 0.9
        : mode
          ? 1.35
          : 1.72 + 0.045 * sin(t * speed * 2)
      : mode === 2
        ? 1.42
        : 1.14;
    let look = first ? pitch : -elev + 0.105;
    cam.position.copy(pos);
    cam.position.y += cy;
    let dx = -sin(h) * cos(elev),
      dz = cos(h) * cos(elev);
    if (first && mode) {
      cam.position.x -= dx * 1.2;
      cam.position.z -= dz * 1.2;
    }
    for (let s = 0.4; s < d; s += 0.4)
      if (hits(pos.x + dx * s, cam.position.y + sin(elev) * s, pos.z + dz * s, 0.1)) {
        d = s - 0.4;
        break;
      }
    cam.position.add(V(dx * d, sin(elev) * d, dz * d));
    cam.position.y = max(0.42 + elevation(cam.position.x, cam.position.z), cam.position.y);
    cam.rotation.set(
      look + (mode === 1 && !photo ? 0.57 * grade(pos.x, pos.z, yaw) : 0),
      -h,
      bank * 0.4,
      'YXZ',
    );
    cam.fov = (first ? 78 : 66) + boost * 12 + abs(speed) * 0.055;
  } else {
    car.position.set(1.59, 0, 0);
    car.rotation.set(0, 0.55, 0);
    let aspect = cam.aspect;
    cam.position.set(
      0,
      1.44 + 0.064 * sin(t * 0.37),
      7.48 + 0.13 * sin(t * 0.28) + max(0, 1.74 - aspect) * 4,
    );
    cam.rotation.set(0.069, 0.125, 0, 'YXZ');
    cam.fov = 58;
  }
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  U.bike.value = mount?.type === 1 ? 1 : 0;
  U.carOn.value = playing && mode !== 1 ? 0 : 1;
  U.carPos.value.copy(car.position);
  U.carDir.value.set(-sin(car.rotation.y), 0, -cos(car.rotation.y));
  final.material.uniforms.boost.value = boost;
}
