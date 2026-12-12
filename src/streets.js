// Detail kits shared by proximity rather than duplicated throughout the city.
const fixtures = [],
  nearKits = [];
function fixture(form, radius) {
  let src = form.done(new T.Group());
  let o = new T.InstancedMesh(src.geometry, enamel, 280);
  o.frustumCulled = false;
  scene.add(o);
  let kit = { o, radius, places: [] };
  nearKits.push(kit);
  return (xz, a, base = 0) => {
    let [x, z] = xz;
    kit.places.push({ x, z, m: new T.Matrix4().makeRotationY(a).setPosition(x, base, z) });
  };
}
function visibleKits() {
  let x = cam.position.x,
    z = cam.position.z,
    y = cam.position.y,
    dir = cam.getWorldDirection(V());
  let fov = Math.atan(Math.tan((cam.fov * PI) / 360) * cam.aspect);
  let cut = cos(fov + 0.28);
  for (let k of nearKits) {
    let n = 0,
      r = k.radius * (0.77 + 0.114 * quality);
    if (y < r)
      for (let p of k.places)
        if (
          (x - p.x) ** 2 + (z - p.z) ** 2 + y * y < r * r &&
          n < 280 &&
          (y > 17 || dir.x * (p.x - x) + dir.z * (p.z - z) > cut * hypot(p.x - x, p.z - z) - 10)
        )
          k.o.setMatrixAt(n++, p.m);
    k.o.visible = n > 0;
    k.o.count = n;
    k.o.instanceMatrix.needsUpdate = true;
  }
}
function archLight() {
  let m = new Form();
  m.spin(
    0,
    0.23,
    0,
    [
      [0, 0.32],
      [0.11, 0.32],
      [0.14, 0.254],
      [0.93, 0.228],
      [1.13, 0.195],
      [1.24, 0.164],
      [4.9, 0.098],
    ],
    graphite,
    alloy,
    12,
  );
  for (let h of [0.46, 1.26, 1.39, 4.88])
    m.spin(
      0,
      h,
      0,
      [
        [0, h > 4 ? 0.119 : 0.236],
        [0.044, h > 4 ? 0.119 : 0.238],
      ],
      teal,
      lit,
      12,
    );
  m.line(
    [
      [0, 4.88, 0],
      [0, 6.38, 0.34],
      [0, 7.1, 1.32],
      [0, 7.37, 2.58],
      [0, 7.32, 3.84],
    ],
    0.102,
    steel,
    alloy,
    15,
  );
  m.line(
    [
      [0, 5.18, 0.107],
      [0, 6.31, 0.43],
      [0, 7.02, 1.36],
      [0, 7.27, 2.65],
      [0, 7.21, 3.71],
    ],
    0.038,
    teal,
    lit,
    18,
  );
  m.pod(0, 7.285, 3.18, 0.454, 0.198, 1.93, graphite, alloy, 0.55, 12);
  m.pod(0, 7.179, 3.19, 0.35, 0.077, 1.69, ice, lit, 0.32, 10);
  m.pod(0, 4.52, 0.23, 0.48, 1.28, 0.34, 0x12162b, alloy, 0.33, 10);
  for (let s of [-1, 1])
    for (let k = 0; k < 3; k++) {
      let y = 4.88 - k * 0.36;
      m.spin(
        s * 0.194,
        y,
        0.23,
        [
          [0, 0.157],
          [0.088 * s, 0.147],
          [0.087 * s, 0.111],
        ],
        graphite,
        alloy,
        12,
        0,
      );
      m.pod(
        s * 0.286,
        y,
        0.23,
        0.052,
        0.226,
        0.226,
        (s > 0 ? k === 0 : k === 2) ? (k ? 0x14ffbd : red) : 0x090f20,
        k === 1 ? smoke : lit,
        0.97,
        10,
      );
    }
  return fixture(m, 99);
}
const placeLight = archLight();
function makeLantern() {
  let m = new Form();
  m.line(
    [
      [0, 3.92, 0],
      [0, 4.69, 0],
    ],
    0.027,
    graphite,
  );
  m.spin(
    0,
    3.905,
    0,
    [
      [-0.46, 0.113],
      [-0.39, 0.164],
      [-0.34, 0.254],
      [-0.242, 0.301],
      [0, 0.323],
      [0.242, 0.301],
      [0.34, 0.254],
      [0.39, 0.164],
      [0.46, 0.112],
    ],
    0xff5619,
    lit,
    14,
  );
  for (let j = -5; j <= 5; j++) {
    let r = 0.33 - 0.079 * (j / 5) ** 2;
    m.spin(
      0,
      3.905 + j * 0.067,
      0,
      [
        [0, r],
        [0.01, r],
      ],
      0xb21a2a,
      vinyl,
      14,
    );
  }
  for (let s of [-1, 1])
    m.spin(
      0,
      3.905 + s * 0.427,
      0,
      [
        [-0.046, 0.19],
        [0.047, 0.19],
      ],
      0x35203d,
      alloy,
      12,
    );
  m.line(
    [
      [0, 3.481, 0],
      [0, 3.21, 0],
    ],
    0.045,
    0xc93e18,
    vinyl,
  );
  m.line(
    [
      [-0.1, 3.97, 0.316],
      [0, 4.094, 0.305],
      [0.081, 4.006, 0.328],
      [-0.091, 3.84, 0.336],
      [0.091, 3.791, 0.32],
    ],
    0.024,
    ink,
    vinyl,
    10,
  );
  return fixture(m, 57);
}
const placeLantern = makeLantern();
function terminal() {
  let m = new Form();
  for (let s of [-1, 1]) {
    m.line(
      [
        [s * 0.66, 0.32, 0.2],
        [s * 0.7, 0.49, 0.545],
        [s * 0.7, 2.52, 0.545],
        [s * 0.624, 2.692, 0.48],
      ],
      0.053,
      steel,
      alloy,
      16,
    );
    m.line(
      [
        [s * 0.646, 0.389, 0.607],
        [s * 0.647, 2.57, 0.607],
      ],
      0.009,
      ice,
      lit,
    );
  }
  m.pod(0, 2.741, 0.047, 1.47, 0.124, 1.12, graphite, alloy, 0.29, 14);
  m.line(
    [
      [-0.58, 2.71, 0.608],
      [0.58, 2.71, 0.608],
    ],
    0.016,
    teal,
    lit,
  );
  for (let j = 0; j < 3; j++) {
    let y = 1.058 + j * 0.412;
    m.pod(0, y, 0.618, 1.225, 0.071, 0.152, graphite, alloy, 0.24, 10);
    m.line(
      [
        [-0.585, y + 0.041, 0.686],
        [0.585, y + 0.041, 0.686],
      ],
      0.01,
      ice,
      lit,
    );
    for (let i = 0; i < 9; i++) {
      let x = (i - 4) * 0.13,
        c = [0xff5435, 0x55b6bf, 0xfaac24, 0xce363e, 0xa567df, 0x64eab4][(i + 3 * j) % 6];
      m.spin(
        x,
        y,
        0.619,
        [
          [0.058, 0.047],
          [0.082, 0.058],
          [0.286, 0.058],
          [0.307, 0.043],
          [0.318, 0.043],
        ],
        c,
        coat,
        9,
      );
      m.spin(
        x,
        y,
        0.619,
        [
          [0.139, 0.059],
          [0.187, 0.059],
        ],
        chrome,
        alloy,
        9,
      );
      m.spin(
        x,
        y,
        0.619,
        [
          [0.314, 0.045],
          [0.324, 0.045],
          [0.325, 0.002],
        ],
        steel,
        alloy,
        9,
      );
      m.line(
        [
          [x - 0.019, y - 0.003, 0.7],
          [x + 0.019, y - 0.003, 0.7],
        ],
        0.008,
        i % 4 ? teal : pink,
        lit,
      );
    }
  }
  m.pod(-0.2, 0.72, 0.617, 0.757, 0.239, 0.113, ink, vinyl, 0.29, 12);
  m.line(
    [
      [-0.532, 0.755, 0.682],
      [0.123, 0.755, 0.682],
    ],
    0.016,
    graphite,
  );
  m.pod(0.435, 0.724, 0.644, 0.31, 0.337, 0.144, graphite, alloy, 0.28, 10);
  m.pod(0.435, 0.762, 0.725, 0.24, 0.151, 0.029, 0x22858f, lit, 0.27, 8);
  for (let i = 0; i < 4; i++)
    m.line(
      [
        [-0.483, 0.381 + i * 0.028, 0.592],
        [0.47, 0.381 + i * 0.028, 0.592],
      ],
      0.011,
      ink,
      vinyl,
    );
  return fixture(m, 29);
}
const placeTerminal = terminal();
function doorKit() {
  let m = new Form();
  for (let s of [-1, 1]) {
    m.line(
      [
        [s * 0.987, 0.26, 0],
        [s * 0.987, 3.53, 0],
        [s * 0.96, 3.82, 0],
        [s * 0.77, 3.931, 0],
        [0, 3.937, 0],
      ],
      0.078,
      steel,
      alloy,
      12,
    );
    m.line(
      [
        [s * 0.883, 0.32, 0.026],
        [s * 0.883, 3.49, 0.026],
      ],
      0.019,
      ice,
      lit,
    );
    m.line(
      [
        [s * 0.106, 1.14, 0.04],
        [s * 0.105, 1.22, 0.134],
        [s * 0.105, 1.832, 0.134],
        [s * 0.103, 1.95, 0.027],
      ],
      0.033,
      chrome,
      alloy,
      10,
    );
    m.pod(s * 0.455, 2.217, -0.028, 0.862, 2.99, 0.097, 0x0d1631, smoke, 0.12, 10);
    m.line(
      [
        [s * 0.449, 0.66, 0.039],
        [s * 0.449, 1.032, 0.039],
      ],
      0.072,
      graphite,
    );
    m.line(
      [
        [s * 0.075, 2.61, 0.03],
        [s * 0.809, 2.61, 0.03],
      ],
      0.025,
      teal,
      lit,
    );
  }
  m.pod(0, 0.298, 0.08, 2.32, 0.125, 0.632, steel, alloy, 0.17, 10);
  m.pod(0, 3.394, 0.047, 1.035, 0.337, 0.061, ink, vinyl, 0.29, 10);
  for (let k = -3; k <= 3; k++)
    m.line(
      [
        [k * 0.116 - 0.035, 3.29, 0.084],
        [k * 0.116 + 0.043, 3.487, 0.084],
      ],
      0.021,
      k > 1 ? pink : ice,
      lit,
    );
  m.pod(1.26, 1.62, 0.052, 0.302, 0.487, 0.22, graphite, alloy, 0.36, 10);
  m.pod(1.26, 1.698, 0.171, 0.226, 0.206, 0.017, teal, lit, 0.26, 8);
  return fixture(m, 46);
}
const placeDoor = doorKit();
let pole = new Form();
pole.spin(
  0,
  0.25,
  0,
  [
    [0, 0.21],
    [0.1, 0.21],
    [0.155, 0.147],
    [0.76, 0.12],
    [0.876, 0.126],
    [0.984, 0.095],
    [1, 0.001],
  ],
  graphite,
  alloy,
  12,
);
for (let j of [0.19, 0.63, 0.724])
  pole.spin(
    0,
    0.25,
    0,
    [
      [j, 0.154],
      [j + 0.036, 0.154],
    ],
    teal,
    lit,
    12,
  );
const placePole = fixture(pole, 59);
function canopy() {
  let m = new Form();
  for (let s of [-1, 1]) {
    m.line(
      [
        [s * 3.9, 3.1, 0],
        [s * 3.9, 3.92, 0.75],
        [s * 3.9, 4.29, 1.79],
      ],
      0.071,
      steel,
    );
    m.line(
      [
        [s * 4.98, 4.91, 0],
        [s * 4.98, 4.525, 1.02],
        [s * 4.98, 4.29, 1.828],
      ],
      0.108,
      graphite,
    );
  }
  for (let i = 0; i < 16; i++) {
    let x = -4.99 + 0.624 * i;
    m.patch(
      4,
      8,
      (u, v) => [x + u * 0.623, 4.29 + 0.62 * (1 - v) ** 2 + 0.043 * sin(u * PI), 1.81 * v],
      i % 2 ? 0x3b314e : 0x8e193e,
      vinyl,
    );
    m.patch(
      6,
      1,
      (u, v) => [x + u * 0.623, 4.292 - (0.14 + 0.109 * sin(PI * u)) * v, 1.814],
      i % 2 ? 0x3b314e : 0xc92959,
      vinyl,
    );
  }
  m.line(
    [
      [-5, 4.31, 1.845],
      [5, 4.31, 1.845],
    ],
    0.029,
    amber,
    lit,
  );
  return fixture(m, 83);
}
const placeAwning = canopy();
function messenger() {
  let o = group(),
    m = new Form();
  m.pod(0, 1.285, 0, 0.756, 0.62, 0.677, 0xbfc8df, coat, 0.75, 18);
  m.pod(0, 1.313, 0.196, 0.673, 0.417, 0.419, 0x080d22, smoke, 0.65, 18);
  m.spin(
    0,
    0.925,
    0,
    [
      [-0.22, 0.144],
      [-0.14, 0.235],
      [0.064, 0.288],
      [0.13, 0.201],
    ],
    graphite,
    alloy,
    24,
  );
  m.spin(
    0,
    0.75,
    0,
    [
      [-0.057, 0.077],
      [-0.036, 0.175],
      [0.023, 0.196],
    ],
    teal,
    lit,
    24,
  );
  for (let s of [-1, 1]) {
    m.pod(s * 0.119, 1.341, 0.402, 0.061, 0.119, 0.028, teal, lit, 0.61, 12);
    m.spin(
      s * 0.316,
      1.309,
      -0.044,
      [
        [0, 0.179],
        [s * 0.071, 0.182],
        [s * 0.103, 0.144],
        [s * 0.116, 0.011],
      ],
      graphite,
      alloy,
      14,
      0,
    );
    m.line(
      [
        [s * 0.224, 1.02, 0],
        [s * 0.367, 0.923, 0.014],
        [s * 0.395, 0.815, 0.091],
      ],
      0.054,
      ink,
      alloy,
      9,
    );
    m.pod(s * 0.398, 0.791, 0.093, 0.174, 0.21, 0.209, 0xff641b, coat, 0.75, 10);
  }
  m.line(
    [
      [0, 1.44, -0.126],
      [0.069, 1.72, -0.171],
      [0.142, 1.799, -0.145],
    ],
    0.016,
    steel,
  );
  m.pod(0.142, 1.799, -0.145, 0.083, 0.083, 0.083, pink, lit, 1, 8);
  m.done(o);
  flares([0, 0.676, 0, 0.06, 0.55, 0.95, 0.86], o);
  return o;
}
