// Reinos de Âmbar • interface comum ao WebGL nativo e às futuras cenas Three.js.
// Carregar este arquivo não cria um contexto nem inicia outro loop de animação.
(function (root) {
  'use strict';
  const api = root.AmbarGraphics ??= {};
  const profiles = Object.freeze({
    low:    Object.freeze({ id: 'low',    label: 'Baixo', shadowSize: 768,  minDpr: .78, maxDpr: .78, maxLights: 2, bloom: 0 }),
    medium: Object.freeze({ id: 'medium', label: 'Médio', shadowSize: 1280, minDpr: 1,   maxDpr: 1,   maxLights: 4, bloom: .62 }),
    ultra:  Object.freeze({ id: 'ultra',  label: 'Ultra', shadowSize: 2048, minDpr: 1.06,maxDpr: 1.4, maxLights: 6, bloom: 1 })
  });
  // Preferência por dispositivo, fora do save do personagem e da sala online.
  const storageKey = 'ambar.graphics.quality';
  const listeners = new Set();
  const exists = id => typeof id === 'string' && Object.hasOwn(profiles, id);
  let current = root.matchMedia?.('(pointer: coarse), (max-width: 920px)').matches
    ? profiles.medium : profiles.ultra;
  try {
    const id = root.localStorage.getItem(storageKey);
    if (exists(id)) current = profiles[id];
  } catch { /* Navegação com armazenamento desativado. */ }

  function setQuality(id) {
    if (!exists(id)) return false;
    if (profiles[id] === current) return true;
    current = profiles[id];
    try { root.localStorage.setItem(storageKey, id); } catch { /* Vale durante a sessão. */ }
    for (const fn of listeners) fn(current);
    return true;
  }
  function onQuality(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }
  function pixelRatio(width, height, dpr = root.devicePixelRatio || 1) {
    return Math.min(current.maxDpr, Math.max(current.minDpr, dpr),
                    2048 / Math.max(1, width), 1400 / Math.max(1, height));
  }

  // Botões nativos para que o navegador de foco do jogo trate toque, setas e controle.
  function attachOptions(menu) {
    if (!menu || menu.querySelector('[data-quality-picker]')) return;
    const group = document.createElement('div');
    group.className = 'rpg-quality';
    group.dataset.qualityPicker = '';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Qualidade dos gráficos 3D');
    const title = document.createElement('strong');
    title.textContent = 'Gráficos 3D';
    group.append(title);
    const buttons = Object.values(profiles).map(profile => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.quality = profile.id;
      button.textContent = profile.label;
      button.addEventListener('click', () => setQuality(profile.id));
      group.append(button);
      return button;
    });
    function refresh() {
      for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.quality === current.id));
    }
    refresh();
    menu.prepend(group);
    return onQuality(refresh);
  }

  // Uma instância por cena migrada. O jogo injeta Three e os addons da mesma versão.
  // O chamador mantém a propriedade de renderer/scene/camera e do loop.
  function createPipeline({ THREE, EffectComposer, RenderPass, UnrealBloomPass, OutputPass,
                            renderer, scene, camera, preset = 'default' }) {
    const before = { tone: renderer.toneMapping, exposure: renderer.toneMappingExposure,
      enabled: renderer.shadowMap.enabled, type: renderer.shadowMap.type,
      size: renderer.getSize(new THREE.Vector2()), ratio: renderer.getPixelRatio(), aspect: camera.aspect };
    const lights = api.createLighting(THREE, scene, preset);
    let composer, bloom;
    function enableEffects() {
      composer = new EffectComposer(renderer);
      bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0, .3, .9);
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(bloom);
      composer.addPass(new OutputPass());
    }
    function releaseEffects() {
      if (!composer) return;
      for (const pass of composer.passes) pass.dispose();
      composer.dispose();
      composer = bloom = null;
    }
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    let width = before.size.x, height = before.size.y, ratio, disposed = false;
    function resize(w, h) {
      if (disposed) return;
      w = Math.max(1, Math.round(w));
      h = Math.max(1, Math.round(h));
      const next = pixelRatio(w, h);
      if (ratio === next && width === w && height === h) return;
      width = w;
      height = h;
      renderer.setDrawingBufferSize(w, h, next);
      if (ratio !== next) composer?.setPixelRatio(next);
      composer?.setSize(w, h);
      ratio = next;
      if (camera.isPerspectiveCamera) {
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
    }
    function configure() {
      const profile = lights.profile;
      renderer.toneMappingExposure = profile.exposure;
      lights.configure(current, renderer.capabilities.maxTextureSize);
      // Em Baixo, liberar os alvos HDR em vez de manter buffers ociosos na GPU.
      const useBloom = current.bloom > 0 && profile.bloom.strength > 0;
      if (!useBloom) releaseEffects();
      resize(width, height);
      if (useBloom) {
        if (!composer) enableEffects();
        bloom.threshold = profile.bloom.threshold;
        bloom.strength = current.bloom * profile.bloom.strength;
        bloom.radius = profile.bloom.radius;
      }
    }
    const unsubscribe = onQuality(configure);
    configure();
    return {
      lights,
      resize,
      setPreset(id) { if (!disposed) { lights.apply(id); configure(); } },
      render(deltaSeconds) {
        if (disposed) return;
        if (composer) composer.render(deltaSeconds);
        else renderer.render(scene, camera);
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        unsubscribe();
        lights.dispose();
        releaseEffects();
        if (camera.isPerspectiveCamera) {
          camera.aspect = before.aspect;
          camera.updateProjectionMatrix();
        }
        renderer.toneMapping = before.tone;
        renderer.toneMappingExposure = before.exposure;
        renderer.shadowMap.enabled = before.enabled;
        renderer.shadowMap.type = before.type;
        renderer.setDrawingBufferSize(before.size.x, before.size.y, before.ratio);
      }
    };
  }
  Object.assign(api, { profiles, setQuality, onQuality, pixelRatio, attachOptions, createPipeline });
  Object.defineProperty(api, 'quality', { get: () => current });
})(window);

