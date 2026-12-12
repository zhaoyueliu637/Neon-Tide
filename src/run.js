let last = performance.now();
function update(dt) {
  if (!overlay && !photo) {
    t += dt;
    toastTime -= dt;
    if (playing) {
      let n = Math.ceil(dt * 100);
      for (let i = 0; i < n && !done; i++) {
        let prev = clock;
        clock += dt / n;
        if (eventMode && Math.floor(clock) !== Math.floor(prev) && clock < 1)
          tone(clock < 0 ? 440 : 880, 0.21);
        if (!aboard && (!eventMode || clock >= 0)) step(dt / n);
      }
    }
  }
}
function frame(now) {
  let dt = clamp((now - last) / 1000, 0, 0.1);
  last = now;
  update(dt);
  seatPosition();
  models();
  interior();
  jobView();
  swim();
  animateCity();
  animateDetails();
  visibleKits();
  scenery();
  landscapeView();
  showRides();
  ride();
  extras();
  if (!overlay && !photo) rotationStep(dt);
  pulseView(dt);
  soundtrack();
  hud();
  draw();
  snap();
  if (now - since >= 600) {
    fps = round((frameCount * 1000) / (now - since));
    frameCount = 0;
    since = now;
    $('fps').textContent = fps + ' FPS   ' + W + '×' + H;
  }
  frameCount++;
  $('loading').hidden = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
