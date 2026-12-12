const rider = group(),
  suit = new Batch();
function ellipsoid(x, y, z, w, h, d, col) {
  let p = (i, j) => [
    x + w * sin((i * PI) / 8) * sin((j * PI) / 8),
    y + h * cos((j * PI) / 8),
    z + d * cos((i * PI) / 8) * sin((j * PI) / 8),
  ];
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 8; j++)
      suit.quad(
        p(i, j),
        p(i + 1, j),
        p(i + 1, j + 1),
        p(i, j + 1),
        rgb(col, 1.13 - j * 0.078 + 0.1 * cos(i * 0.39)),
      );
}
ellipsoid(0, 1.14, 0.32, 0.27, 0.23, 0.26, 0x202341);
ellipsoid(0, 1.34, 0.19, 0.223, 0.26, 0.24, 0x262544);
ellipsoid(0, 1.56, 0.017, 0.344, 0.32, 0.24, 0x352e5e);
ellipsoid(0, 1.934, -0.257, 0.227, 0.251, 0.245, 0xa6aecc);
ellipsoid(0, 1.932, -0.34, 0.236, 0.156, 0.226, 0x070e27);
ellipsoid(0, 1.99, -0.364, 0.24, 0.023, 0.219, teal);
suit.box(0, 1.924, -0.012, 0.18, 0.036, 0.03, pink);
suit.box(0, 1.52, 0.267, 0.205, 0.35, 0.092, 0x151a32);
for (let j = 0; j < 5; j++) suit.box(0, 1.42 + j * 0.052, 0.317, 0.135 - j * 0.011, 0.022, 0.022, teal);
for (let s of [-1, 1]) {
  let elbow = [s * 0.48, 1.37, -0.06],
    knee = [s * 0.382, 0.841, -0.189],
    foot = [s * 0.41, 0.539, 0.26];
  suit.beam([s * 0.31, 1.627, 0], elbow, 0.126, 0x412755);
  suit.beam(elbow, [s * 0.47, 1.341, -0.553], 0.104, 0x1e1b38);
  suit.beam([s * 0.48, 1.448, -0.09], [s * 0.48, 1.42, -0.43], 0.015, teal);
  suit.beam([s * 0.16, 1.117, 0.35], knee, 0.16, 0x201c36);
  suit.beam(knee, foot, 0.13, 0x2c3255);
  suit.box(s * 0.41, 0.511, 0.19, 0.173, 0.153, 0.318, 0x131428);
  ellipsoid(s * 0.38, 0.84, -0.18, 0.126, 0.135, 0.15, 0x574272);
  ellipsoid(s * 0.325, 1.617, 0.012, 0.144, 0.137, 0.152, 0x9652e2);
  ellipsoid(s * 0.47, 1.34, -0.513, 0.09, 0.083, 0.091, 0x171529);
  suit.beam([s * 0.32, 1.65, 0.16], [s * 0.107, 1.55, 0.28], 0.024, teal);
}
suit.done(solid, rider);
function ride() {
  rider.visible = !!(mount?.type === 1 && mount.o.visible);
  if (rider.visible) {
    rider.position.copy(mount.o.position);
    rider.rotation.copy(mount.o.rotation);
    rider.rotation.z += bank * 1.56;
  }
}
