/**
 * A realistic starting scene for Three.js r180 or newer, and a place to look at one model.
 *
 *   const stage = await createStage({ canvas, sky: 'assets/hdris/x/x.hdr' });
 *   const crate = await stage.model('assets/models/crate/crate.glb');
 *   await stage.floor('assets/textures/concrete', { metres: 3 });
 *   stage.render();
 *
 * Most of the realism comes from four things here: light from a photographed sky, one strong key
 * light with a shadow, filmic tone mapping, and textures repeated at their true size.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';

export async function createStage({ canvas, sky, background = true, blur = 0.35, skyLight = 0.7, skyTurn = 0, exposure = 1, key = {}, fog = null, pixelRatio = Math.min(globalThis.devicePixelRatio ?? 1, 2) } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(pixelRatio);
  renderer.toneMapping = THREE.AgXToneMapping; // bright areas fade to white instead of turning neon
  renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 200);

  if (sky) {
    const image = await new HDRLoader().loadAsync(sky);
    image.mapping = THREE.EquirectangularReflectionMapping;
    const maker = new THREE.PMREMGenerator(renderer);
    scene.environment = maker.fromEquirectangular(image).texture;
    scene.environmentIntensity = skyLight;
    scene.environmentRotation.y = scene.backgroundRotation.y = skyTurn;
    if (background) { scene.background = image; scene.backgroundBlurriness = blur; scene.backgroundIntensity = skyLight; } else image.dispose();
    maker.dispose();
  }
  if (fog) scene.fog = new THREE.FogExp2(fog.colour, fog.density);

  // The key light should come from the brightest side of the sky picture, or shadows will look wrong.
  const { colour = 0xffd9b0, strength = 3, from = [4, 6, 3], area = 5 } = key;
  const sun = new THREE.DirectionalLight(colour, strength);
  sun.position.set(...from);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: 0.1, far: 40 });
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 4;
  scene.add(sun, sun.target);

  const sharp = renderer.capabilities.getMaxAnisotropy(), models = new GLTFLoader(), pictures = new THREE.TextureLoader(), cache = new Map();

  /** Loads a model once and returns a copy. Copies share geometry and textures. */
  async function model(url, { at = [0, 0, 0], turn = 0, scale = 1 } = {}) {
    if (!cache.has(url)) cache.set(url, models.loadAsync(url));
    const source = await cache.get(url), copy = source.scene.clone(true); // skinned models need SkeletonUtils.clone
    copy.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = true;
      for (const m of [o.material].flat()) for (const t of [m.map, m.normalMap, m.roughnessMap]) if (t) t.anisotropy = sharp;
    });
    copy.position.set(...at); copy.rotation.y = turn; copy.scale.setScalar(scale);
    scene.add(copy);
    return copy;
  }

  /** A material from one downloaded texture folder. metres is the true width of one repeat. */
  async function surface(folder, { metres = 1, width = 1, depth = 1, relief = 1, tint = 0xffffff, metal = false } = {}) {
    const load = async (name, colour) => {
      const t = await pictures.loadAsync(`${folder}/${name}.jpg`);
      t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace; // only colour is sRGB
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(width / metres, depth / metres);
      t.anisotropy = sharp;
      return t;
    };
    const [map, normalMap, roughnessMap, metalnessMap] = await Promise.all([load('color', true), load('normal'), load('roughness'), metal ? load('metalness') : null]);
    return new THREE.MeshStandardMaterial({ color: tint, map, normalMap, roughnessMap, metalnessMap, metalness: metal ? 1 : 0, normalScale: new THREE.Vector2(relief, relief) });
  }

  async function floor(folder, { metres = 2, size = 40, ...rest } = {}) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), await surface(folder, { metres, width: size, depth: size, ...rest }));
    mesh.rotation.x = -Math.PI / 2;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  }

  /** Points the camera at an object so that it fills the picture. */
  function frame(object, { turn = 0.6, lift = 0.35, room = 1.25 } = {}) {
    const box = new THREE.Box3().setFromObject(object), ball = box.getBoundingSphere(new THREE.Sphere());
    const away = (ball.radius * room) / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.set(Math.sin(turn) * Math.cos(lift), Math.sin(lift), Math.cos(turn) * Math.cos(lift)).multiplyScalar(away).add(ball.center);
    camera.lookAt(ball.center);
  }

  function render() {
    const w = canvas.clientWidth, h = canvas.clientHeight, size = renderer.getSize(new THREE.Vector2());
    if (size.x !== w || size.y !== h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    renderer.render(scene, camera);
  }
  return { THREE, renderer, scene, camera, sun, model, surface, floor, frame, render };
}
