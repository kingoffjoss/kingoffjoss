// Presets de arte. Os valores não dependem de relógio, sorte, colisões ou progresso.
(function (root) {
  'use strict';
  const api = root.AmbarGraphics ??= {};
  // Cores sRGB, posições relativas ao foco, alcance e densidade em unidades de cena.
  const presets = {
    default: {
      exposure: 1,
      key: { color: 0xfff2d9, intensity: 2, direction: [-12, 19, -10] },
      hemisphere: { sky: 0xdde9ff, ground: 0x74695d, intensity: 1.2 },
      fog: { color: 0xc5d3df, density: .006 },
      bloom: { threshold: .92, strength: .3, radius: .3 },
      lamp: { color: 0xffb260, intensity: 2.4, distance: 10 }
    },
    desertDay: {
      exposure: 1.02,
      key: { color: 0xffedce, intensity: 2.4, direction: [-18, 24, -9] },
      hemisphere: { sky: 0xb7dcff, ground: 0xcf9763, intensity: 1.2 },
      fog: { color: 0xe6c6a7, density: .009 },
      bloom: { threshold: .96, strength: .28, radius: .25 },
      lamp: { color: 0xff9e00, intensity: 2.4, distance: 10 }
    },
    desertNight: {
      exposure: 1.1,
      key: { color: 0x6b93d6, intensity: 1.8, direction: [-22, 9, -14] },
      hemisphere: { sky: 0x1c2541, ground: 0x3a2e25, intensity: 1.15 },
      fog: { color: 0x0b132b, density: .018 },
      bloom: { threshold: .85, strength: .6, radius: .4 },
      lamp: { color: 0xff9e00, intensity: 3.4, distance: 12 }
    },
    frostVillage: {
      exposure: 1.05,
      key: { color: 0xfff3d6, intensity: 2.2, direction: [9, 14, -17] },
      hemisphere: { sky: 0xc8e0ff, ground: 0x6e6a65, intensity: 1.35 },
      fog: { color: 0xd4e4f7, density: .008 },
      bloom: { threshold: .9, strength: .35, radius: .3 },
      lamp: { color: 0xff7b29, intensity: 3, distance: 12 }
    },
    frostNight: {
      exposure: 1.11,
      key: { color: 0x85aeef, intensity: 1.36, direction: [-12, 9, -7] },
      hemisphere: { sky: 0x536a9b, ground: 0x46323e, intensity: 1.02 },
      fog: { color: 0x15223e, density: .015 },
      bloom: { threshold: .9, strength: .35, radius: .3 },
      lamp: { color: 0xff7b29, intensity: 3, distance: 12 }
    },
    deepMine: {
      exposure: 1.14,
      key: { color: 0x9ab6cc, intensity: .68, direction: [-6, 18, -3] },
      hemisphere: { sky: 0xa4b6c7, ground: 0x926246, intensity: 1.05 },
      fog: { color: 0x47434a, density: .056 },
      bloom: { threshold: .94, strength: .29, radius: .26 },
      lamp: { color: 0xff913c, intensity: 4.2, distance: 14 }
    },
    watchNight: {
      exposure: 1.13,
      key: { color: 0x81a4e4, intensity: 1.84, direction: [16, 18, -13] },
      hemisphere: { sky: 0x9ebafc, ground: 0x765747, intensity: .9 },
      fog: { color: 0x1c2b46, density: .023 },
      bloom: { threshold: .9, strength: .38, radius: .31 },
      lamp: { color: 0xffa93c, intensity: 5.4, distance: 8 }
    },
    skyCitadel: {
      exposure: 1.03,
      key: { color: 0xffe4bb, intensity: 2.42, direction: [-14, 17, 9] },
      hemisphere: { sky: 0xb9dcff, ground: 0x95806d, intensity: 1.22 },
      fog: { color: 0xffe7cc, density: .013 },
      bloom: { threshold: .93, strength: .31, radius: .29 },
      lamp: { color: 0xffad52, intensity: 2.8, distance: 11 }
    }
  };
  for (const preset of Object.values(presets)) {
    Object.freeze(preset.key.direction);
    for (const group of Object.values(preset)) Object.freeze(group);
    Object.freeze(preset);
  }
  Object.freeze(presets);

  function createLighting(THREE, scene, id = 'default') {
    const oldFog = scene.fog;
    const fog = new THREE.FogExp2();
    const sun = new THREE.DirectionalLight();
    const sky = new THREE.HemisphereLight();
    const pool = [];
    let active, budget = 0;
    const shadow = sun.shadow;
    sun.castShadow = true;
    Object.assign(shadow.camera, { left: -32, right: 32, bottom: -32, top: 32, near: .1, far: 110 });
    shadow.camera.updateProjectionMatrix();
    shadow.normalBias = .025;
    scene.add(sun, sun.target, sky);
    scene.fog = fog;

    function follow(x, y, z) {
      sun.target.position.set(x, y, z);
      sun.position.fromArray(active.key.direction).normalize().multiplyScalar(50).add(sun.target.position);
    }
    function apply(name) {
      active = Object.hasOwn(presets, name) ? presets[name] : presets.default;
      sun.color.setHex(active.key.color);
      sun.intensity = active.key.intensity;
      sky.color.setHex(active.hemisphere.sky);
      sky.groundColor.setHex(active.hemisphere.ground);
      sky.intensity = active.hemisphere.intensity;
      fog.color.setHex(active.fog.color);
      fog.density = active.fog.density;
      const { x, y, z } = sun.target.position;
      follow(x, y, z);
      for (const light of pool) light.visible = false;
    }
    function configure(quality, limit = 2048) {
      const size = Math.min(quality.shadowSize, limit);
      if (shadow.mapSize.x !== size) {
        shadow.map?.dispose();
        shadow.map = null;
        shadow.mapSize.set(size, size);
        shadow.needsUpdate = true;
      }
      budget = quality.maxLights;
      for (let i = budget; i < pool.length; i++) pool[i].visible = false;
    }
    // A cena fornece emissores por prioridade. Reaproveitar as luzes evita alocações por quadro.
    function emitters(list, seconds = 0) {
      const n = Math.min(budget, list.length);
      while (pool.length < n) {
        const light = new THREE.PointLight();
        pool.push(light);
        scene.add(light);
      }
      for (let i = 0; i < pool.length; i++) {
        const light = pool[i];
        light.visible = i < n;
        if (!light.visible) continue;
        const item = list[i], defaults = active.lamp;
        light.position.copy(item.position);
        light.color.setHex(item.color ?? defaults.color);
        light.distance = item.distance ?? defaults.distance;
        const flicker = item.flicker ? 1 + .055 * Math.sin(13 * seconds + i) : 1;
        light.intensity = (item.intensity ?? defaults.intensity) * flicker;
      }
    }
    apply(id);
    return {
      sun, sky, apply, configure, follow, emitters,
      get profile() { return active; },
      dispose() {
        scene.remove(sun, sun.target, sky, ...pool);
        if (scene.fog === fog) scene.fog = oldFog;
        sun.dispose();
        sky.dispose();
        for (const light of pool) light.dispose();
      }
    };
  }
  Object.assign(api, { lightingPresets: presets, createLighting });
})(window);



