// Joined parametric surfaces, in metres. Shared shader supports clear coat, smoked glass, metal, polymers and light guides.
const pink = 0xff206f,
  teal = 0x35faff,
  violet = 0x985aff,
  amber = 0xff963d,
  ice = 0xacfaff,
  red = 0xff153c,
  lime = 0xc1ff38;
let palette = [pink, teal, violet, amber, teal, 0x438cff, 0xff42c8];
const coat = 0,
  smoke = 1,
  alloy = 2,
  vinyl = 3,
  lit = 4,
  fibre = 5;
const steel = 0x8491b3,
  rubber = 0x171628,
  ink = 0x0d0e20,
  chrome = 0xd1ddef,
  graphite = 0x33334c;
const envCube = new T.WebGLCubeRenderTarget(256, {
  generateMipmaps: true,
  minFilter: T.LinearMipmapLinearFilter,
});
const probe = new T.CubeCamera(0.28, 980, envCube);
let lastProbe = -1;
function reflectCity() {
  if (lastProbe === envID) return;
  lastProbe = envID;
  for (let o of scene.children)
    if (
      o === sky ||
      o.material === win ||
      o.material === solid ||
      o.material === billboard ||
      o.material === storeMat ||
      o.material === facade
    )
      o.layers.enable(2);
  probe.layers.set(2);
  probe.position.set(0.2, 2.4, 3);
  probe.update(renderer, scene);
}
const enamel = shader(
  `attribute vec3 tint;attribute float kind;varying float K;varying vec3 N,P,C,L;
void main(){K=kind;C=tint;L=position;mat4 obj=modelMatrix;
#ifdef USE_INSTANCING
obj=obj*instanceMatrix;
#endif
N=mat3(obj)*normal;vec4 p=obj*vec4(position,1.);P=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  mist +
    `
varying float K;varying vec3 N,P,C,L;uniform samplerCube env;
float ribbon(float x,float w){return exp(-abs(x)/w);}
void main(){
 vec3 n=normalize(N+vec3(.00001)),v=normalize(cameraPosition-P);if(dot(n,v)<0.)n=-n;
 float nd=max(0.,dot(n,v)),f=pow(1.-nd,3.3);
 vec3 r=reflect(-v,n);float h=n.y*.5+.5;
 vec3 city=textureCube(env,r,K<1.5?0.2:1.9).rgb;
 city=mix(city,vec3(.027,.027,.075)+vec3(.12,.045,.17)*abs(r.z),1.-smoothstep(-.38,-.02,r.y));
 float key=dot(n,normalize(vec3(-.4,.88,.36)))*.5+.5;
 float a=dot(r,vec3(.38,.83,-.23))+.055*sin(P.z*2.+P.x);
 float b=dot(r,vec3(-.83,.16,.44));
 vec3 strips=vec3(.38,.65,.95)*(ribbon(a-.57,.024)+.42*ribbon(a-.43,.079))+
 vec3(.96,.09,.22)*ribbon(b-.42,.045)+vec3(.13,.61,.96)*ribbon(b+.63,.032);
 float ao=clamp((P.y+.16)*1.19,.36,1.);
 vec3 base=C*(.19+.35*h+.29*key)*vec3(.87,.94,1.);
 vec3 c=base*.79+city*(.38+f*.46)+strips*.72+f*vec3(.24,.39,.6);
 if(K>.5)c=C*.24+city*(.35+f*.5)+strips*.31+vec3(.014,.026,.059)*h;
 if(K>1.5)c=base*(.53+.92*key*key)+city*.24+strips*.49+f*.17;
 if(K>2.5)c=base*(.66+key*.4)+strips*.053+vec3(.16,.17,.26)*f;
 if(K>4.5){
 vec2 tex=vec2(L.x+L.y,L.z+L.y)*320.;float weave=sin(tex.x+tex.y)*sin(tex.x-tex.y);
 c=base*.61+strips*.15+city*.19+f*.1+weave*.022;}
 c*=ao; c-=max(vec3(0.),c-.68)*.36;
 if(K>3.5&&K<4.5)c=C;
 vec3 fogged=haze(c,P);
 if(climate>0.)fogged=mix(c,fogged,.19+smoothstep(10.,120.,length(cameraPosition-P))*.81);
 gl_FragColor=vec4(fogged,1.);
}`,
  { env: { value: envCube.texture } },
);
const signPow = (x, p) => Math.sign(x) * abs(x) ** p;
class Form {
  pts = [];
  colors = [];
  kinds = [];
  tri = [];
  patch(n, m, fn, col, k = coat) {
    let l = this.pts.length / 3,
      cc = rgb(col);
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        let p = fn(i / n, j / m, i, j);
        this.pts.push(...p);
        this.colors.push(...cc);
        this.kinds.push(k);
        if (i && j) {
          let a = l + j * (n + 1) + i;
          this.tri.push(a - n - 2, a - n - 1, a, a - n - 2, a, a - 1);
        }
      }
    return this;
  }
  line(points, r, c, k = alloy, n = 0, sides = 7) {
    let ps = points.map((p) => V(...p)),
      curve = ps.length === 2 ? new T.LineCurve3(...ps) : new T.CatmullRomCurve3(ps);
    let steps = n || max(1, (ps.length - 1) * (ps.length > 2 ? 3 : 1)),
      f = curve.computeFrenetFrames(steps, false),
      path = curve.getSpacedPoints(steps);
    return this.patch(
      sides,
      steps,
      (u, v, i, j) =>
        path[j]
          .clone()
          .addScaledVector(f.normals[j], r * cos(u * PI * 2))
          .addScaledVector(f.binormals[j], r * sin(u * PI * 2))
          .toArray(),
      c,
      k,
    );
  }
  pod(x, y, z, w, h, d, c, k = alloy, p = 0.62, n = 16, a = 0) {
    return this.patch(
      n,
      n / 2,
      (u, v) => {
        let t = u * PI * 2,
          b = (v - 0.5) * 3.1415,
          s = signPow(cos(b), p),
          X = w * 0.5 * s * signPow(cos(t), p),
          Z = d * 0.5 * s * signPow(sin(t), p);
        return [
          x + X * cos(a) + Z * sin(a),
          y + h * 0.5 * signPow(sin(b), p),
          z + Z * cos(a) - X * sin(a),
        ];
      },
      c,
      k,
    );
  }
  spin(x, y, z, profile, c, k = alloy, n = 24, axis = 1) {
    return this.patch(
      n,
      profile.length - 1,
      (u, v, i, j) => {
        let [h, r] = profile[j],
          a = r * cos(2 * PI * u),
          b = r * sin(2 * PI * u);
        return axis === 1
          ? [x + a, y + h, z + b]
          : axis === 0
            ? [x + h, y + a, z + b]
            : [x + a, y + b, z + h];
      },
      c,
      k,
    );
  }
  quad(a, b, c, d, col, k = alloy) {
    return this.patch(1, 1, (u, v) => (v ? (u ? c : d) : u ? b : a), col, k);
  }
  done(parent = scene) {
    let g = new T.BufferGeometry();
    for (let [key, vals, m] of [
      ['position', this.pts, 3],
      ['tint', this.colors, 3],
      ['kind', this.kinds, 1],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(vals, m));
    g.setIndex(this.tri);
    g.computeVertexNormals();
    return mesh(g, enamel, parent);
  }
}
function spline(rows, z) {
  let i = 1;
  while (i < rows.length - 1 && rows[i][0] < z) i++;
  let b = rows[i],
    a = rows[i - 1],
    p = rows[max(0, i - 2)],
    q = rows[min(rows.length - 1, i + 1)];
  let d = b[0] - a[0],
    t = clamp((z - a[0]) / d, 0, 1);
  return a.map(
    (x, j) =>
      mix(x, b[j], t * t * (3 - 2 * t)) +
      t *
        (1 - t) *
        d *
        (((1 - t) * (b[j] - p[j])) / (b[0] - p[0]) - (t * (q[j] - a[j])) / (q[0] - a[0])),
  );
}
function sample(n, fn) {
  return Array.from({ length: n + 1 }, (_, i) => fn(i / n));
}
