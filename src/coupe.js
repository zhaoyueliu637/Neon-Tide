const tailColor = 0xff0733;
let rimPrototype,
  vehicleCache = new Map(),
  rollers = [];
function wheelMesh() {
  if (rimPrototype) return rimPrototype.clone();
  let m = new Form(),
    f = new Form(),
    o = group(new T.Group());
  let profile = [
    [-0.199, 0.32],
    [-0.201, 0.413],
    [-0.183, 0.469],
    [-0.151, 0.486],
    [-0.112, 0.49],
    [0.11, 0.49],
    [0.157, 0.484],
    [0.19, 0.466],
    [0.208, 0.423],
    [0.211, 0.39],
    [0.202, 0.374],
    [0.177, 0.36],
  ];
  m.spin(0, 0, 0, profile, 0x11111a, vinyl, 64, 0);
  for (let y of [-0.112, -0.037, 0.037, 0.112])
    m.spin(
      0,
      0,
      0,
      [
        [y - 0.005, 0.491],
        [y + 0.005, 0.491],
      ],
      0x020308,
      vinyl,
      56,
      0,
    );
  for (let [x, r, w, c] of [
    [0.211, 0.41, 0.004, graphite],
    [0.211, 0.389, 0.005, 0x565668],
    [0.206, 0.38, 0.009, chrome],
    [0.207, 0.37, 0.007, teal],
    [0.204, 0.359, 0.007, steel],
    [0.156, 0.32, 0.019, graphite],
    [0.143, 0.295, 0.008, chrome],
    [0.19, 0.095, 0.015, chrome],
    [0.207, 0.072, 0.009, teal],
  ]) {
    m.spin(
      0,
      0,
      0,
      [
        [x - 0.016, r + w],
        [x, r + w],
        [x + 0.004, r + w * 0.5],
        [x, r],
        [x - 0.018, r],
      ],
      c,
      c === teal ? lit : alloy,
      48,
      0,
    );
  }
  m.spin(
    0,
    0,
    0,
    [
      [0.187, 0.36],
      [0.127, 0.34],
      [0.125, 0.08],
      [0.158, 0.025],
    ],
    0x1b1c29,
    vinyl,
    48,
    0,
  );
  m.spin(
    0,
    0,
    0,
    [
      [0.128, 0.29],
      [0.131, 0.282],
      [0.134, 0.165],
    ],
    0x65637a,
    alloy,
    48,
    0,
  );
  m.spin(
    0,
    0,
    0,
    [
      [0.168, 0.117],
      [0.2, 0.092],
      [0.211, 0.05],
      [0.211, 0.001],
    ],
    graphite,
    alloy,
    32,
    0,
  );
  const p = (x, r, a) => [x, r * cos(a), r * sin(a)];
  for (let i = 0; i < 10; i++) {
    let a = i * PI * 0.2;
    for (let s of [-1, 1]) {
      m.patch(
        4,
        9,
        (u, v) =>
          p(
            0.191 + 0.018 * v - 0.025 * sin(v * PI) + 0.009 * sin(u * PI),
            0.086 + v * 0.277,
            a + v * 0.18 + s * (0.165 * v ** 1.4) + (0.165 - 0.116 * v) * (u - 0.5),
          ),
        s < 0 ? 0xb3bdd8 : steel,
        alloy,
      );
      m.patch(
        1,
        9,
        (u, v) =>
          p(
            0.19 + 0.018 * v - 0.025 * sin(v * PI) - 0.028 * u,
            0.086 + v * 0.277,
            a + v * 0.18 + s * (0.165 * v ** 1.4) + (0.165 - 0.116 * v) * 0.5,
          ),
        graphite,
        alloy,
      );
    }
    if (i % 2 === 0)
      m.spin(
        ...p(0.2, 0.054, a),
        [
          [0, 0.012],
          [0.015, 0.01],
          [0.016, 0.001],
        ],
        steel,
        alloy,
        7,
        0,
      );
    for (let j = 0; j < 3; j++)
      m.spin(
        ...p(0.134, 0.24 + (j % 2) * 0.025, a + j * 0.194),
        [
          [0, 0.009],
          [0.003, 0.001],
        ],
        ink,
        vinyl,
        6,
        0,
      );
    for (let j = 0; j < 5; j++) {
      let k = a + j * 0.125;
      m.quad(
        p(0.211, 0.43, k),
        p(0.211, 0.451, k + 0.012),
        p(0.211, 0.451, k + 0.023),
        p(0.211, 0.43, k + 0.012),
        i % 5 === 0 ? 0xb9bbcb : 0x353545,
        vinyl,
      );
    }
  }
  m.done(o).name = 'rim';
  f.pod(0.151, 0.01, 0.235, 0.079, 0.29, 0.123, 0xff3b0d, coat, 0.45);
  f.line(
    [
      [0.194, -0.078, 0.24],
      [0.194, 0.077, 0.24],
    ],
    0.011,
    amber,
    lit,
  );
  f.done(o);
  rimPrototype = o.clone();
  return o;
}
const contour = [
  [-2.55, 0.979, 0.49, 0.473],
  [-2.41, 1.14, 0.612, 0.664],
  [-2.14, 1.206, 0.69, 0.921],
  [-1.94, 1.248, 0.719, 1.01],
  [-1.58, 1.269, 0.758, 1.104],
  [-1.24, 1.247, 0.798, 1.038],
  [-0.94, 1.16, 0.825, 0.886],
  [-0.48, 1.125, 0.85, 0.868],
  [0.05, 1.128, 0.856, 0.838],
  [0.57, 1.168, 0.85, 0.854],
  [0.99, 1.25, 0.88, 0.974],
  [1.23, 1.29, 0.896, 1.08],
  [1.59, 1.308, 0.928, 1.134],
  [1.98, 1.28, 0.92, 1.065],
  [2.27, 1.208, 0.951, 0.949],
  [2.48, 1.051, 0.96, 0.916],
];
const topLine = [
  [-1.216, 0.97, 0.801, 0.857],
  [-0.99, 0.98, 0.818, 0.99],
  [-0.38, 0.905, 0.83, 1.342],
  [-0.092, 0.89, 0.842, 1.422],
  [0.36, 0.915, 0.83, 1.437],
  [0.702, 0.942, 0.845, 1.394],
  [1.27, 1.004, 0.888, 1.174],
  [1.81, 0.96, 0.91, 0.968],
];
function belt(z) {
  return spline(contour, z);
}
function upper(z, u, s) {
  let [, w, y, h] = belt(z),
    d = sin(u * PI * 0.5);
  return [s * w * (0.91 * d + 0.09 * u), mix(y, h, d ** 2.18) + 0.046 * sin(PI * u) - 0.082 * u ** 9, z];
}
function coupeGlass(z, u, s) {
  let [, w, b, h] = spline(topLine, z);
  return [s * w * (0.65 * u + 0.35 * sin(u * PI * 0.5)), mix(h, b, 0.155 * u * u + 0.845 * u ** 6.6), z];
}
function bodyDepth(z) {
  let l = min(abs(z + 1.58), abs(z - 1.59));
  return 0.177 + 0.29 * (1 - easeHill((l - 0.539) / 0.06)) + Math.sqrt(max(0, 0.534 ** 2 - l * l));
}
function side(z, u, s) {
  let [, w, , h] = belt(z);
  return [
    s *
      (w -
        (0.038 * u + 0.043 * sin(u * PI)) *
          (0.15 + 0.85 * easeHill((min(abs(z + 1.58), abs(z - 1.59)) - 0.54) / 0.26))),
    mix(h - 0.082, bodyDepth(z), u),
    z,
  ];
}
function makeCar(color) {
  let o;
  if (vehicleCache.has(color)) o = vehicleCache.get(color).clone();
  else {
    o = buildCoupe(color);
    vehicleCache.set(color, o);
  }
  scene.add(o);
  o.traverse((a) => {
    if (a.name === 'rim') rollers.push({ a, o });
  });
  return o;
}
function buildCoupe(color) {
  let o = new T.Group(),
    m = new Form(),
    fl = [];
  const shell = color === paints[0] ? 0x92abc7 : color;
  for (let s of [-1, 1]) {
    m.patch(24, 126, (u, v) => upper(mix(-2.55, 2.48, v), u, s), shell);
    m.patch(9, 196, (u, v) => side(mix(-2.55, 2.48, v), u, s), shell);
    m.patch(26, 62, (u, v) => coupeGlass(mix(-1.216, 1.81, v), u, s), 0x05091d, smoke);
    m.patch(
      14,
      17,
      (u, v) => {
        let [x, y, z] = coupeGlass(mix(-0.24, 0.75, v) + 0.1 * u * u, u * 0.559, s);
        return [x, y + 0.009, z];
      },
      shell,
    );
    let rail = (z) => coupeGlass(z, 0.585 + 0.21 * (abs(z - 0.2) / 1.62) ** 1.6, s);
    m.line(
      sample(26, (u) => rail(mix(-1.1, 1.62, u))),
      0.034,
      shell,
      coat,
      60,
    );
    m.line(
      sample(23, (u) => coupeGlass(mix(-1.206, 1.78, u), 0.987, s)),
      0.019,
      ink,
      vinyl,
    );
    m.line(
      sample(9, (u) => coupeGlass(0.466 + 0.28 * u, 0.597 + 0.403 * u, s)),
      0.025,
      graphite,
      alloy,
    );
    m.patch(
      12,
      14,
      (u, v) => {
        let [x, y, z] = coupeGlass(0.77 + 0.93 * v + 0.117 * u, 0.61 + 0.37 * u, s);
        return [x + 0.019 * s, y + 0.028, z];
      },
      shell,
    );
    m.line(
      sample(16, (u) => upper(mix(-2.45, -1.18, u), 0.35 + 0.18 * u, s)),
      0.008,
      ink,
      vinyl,
    );
    m.line(
      sample(10, (u) => upper(mix(-2.14, -1.37, u), 0.296 + 0.079 * u, s)),
      0.021,
      graphite,
      fibre,
    );
    m.patch(
      5,
      19,
      (u, v) => {
        let [x, y, z] = upper(mix(-2.42, -1.116, v), 0.116 + 0.044 * u, s);
        return [x, y + 0.004, z];
      },
      graphite,
      fibre,
    );
    m.line(
      sample(13, (u) => side(mix(-0.908, 0.58, u), 0.855, s)),
      0.013,
      ink,
      vinyl,
    );
    m.line(
      sample(9, (u) => side(-0.92 + 0.148 * u, u * 0.87, s)),
      0.01,
      ink,
      vinyl,
    );
    m.line(
      sample(13, (u) => side(0.54 + 0.12 * sin(u * PI), u * 0.85, s)),
      0.01,
      ink,
      vinyl,
    );
    m.line(
      sample(12, (u) => side(0.42 - u * 0.204, 0.143, s)),
      0.024,
      ink,
      alloy,
    );
    m.patch(
      9,
      14,
      (u, v) => [
        s * (1.113 + 0.125 * v + 0.03 * sin(u * PI)),
        0.24 + 0.463 * u - 0.095 * v,
        0.245 + u * 0.268 + (0.73 - 0.22 * u) * v,
      ],
      0x101121,
      fibre,
    );
    for (let i = 0; i < 4; i++)
      m.line(
        [
          [s * 1.191, 0.309 + i * 0.08, 0.636],
          [s * 1.239, 0.253 + i * 0.087, 0.925],
        ],
        0.012,
        steel,
        alloy,
      );
    m.line(
      [
        [s * 1.155, 0.163, -1.01],
        [s * 1.184, 0.155, -0.55],
        [s * 1.205, 0.159, 0.22],
        [s * 1.244, 0.259, 0.859],
        [s * 1.266, 0.7, 1.047],
      ],
      0.071,
      graphite,
      fibre,
    );
    m.line(
      [
        [s * 1.211, 0.161, -0.956],
        [s * 1.245, 0.162, -0.5],
        [s * 1.273, 0.17, 0.22],
        [s * 1.298, 0.259, 0.826],
      ],
      0.014,
      teal,
      lit,
    );
    m.line(
      [
        [s * 0.95, 0.91, -0.77],
        [s * 1.124, 1.02, -0.721],
        [s * 1.194, 1.026, -0.67],
      ],
      0.031,
      graphite,
    );
    m.pod(s * 1.205, 1.063, -0.69, 0.328, 0.138, 0.218, ink, alloy, 0.76, 16, -s * 0.392);
    m.line(
      [
        [s * 1.123, 1.079, -0.771],
        [s * 1.248, 1.082, -0.746],
        [s * 1.33, 1.064, -0.699],
      ],
      0.011,
      ice,
      lit,
    );
    for (let z of [-1.58, 1.59]) {
      let wheel = wheelMesh();
      wheel.position.set(s * (z < 0 ? 1.051 : 1.091), 0.492, z);
      wheel.rotation.set(0, s < 0 ? PI : 0, 0);
      wheel.name = 'wheel';
      o.add(wheel);
      let arch = (u, r, offset) => {
        let a = (u - 0.5) * 3.206,
          Z = z + r * sin(a);
        return [s * (belt(Z)[1] + offset), 0.491 + r * cos(a), Z];
      };
      m.patch(
        6,
        52,
        (v, u) => arch(u, 0.519 + 0.052 * v, 0.006 + 0.016 * sin(v * PI)),
        vivid(shell),
        coat,
      );
      m.patch(1, 54, (v, u) => arch(u, 0.52, 0.007 - v * 0.35), ink, vinyl);
      m.line(
        sample(36, (u) => arch(u, 0.519, 0.005)),
        0.015,
        0x101124,
        vinyl,
        56,
      );
    }
  }
  function vivid(c) {
    return rgb(c, 1.12);
  }
  m.pod(0, 0.228, 0, 1.926, 0.195, 4.755, ink, vinyl, 0.3, 26);
  for (let i = 0; i < 8; i++) {
    let z = 0.87 + i * 0.115;
    m.patch(
      25,
      4,
      (u, v) => {
        let [x, y, Z] = coupeGlass(z + v * 0.09, abs(u - 0.5) * 1.25, u < 0.5 ? -1 : 1);
        return [x, y + 0.027 + v * 0.025, Z];
      },
      graphite,
      fibre,
    );
    m.line(
      sample(16, (u) => {
        let [x, y, Z] = coupeGlass(z + 0.089, abs(u - 0.5) * 1.24, u < 0.5 ? -1 : 1);
        return [x, y + 0.055, Z];
      }),
      0.007,
      steel,
      alloy,
    );
  }
  // Concave fascia, light blades, ducting and aerodynamic strakes
  for (let s of [-1, 1]) {
    for (let front of [false, true]) {
      let z = front ? -2.55 : 2.48;
      m.patch(
        20,
        9,
        (u, v) => {
          let [x, y] = upper(z, u, s);
          return [x, mix(y, 0.165, v), z + (front ? -1 : 1) * 0.018 * sin(v * PI)];
        },
        front ? shell : 0x131526,
        front ? coat : fibre,
      );
    }
    m.pod(s * 0.73, 0.453, -2.548, 0.59, 0.121, 0.112, ink, vinyl, 0.38);
    for (let j = 0; j < 2; j++)
      m.line(
        [
          [s * 0.452, 0.456 + j * 0.048, -2.605],
          [s * 0.85, 0.492 + j * 0.042, -2.602],
          [s * 1.028, 0.582 + j * 0.038, -2.495],
          [s * 1.178, 0.69 + j * 0.03, -2.29],
        ],
        0.018,
        ice,
        lit,
      );
    m.line(
      [
        [0, 0.154, -2.583],
        [s * 0.65, 0.144, -2.59],
        [s * 1.102, 0.163, -2.453],
        [s * 1.207, 0.216, -2.217],
      ],
      0.059,
      ink,
      fibre,
    );
    m.quad(
      [s * 0.08, 0.191, -2.6],
      [s * 0.625, 0.21, -2.601],
      [s * 0.53, 0.401, -2.596],
      [s * 0.215, 0.366, -2.598],
      ink,
      vinyl,
    );
    m.pod(s * 0.602, 0.595, 2.484, 1.04, 0.42, 0.09, 0x11101e, vinyl, 0.41);
    let tailPath = [
      [0, 0.758, 2.544],
      [s * 0.38, 0.761, 2.553],
      [s * 0.74, 0.776, 2.554],
      [s * 1.015, 0.798, 2.514],
      [s * 1.139, 0.813, 2.415],
      [s * 1.205, 0.847, 2.284],
      [s * 1.254, 0.886, 2.142],
    ];
    m.line(tailPath, 0.044, 0x9d042a, lit);
    m.line(
      tailPath.map(([x, y, z]) => [x * 1.011, y + 0.012, z + 0.034]),
      0.022,
      tailColor,
      lit,
    );
    m.line(
      tailPath.map(([x, y, z]) => [x * 1.019, y + 0.018, z + 0.052]),
      0.009,
      0xffb3a4,
      lit,
    );
    m.line(
      tailPath.slice(1).map(([x, y, z]) => [x * 1.009, y - 0.093, z + 0.008]),
      0.016,
      tailColor,
      lit,
    );
    for (let i = 0; i < 15; i++) {
      let x = 0.474 + i * 0.041;
      m.line(
        [
          [s * x, 0.595 + (0.031 * i) / 15, 2.549],
          [s * (x + 0.034), 0.663 + (0.031 * i) / 15, 2.546],
        ],
        0.008,
        red,
        lit,
        1,
        5,
      );
    }
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 14; i++) {
        let x = 0.36 + 0.051 * i + (j % 2) * 0.024,
          y = 0.441 + 0.046 * j;
        m.line(
          sample(6, (k) => [s * (x + 0.027 * sin((PI * k) / 3)), y + 0.027 * cos((PI * k) / 3), 2.534]),
          0.003,
          0x535266,
          alloy,
          6,
          4,
        );
      }
    m.line(
      [
        [0, 0.906, 2.474],
        [s * 0.61, 0.899, 2.5],
        [s * 1.04, 0.87, 2.478],
        [s * 1.18, 0.876, 2.303],
      ],
      0.042,
      shell,
      coat,
    );
    m.line(
      [
        [0, 0.173, 2.488],
        [s * 0.674, 0.194, 2.514],
        [s * 1.019, 0.266, 2.459],
        [s * 1.244, 0.32, 2.238],
      ],
      0.071,
      graphite,
      fibre,
    );
    for (let i = 0; i < 4; i++) {
      let x = s * (0.14 + i * 0.144);
      m.quad(
        [x, 0.102, 2.551],
        [x, 0.196, 2.569],
        [x, 0.279, 2.378],
        [x, 0.105, 2.113],
        graphite,
        fibre,
      );
    }
    for (let i = 0; i < 2; i++) {
      let x = s * (0.739 + i * 0.188);
      m.spin(
        x,
        0.346,
        2.523,
        [
          [0, 0.093],
          [0.066, 0.091],
          [0.081, 0.079],
          [0.076, 0.063],
          [0.01, 0.059],
        ],
        steel,
        alloy,
        24,
        2,
      );
      m.spin(
        x,
        0.346,
        2.53,
        [
          [0.035, 0.061],
          [0.041, 0.047],
        ],
        teal,
        lit,
        24,
        2,
      );
    }
    m.line(
      [
        [s * 0.624, 0.962, 2.035],
        [s * 0.665, 1.075, 2.188],
        [s * 0.677, 1.176, 2.125],
      ],
      0.044,
      graphite,
      fibre,
    );
    m.patch(
      8,
      36,
      (u, v) => [
        s * 1.289 * v,
        1.134 + 0.029 * sin(PI * u) + 0.055 * u + 0.067 * v ** 4,
        2.026 + u * 0.274 - 0.13 * v * v,
      ],
      graphite,
      fibre,
    );
    m.line(
      sample(20, (u) => [s * 1.29 * u, 1.188 + 0.067 * u ** 4, 2.303 - 0.13 * u * u]),
      0.009,
      red,
      lit,
    );
    m.pod(s * 1.29, 1.218, 2.026, 0.045, 0.177, 0.433, ink, alloy, 0.41, 16);
    m.line(
      [
        [s * 1.313, 1.224, 1.876],
        [s * 1.317, 1.257, 2.045],
        [s * 1.311, 1.263, 2.18],
      ],
      0.008,
      teal,
      lit,
    );
    fl.push(s * 0.83, 0.766, 2.64, 1, 0.02, 0.08, 2.01, s * 0.84, 0.526, -2.68, 0.6, 0.84, 1, 2.5);
  }
  m.pod(0, 0.503, 2.544, 0.624, 0.206, 0.065, steel, alloy, 0.34);
  m.done(o);
  let plate = new Batch();
  plate.quad(
    [-0.281, 0.422, 2.58],
    [0.281, 0.422, 2.58],
    [0.281, 0.584, 2.58],
    [-0.281, 0.584, 2.58],
    0xffffff,
  );
  plate.done(tagMaterial, o);
  flares(fl, o);
  return o;
}
let tagCtx = canvas(512, 144);
tagCtx.fillStyle = '#08122a';
tagCtx.fillRect(0, 0, 512, 144);
tagCtx.fillStyle = '#d4fcff';
tagCtx.textAlign = 'center';
tagCtx.font = 'bold 95px Bahnschrift';
tagCtx.fillText('N T  ·  0 7', 256, 112);
const tagMaterial = surface(texture(tagCtx));
function rotationStep(dt) {
  for (let { a, o } of rollers)
    if (o.visible) {
      let v = o === car || mount?.o === o ? speed : eventMode === 1 ? 37 : 0;
      a.rotation.x -= ((dt * v) / 0.49) * (a.parent.rotation.y > 1 ? -1 : 1);
    }
}
