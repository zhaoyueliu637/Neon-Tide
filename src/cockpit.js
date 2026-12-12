const cabinRoot = group(),
  steering = group(cabinRoot),
  dash = new Form(),
  control = new Form(),
  bezel = new Form();
const roadCab = group(cabinRoot),
  airCab = group(cabinRoot),
  bikeCab = group(cabinRoot);
for (let s of [-1, 1]) {
  // Curved dashboard top and windshield jamb.
  dash.line(
    [
      [s * 0.045, -0.465, -1.046],
      [s * 0.564, -0.41, -0.937],
      [s * 1.024, -0.38, -0.813],
      [s * 1.411, -0.143, -0.92],
      [s * 1.258, 0.217, -0.693],
      [s * 0.81, 0.574, -0.589],
    ],
    0.076,
    ink,
    fibre,
    30,
    12,
  );
  dash.line(
    [
      [s * 0.045, -0.43, -1.008],
      [s * 0.567, -0.37, -0.885],
      [s * 1.04, -0.331, -0.77],
      [s * 1.329, -0.141, -0.84],
      [s * 1.225, 0.182, -0.634],
      [s * 0.78, 0.535, -0.54],
    ],
    0.012,
    steel,
    alloy,
    30,
  );
  dash.line(
    [
      [0, -0.432, -0.961],
      [s * 0.445, -0.379, -0.862],
      [s * 0.928, -0.389, -0.724],
      [s * 1.093, -0.328, -0.704],
    ],
    0.004,
    teal,
    lit,
    20,
  );
  dash.pod(s * 0.708, -0.585, -0.862, 1.551, 0.374, 0.338, ink, vinyl, 0.53, 18, s * 0.188);
  for (let j = 0; j < 9; j++) {
    let x = 0.551 + j * 0.023;
    dash.line(
      [
        [s * x, -0.383, -0.831],
        [s * (x + 0.029), -0.419, -0.783],
      ],
      0.006,
      steel,
      alloy,
    );
  }
  // Contoured control yoke with illuminated switches.
  control.line(
    [
      [s * 0.108, -0.088, 0.002],
      [s * 0.17, -0.068, 0.006],
      [s * 0.208, -0.026, 0.015],
      [s * 0.21, 0.068, 0.026],
      [s * 0.197, 0.118, 0.014],
      [s * 0.183, 0.114, 0],
    ],
    0.025,
    graphite,
    vinyl,
    22,
    12,
  );
  control.line(
    [
      [s * 0.102, -0.091, 0.028],
      [s * 0.175, -0.061, 0.038],
      [s * 0.18, 0.018, 0.05],
      [s * 0.19, 0.089, 0.042],
    ],
    0.006,
    steel,
    alloy,
    14,
  );
  control.line(
    [
      [s * 0.058, 0, 0.019],
      [s * 0.125, 0.009, 0.014],
      [s * 0.183, 0.048, 0.026],
    ],
    0.033,
    ink,
    fibre,
    12,
    10,
  );
  control.pod(s * 0.13, 0.013, 0.048, 0.079, 0.057, 0.032, graphite, alloy, 0.42, 12);
  for (let i = -1; i < 2; i++)
    control.pod(
      s * (0.129 + i * 0.019),
      0.013 + i * 0.006,
      0.066,
      0.012,
      0.021,
      0.005,
      i === 1 ? pink : ice,
      lit,
      0.35,
      8,
    );
  control.pod(s * 0.169, 0.048, -0.035, 0.034, 0.141, 0.014, steel, alloy, 0.35, 12);
  let nac = new Form();
  nac.line(
    [
      [s * 0.174, -0.68, -0.952],
      [s * 0.735, -0.479, -0.827],
      [s * 1.12, -0.286, -0.895],
      [s * 0.907, 0.188, -0.79],
      [s * 0.506, 0.639, -0.565],
    ],
    0.049,
    steel,
    alloy,
    24,
    11,
  );
  nac.line(
    [
      [s * 0.18, -0.64, -0.95],
      [s * 0.717, -0.441, -0.805],
      [s * 1.069, -0.26, -0.878],
      [s * 0.846, 0.188, -0.797],
      [s * 0.463, 0.638, -0.575],
    ],
    0.009,
    teal,
    lit,
    24,
  );
  nac.pod(s * 0.664, -0.533, -0.792, 0.44, 0.281, 0.373, graphite, fibre, 0.36, 16);
  for (let j = 0; j < 7; j++)
    nac.line(
      [
        [s * (0.437 + j * 0.031), -0.422, -0.645],
        [s * (0.482 + j * 0.031), -0.47, -0.611],
      ],
      0.008,
      j % 3 ? teal : pink,
      lit,
    );
  nac.done(airCab);
  let grip = new Form();
  grip.line(
    [
      [s * 0.121, -0.379, -0.53],
      [s * 0.266, -0.366, -0.546],
      [s * 0.451, -0.276, -0.493],
      [s * 0.636, -0.268, -0.465],
    ],
    0.026,
    steel,
    alloy,
    16,
  );
  grip.line(
    [
      [s * 0.429, -0.274, -0.489],
      [s * 0.618, -0.27, -0.469],
    ],
    0.039,
    ink,
    vinyl,
  );
  grip.line(
    [
      [s * 0.411, -0.294, -0.49],
      [s * 0.529, -0.191, -0.526],
      [s * 0.588, -0.127, -0.55],
    ],
    0.009,
    graphite,
  );
  grip.pod(s * 0.626, -0.107, -0.55, 0.198, 0.098, 0.045, graphite, alloy, 0.61, 16);
  grip.pod(s * 0.626, -0.107, -0.539, 0.17, 0.082, 0.052, ink, smoke, 0.64, 16);
  grip.done(bikeCab);
}
dash.done(roadCab);
control.pod(0, 0, 0.014, 0.217, 0.106, 0.089, ink, fibre, 0.57, 18);
control.line(
  [
    [-0.063, -0.036, 0.057],
    [-0.058, 0.027, 0.056],
    [0.04, 0.033, 0.057],
    [0.063, -0.026, 0.057],
  ],
  0.003,
  steel,
  alloy,
  12,
);
control.line(
  [
    [-0.022, -0.012, 0.063],
    [-0.014, 0.016, 0.063],
    [0.013, -0.012, 0.063],
    [0.021, 0.016, 0.063],
  ],
  0.0035,
  teal,
  lit,
  3,
);
control.done(steering);
steering.position.set(0, -0.39, -0.488);
bezel.pod(0, -0.344, -0.738, 0.687, 0.227, 0.126, ink, fibre, 0.316, 24);
bezel.line(
  [
    [-0.311, -0.368, -0.669],
    [-0.291, -0.257, -0.675],
    [0, -0.231, -0.672],
    [0.291, -0.257, -0.675],
    [0.311, -0.368, -0.669],
  ],
  0.008,
  graphite,
  alloy,
  24,
);
bezel.done(cabinRoot);
let screenCtx = canvas(768, 216),
  instruments = texture(screenCtx);
instruments.generateMipmaps = false;
instruments.minFilter = T.LinearFilter;
let display = new Batch();
display.quad(
  [-0.288, -0.402, -0.668],
  [0.288, -0.402, -0.668],
  [0.288, -0.244, -0.668],
  [-0.288, -0.244, -0.668],
  0xffffff,
);
display.done(surface(instruments), cabinRoot);
let lastGauge = '';
function interior() {
  let active = playing && fp && mode > 0 && !photo && !aboard;
  cabinRoot.visible = active;
  if (playing) {
    $('dial').hidden = !mode || active || arcade;
    $('bar').hidden = !!eventMode || arcade || aboard || active;
  }
  if (!active) return;
  let moto = mount?.type === 1;
  roadCab.visible = mode === 1 && !moto;
  airCab.visible = mode === 2;
  bikeCab.visible = moto;
  steering.visible = !moto;
  steering.rotation.z = -turn * (mode === 1 ? 0.27 : 0.22);
  cabinRoot.position.copy(cam.position);
  cabinRoot.quaternion.copy(cam.quaternion);
  cabinRoot.rotateY(orbit * 0.63);
  cabinRoot.rotateX(-pitch * 0.73);
  let v = round(hypot(speed, mode === 2 ? vertical : 0) * 3.6),
    q = round(charge * 22),
    id = v + '/' + q + '/' + mode + '/' + (speed < 0);
  if (lastGauge === id) return;
  lastGauge = id;
  let a = screenCtx;
  a.fillStyle = '#040718';
  a.fillRect(0, 0, 768, 216);
  a.fillStyle = '#efffff';
  a.textAlign = 'center';
  a.font = 'bold 97px Bahnschrift,Arial';
  a.fillText(('00' + v).slice(-3), 384, 128);
  a.fillStyle = '#75ffff';
  a.font = 'bold 27px Bahnschrift,Arial';
  a.fillText('KM / H', 384, 164);
  a.font = 'bold 46px Bahnschrift';
  a.fillText(mode === 2 ? 'X9' : speed < 0 ? 'R' : 'D' + (1 + floor(v / 42)), 211, 107);
  a.fillStyle = '#ceff45';
  a.fillText(round(100 * charge) + '%', 543, 107);
  for (let i = 0; i < 44; i++) {
    a.fillStyle = i < min(44, v / 5.7) ? (i > 32 ? '#ff1956' : '#42fdff') : '#202744';
    a.fillRect(38 + 15.8 * i, 17, 12, 18);
  }
  instruments.needsUpdate = true;
}
