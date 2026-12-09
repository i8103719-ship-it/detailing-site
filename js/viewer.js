// Three.js грузится лениво: только когда секция с моделью подходит к экрану.
const MODEL_URL = ''; // например 'assets/models/car.glb'. Пусто = процедурная модель, без лишнего запроса
const host = document.getElementById('viewer');
const canvas = host.querySelector('canvas');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

let visible = false, started = false;
new IntersectionObserver(e => {
  visible = e[0].isIntersecting;
  if (visible && !started) { started = true; start(); }
}, { rootMargin: '600px' }).observe(host);

async function start() {
  try {
    const [THREE, { OrbitControls }, { RoomEnvironment }, { GLTFLoader }] = await Promise.all([
      import('three'),
      import('three/addons/controls/OrbitControls.js'),
      import('three/addons/environments/RoomEnvironment.js'),
      import('three/addons/loaders/GLTFLoader.js'),
    ]);
    init(THREE, OrbitControls, RoomEnvironment, GLTFLoader);
  } catch (err) {
    // старый браузер без importmap, нет WebGL или CDN недоступен
    console.warn('3D viewer disabled:', err);
    host.classList.add('fail');
  }
}

function init(THREE, OrbitControls, RoomEnvironment, GLTFLoader) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  cam.position.set(-6.4, 2.4, 6.4);
  const ctl = new OrbitControls(cam, canvas);
  Object.assign(ctl, { enableDamping: true, dampingFactor: 0.06, enablePan: false, minDistance: 3.4, maxDistance: 13,
    maxPolarAngle: Math.PI * 0.495, autoRotate: !reduce, autoRotateSpeed: 0.7, rotateSpeed: 0.7, zoomSpeed: 0.8 });
  ctl.target.set(0, 0.65, 0);
  let resume;
  ctl.addEventListener('start', () => { ctl.autoRotate = false; clearTimeout(resume); });
  ctl.addEventListener('end', () => { resume = setTimeout(() => ctl.autoRotate = !reduce, 3500); });

  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(4, 7, 3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 }); key.shadow.radius = 6;
  scene.add(key, new THREE.DirectionalLight(0xcfe3ff, 0.8).translateX(-5).translateY(3));

  const shadow = new THREE.Mesh(new THREE.CircleGeometry(12, 48), new THREE.ShadowMaterial({ opacity: 0.2 }));
  shadow.rotation.x = -Math.PI / 2; shadow.receiveShadow = true;
  const ring = new THREE.Mesh(new THREE.RingGeometry(3.45, 3.5, 128), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.005;
  scene.add(shadow, ring);

  const ghost = new THREE.MeshPhysicalMaterial({ color: 0xe8eef3, roughness: 0.08, transparent: true, opacity: 0.16,
    clearcoat: 1, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.4 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2d31, metalness: 0.9, roughness: 0.35 });
  const metal = new THREE.MeshStandardMaterial({ color: 0xb9c0c7, metalness: 1, roughness: 0.25 });
  const red = new THREE.MeshStandardMaterial({ color: 0xE50914, metalness: 0.4, roughness: 0.4, emissive: 0x3a0004 });

  function buildCar() {
    const car = new THREE.Group();
    const add = (g, mt, x, y, z, r) => { const o = new THREE.Mesh(g, mt); o.position.set(x, y, z); if (r) o.rotation.set(...r); o.castShadow = true; car.add(o); return o; };
    const rod = (a, b, r, mt) => {
      const d = new THREE.Vector3().subVectors(b, a), o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), mt);
      o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); car.add(o);
    };
    const V = (x, y, z) => new THREE.Vector3(x, y, z), H = Math.PI / 2;

    // кузов: профиль + выдавливание
    const s = new THREE.Shape();
    s.moveTo(-2.15, .38); s.lineTo(-2.22, .72); s.quadraticCurveTo(-2.15, .98, -1.6, 1.0); s.lineTo(-.85, 1.04);
    s.quadraticCurveTo(-.45, 1.3, .15, 1.27); s.quadraticCurveTo(.5, 1.24, .7, 1.1); s.lineTo(1.25, .82); s.lineTo(2.05, .62);
    s.quadraticCurveTo(2.25, .55, 2.22, .42); s.lineTo(2.1, .32); s.lineTo(-2.05, .32); s.closePath();
    const bg = new THREE.ExtrudeGeometry(s, { depth: 1.3, bevelSize: .22, bevelThickness: .22, bevelSegments: 8, curveSegments: 24 });
    bg.translate(0, 0, -.65); bg.scale(1, .85, 1);
    const body = new THREE.Mesh(bg, ghost); body.renderOrder = 2; car.add(body);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(bg, 28), new THREE.LineBasicMaterial({ color: 0x8c969f, transparent: true, opacity: .4 }));
    edges.renderOrder = 3; car.add(edges);

    // колёса, тормоза, подвеска
    [[1.35, 1], [1.35, -1], [-1.3, 1], [-1.3, -1]].forEach(([x, sd]) => {
      const z = .74 * sd, w = new THREE.Group(); w.position.set(x, .36, z);
      w.add(new THREE.Mesh(new THREE.TorusGeometry(.28, .1, 16, 40), dark));
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .16, 32), metal); rim.rotation.x = H; w.add(rim);
      for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(.5, .05, .04), dark); sp.rotation.z = i * Math.PI / 5; sp.position.z = .09 * sd; w.add(sp); }
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(.23, .23, .03, 32), metal); disc.rotation.x = H; disc.position.z = -.06 * sd; w.add(disc);
      const cal = new THREE.Mesh(new THREE.BoxGeometry(.13, .15, .06), red); cal.position.set(0, .17, -.06 * sd); w.add(cal);
      w.children.forEach(m => m.castShadow = true); car.add(w);
      const hub = V(x, .36, z), c = V(x + (x > 0 ? -.1 : .1), .34, z * .35);
      rod(hub, V(c.x - .25, .3, c.z), .022, metal); rod(hub, V(c.x + .25, .3, c.z), .022, metal);
      rod(V(x, .66, z * .95), V(x, .52, z * .4), .02, metal);
      rod(V(x, .34, z * .85), V(x, .9, z * .6), .04, red);
    });

    // двигатель, КПП, трансмиссия, выхлоп
    add(new THREE.BoxGeometry(.9, .35, .5), dark, -1.05, .48, 0);
    [-1, 1].forEach(k => {
      add(new THREE.BoxGeometry(.85, .22, .22), metal, -1.05, .68, .17 * k, [.5 * k, 0, 0]);
      add(new THREE.BoxGeometry(.7, .06, .16), red, -1.05, .78, .22 * k, [.5 * k, 0, 0]);
      rod(V(-1.45, .36, .2 * k), V(-2.15, .42, .32 * k), .06, metal);
      add(new THREE.CylinderGeometry(.08, .08, .1, 16), dark, -2.18, .43, .32 * k, [0, 0, H]);
      rod(V(-2.0, .32, .4 * k), V(2.0, .32, .4 * k), .035, metal);
    });
    add(new THREE.CylinderGeometry(.17, .17, .5, 20), dark, -.4, .42, 0, [0, 0, H]);
    rod(V(-.15, .4, 0), V(1.3, .4, 0), .04, metal);
    add(new THREE.BoxGeometry(.18, .35, .7), metal, 1.78, .5, 0);

    // салон
    [-.3, .3].forEach(z => {
      add(new THREE.BoxGeometry(.4, .12, .32), dark, .25, .5, z);
      add(new THREE.BoxGeometry(.1, .4, .32), dark, .05, .72, z, [0, 0, .2]);
    });
    add(new THREE.TorusGeometry(.12, .018, 8, 24), dark, .95, .82, -.3, [0, H, .4]);
    return car;
  }

  let model = buildCar();
  scene.add(model);

  // реальная GLB-модель, если указан MODEL_URL
  if (MODEL_URL) {
    new GLTFLoader().loadAsync(MODEL_URL).then(gltf => {
      const m = gltf.scene, box = new THREE.Box3().setFromObject(m), size = box.getSize(new THREE.Vector3());
      m.scale.setScalar(4.5 / Math.max(size.x, size.z));
      box.setFromObject(m); const c = box.getCenter(new THREE.Vector3());
      m.position.set(-c.x, -box.min.y, -c.z);
      m.traverse(o => { if (o.isMesh) { o.castShadow = true;
        if (/body|paint|glass|window|shell/i.test(o.material.name + o.name)) { o.material = ghost; o.renderOrder = 2; } } });
      scene.remove(model); model = m; scene.add(m);
    }).catch(() => {});
  }

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    cam.fov = w / h < 0.9 ? 46 : 32; cam.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(host); resize();

  if (reduce) ctl.autoRotate = false;
  ctl.addEventListener('start', () => host.classList.add('touched'));

  renderer.setAnimationLoop(() => { if (!visible || document.hidden) return; ctl.update(); renderer.render(scene, cam); });
}
