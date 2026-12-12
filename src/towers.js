// A continuous curtain wall follows stacked variable-section floor plates.
function towerShell(B, F, x, z, w, d, y, h, c, tint, cap, spire, style) {
  let R = style === 1 ? 0.88 : style === 2 ? 0.42 : style === 0 ? 0.22 : 0.13;
  let steps = style === 1 ? 6 : style === 2 ? 4 : 2;
  let corners = [];
  for (let i = 0; i < 4; i++)
    for (let j = 0; j <= steps; j++) {
      let t = (i + j / steps) * PI * 0.5;
      corners.push([
        (i === 1 || i === 2 ? -1 : 1) * (1 - R) + cos(t) * R,
        (i > 1 ? -1 : 1) * (1 - R) + sin(t) * R,
      ]);
    }
  let N = corners.length;
  function pos(i, f, extra = 0, shrink = 1) {
    let [a, b] = corners[(i + N) % N],
      scale = 1,
      ang = 0;
    if (style === 1) scale -= 0.14 * f * f;
    if (style === 2) {
      scale -= 0.15 * sin(f * 2.28);
      ang = f * 0.288;
    }
    if (style === 0) scale -= 0.16 * max(0, f - 0.55);
    let X = a * (w * 0.5 * scale * shrink + extra),
      Z = b * (d * 0.5 * scale * shrink + extra);
    return [x + X * cos(ang) + Z * sin(ang), y + f * h, z + Z * cos(ang) - X * sin(ang)];
  }
  let u = 0,
    nLevels = style === 2 ? 5 : style === 0 ? 2 : 1;
  for (let i = 0; i < N; i++) {
    let a = pos(i, 0),
      b = pos(i + 1, 0),
      du = hypot(a[0] - b[0], a[2] - b[2]) / 32;
    for (let j = 0; j < nLevels; j++) {
      let g = j / nLevels,
        f = (j + 1) / nLevels;
      F.quad(
        pos(i, g),
        pos(i + 1, g),
        pos(i + 1, f),
        pos(i, f),
        tint,
        u,
        (h * g) / 80,
        u + du,
        (h * f) / 80,
      );
      if (i % (steps + 1) === steps || (style === 1 && i % (steps + 1) === 0)) {
        B.beam(pos(i, g, 0.085), pos(i, f, 0.085), 0.215, 0x252942);
        if ((i + style) % 3 !== 0) B.beam(pos(i, g, 0.28), pos(i, f, 0.28), 0.078, rgb(c, 0.91));
      }
    }
    u += du;
    let a1 = pos(i, 1),
      a2 = pos(i + 1, 1);
    B.quad(a1, a2, [x, y + h, z], [x, y + h, z], 0x23233d);
    if (style === 3 && i % (steps + 1) === steps && h > 34) {
      for (let j = 0; j < 6; j++) {
        let p = (k) => {
          let r = pos(i, k, 0.17),
            s = pos(i + 1, k, 0.17),
            a = j / 6;
          return [mix(r[0], s[0], a), r[1], mix(r[2], s[2], a)];
        };
        B.beam(p(0.05), p(1.047), 0.185, j === 2 ? rgb(c, 0.73) : 0x444968);
      }
    }
  }
  function rim(f, height, ext1, ext2, col, shrink = 1) {
    for (let i = 0; i < N; i++) {
      let a = pos(i, f, ext1, shrink),
        b = pos(i + 1, f, ext1, shrink),
        r = pos(i + 1, f + height / h, ext2, shrink),
        q = pos(i, f + height / h, ext2, shrink);
      let slope = 0.79 + 0.21 * cos((i * PI * 2) / N + 0.76);
      B.quad(a, b, r, q, rgb(col, slope));
    }
  }
  for (let f = 1; f > 0.16; f -= (style === 1 ? 14 : 24) / h) {
    rim(f - 1.25 / h, 0.45, 0, 0.54, 0x201d38);
    rim(f - 0.8 / h, 0.63, 0.54, 0.52, 0x313259);
    rim(f - 0.17 / h, 0.17, 0.53, 0.53, f === 1 ? c : rgb(c, style === 1 ? 0.73 : 0.34));
  }
  if (h > 22) {
    rim(1, 2.1, 0, -1.82, 0x393453);
    rim(1 + 2.1 / h, 0.27, -1.82, -1.94, ice);
    rim(1, 3.87, 0.13, 0.13, 0x18182e, cap);
    rim(1 + 3.87 / h, 0.23, 0.21, 0.21, c, cap);
    for (let i = 0; i < N; i++)
      B.quad(
        pos(i, 1 + 4.1 / h, 0.19, cap),
        pos(i + 1, 1 + 4.1 / h, 0.19, cap),
        [x, y + h + 4.1, z],
        [x, y + h + 4.1, z],
        0x353b5e,
      );
    if (spire) {
      for (let s of [0, -1, 1]) {
        let a = [x + s * 2.2, y + h + 3, z],
          b = [x + s * 2.2, y + h + spire * (s ? 0.68 : 1), z];
        B.beam(a, b, s ? 0.093 : 0.24, steel);
        B.beam([b[0], b[1] - 0.85, z], b, 0.16, red);
      }
      glow(x, y + h + spire, z, red, 4);
    }
  }
}
function wrapBridge(x, z, y, rot) {
  let m = new Form();
  function p(dx, h, d) {
    return [x + dx * cos(rot) + d * sin(rot), y + h, z + d * cos(rot) - dx * sin(rot)];
  }
  function rim(x, r = 1) {
    return sample(24, (t) =>
      p(x, signPow(sin(t * PI * 2), 0.68) * 2.24 * r, signPow(cos(t * PI * 2), 0.62) * 3.09 * r),
    );
  }
  m.patch(
    30,
    2,
    (u, v) =>
      p((v - 0.5) * 35, signPow(sin(u * PI * 2), 0.68) * 2.19, signPow(cos(u * PI * 2), 0.62) * 3),
    0x191739,
    smoke,
  );
  for (let i = -16; i <= 16; i += 4) {
    m.line(rim(i), 0.176, steel, alloy, 32);
    m.line(rim(i + 0.21), 0.058, i % 8 ? teal : pink, lit, 32);
  }
  for (let s of [-1, 1]) {
    for (let j of [-1, 1])
      m.line(
        [p(-17, j * 1.7, s * 2.64), p(17, j * 1.7, s * 2.64)],
        0.13,
        j < 0 ? teal : steel,
        j < 0 ? lit : alloy,
      );
    for (let j = -16; j < 16; j += 4) {
      m.line(
        [p(j, -1.76, s * 2.61), p(j + 2, 0, s * 3.21), p(j + 4, 1.73, s * 2.61)],
        0.105,
        graphite,
        alloy,
      );
      for (let a = 0; a < 6; a++)
        m.line(
          [p(j + a * 0.52 + 0.67, 0.57, s * 3.068), p(j + a * 0.52 + 0.67, 1.08, s * 2.98)],
          0.075,
          j % 12 ? ice : amber,
          lit,
        );
    }
  }
  m.done();
}
function skyRoutes() {
  for (let r of [
    [84, -127, 28, 0],
    [-84, 45, 23, 0],
    [0, 213, 28, 0],
    [168, 124, 32, 0],
    [-127, -84, 26, PI / 2],
    [124, 84, 21, PI / 2],
    [-206, 168, 20, PI / 2],
  ])
    wrapBridge(...r);
}
