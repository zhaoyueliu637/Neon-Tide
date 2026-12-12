let forest = new Batch(),
  fronds = new Batch(),
  trunks = new Form(),
  trees = [],
  petals = [],
  cabinPods,
  treeSeed = 110097;
function botanical() {
  treeSeed = (treeSeed * 16807) % 2147483647;
  return treeSeed / 2147483647;
}
function cedar(x, y, z, h, c) {
  let rand = botanical;
  forest.beam([x, y - 0.31, z], [x + 0.042 * h, y + 0.91 * h, z], h * 0.034, 0x342333);
  for (let k = 0; k < 8; k++) {
    let len = h * (0.218 - k * 0.021),
      r = h * (0.24 + 0.091 * k);
    for (let j = 0; j < 7; j++) {
      let a = (j * PI * 2) / 7 + k * 1.741 + rand() * 0.28,
        l = len * (0.74 + rand() * 0.54);
      function p(dr, dy, angle) {
        return [x + 0.04 * r + l * dr * cos(angle), y + r + dy * h, z + l * dr * sin(angle)];
      }
      let end = p(1, -rand() * 0.108, a),
        mid = p(0.54, 0.041, a),
        root = p(0.01, 0.196, a);
      for (let s of [-1, 1]) {
        let tint = rgb(c, (0.55 + 0.55 * rand() + k * 0.057) * (s < 0 ? 0.78 : 1));
        forest.quad(root, p(0.59, -0.017, a + 0.68 * s), end, mid, tint);
      }
    }
  }
}
function palm(x, z) {
  let center = (u) => [x + 1.44 * u * u, 10.5 * u, z + 0.71 * sin(u * 1.67)];
  trunks.patch(
    12,
    40,
    (u, v) => {
      let [a, y, b] = center(v),
        r = 0.365 - 0.181 * v + 0.034 * cos(v * 72);
      return [a + r * cos(PI * 2 * u), y, b + r * sin(PI * 2 * u)];
    },
    0x69445b,
    vinyl,
  );
  for (let j = 0; j < 26; j++) {
    let v = (j + 1) / 27,
      [a, y, b] = center(v),
      r = 0.402 - 0.195 * v;
    trunks.spin(
      a,
      y,
      b,
      [
        [0, r],
        [0.069, r - 0.016],
      ],
      j === 2 || j === 3 ? teal : 0x463145,
      j === 2 || j === 3 ? lit : vinyl,
      10,
    );
  }
  for (let j = 0; j < 19; j++) {
    let a = j * 2.4,
      spread = j < 11 ? 6.8 : 4.91,
      H = j < 11 ? 1.22 : 3.74;
    let p = (u, v) => [
      x + 1.44 + spread * u * cos(a) + v * sin(a),
      10.48 + H * sin(u * 2.76) - u * u * (j < 11 ? 3.16 : 1.7) - 0.69 * abs(v),
      z + 0.701 + spread * u * sin(a) - v * cos(a),
    ];
    trunks.line(
      sample(9, (u) => p(u, 0)),
      0.046,
      j % 3 === 1 ? 0x28c6b4 : 0x206773,
      j % 3 === 1 ? lit : alloy,
      10,
      5,
    );
    for (let k = 0; k < 22; k++) {
      let u = k / 22;
      for (let s of [-1, 1]) {
        let v = (0.17 + 0.677 * sin(u * PI)) * s;
        fronds.quad(
          p(u, 0),
          p(u + 0.043, 0),
          p(u + 0.086, v * 0.816),
          p(u + 0.153, v),
          rgb(j % 2 ? 0x1ca781 : 0x18778d, 0.64 + 0.45 * botanical()),
        );
      }
    }
  }
}
function blossom(x, y, z, rx, ry, rz, col) {
  for (let k = 0; k < 18; k++) {
    let a = k * 2.399,
      r = Math.sqrt((k + 0.24) / 18),
      h = (botanical() - 0.43) * 0.54 + (1 - r) * 0.72;
    let p = [x + cos(a) * rx * r, y + h * ry, z + sin(a) * rz * r];
    if (k % 2) flora.beam([x, y - 0.53, z], p, 0.061, 0x471e3b);
    for (let j = 0; j < 62; j++) {
      let angle = botanical() * 2 * PI,
        rad = Math.sqrt(botanical()),
        dy = (botanical() - 0.473) * Math.sqrt(1 - rad * 0.98);
      petals.push(
        p[0] + cos(angle) * rx * 0.414 * rad,
        p[1] + dy * ry * 0.88,
        p[2] + sin(angle) * rz * 0.394 * rad,
        ...rgb(col, 0.39 + botanical() * 0.56 + 0.39 * dy + 0.32 * h),
        0.165 + botanical() * 0.336,
      );
    }
  }
}
function finishLandscape() {
  trees.push(forest.done(), fronds.done(), trunks.done());
  let g = new T.BufferGeometry();
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      petals.filter((e, i) => i % 7 < 3),
      3,
    ),
  );
  g.setAttribute(
    'tint',
    new T.Float32BufferAttribute(
      petals.filter((e, i) => i % 7 >= 3 && i % 7 < 6),
      3,
    ),
  );
  g.setAttribute(
    'radius',
    new T.Float32BufferAttribute(
      petals.filter((e, i) => i % 7 === 6),
      1,
    ),
  );
  let pinkCloud = new T.Points(
    g,
    shader(
      `attribute vec3 tint;attribute float radius;varying vec3 C,P;uniform float time,scale;
 void main(){P=position;P.x+=sin(time*1.54+P.z)*.094;P.y+=sin(time*1.2+P.x)*.072;C=tint;vec4 p=viewMatrix*vec4(P,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(radius*scale/-p.z,1.,92.);}`,
      mist +
        `
 varying vec3 C,P;void main(){vec2 d=2.*gl_PointCoord-1.;float r=length(d);if(r>.76+.179*cos(5.*atan(d.y,d.x)))discard;
 vec3 tint=C*(.79+.22*r)+vec3(.18,.08,.086)*(1.-r);float l=length(P-cameraPosition);tint=mix(tint,vec3(.284,.131,.331),smoothstep(9.,140.,l));
 gl_FragColor=vec4(tint,1.);}`,
      { scale: { value: 700 } },
    ),
  );
  scene.add(pinkCloud);
  trees.push(pinkCloud);
  let m = new Form();
  m.pod(0, 0, 0, 3.06, 3.22, 4.67, 0x132546, smoke, 0.608, 16);
  for (let s of [-1, 1]) {
    m.pod(0, 1.298 * s, 0, 3.104, 0.52, 4.438, 0x60406d, alloy, 0.42, 12);
    m.line(
      sample(20, (t) => [
        1.47 * signPow(cos(t * 2 * PI), 0.58),
        s * 1.074,
        2.286 * signPow(sin(t * PI * 2), 0.58),
      ]),
      0.066,
      s > 0 ? pink : ice,
      lit,
      28,
      5,
    );
    for (let u of [-1, 1])
      m.line(
        [
          [1.33 * s, -1.06, u * 1.45],
          [1.51 * s, 0, u * 1.52],
          [1.33 * s, 1.06, u * 1.45],
        ],
        0.075,
        graphite,
        alloy,
        6,
        6,
      );
    m.line(
      [
        [-0.91, 0.24, s * 2.32],
        [0.91, 0.24, s * 2.32],
      ],
      0.034,
      amber,
      lit,
    );
  }
  let src = m.done(new T.Group());
  cabinPods = new T.InstancedMesh(src.geometry, enamel, 32);
  cabinPods.frustumCulled = false;
  scene.add(cabinPods);
  let hub = new Form();
  hub.spin(
    0,
    0,
    0,
    [
      [-5.5, 0.01],
      [-5.36, 1.32],
      [-4.85, 3.4],
      [-3.85, 4.5],
      [3.85, 4.5],
      [4.85, 3.4],
      [5.36, 1.32],
      [5.5, 0.01],
    ],
    steel,
    alloy,
    48,
    2,
  );
  for (let s of [-1, 1])
    for (let j = 0; j < 3; j++)
      hub.spin(
        0,
        0,
        0,
        [
          [s * (5.17 - j * 0.38), 2.31 + j * 0.73],
          [s * (5.15 - j * 0.38), 2.61 + j * 0.73],
        ],
        j === 1 ? pink : teal,
        lit,
        48,
        2,
      );
  hub.done(wheel);
}
function landscapeView() {
  trees[3].material.uniforms.scale.value = H * 0.8;
  trees[0].visible = trees[3].visible = cam.position.x < 46 || cam.position.y > 32;
  trees[1].visible = trees[2].visible = cam.position.x > 9 || cam.position.y > 32;
  for (let i = 0; i < 32; i++) {
    let a = (i * PI) / 16 - wheel.rotation.z;
    cabinPods.setMatrixAt(
      i,
      new T.Matrix4().makeRotationY(-PI / 2).setPosition(319, 39 + 32 * cos(a), 83 + 32 * sin(a)),
    );
  }
  cabinPods.instanceMatrix.needsUpdate = true;
  cabinPods.visible = cam.position.x > 65;
}
