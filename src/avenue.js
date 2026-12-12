const pavement = surface(
  null,
  `
vec2 p=P.xz;
vec2 r=abs(mod(p+42.,84.)-42.);
float x=min(r.x,r.y),z=max(r.x,r.y);
vec2 uv=vec2(x,z)*vec2(1.3,.89);
vec2 edges=min(fract(uv),1.-fract(uv));
vec2 cell=floor(uv);
float dmg=fract(sin(dot(cell,vec2(13.345,18.72)))*3421.);
float seam=1.-smoothstep(.008,.023+fwidth(x),min(edges.x,edges.y));
float grain=fract(sin(dot(floor(P.xz*76.),vec2(44.745,89.18)))*3417.);
c=vec3(.121,.127,.213)*(.66+.51*dmg+.25*grain);
c*=1.-.74*seam;
c+=.04*step(.031,edges.x)*step(edges.x,.05);
c+=mix(vec3(.0,.142,.209),vec3(.239,.03,.069),.5+.5*cos(floor(z*.081)))*exp(-abs(x-13.68)*1.1);
c+=vec3(.04,.2,.27)*exp(-abs(x-11.37)*4.);
if(abs(x-12.66)<.174){
 float dotp=length(fract(vec2(x,z)*9.)-.5);
 c+=vec3(.246,.154,.033)*(.41+.65*(1.-smoothstep(.22,.29,dotp)));
}
if(abs(x-11.71)<.154&&mod(z,7.)<1.65)c=vec3(.025,.018,.051)+vec3(.115,.113,.18)*step(.73,fract(z*9.));
c*=smoothstep(14.99,13.51,x)*.76+.24;
`.replace('smoothstep(14.99,13.51,x)', '(1.-smoothstep(13.51,14.99,x))'),
);
function streetTextures() {
  let b = new Batch();
  for (let { x, z } of localDetails)
    b.quad(
      [x - 30.42, 0.257, z - 30.42],
      [x + 30.42, 0.257, z - 30.42],
      [x + 30.42, 0.257, z + 30.42],
      [x - 30.42, 0.257, z + 30.42],
      0xffffff,
    );
  b.done(pavement);
}
function serviceFrame() {
  let m = new Form();
  for (let s of [-1, 1]) {
    let x = s * 4.976;
    m.line(
      [
        [x, 0.32, 0.16],
        [x, 3.615, 0.16],
        [x, 4.192, 0.28],
        [x, 4.662, 0.816],
        [x, 5.109, 0.876],
      ],
      0.078,
      steel,
      alloy,
      10,
    );
    m.line(
      [
        [x - s * 0.245, 0.45, 0.067],
        [x - s * 0.245, 3.281, 0.067],
        [x - s * 0.25, 3.75, 0.296],
      ],
      0.04,
      graphite,
    );
    m.line(
      [
        [x - s * 0.146, 1.12, 0.12],
        [x - s * 0.146, 3.471, 0.12],
      ],
      0.018,
      amber,
      lit,
    );
    for (let j = 0; j < 4; j++) {
      let y = 0.562 + j * 0.173;
      m.line(
        [
          [s * 1.22, y, 0.145],
          [s * 4.624, y, 0.145],
        ],
        0.036,
        graphite,
        alloy,
        1,
        5,
      );
    }
    for (let i = 0; i < 6; i++) {
      let x = s * (1.56 + i * 0.51);
      m.quad(
        [x - 0.17, 1.2, 0.101],
        [x + 0.17, 1.2, 0.101],
        [x + 0.17, 1.568, 0.11],
        [x - 0.17, 1.568, 0.11],
        i % 2 ? graphite : ink,
        alloy,
      );
    }
  }
  m.line(
    [
      [-4.974, 4.094, 0.073],
      [0, 4.05, 0.123],
      [4.974, 4.094, 0.073],
    ],
    0.046,
    graphite,
  );
  for (let j = 0; j < 3; j++)
    m.line(
      [
        [-4.6, 4.197 + j * 0.114, 0.128],
        [4.6, 4.197 + j * 0.114, 0.128],
      ],
      0.039,
      steel,
      alloy,
      1,
      6,
    );
  return fixture(m, 47);
}
const placeFrame = serviceFrame();
function hangingSign() {
  let m = new Form();
  m.line(
    [
      [-0.064, 7, -2.4],
      [0, 7, -0.38],
      [0, 6.89, 0],
      [0, 6.28, 0],
    ],
    0.062,
    steel,
  );
  for (let s of [-1, 1]) {
    let tube = (ps, c = 0xff8141, w = 0.037) =>
      m.line(
        ps.map(([z, y]) => [s * 0.142, y + 5.302, z]),
        w,
        c,
        lit,
      );
    tube(
      [
        [-1, 0.12],
        [-0.61, -0.42],
        [0, -0.639],
        [0.59, -0.42],
        [1, 0.12],
        [-1, 0.12],
      ],
      pink,
    );
    tube(
      [
        [-0.477, -0.586],
        [0, -0.744],
        [0.471, -0.589],
      ],
      ice,
    );
    for (let j = -1; j <= 1; j++)
      tube(
        [
          [j * 0.326, 0.29],
          [j * 0.326 + 0.084, 0.478],
          [j * 0.326 - 0.043, 0.69],
          [j * 0.326 + 0.035, 0.91],
        ],
        amber,
        0.031,
      );
    tube(
      [
        [0.245, 0.33],
        [1.126, 0.96],
      ],
      ice,
      0.019,
    );
    tube(
      [
        [0.392, 0.295],
        [1.213, 0.818],
      ],
      ice,
      0.019,
    );
  }
  m.spin(
    0,
    5.379,
    0,
    [
      [-0.141, 1.166],
      [-0.122, 1.221],
      [0.122, 1.221],
      [0.141, 1.166],
    ],
    graphite,
    alloy,
    32,
    0,
  );
  m.spin(
    0,
    5.379,
    0,
    [
      [-0.132, 1.121],
      [0.132, 1.121],
    ],
    teal,
    lit,
    36,
    0,
  );
  m.spin(
    0,
    5.379,
    0,
    [
      [-0.11, 0.001],
      [-0.11, 1.156],
      [0.11, 1.156],
      [0.11, 0.001],
    ],
    ink,
    vinyl,
    30,
    0,
  );
  return fixture(m, 92);
}
const placeNoodle = hangingSign();
function overhead() {
  let w = new Form();
  for (let i = 0; i < 4; i++) {
    let sag = 2.64 + i * 0.237;
    w.line(
      sample(10, (f) => [
        (f - 0.5) * 32,
        14.517 + i * 0.24 - sag * sin(f * PI),
        i * 0.21 + 0.2 * sin(f * 7),
      ]),
      i === 0 ? 0.045 : 0.023,
      0x131124,
      vinyl,
      16,
      5,
    );
  }
  for (let j = -6; j <= 6; j++) {
    let y = 14.517 - 2.64 * sin((j / 16 + 0.5) * PI);
    w.line(
      [
        [j * 2, y - 0.11, 0.15],
        [j * 2, y + 0.512, 0.54],
      ],
      0.043,
      graphite,
    );
    w.pod(j * 2, y - 0.154, 0.109, 0.152, 0.181, 0.154, j % 2 ? pink : amber, lit, 0.86, 8);
  }
  return fixture(w, 124);
}
let wireSpan = overhead();
function cables() {
  for (let i = -3; i <= 3; i++)
    for (let j = -3; j <= 3; j++)
      if (
        !hillZone(i * 84, j * 84) &&
        !seaZone(i * 84, j * 84) &&
        abs(i) + abs(j) > 0 &&
        !(i === 0 && j < 0)
      ) {
        wireSpan([i * 84, j * 84 + 24], 0);
        if (i % 2 === 0) wireSpan([i * 84 + 31, j * 84], PI * 0.5);
      }
}
function airPod(kind) {
  let m = new Form(),
    o = new T.Group();
  let c = [0xb39c83, 0x615587, 0x587da2, 0x675376][kind];
  if (kind === 3) {
    skin(
      m,
      [
        [-12, 0.04, 0.11, 0.2],
        [-11.64, 0.783, -0.39, 0.595],
        [-9.58, 1.286, -0.78, 1.12],
        [9.814, 1.262, -0.81, 1.18],
        [11.76, 0.96, -0.652, 0.68],
        [12, 0.001, 0, 0.02],
      ],
      c,
      coat,
      0.44,
      16,
      30,
    );
    for (let s of [-1, 1]) {
      for (let i = 0; i < 15; i++)
        m.pod(s * 1.347, 0.279, -8.859 + 1.259 * i, 0.088, 0.59, 1.097, ice, lit, 0.34, 6);
      m.line(
        [
          [s * 0.87, 0.25, -11.529],
          [s * 1.32, -0.272, -9.613],
          [s * 1.434, -0.341, -3.27],
          [s * 1.412, -0.335, 5.6],
          [s * 1.316, -0.339, 9.758],
          [s * 0.9, -0.33, 11.634],
        ],
        0.048,
        teal,
        lit,
        17,
        5,
      );
    }
  } else {
    skin(
      m,
      [
        [-2.15, 0.017, 0.33, 0.376],
        [-1.951, 0.905, 0.18, 0.553],
        [-0.975, 1.014, 0.147, 0.728],
        [1.021, 1.028, 0.169, 0.811],
        [2.034, 0.912, 0.222, 0.745],
        [2.13, 0.017, 0.354, 0.397],
      ],
      c,
      coat,
      0.41,
      14,
      17,
    );
    skin(
      m,
      [
        [-1.118, 0.541, 0.575, 0.583],
        [-0.331, 0.781, 0.653, 1.18],
        [0.451, 0.854, 0.669, 1.226],
        [1.48, 0.693, 0.68, 0.76],
      ],
      ink,
      smoke,
      0.56,
      14,
      12,
    );
    for (let s of [-1, 1]) {
      m.line(
        [
          [s * 0.126, 0.615, 2.134],
          [s * 0.651, 0.614, 2.103],
          [s * 0.973, 0.615, 1.909],
        ],
        0.039,
        red,
        lit,
        5,
        5,
      );
      m.line(
        [
          [s * 0.318, 0.481, -2.132],
          [s * 0.799, 0.499, -2.055],
          [s * 0.945, 0.492, -1.89],
        ],
        0.046,
        ice,
        lit,
        5,
        5,
      );
      m.line(
        [
          [s * 1.033, 0.222, -1.12],
          [s * 1.04, 0.226, 1.122],
        ],
        0.019,
        kind ? pink : teal,
        lit,
        1,
        5,
      );
      for (let z of [-1.247, 1.277]) {
        m.spin(
          s * 0.917,
          0.391,
          z,
          [
            [-0.108, 0.37],
            [0.069, 0.389],
            [0.116, 0.344],
            [0.116, 0.001],
          ],
          ink,
          vinyl,
          15,
          0,
        );
        m.spin(
          s * 1.041,
          0.391,
          z,
          [
            [0, 0.27],
            [s * 0.01, 0.228],
          ],
          steel,
          alloy,
          13,
          0,
        );
      }
    }
  }
  m.done(o);
  return o;
}
