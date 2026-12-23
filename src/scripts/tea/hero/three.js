// three.js for the hero: only what its modules use, re-exported by name so the bundler can drop the rest of the
// library (docs/TEA_HERO.md, "three and the shared chunks"). It stays lazy because boot.js imports stage.js, the one
// way in here, only when the 3D is wanted. Add a name here when a hero module needs one more; never import('three').
export {
  ACESFilmicToneMapping, AdditiveBlending, AmbientLight, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color,
  DirectionalLight, EquirectangularReflectionMapping, Euler, Float32BufferAttribute, Fog, Group, HemisphereLight,
  MathUtils, Mesh, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Points, Quaternion, Scene,
  ShaderMaterial, Sprite, SpriteMaterial, SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer,
} from 'three';
export { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// stage.js and the tools await this before their first use: the names above are ready as soon as this module is.
export const loadThree = () => Promise.resolve();
