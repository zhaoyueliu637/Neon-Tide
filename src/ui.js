let fps = 0,
  frameCount = 0,
  since = 0,
  back = '',
  AC,
  bus,
  motor,
  volume,
  beat = 0,
  next = 0;
let fmt = (n) => Math.floor(n / 60) + ':' + (n % 60).toFixed(2).padStart(5, '0');
let options = ['流畅', '均衡', '高清', '极致'];
quality = save.quality ?? 2;
assist = save.assist ?? true;
envID = save.env ?? 0;
wet = [1, 0.42, 1, 0][envID];
showFPS = save.showFPS ?? false;
function qualitySet() {
  resize();
  $('weather').textContent = climates[envID];
  $('fps').hidden = !showFPS;
  $('clock').textContent = '23:48　·　' + (wet ? '夜雨' : '晴夜') + '　/　' + options[quality];
}
qualitySet();
function mapDraw(big = false) {
  let a = $(big ? 'map' : 'mini'),
    c = a.getContext('2d'),
    w = a.width,
    h = a.height,
    r = big ? 380 : mode === 2 ? 190 : 120,
    s = w / (r * 2);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = '#080e22';
  c.fillRect(0, 0, w, h);
  c.save();
  c.translate(w / 2, h / 2);
  c.scale(s, s);
  if (!big) {
    c.rotate(-yaw);
    c.translate(-pos.x, -pos.z);
  }
  for (let x = -336; x < 336; x += 84)
    for (let z = -336; z < 336; z += 84) {
      c.fillStyle = ['#153b52', '#182f58', '#362153', '#502038', '#114243'][district(x + 42, z + 42)];
      c.fillRect(x + 5, z + 5, 74, 74);
      c.fillStyle = '#050722';
      c.fillRect(x + 40, z + 6, 2, 73);
      c.fillRect(x + 6, z + 40, 73, 2);
    }
  c.lineWidth = 2 / s;
  c.strokeStyle = '#6689a580';
  c.beginPath();
  for (let i = -336; i <= 336; i += 84) {
    c.moveTo(i, -336);
    c.lineTo(i, 336);
    c.moveTo(-336, i);
    c.lineTo(336, i);
  }
  c.stroke();
  c.fillStyle = '#182c43';
  c.fillRect(-382, -156, 201, 312);
  c.fillStyle = '#06506b';
  c.fillRect(265, -102, 118, 492);
  c.strokeStyle = '#7dbfd3';
  c.lineWidth = 5 / s;
  c.beginPath();
  for (let x = -181; x >= -348; x--) c.lineTo(x, trailZ(x));
  for (let z of [0, 168]) {
    c.moveTo(252, z);
    c.lineTo(346, z);
  }
  c.stroke();
  if (!eventMode)
    for (let g of garage)
      if (g !== mount && (!g.default || g.active)) {
        let { x, z } = g.o.position;
        c.fillStyle = '#68eeff';
        c.fillRect(x - 6 / s, z - 4 / s, 12 / s, 8 / s);
        c.fillStyle = '#072a42';
        c.fillRect(x - 3 / s, z - 2 / s, 6 / s, 4 / s);
      }
  function dot(x, z, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, z, r / s, 0, PI * 2);
    c.fill();
  }
  if (eventMode) {
    c.strokeStyle = '#cbff3d';
    c.lineWidth = 4 / s;
    c.beginPath();
    for (let p of eventMode === 1 ? path : [startAir, ...air]) c.lineTo(p.x, p.z);
    c.stroke();
    if (eventMode === 1) for (let a of rivals) dot(a.o.position.x, a.o.position.z, 5, '#ff4880');
    let g = goal();
    dot(g.x, g.z, 10, 'white');
    dot(g.x, g.z, 7, '#aecb00');
  } else
    crystals.forEach(({ x, y, z }, i) => {
      if (!found.has(i)) {
        c.save();
        c.translate(x, z);
        c.rotate(PI / 4);
        c.fillStyle = y > 1 ? '#47ecff' : '#ceff3e';
        c.fillRect(-5 / s, -5 / s, 10 / s, 10 / s);
        c.restore();
      }
    });
  if (!eventMode && focusPoint()) {
    let p = focusPoint();
    c.strokeStyle = '#66faff';
    c.lineWidth = 3 / s;
    c.setLineDash([5 / s, 6 / s]);
    c.beginPath();
    c.moveTo(pos.x, pos.z);
    c.lineTo(p.x, p.z);
    c.stroke();
    c.setLineDash([]);
    dot(p.x, p.z, 9, '#6cffff');
    dot(p.x, p.z, 5, '#172037');
  }
  c.beginPath();
  c.moveTo(264, 83);
  c.lineTo(316, 83);
  c.strokeStyle = '#72dfff';
  c.lineWidth = 3;
  c.stroke();
  dot(316, 83, 5, '#ff62a2');
  if (big) {
    c.textAlign = 'center';
    c.font = 'bold 21px Microsoft YaHei';
    c.fillStyle = '#e1eeff';
    [
      [0, -45],
      [210, -211],
      [-183, -212],
      [-181, 208],
      [206, 222],
      [-274, -51],
      [309, 117],
    ].forEach(([x, y], i) => c.fillText(names[i], x, y));
  }
  c.translate(pos.x, pos.z);
  c.rotate(yaw);
  c.scale(1 / s, 1 / s);
  c.beginPath();
  c.moveTo(0, -16);
  c.lineTo(-12, 13);
  c.lineTo(0, 8);
  c.lineTo(12, 13);
  c.closePath();
  c.fillStyle = 'white';
  c.strokeStyle = '#080b24';
  c.lineWidth = 4;
  c.stroke();
  c.fill();
  c.restore();
}
function goal() {
  return eventMode === 1 ? point(checks[cp] ?? finish) : air[cp] || air.at(-1);
}
function hud() {
  if (!playing || photo || overlay) return;
  mapDraw();
  let districtName = names[district(pos.x, pos.z)];
  if ($('region').dataset.id !== districtName) {
    $('region').dataset.id = districtName;
    $('region').innerHTML = districtName + '<b>M</b>';
  }
  let task = $('task'),
    s;
  if (eventMode) {
    s =
      '<strong>' +
      (eventMode === 1
        ? '街头竞速　<em>' + rank + ' / 4</em>'
        : '空中穿环　<em>' + round(pos.y) + ' M</em>') +
      '</strong><br><b>' +
      fmt(max(0, clock)) +
      '</b>　·　' +
      (eventMode === 1 ? '检查点' : '光环') +
      ' ' +
      cp +
      ' / ' +
      (eventMode === 1 ? checks : air).length +
      '<br><small>' +
      (assist ? '辅助开启　·　按住 W 跟随路线' : '手动驾驶') +
      '</small>';
  } else if (arcade)
    s =
      '<strong>' +
      points +
      '　<em>×' +
      (t < chainEnd ? min(6, combo) : 1) +
      '</em></strong><br><b>' +
      Math.ceil(arcLeft) +
      ' S</b>　' +
      (charge >= 0.34 ? '震荡波就绪' : '充能中');
  else if (job >= 0)
    s =
      '<strong>夜班速递　<em>' +
      (job + 1) +
      ' / 4</em></strong><br>' +
      jobs[job][2] +
      '<br><b>' +
      fmt(jobTime) +
      '</b>';
  else s = '<b><em>◆ ' + found.size + '</em> / 16</b>' + (mode === 2 ? '　' + round(pos.y) + ' M' : '');
  if (task.dataset.s !== s) {
    task.innerHTML = s;
    task.dataset.s = s;
  }
  $('velocity').textContent = String(round(hypot(speed, mode === 2 ? vertical : 0) * 3.6)).padStart(
    3,
    '0',
  );
  $('charge').style.width = charge * 100 + '%';
  $('power').textContent = mode ? 'BOOST　' + round(charge * 100) + '%' : 'ON FOOT';
  $('toast').hidden = toastTime <= 0;
  $('count').hidden = !eventMode || clock > 0.69;
  $('count').textContent = clock < 0 ? Math.ceil(-clock) : 'GO';
  let el = $('mark');
  el.hidden = !eventMode || clock < 0;
  if (!eventMode && focusPoint()) {
    let p = focusPoint(),
      dy = round(p.y - pos.y),
      a = angle(direction(pos, p) - yaw);
    el.hidden = false;
    el.style.top = '21%';
    el.style.left = clamp(50 + 35 * a, 26, 74) + '%';
    el.textContent =
      (abs(a) < 0.21 ? '◇ ' : a > 0 ? '▶ ' : '◀ ') +
      round(pos.distanceTo(p)) +
      ' M' +
      (abs(dy) > 4 ? '　' + (dy > 0 ? '↑' : '↓') + abs(dy) + ' M' : '');
  }
  if (eventMode) {
    let g = goal().clone(),
      d = round(pos.distanceTo(g));
    if (eventMode === 1) g.y += 8.8;
    else g.y += 12;
    let a = angle(direction(pos, g) - yaw);
    g.project(cam);
    el.style.left = clamp(g.z > 1 ? (a > 0 ? 100 : 0) : 50 + 50 * g.x, 22, 78) + '%';
    el.style.top = clamp(50 - 50 * g.y, 21, 66) + '%';
    el.textContent = (abs(a) > 1.1 ? (a > 0 ? '▶ ' : '◀ ') : '◇ ') + d + ' M';
  }
}
const row = (a, b) => '<div class="row"><span>' + a + '</span><span>' + b + '</span></div>';
const btn = (a, b, main = false) =>
  '<button class="btn ' + (main ? 'primary' : '') + '" data-act="' + a + '">' + b + '</button>';
const choice = (id, arr, k) =>
  '<div class="choice">' +
  arr
    .map(
      (s, i) =>
        '<button class="' + (i === k ? 'sel' : '') + '" data-act="' + id + i + '">' + s + '</button>',
    )
    .join('') +
  '</div>';
function panelUI(name) {
  keys = {};
  drag = false;
  overlay = name;
  $('modal').hidden = !name;
  if (!name) return;
  let head = '',
    body = '';
  if (name === 'help') {
    head = '操作指南';
    for (let [a, b] of [
      ['W A S D', '移动或驾驶，S 刹车后倒车'],
      ['1 / 2 / 3', '步行、跑车、飞船，空中切换会安全落街'],
      ['Shift / 空格', '冲刺或加速 / 跳跃、漂移、上升'],
      ['E', '使用附近载具、下车或乘坐摩天轮'],
      ['空格 / Q', '飞船上升 / 下降'],
      ['T / 鼠标左右键', '脉冲挑战 / 单发与震荡波'],
      ['L / O', '切换环境 / 切换电台'],
      ['鼠标拖动 / 滚轮', '环顾或步行转向 / 调整距离'],
      ['V / C / R', '切换视角 / 换车漆 / 重置位置'],
      ['M / P / G / F', '地图传送 / 摄影 / 保存照片 / 全屏'],
      ['J / N', '接单或取消夜班速递 / 追踪最近晶体'],
      ['Esc / H / B', '暂停菜单 / 帮助 / 音乐与音效'],
    ])
      body += row(a, b);
    body +=
      '<p>地图上的蓝色车标表示可用载具。按 T 开始 45 秒光核挑战，连续命中提高倍率，再按 T 退出。比赛中按住 W 启用路线辅助，A、D 可接管转向，Shift 加速超车。飞行时可手动调整高度。按 R 回到上一检查点。</p>';
  } else if (name === 'settings') {
    head = '体验设置';
    body +=
      row('画质', choice('q', options, quality)) +
      row('环境', choice('w', climates, envID)) +
      row('帧率显示', choice('f', ['关', '开'], +showFPS)) +
      row('路线辅助', choice('a', ['关', '开'], +assist));
    body += row('声音', choice('b', ['关', '开'], +!muted)) + row('电台', choice('r', stations, radio));
    for (let [i, label] of ['音乐', '载具与效果', '环境声'].entries())
      body += row(
        label,
        '<input type="range" min="0" max="100" value="' + mixLevels[i] + '" data-mix="' + i + '">',
      );
    body +=
      '<p>' +
      W +
      ' × ' +
      H +
      (main.samples ? '　/　' + main.samples + '× MSAA' : '') +
      (quality === 3 ? '　·　全分辨率倒影' : '') +
      '</p>';
  } else if (name === 'map') {
    head = '城市地图';
    body =
      '<canvas id="map" width="700" height="700"></canvas><p><em>◆ 地面晶体</em>　　 <span style="color:var(--aqua)">◆ 空中晶体</span>　　 ▲ 当前位置<br>' +
      (eventMode || job >= 0 || arcade
        ? '任务或比赛中无法传送。'
        : '蓝色车标为可用载具。点击地图传送。') +
      '</p>';
    if (!eventMode && job < 0 && !arcade)
      body +=
        '<div class="grid">' +
        btn('ridge', '风岚岭') +
        btn('bay', '星环海岸') +
        btn('wheel', aboard ? '离开观景舱' : '乘坐摩天轮', true) +
        '</div>';
  } else if (name === 'pause') {
    head = '已暂停';
    body =
      '<div class="grid">' +
      btn('resume', '继续游戏', true) +
      btn('free', '自由探索') +
      btn('map', '城市地图') +
      btn('race', '街头竞速') +
      btn('fly', '空中穿环') +
      btn('help', '操作指南') +
      btn('settings', '体验设置') +
      btn('pulse', arcade ? '结束挑战' : '脉冲挑战') +
      btn('deliver', job >= 0 ? '取消速递' : '夜班速递') +
      btn('photo', '摄影模式') +
      btn('home', '返回标题') +
      '</div>';
  } else {
    head = eventMode === 1 ? '冲线　·　第 ' + rank + ' 名' : '穿环完成';
    body =
      row('本次用时', fmt(clock)) +
      row('个人最佳', fmt(save['best' + eventMode])) +
      '<div class="grid">' +
      btn(eventMode === 1 ? 'race' : 'fly', '再来一次', true) +
      btn('free', '自由探索') +
      btn('home', '返回标题') +
      '</div>';
  }
  if (!['pause', 'result'].includes(name))
    body += '<div class="grid">' + btn('resume', '返回', true) + '</div>';
  $('card').innerHTML =
    '<small>N T　 /　 2 0 8 9</small>' +
    (name === 'result' ? '' : '<button data-act="resume" id="close">×</button>') +
    '<h2>' +
    head +
    '</h2>' +
    body;
  if (name === 'map') {
    mapDraw(true);
    $('map').onclick = (e) => {
      if (eventMode || job >= 0 || arcade) return;
      if (aboard) board();
      let box = e.target.getBoundingClientRect();
      pos.set(
        clamp(((e.clientX - box.x) / box.width - 0.5) * 760, -336, 336),
        mode === 2 ? 202 : 0,
        clamp(((e.clientY - box.y) / box.height - 0.5) * 760, -336, 336),
      );
      if (mode !== 2) nearestStreet();
      resetMotion();
      panelUI('');
      message('已抵达　' + names[district(pos.x, pos.z)]);
    };
  }
}
function action(a) {
  if (a === 'pulse' || a === 'deliver') {
    if (aboard) board();
    if (eventMode) {
      spawn(0);
    }
    if (a === 'deliver' && arcade) beginGame();
    if (a === 'pulse' && job >= 0) job = -1;
    panelUI('');
    if (a === 'pulse') beginGame();
    else engage();
    return;
  }
  if (a === 'wheel') return board();
  if (a === 'ridge' || a === 'bay') {
    if (aboard) board();
    toastTime = 0;
    let hill = a === 'ridge';
    dropRide();
    mode = 1;
    pos.set(hill ? -192 : 252, 0, hill ? trailZ(-192) : 171);
    yaw = hill ? -0.82 : 0.66;
    pos.y = elevation(pos.x, pos.z);
    panelUI('');
    resetMotion();
    configure();
    cue('enter');
    return;
  }
  if (a === 'resume') return panelUI(overlay !== 'pause' && back ? 'pause' : '');
  if (['map', 'settings', 'help'].includes(a)) {
    back = overlay === 'pause';
    return panelUI(a);
  }
  if (a === 'home') {
    aboard = false;
    arcade = false;
    dropRide();
    mode = 1;
    pos.set(0, 0, 8);
    playing = eventMode = photo = done = false;
    panelUI('');
    resetMotion();
    configure();
    return;
  }
  if (a === 'photo') {
    panelUI('');
    photo = !photo;
    photoHint = performance.now() + 4000;
    $('fps').hidden = photo || !showFPS;
    orbit = pitch = 0;
    distance = 1;
    configure();
    return;
  }
  if (['free', 'race', 'fly'].includes(a)) return spawn(['free', 'race', 'fly'].indexOf(a));
  let i = +a[1];
  if (a[0] === 'q') save.quality = quality = i;
  if (a[0] === 'a') save.assist = assist = !!i;
  if (a[0] === 'w') setEnvironment(i);
  if (a[0] === 'r') save.radio = radio = i;
  if (a[0] === 'f') save.showFPS = showFPS = !!i;
  if (a[0] === 'b' && muted === !!i) sound();
  qualitySet();
  persist();
  panelUI('settings');
}
$('card').onclick = (e) => {
  let a = e.target.closest('button')?.dataset.act;
  if (a) action(a);
};
function setEnvironment(i) {
  envID = save.env = i;
  wet = [1, 0.42, 1, 0][i];
  $('weather').textContent = climates[i];
  persist();
  if (playing && !overlay) message(climates[i], 1.4);
}
$('weather').onclick = () => setEnvironment((envID + 1) % 4);
$('card').oninput = (e) => {
  let i = e.target.dataset.mix;
  if (i === undefined) return;
  mixLevels[i] = Number(e.target.value);
  save.mix = mixLevels;
  persist();
  if (AC) smooth(desk[i].gain, mixLevels[i] / 100);
};
document.addEventListener(
  'click',
  (e) => {
    if (e.target.closest('button') && e.target.id !== 'sound') {
      if (!audioOn && !muted) startAudio();
      tone(774, 0.14, 0, 'sine', 0.09);
    }
  },
  true,
);
$('sound').onclick = sound;
$('full').onclick = () => {
  (document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen()
  ).catch(() => {});
};
$('tips').onclick = () => action('help');
for (let a of ['free', 'race', 'fly', 'settings']) $(a).onclick = () => action(a);
$('bar').onclick = (e) => {
  let b = e.target.closest('button');
  if (b) change(+b.dataset.m);
};
function repaint() {
  if (mode !== 1 || mount) return;
  let old = car;
  car = makeCar(paints[(paint = (paint + 1) % paints.length)]);
  scene.remove(old);
  rollers = rollers.filter((q) => q.o !== old);
  message('车漆　/　' + ['月银', '赤焰', '酸橙', '暮紫', '冰川'][paint], 1.5);
}
window.addEventListener('keydown', (e) => {
  let k = e.code;
  if (
    ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k) ||
    (e.ctrlKey && ['KeyW', 'KeyS', 'KeyA', 'KeyD'].includes(k))
  )
    e.preventDefault();
  keys[k] = true;
  if (e.repeat) return;
  if (!muted && k !== 'KeyB' && !audioOn) startAudio();
  if (k === 'KeyF') return $('full').click();
  if (k === 'KeyB') {
    sound();
    if (overlay === 'settings') panelUI('settings');
    return;
  }
  if (overlay) {
    if (overlay !== 'result' && ['Escape', 'KeyM', 'KeyH'].includes(k)) action('resume');
    return;
  }
  if (photo) {
    if (k === 'KeyG') capture = true;
    if (k === 'KeyP' || k === 'Escape') action('photo');
    return;
  }
  if (k === 'KeyH') return action('help');
  if (k === 'KeyL') setEnvironment((envID + 1) % 4);
  if (k === 'KeyO') {
    save.radio = radio = (radio + 1) % 4;
    persist();
    if (playing) message('电台　·　' + stations[radio], 1.4);
  }
  if (!playing) {
    if (k === 'Enter' && document.activeElement.tagName !== 'BUTTON') spawn(0);
    return;
  }
  if (k === 'Escape') panelUI('pause');
  if (k === 'KeyM') action('map');
  if (k === 'KeyP') action('photo');
  if (k === 'KeyC') repaint();
  if (k === 'KeyT') beginGame();
  if (k === 'KeyE') enter();
  if (k === 'KeyJ') {
    if (aboard) board();
    engage();
  }
  if (k === 'KeyN' && !eventMode && job < 0 && !arcade) locate = !locate;
  if (k === 'KeyR' && !aboard) recover();
  if (k === 'KeyV' && mode) {
    fp = !fp;
    pitch = orbit = 0;
  }
  if (/^Digit[123]$/.test(k)) change(+k[5] - 1);
});
window.addEventListener('keyup', (e) => (keys[e.code] = false));
window.addEventListener('blur', () => {
  keys = {};
  drag = false;
  if (playing && !overlay && !photo) panelUI('pause');
});
$('view').oncontextmenu = (e) => e.preventDefault();
$('view').onpointerdown = (e) => {
  if (arcade && !photo) return pulse(e);
  if (playing && !overlay) {
    drag = true;
    $('view').setPointerCapture(e.pointerId);
  }
};
window.onpointerup = () => (drag = false);
window.onpointermove = (e) => {
  if (!drag) return;
  if (aboard && !photo) {
    yaw += e.movementX * 0.005;
    camYaw = yaw;
  } else if (!mode && !photo) yaw += e.movementX * 0.005;
  else orbit += e.movementX * 0.006;
  pitch = clamp(
    pitch - e.movementY * 0.004,
    photo || !mode || fp ? -1.15 : -0.63,
    photo || !mode || fp ? 1.23 : 0.29,
  );
};
window.onwheel = (e) => {
  if (playing && !overlay) distance = clamp(distance + Math.sign(e.deltaY) * 0.12, 0.5, photo ? 5 : 2);
};
