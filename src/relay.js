let job = -1,
  jobTime = 0,
  locate = false,
  photoHint = 0,
  capture = false;
const jobs = [
  [V(84, 1, -42), 1, '开跑车取件　·　夜行电波'],
  [V(210, 197, -210), 2, '驾驶飞船接驳　·　天穹港'],
  [V(-168, 1, 156), 1, '开跑车交接　·　赤霞夜市'],
  [V(-149, 1, 155), 0, '步行送达　·　南街店铺'],
];
const beacon = group(),
  baseRing = new Batch();
for (let j = 0; j < 3; j++) ring(baseRing, 0, j * 0.11, 0, 3 + j * 0.22, 0.09, teal);
for (let j = 0; j < 12; j++)
  ring(baseRing, 0, 0.5, 0, 3.5, 0.45, lime, false, (j * PI) / 6, (j * PI) / 6 + 0.25);
for (let s of [-1, 1]) {
  baseRing.beam([0, 1.8, 0], [s * 0.8, 3, 0], 0.09, lime);
  baseRing.beam([0, 4.2, 0], [s * 0.8, 3, 0], 0.09, lime);
}
baseRing.done(solid, beacon);
function engage() {
  if (eventMode || arcade) return;
  if (job >= 0) {
    job = -1;
    message('本次速递已取消');
    return;
  }
  job = 0;
  jobTime = 0;
  locate = false;
  message('夜班速递　·　按指引完成四站交接');
}
function focusPoint() {
  if (job >= 0) return jobs[job][0];
  if (!locate) return null;
  let o = null,
    dist = Infinity;
  for (let [i, g] of crystals.entries()) {
    let d = pos.distanceTo(g.o.position);
    if (!found.has(i) && d < dist) {
      dist = d;
      o = g.o.position;
    }
  }
  return o;
}
function delivery(dt) {
  if (job < 0) return;
  jobTime += dt;
  let [p, m] = jobs[job];
  if (mode !== m || pos.distanceTo(p) > (m === 2 ? 13 : m ? 6 : 3)) return;
  tone(698, 0.46);
  tone(1046, 0.33, 0.15);
  if (++job === jobs.length) {
    job = -1;
    save.courier = min(save.courier || Infinity, jobTime);
    persist();
    message('速递完成　' + fmt(jobTime) + '　·　最佳 ' + fmt(save.courier), 6);
  } else message('已交接　·　' + jobs[job][2], 2.4);
}
function jobView() {
  beacon.visible = playing && job >= 0 && !eventMode;
  if (beacon.visible) {
    beacon.position.copy(jobs[job][0]);
    beacon.position.y -= 0.67;
    beacon.rotation.y = t * 1.3;
  }
  if (photo) {
    $('photoTip').hidden = performance.now() > photoHint;
  } else $('photoTip').hidden = true;
}
function snap() {
  if (!capture) return;
  capture = false;
  $('view').toBlob((b) => {
    if (!b) return;
    let link = document.createElement('a');
    link.href = URL.createObjectURL(b);
    link.download = 'NeonTide-' + Date.now() + '.png';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  });
}
