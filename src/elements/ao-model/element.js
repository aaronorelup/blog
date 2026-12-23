// <ao-model>: a GLB the reader can turn around. Nothing heavy loads until they ask: the poster and a button show
// first, and three.js plus the model arrive on the click. Drag to orbit, scroll or pinch to zoom; it turns slowly on
// its own until touched. Attributes src, poster, size, label, ratio: docs/COMPONENTS.md.
import { lazy } from '../../scripts/lazy.js';
import { h } from '../_lib/dom.js';

class AoModel extends HTMLElement {
  connectedCallback() {
    if (this._ready) return;
    this._ready = true;
    const poster = this.getAttribute('poster');
    const label = this.getAttribute('label') || '3D model';
    const size = this.getAttribute('size');
    this.setAttribute('role', 'group');
    this.setAttribute('aria-label', label);
    // The picture the post was written with is the poster's, with its size and smaller copies: the page doesn't jump.
    const img = [...this.querySelectorAll('img')].find((i) => i.getAttribute('src') === poster) ?? h('img', { src: poster, loading: 'lazy' });
    this.innerHTML = '';
    if (poster) {
      img.alt = label;
      img.className = 'ao-model-poster';
      this.appendChild(img);
    }
    const btn = h('button', { type: 'button', class: 'ao-model-load',
      text: 'Turn it around in 3D' + (size ? ' (' + size + ')' : ''), onclick: () => this.load(btn) });
    this.appendChild(btn);
  }

  async load(btn) {
    btn.disabled = true;
    btn.textContent = 'Loading…';
    try {
      // The code and the model's file are asked for together: neither waits for the other's round trip.
      const src = this.getAttribute('src');
      const file = fetch(src).then((r) => { if (!r.ok) throw new Error(src + ': ' + r.status); return r.arrayBuffer(); });
      file.catch(() => {});   // awaited below; here only so a failure during the import is not unhandled
      const THREE = await lazy(() => import('./three.js'));
      const gltf = await new THREE.GLTFLoader().parseAsync(await file, src.slice(0, src.lastIndexOf('/') + 1));
      if (!this.isConnected) return;
      this.mount(THREE, gltf);
    } catch (err) {
      btn.disabled = false;
      btn.textContent = 'Could not load the model. Try again';
      console.error(err);
    }
  }

  mount(THREE, gltf) {
    this.querySelector('.ao-model-poster')?.remove();
    this.querySelector('.ao-model-load')?.remove();
    const canvas = h('canvas', { class: 'ao-model-canvas' });
    this.appendChild(canvas);
    const hint = h('div', { class: 'ao-model-hint', text: 'drag to turn · scroll or pinch to zoom' });
    this.appendChild(hint);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(2, 3, 2.5);
    scene.add(key, new THREE.HemisphereLight(0xfff4e0, 0x202030, 0.6));

    const model = gltf.scene;
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const dim = box.getSize(new THREE.Vector3());
    const radius = Math.max(dim.x, dim.y, dim.z) * 0.62;
    model.position.sub(center);
    scene.add(model);

    const camera = new THREE.PerspectiveCamera(32, 1, radius / 50, radius * 50);
    camera.position.set(0, radius * 0.25, radius * 3.4);
    const controls = new THREE.OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.autoRotate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    controls.autoRotateSpeed = 1.4;
    controls.minDistance = radius * 0.8;
    controls.maxDistance = radius * 8;
    controls.addEventListener('start', () => { controls.autoRotate = false; hint.remove(); });
    let stale = true;   // the picture on the canvas is not what the scene shows now
    controls.addEventListener('change', () => { stale = true; });
    canvas.addEventListener('webglcontextrestored', () => { stale = true; });

    const resize = () => {
      const w = this.clientWidth || 600;
      const h = Math.round(w * (this.getAttribute('ratio') === 'wide' ? 0.56 : 0.8));
      renderer.setSize(w, h, false);
      canvas.style.height = h + 'px';
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      stale = true;
    };
    resize();
    this._ro = new ResizeObserver(resize);
    this._ro.observe(this);

    // The loop runs only while the model is on screen (a post can hold several of these), and draws only a frame
    // that differs from the last one: once the reader has taken hold of it and let go, it costs nothing.
    const tick = () => {
      this._raf = requestAnimationFrame(tick);
      controls.update();
      if (!stale) return;
      stale = false;
      renderer.render(scene, camera);
    };
    this._io = new IntersectionObserver((seen) => {
      cancelAnimationFrame(this._raf);
      if (seen.at(-1).isIntersecting) tick();
    });
    this._io.observe(this);
    tick();
    this._dispose = () => {
      cancelAnimationFrame(this._raf);
      this._ro?.disconnect();
      this._io?.disconnect();
      controls.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }

  disconnectedCallback() {
    // The homepage swaps posts in and out of one host; free the GPU when this one leaves.
    if (this._dispose) { this._dispose(); this._dispose = null; }
  }
}

customElements.define('ao-model', AoModel);
