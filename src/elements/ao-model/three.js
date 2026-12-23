// Everything <ao-model> takes from three, as static re-exports: element.js imports this one file on the click, so the
// bundler ships only what is named here instead of the whole library (`import('three')` keeps all of it), and the
// loader, the controls and the room light arrive in the same round trip.
export {
  ACESFilmicToneMapping, Box3, DirectionalLight, HemisphereLight, PerspectiveCamera, PMREMGenerator, Scene,
  SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
export { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
export { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
export { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
