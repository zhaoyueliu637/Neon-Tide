import * as T from 'three';
const $ = (id) => document.getElementById(id),
  V = (...a) => new T.Vector3(...a),
  PI = Math.PI,
  { sin, cos, abs, max, min, round, floor, hypot, atan2, exp } = Math,
  clamp = (x, a, b) => max(a, min(b, x)),
  mix = (a, b, t) => a + (b - a) * t,
  angle = (a) => atan2(sin(a), cos(a));
let seed = 78327;
function rnd(a = 0, b = 1) {
  seed = (seed * 16807) % 2147483647;
  return mix(a, b, seed / 2147483647);
}
const pick = (a) => a[floor(rnd(0, a.length))];
const renderer = new T.WebGLRenderer({
    antialias: false,
    powerPreference: 'high-performance',
    canvas: $('view'),
  }),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(64, 1, 0.08, 1800),
  rcam = cam.clone();
let envID = 0,
  climates = ['霓虹夜雨', '熔金暮色', '极光飞雪', '晴空白昼'];
let W,
  H,
  t = 0,
  wet = 1,
  quality = 2;
const U = {
  bike: { value: 0 },
  climate: { value: 0 },
  time: { value: 0 },
  wet: { value: 1 },
  fog: { value: 1 },
  carPos: { value: V() },
  carDir: { value: V() },
  carOn: { value: 1 },
  sun: { value: V(0.022, 0.182, -1).normalize() },
};
function shader(v, f, uniforms = {}, options = {}) {
  return new T.ShaderMaterial({
    vertexShader: v,
    fragmentShader: f,
    uniforms: { ...U, ...uniforms },
    side: T.DoubleSide,
    ...options,
  });
}
function mesh(g, m, parent = scene) {
  let o = new T.Mesh(g, m);
  parent.add(o);
  return o;
}
const sky = mesh(
  new T.SphereGeometry(1200, 32, 24),
  shader(
    `varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
    `
varying vec3 dir;uniform float climate;uniform sampler2D skyNoise;uniform vec3 sun;uniform float time;
float hash(vec2 p){return fract(sin(dot(p,vec2(13.345,78.233)))*4319.32);}
void main(){
vec3 d=normalize(dir);float h=max(0.,d.y),a=distance(d,sun);
vec3 col=mix(vec3(.49,.18,.53),vec3(.042,.044,.19),smoothstep(.0,.47,h));
col=mix(col,vec3(.008,.01,.055),smoothstep(.35,.95,h));
vec2 uv=d.xz/(.2+h);
col+=vec3(.21,.032,.22)*pow(abs(sin(uv.x*2.+sin(uv.y*3.)+time*.02)),5.)*h;
vec2 p=uv*170.; col+=smoothstep(.993,1.,hash(floor(p)))*(.8-length(fract(p)-.5))*smoothstep(.18,.5,h);
col+=vec3(.9,.21,.19)*exp(-a*6.);
float r=.115;
col+=vec3(.9,.23,.12)*exp(-abs(a-r)*70.);
if(a<r){float k=(d.y-sun.y)/r;
if(k>.16||fract(k*6.5)>.1-k*.38)col=mix(vec3(1.,.014,.19),vec3(1.,.78,.32),k*.55+.5);}
col+=vec3(.62,.31,.26)*(1.-smoothstep(.0003,.0011,abs(a-.14)));
vec2 skyUV=d.xz/(h+.085)*.012+vec2(time*.00022,.0);
float cloud=texture2D(skyNoise,skyUV).r*.54+texture2D(skyNoise,skyUV*2.22).r*.26+texture2D(skyNoise,skyUV*5.1).r*.14+texture2D(skyNoise,skyUV*13.).r*.06;
float clouds=smoothstep(.38,.7,cloud)*smoothstep(.015,.24,h);
if(climate==1.||climate==3.){
 bool gold=climate==1.;
 col=gold?mix(vec3(1.,.45,.19),vec3(.24,.089,.42),smoothstep(.04,.68,h)):mix(vec3(.64,.85,.96),vec3(.025,.23,.56),smoothstep(.035,.55,h));
 col=mix(col,gold?mix(vec3(.97,.44,.29),vec3(.39,.14,.39),clouds):vec3(.83,.89,.99),clouds*(gold?.89:.61));
 col+=(gold?vec3(.99,.48,.15):vec3(.23,.23,.18))*exp(-a*5.3);
 float rr=gold?.095:.048;
 col+=vec3(.85,.74,.43)*exp(-abs(a-rr)*46.);
 if(a<rr)col=vec3(1.,1.,gold?.69:1.);
}else if(climate==2.){
 float ang=atan(d.z,d.x);float band=.32+.1*cos(3.*ang+.23*time)+.043*sin(7.*ang-.34*time)+.021*sin(13.*ang);
 float aurora=exp(-abs(h-band)*(h>band?5.:28.))*(.73+.13*sin(96.*ang+time)+.14*cos(131.*ang+sin(time*.7)));
 col=mix(vec3(.12,.31,.47),vec3(.009,.028,.128),smoothstep(.01,.48,h));
 col+=mix(vec3(.03,.91,.67),vec3(.54,.13,.78),smoothstep(.0,.23,h-band))*aurora;
 col+=vec3(.28,.45,.56)*exp(-a*11.);
 col+=smoothstep(.979,1.,hash(floor(p)))*(.8-length(fract(p)-.5))*smoothstep(.05,.38,h);
 if(a<.069)col=vec3(.71,.89,1.)*(.83+.24*cloud);
}else col+=clouds*vec3(.062,.033,.11);
vec3 moon=normalize(vec3(.53,.34,.87));float md=length(d-moon);vec3 m=normalize(vec3(moon.z,0.,-moon.x));vec2 moonUV=vec2(dot(m,d),dot(cross(moon,m),d))/.22;
float orbit=length(vec2(moonUV.x,(moonUV.y-moonUV.x*.24)*4.2));
if(md<.22){float k=sqrt(1.-md*md/.0484);
float bands=.49+.31*sin(41.*moonUV.y+3.*sin(9.*moonUV.x))+.14*sin(104.*moonUV.y);
col=vec3(.069,.045,.17)+vec3(.19,.47,.99)*(.58+.42*bands)*max(.0,moonUV.x+.43*moonUV.y+.23*k)+vec3(.27,.56,1.)*pow(1.-k,2.);
}
col+=vec3(.03,.23,.76)*exp(-abs(md-.22)*95.);
if(orbit>1.23&&orbit<1.96&&(md>.22||moonUV.y<.24*moonUV.x))col+=vec3(.47,.25,.71)*(.63+.23*sin(orbit*52.)+.1*sin(orbit*223.));
gl_FragColor=vec4(col,1.);}`,
    { skyNoise: { value: null } },
    { depthWrite: false },
  ),
);
sky.frustumCulled = false;
sky.renderOrder = -100;
const worldV = `attribute vec3 tint; varying vec3 C,P;varying vec2 v;void main(){C=tint;v=uv;vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const mist = `uniform float time,fog,climate,carOn; uniform vec3 carPos,carDir; uniform vec3 sun;
vec3 haze(vec3 col,vec3 p){
vec3 d=p-cameraPosition;float l=length(d);
float k=1.-exp(-max(0.,l-6.)*.0068*fog*exp(-max(0.,p.y)*.007));
vec3 m=mix(vec3(.105,.105,.29),vec3(.36,.22,.55),min(1.,l*.003));
m+=vec3(.53,.15,.12)*exp(-length(normalize(d)-sun)*6.);
if(climate>0.){
 vec3 n=normalize(cross(dFdx(p),dFdy(p))+vec3(.000001));float lit=max(dot(n,sun),0.);
 if(climate==1.){
 m=mix(vec3(.52,.235,.39),vec3(.98,.54,.265),clamp(l*.002+max(0.,dot(normalize(d),sun))*.34,0.,1.));
 col=col*vec3(1.05,.85,.82)+vec3(.39,.148,.044)*lit+vec3(.061,.022,.04);
 }else if(climate==2.){
 m=vec3(.148,.39,.51);col=col*vec3(.64,1.,1.04)+vec3(.013,.041,.069);
 col+=vec3(.121,.184,.215)*smoothstep(.65,.98,n.y);
 }else{
 m=vec3(.54,.72,.82);k*=.85;
 col=col*.75+vec3(.105,.145,.198)+vec3(.327,.298,.215)*lit;
 col+=vec3(.21,.24,.28)*max(n.y,0.);
 }}
 return mix(col,m,k);}`;
function surface(tex, extra = '') {
  return shader(
    worldV,
    mist +
      `
varying vec3 C,P;varying vec2 v;uniform sampler2D tex;
void main(){vec3 c=C;` +
      (tex ? 'c*=texture2D(tex,v).rgb;' : '') +
      extra +
      `
gl_FragColor=vec4(haze(c,P),1.);}`,
    { tex: { value: tex } },
  );
}
const solid = surface();
function rgb(c, s = 1) {
  return Array.isArray(c)
    ? c.map((x) => x * s)
    : [(c >> 16) & 255, (c >> 8) & 255, c & 255].map((x) => (x * s) / 255);
}
class Batch {
  p = [];
  c = [];
  uv = [];
  i = [];
  quad(a, b, c, d, col, u = 0, v = 0, r = 1, h = 1) {
    let n = this.p.length / 3;
    this.p.push(...a, ...b, ...c, ...d);
    let k = rgb(col);
    this.c.push(...k, ...k, ...k, ...k);
    this.i.push(n, n + 1, n + 2, n, n + 2, n + 3);
    this.uv.push(u, v, r, v, r, h, u, h);
  }
  box(x, y, z, w, h, l, c, ang = 0) {
    let a = cos(ang),
      b = sin(ang),
      p = (i, j, k) => [
        x + (i * w * a + k * l * b) * 0.5,
        y + j * h * 0.5,
        z + (k * l * a - i * w * b) * 0.5,
      ];
    let A = p(-1, -1, 1),
      B = p(1, -1, 1),
      C = p(1, 1, 1),
      D = p(-1, 1, 1),
      E = p(-1, -1, -1),
      F = p(1, -1, -1),
      G = p(1, 1, -1),
      H = p(-1, 1, -1);
    this.quad(A, B, C, D, c);
    this.quad(F, E, H, G, rgb(c, 0.85));
    this.quad(B, F, G, C, rgb(c, 0.74));
    this.quad(E, A, D, H, rgb(c, 0.87));
    this.quad(D, C, G, H, rgb(c, 1.28));
    this.quad(E, F, B, A, rgb(c, 0.5));
  }
  beam(a, b, r, c) {
    let A = V(...a),
      B = V(...b),
      d = B.clone().sub(A).normalize(),
      u = d
        .clone()
        .cross(abs(d.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0))
        .normalize()
        .multiplyScalar(r),
      v = d.clone().cross(u);
    let p = (x, i) =>
      x
        .clone()
        .addScaledVector(u, cos((i * PI) / 2))
        .addScaledVector(v, sin((i * PI) / 2))
        .toArray();
    for (let i = 0; i < 4; i++)
      this.quad(p(A, i), p(A, i + 1), p(B, i + 1), p(B, i), rgb(c, 1 - i * 0.08));
  }
  done(m = solid, parent = scene) {
    let g = new T.BufferGeometry();
    for (let [key, a, n] of [
      ['position', this.p, 3],
      ['tint', this.c, 3],
      ['uv', this.uv, 2],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(a, n));
    g.setIndex(this.i);
    return mesh(g, m, parent);
  }
}
function canvas(w, h) {
  let a = document.createElement('canvas');
  a.width = w;
  a.height = h;
  return a.getContext('2d');
}
function texture(ctx) {
  let a = new T.CanvasTexture(ctx.canvas);
  a.wrapS = a.wrapT = T.RepeatWrapping;
  a.anisotropy = 4;
  return a;
}
let noise = canvas(512, 512),
  pixels = noise.createImageData(512, 512);
for (let i = 0; i < pixels.data.length; i += 4) {
  pixels.data[i] = rnd(0, 256);
  pixels.data[i + 1] = rnd(0, 256);
  pixels.data[i + 3] = 255;
}
noise.putImageData(pixels, 0, 0);
sky.material.uniforms.skyNoise.value = texture(noise);
const target = () => new T.WebGLRenderTarget(8, 8),
  mirror = target(),
  main = target(),
  half = target(),
  blur = target(),
  wide = target();
const road = mesh(
  new T.PlaneGeometry(1800, 1800).rotateX(-PI / 2),
  shader(
    `varying vec3 P;void main(){P=position;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
    mist +
      `
uniform sampler2D refl,noise;uniform vec2 size;uniform float wet,bike;
varying vec3 P;
float line(float x,float w){return 1.-smoothstep(w,w+fwidth(x)*.8,abs(x));}
void main(){
vec2 p=P.xz,q=abs(mod(p+42.,84.)-42.);float x=min(q.x,q.y),z=max(q.x,q.y);
float dist=distance(P,cameraPosition);
vec2 n=texture2D(noise,p*.16).rg-.5;
vec2 b=texture2D(noise,p*.006).rg-.5;
float pools=texture2D(noise,p*.0018).r;
float rough=.22+.8*smoothstep(.1,.74,pools);
vec2 uv=gl_FragCoord.xy/size;
vec2 jitter=(n*.018+b*.025+texture2D(noise,p*.043).rg*.013-.006)*vec2(.6,2.)*rough;
vec3 ref=texture2D(refl,uv+jitter).rgb;
ref+=texture2D(refl,uv+jitter*.53).rgb+texture2D(refl,uv+jitter*.25).rgb;
ref=ref/3.*(1.-smoothstep(35.,50.,cameraPosition.y));
vec3 c=vec3(.043,.048,.105)+(n.x+b.y)*.048;
float k=1.-smoothstep(45.,145.,dist);
if(z>11.){
 c+=vec3(.88,.44,.07)*line(x-.16,.038)*k;
 c+=vec3(.42,.53,.65)*k*(line(x-5.,.072)*step(3.,mod(z,6.))+line(x-9.42,.06));
 c+=vec3(.44,.47,.54)*k*step(x,8.8)*step(12.,z)*step(z,14.6)*step(.45,fract(x*.97));
 c+=vec3(.07,.56,.7)*line(x-10.1,.055);
}
float grime=texture2D(noise,p*.033).g;
c*=.82+.33*n.y+.14*grime;
if(z>11.&&x>8.21&&x<9.13&&abs(mod(z,12.)-6.)<1.184){
 c*=.21;c+=vec3(.115,.124,.156)*step(.48,fract(z*8.1));
 c+=vec3(.32,.14,.08)*step(.383,abs(x-8.68));}
if(x>6.18&&x<7.2&&abs(z-18.)<3.3){
 c+=vec3(.36,.41,.46)*line(max(abs(x-6.704)-.069,abs(z-18.)-1.714),.044)*k;}
if(climate==0.&&dist<27.){
 vec2 cell=floor(p*1.92);vec2 local=fract(p*1.92)-.5;
 float seed=fract(sin(dot(cell,vec2(43.224,11.53)))*731.6);
 float age=fract(time*1.24+seed*15.);
 float ring=length(local)-age*.479;
 c+=vec3(.081,.137,.226)*(1.-smoothstep(.0,.035,abs(ring)))*(1.-age)*step(.65,seed)*(1.-smoothstep(6.,27.,dist));}

if(p.x>265.&&p.y> -102.&&min(abs(p.y),abs(p.y-168.))>9.){
 vec2 q=p*vec2(.0011,.018)+vec2(.0,time*.005);float wave=texture2D(noise,q).r+texture2D(noise,q*2.1-vec2(time*.006,0.)).r-1.;
 vec3 rr=texture2D(refl,uv+vec2(wave*.009,wave*.064)).rgb;
 c=mix(vec3(.009,.105,.167),vec3(.02,.27,.38),wave+.4)+rr*(climate==2.?.34:.65)*(1.-smoothstep(34.,50.,cameraPosition.y));
 c+=smoothstep(.43,.74,wave)*vec3(.32,.87,.99);
 gl_FragColor=vec4(haze(c,P),1.);return;
}
c+=ref*(climate==2.?.62:1.)*mix(.14,1.02-.37*rough,wet)*(.55+.45*smoothstep(0.,6.,dist));
vec2 rel=p-carPos.xz;vec2 local=vec2(dot(rel,carDir.zx*vec2(-1.,1.)),dot(rel,carDir.xz));
local*=mix(vec2(1.),vec2(2.45,1.62),bike);float shadow=length(local/vec2(1.52,2.85));
c=mix(c,c*.06+vec3(0.,.042,.07),carOn*(1.-smoothstep(.68,1.2,shadow)));
c+=carOn*(climate==3.?.22:1.)*(vec3(.0,.64,.94)*exp(-abs(shadow-.85)*8.)*.5+vec3(1.,.01,.09)*exp(-abs(local.y+2.65)*2.-abs(abs(local.x)-.83)*2.)+vec3(.24,.41,.5)*smoothstep(2.,3.,local.y)*exp(-abs(abs(local.x)-.93)*.8-abs(local.y-4.)*.22));
gl_FragColor=vec4(haze(c,P),1.);}`,
    {
      noise: { value: texture(noise) },
      refl: { value: mirror.texture },
      size: { value: new T.Vector2() },
    },
  ),
);
const screenCam = new T.Camera(),
  plane = new T.PlaneGeometry(2, 2);
function pass(f, tex, extra = {}) {
  let m = mesh(
    plane,
    shader(
      'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      `varying vec2 v;uniform sampler2D img,g,b;uniform vec2 stepUV;uniform float time,boost,climate;
void main(){` +
        f +
        '}',
      { img: { value: tex }, stepUV: { value: new T.Vector2() }, ...extra },
    ),
    new T.Scene(),
  );
  m.frustumCulled = false;
  return m;
}
const bright = pass(
  `vec3 c=texture2D(img,v).rgb;gl_FragColor=vec4(c*smoothstep(.49,.98,max(c.r,max(c.g,c.b))),1.);`,
  main.texture,
);
const kernel = `vec3 c=vec3(0.);
for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 s=vec2(float(i),float(j));c+=texture2D(img,v+stepUV*s).rgb*(3.-abs(s.x))*(3.-abs(s.y));}
gl_FragColor=vec4(c/81.,1.);`;
const soft = pass(kernel, half.texture),
  softer = pass(kernel, blur.texture);
const final = pass(
  `vec2 d=v-.5;vec2 uv=v+d*.004*(1.+boost*4.)*dot(d,d);
vec3 c=texture2D(img,v).rgb;c.r=texture2D(img,uv).r;
float bloom=climate==0.?1.:climate==3.?.115:climate==1.?.31:.46;
c+=(texture2D(g,v).rgb*.31+texture2D(b,v).rgb*.53)*bloom;
vec3 flare=vec3(0.);
for(int i=1;i<6;i++){vec2 l=vec2(.018*float(i),0.);flare+=max(vec3(.0),texture2D(g,v+l).rgb-.42)+max(vec3(.0),texture2D(g,v-l).rgb-.42);}
c+=flare*bloom*.041;
float ray=atan(d.y,d.x);
float r=length(d);
float line=smoothstep(.965,1.,sin(ray*151.+sin(ray*71.)*25.))*max(0.,sin(13.*r-time*13.+sin(ray*195.)));
c+=vec3(.41,.83,1.)*line*smoothstep(.25,.63,r)*boost;
c=(c-.07)*1.105+.055;c*=1.06-.65*dot(d,d);
c+=.023*(fract(sin(dot(v,vec2(31.754,17.15)))*24723.)-.5);
gl_FragColor=vec4(c,1.);`,
  main.texture,
  { g: { value: blur.texture }, b: { value: wide.texture }, boost: { value: 0 } },
);
function resize() {
  let px = innerWidth * innerHeight;
  let a = min(
    [0.72, 1, 1.35, 1.65][quality] * devicePixelRatio,
    Math.sqrt([950000, 2100000, 3700000, 9100000][quality] / px),
    renderer.capabilities.maxTextureSize / max(innerWidth, innerHeight),
  );
  let samples = quality === 3 && px * a * a < 5200000 ? min(4, renderer.capabilities.maxSamples) : 0;
  if (main.samples !== samples) {
    main.dispose();
    main.samples = samples;
  }
  if (typeof rainGeo !== 'undefined') rainGeo.setDrawRange(0, [1800, 3200, 4400, 8400][quality]);
  W = floor(innerWidth * a);
  H = floor(innerHeight * a);
  renderer.setSize(W, H, false);
  main.setSize(W, H);
  cam.aspect = W / H;
  cam.updateProjectionMatrix();
  for (let [o, f] of [
    [mirror, [3, 2, 1.6, 1][quality]],
    [half, quality === 3 ? 1.4 : 2],
    [blur, quality === 3 ? 3 : 4],
    [wide, quality === 3 ? 7 : 10],
  ])
    o.setSize(max(1, (W / f) | 0), max(1, (H / f) | 0));
  road.material.uniforms.size.value.set(W, H);
  soft.material.uniforms.stepUV.value.set(3 / W, 3 / H);
  softer.material.uniforms.stepUV.value.set(11 / W, 11 / H);
}
window.addEventListener('resize', resize);
function draw() {
  U.time.value = t;
  U.wet.value = wet;
  U.climate.value = envID;
  reflectCity();
  function render(obj, c, rt) {
    renderer.setRenderTarget(rt);
    renderer.render(obj, c);
  }
  road.material.uniforms.wet.value = wet * (1 - clamp((cam.position.y - 35) / 15, 0, 1));
  if (cam.position.y < 50) {
    rcam.copy(cam);
    rcam.position.y *= -1;
    rcam.rotation.order = 'YXZ';
    rcam.rotation.x *= -1;
    rcam.rotation.z *= -1;
    rcam.projectionMatrix.elements[5] *= -1;
    let interiorState = cabinRoot.visible;
    cabinRoot.visible = false;
    road.visible = false;
    rain.visible = false;
    render(scene, rcam, mirror);
    road.visible = true;
    cabinRoot.visible = interiorState;
  }
  rain.visible = envID === 0;
  render(scene, cam, main);
  render(bright, screenCam, half);
  render(soft, screenCam, blur);
  render(softer, screenCam, wide);
  render(final, screenCam, null);
}
