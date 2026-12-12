const boardwalk = new Batch(),
  deck = group();
let aboard = false,
  wheelOffset = 0;
for (let i = 0; i < 93; i++) {
  let x = 265 + i * 0.5;
  boardwalk.box(x, 0.13, 83, 0.49, 0.21, 6.8, i % 2 ? 0x6a4154 : 0x624052);
  if (i % 7 === 0)
    for (let s of [-1, 1]) {
      boardwalk.box(x, 0.77, 83 + s * 3.4, 0.16, 1.4, 0.16, 0x4a2854);
      boardwalk.box(x, 1.42, 83 + s * 3.4, 0.22, 0.22, 0.22, pink);
    }
}
for (let s of [-1, 1]) {
  boardwalk.box(288, 1.26, 83 + s * 3.4, 46.5, 0.087, 0.091, amber);
  boardwalk.box(288, 0.39, 83 + s * 3.4, 46.5, 0.055, 0.11, teal);
  boardwalk.box(307, 2.94, 83 + s * 3.11, 0.38, 5.58, 0.38, violet);
}
boardwalk.box(307, 5.62, 83, 0.45, 0.32, 6.6, pink);
boardwalk.box(310, 0.29, 83, 0.77, 0.18, 6.9, teal);
boardwalk.done();
const cabin = new Batch();
cabin.box(0, -1.54, 0, 3.5, 0.18, 3.2, 0x151834);
for (let s of [-1, 1]) {
  cabin.box(1.28, 0, s * 1.55, 0.13, 3, 0.14, 0x34234a);
  cabin.box(0, -0.95, s * 1.53, 3.27, 0.99, 0.16, 0x14132a);
  cabin.box(0, -0.44, s * 1.53, 3.32, 0.05, 0.17, teal);
  cabin.box(s * 1.66, -1.12, 0, 0.15, 0.82, 3.2, 0x1e2243);
  cabin.box(s * 1.66, -0.72, 0, 0.106, 0.037, 3.2, pink);
}
cabin.done(solid, deck);
function atPier() {
  return !eventMode && !arcade && job < 0 && pos.distanceTo(V(308, 1.1, 83)) < 6;
}
function board() {
  if (job >= 0 || eventMode || arcade) return;
  if (overlay) panelUI('');
  dropRide();
  mode = 0;
  aboard = !aboard;
  if (aboard) {
    wheelOffset = (-round((wheel.rotation.z * 16) / PI) * PI) / 16;
    yaw = -1.57;
    resetMotion();
    pitch = -0.18;
    message('拖动环顾　·　L 环境　·　P 摄影　·　E 离舱');
  } else {
    pos.set(306, 0, 83);
    yaw = -PI / 2;
    resetMotion();
    message('已抵达观景栈桥', 1.8);
  }
  configure();
  cue('enter');
}
function seatPosition() {
  deck.visible = aboard;
  if (!aboard) return;
  let a = t * 0.105 + wheelOffset;
  pos.set(314.1, 39 - 32 * cos(a), 83 + 32 * sin(a));
  deck.position.copy(pos);
  deck.position.y += 1.73;
}
