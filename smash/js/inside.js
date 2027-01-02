// 화면 뒤쪽 세계. 구멍이 뚫린 곳으로만 보이는 진짜 3D 컴퓨터 내부와 햄스터의 집.
import { T, models, mesh, mat, glow, poseHamster } from './models.js';
import { S, fitCamera, addLights, rnd } from './stage.js';
let R, rt, scene, cam, quad, qs, qc, tex, fans = [], leds = [], wheel; export let hamIn; let built = [0, 0], skip = 0;
export const inside = { active: false, ham: { mode: 'wheel', x: 0, y: 0 }, wheel: { x: 0, y: 0 } };
export function initInside(maskCanvas) {
  R = new T.WebGLRenderer({ canvas: document.querySelector('#inside'), alpha: true, antialias: false }); R.setClearColor(0, 0);
  scene = new T.Scene(); cam = new T.PerspectiveCamera(); tex = new T.CanvasTexture(maskCanvas); tex.minFilter = tex.magFilter = T.LinearFilter; tex.generateMipmaps = false;
  rt = new T.WebGLRenderTarget(4, 4, { samples: 4 }); qs = new T.Scene(); qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: { a: { value: rt.texture }, m: { value: tex }, px: { value: new T.Vector2() } }, transparent: true, depthTest: false, blending: T.NoBlending,
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    // 가장자리: 유리 두께(밝은 테두리) + 안쪽 그림자
    fragmentShader: `uniform sampler2D a,m;uniform vec2 px;varying vec2 u;float M(vec2 o){return texture2D(m,u+o*px).a;}
      void main(){float k=smoothstep(.42,.58,M(vec2(0)));if(k<=0.){gl_FragColor=vec4(0);return;}
      float s=0.;for(int i=0;i<5;i++){float d=float(i)*5.+4.;s+=M(vec2(-d*.7,d));}s/=5.;float e=min(min(M(vec2(4,0)),M(vec2(-4,0))),min(M(vec2(0,4)),M(vec2(0,-4))));
      vec3 c=texture2D(a,u).rgb;c=mix(c,vec3(1.)-(vec3(1.)-c)*.9,0.);c=pow(c,vec3(1./2.2));c*=mix(.18,1.,s*s);float r=1.-smoothstep(.35,.75,e);c=mix(c,mix(vec3(.55,.78,.86),vec3(.95,1.,1.),u.y),r*.9);gl_FragColor=vec4(c*k,k);}`,
  })); qs.add(quad); addLights(scene);
}
export const maskDirty = () => { tex.needsUpdate = true; };
function build() {
  for (const o of [...scene.children]) if (o.userData.b) scene.remove(o); fans = []; leds = [];
  const add = (m, x, y, z) => { m.position.set(x, -y, z); m.userData.b = 1; scene.add(m); return m; }, W = S.W, H = S.H, D = -250;
  add(mesh(new T.PlaneGeometry(W * 2.2, H * 2.2), 0x12604a, 0), W / 2, H / 2, D);
  // 회로 배선
  const pts = []; for (let i = 0; i < 90; i++) { let x = rnd(-W * .3, W * 1.3), y = rnd(-H * .3, H * 1.3); for (let k = 0; k < 3; k++) { const nx = x + (k % 2 ? 0 : rnd(-180, 180)), ny = y + (k % 2 ? rnd(-140, 140) : 0); pts.push(x, -y, D + 2, nx, -ny, D + 2); x = nx; y = ny; } }
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); const ls = new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0x6fe3a0 })); ls.userData.b = 1; scene.add(ls);
  const n = Math.round(W * H / 26000);
  for (let i = 0; i < n; i++) {
    const x = rnd(-60, W + 60), y = rnd(-40, H + 40), t = Math.random();
    if (t < .42) { const w = rnd(44, 120), h = rnd(34, 80); add(mesh(new T.BoxGeometry(w, h, 26), 0x221f2b), x, y, D + 13); for (let k = -w / 2 + 8; k < w / 2; k += 13) { const p = add(mesh(new T.BoxGeometry(5, h + 16, 6), 0xd9dfe3, 0), x + k, y, D + 4); p.userData.b = 1; } }
    else if (t < .72) { for (let k = 0; k < 3; k++) { const c = add(mesh(new T.CylinderGeometry(13, 13, 46, 14), [0x3559c9, 0xd9431e, 0x1f9a8a][k % 3]), x + k * 32, y, D + 23); c.rotation.x = Math.PI / 2; } }
    else if (t < .86) { const l = add(mesh(new T.SphereGeometry(7, 10, 8), new T.MeshBasicMaterial({ color: 0xff3d3d }), 0), x, y, D + 20); l.userData.p = rnd(6); leds.push(l); }
    else { const g = new T.Group(), f = new T.Group(); g.add(mesh(new T.BoxGeometry(112, 112, 16), 0x3a3745)); for (let k = 0; k < 6; k++) { const b = mesh(new T.BoxGeometry(46, 17, 3), 0xaeb7c4, 1); b.position.set(Math.cos(k * 1.047) * 27, Math.sin(k * 1.047) * 27, 14); b.rotation.set(.5, 0, k * 1.047); f.add(b); } g.add(f); fans.push(f); add(g, x, y, D + 20); }
  }
  // 늘어진 전선
  for (let i = 0; i < Math.max(4, W / 130); i++) { const x = rnd(W), y = rnd(H * .7), c = new T.CatmullRomCurve3([new T.Vector3(x, -y, D + 20), new T.Vector3(x + rnd(-60, 60), -y - 90, D + 110), new T.Vector3(x + rnd(60, 200), -y - rnd(60, 180), D + 130), new T.Vector3(x + rnd(120, 300), -y + rnd(-80, 60), D + 20)]); add(mesh(new T.TubeGeometry(c, 24, 6, 7), [0xe23b2a, 0xffc629, 0x2f7de0, 0xf4f0e4][i % 4], 0), 0, 0, 0); }
  // 햄스터의 집: 쳇바퀴, 침대, 해바라기씨, 꼬마전구
  const wx = inside.wheel.x = W * .62, wy = inside.wheel.y = H * .56; wheel = new T.Group();
  for (const z of [-22, 22]) { const r = mesh(new T.TorusGeometry(74, 4, 8, 36), 0xff7a3d, 1.5); r.position.z = z; wheel.add(r); } for (let k = 0; k < 22; k++) { const b = mesh(new T.BoxGeometry(4, 10, 46), 0xffc08a, 0), a = k * .2856; b.position.set(Math.cos(a) * 74, Math.sin(a) * 74, 0); b.rotation.z = a; wheel.add(b); }
  add(wheel, wx, wy, D + 95);
  add(mesh(new T.BoxGeometry(150, 26, 70), 0xf7f2e6), wx - 190, wy + 82, D + 60); add(mesh(new T.BoxGeometry(108, 16, 74), 0x3f8fd6), wx - 170, wy + 66, D + 60); add(mesh(new T.BoxGeometry(34, 18, 50), 0xffffff), wx - 246, wy + 62, D + 60);
  for (let k = 0; k < 9; k++) { const sd = add(mesh(new T.SphereGeometry(10, 10, 8), k % 2 ? 0x2b2622 : 0x57504a), wx + 130 + rnd(50), wy + 84 - (k % 3) * 11, D + 50 + rnd(40)); sd.scale.set(.6, 1.2, .5); sd.rotation.z = rnd(3); }
  for (let k = 0; k < 11; k++) { const x = wx - 290 + k * 56, b = add(mesh(new T.SphereGeometry(7, 10, 8), new T.MeshBasicMaterial({ color: [0xffe14a, 0xff6a8a, 0x6ae0ff][k % 3] }), 0), x, wy - 122 + Math.sin(k / 10 * Math.PI) * 36, D + 80); b.userData.p = k; leds.push(b); b.userData.keep = 1; }
  hamIn ||= models.hamster(); hamIn.userData.b = 0; scene.add(hamIn); built = [W, H];
}
export function resizeInside() {
  const pr = Math.min(devicePixelRatio || 1, 1.25) * (S.low ? .66 : 1); R.setPixelRatio(pr); R.setSize(S.W, S.H, false); rt.setSize(S.W * pr, S.H * pr);
  fitCamera(cam, S.W, S.H, S.W / 2, S.H / 2); quad.material.uniforms.px.value.set(1 / S.W, 1 / S.H);
  if (Math.abs(built[0] - S.W) > 80 || Math.abs(built[1] - S.H) > 80) build();
}
export function snapInside() { if (!inside.active) return null; R.setRenderTarget(null); R.setClearColor(0, 0); R.render(qs, qc); return R.domElement; } // 사진 찍기용: 마지막 장면을 다시 그린다
export function renderInside(t, dt) {
  if (!inside.active) { if (skip !== -1) { R.clear(); skip = -1; } return; }
  const every = S.low ? 4 : 2; if (++skip % every) return; dt *= every;
  for (const f of fans) f.rotation.z += dt * 9; for (const l of leds) l.visible = Math.sin(t * 5 + l.userData.p) > (l.userData.keep ? -.9 : 0);
  const h = inside.ham; hamIn.visible = h.mode !== 'out';
  if (h.mode === 'wheel') { wheel.rotation.z += dt * 5.5; hamIn.position.set(inside.wheel.x, -inside.wheel.y - 52, -155); hamIn.rotation.y += (1.25 - hamIn.rotation.y) * .2; hamIn.scale.setScalar(1.1); poseHamster(hamIn, t, true); }
  else { hamIn.position.lerp(new T.Vector3(h.x, -h.y - 22, -58), .14); hamIn.rotation.y += (0 - hamIn.rotation.y) * .2; hamIn.scale.setScalar(1.25); poseHamster(hamIn, t, hamIn.position.distanceTo(new T.Vector3(h.x, -h.y - 22, -58)) > 14, h.talk); }
  cam.position.x = S.W / 2 + Math.sin(t * .5) * 10; R.setRenderTarget(rt); R.setClearColor(0x0a2a22, 1); R.clear(); R.render(scene, cam); R.setRenderTarget(null); R.setClearColor(0, 0); R.render(qs, qc);
}
