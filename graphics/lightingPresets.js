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
  // Paleta de cada reino. Pedra, metal ou madeira, luz, horizonte, superfície e ornamento.
  const kingdoms = [
    'bca47e 734536 ffd27b b9d5c5 meadow harvest',
    '867068 482c21 ff9746 6c5650 quarry cog',
    '606f53 41334c a6ef77 86aca0 wet fungi',
    '653f38 301f27 ff7626 ac634a lava vent',
    '514169 342543 d58cff 6d538e dark eclipse',
    'a7cbde 456584 93eeff c8dff3 snow fang',
    'c4b696 50494a ffd075 fbe7cd slab sun',
    '5e6a54 30252c 71efbb 62938e moss oak',
    'd6995e 865237 ffc958 eac599 sand obelisk',
    '989c7f 48595b 73e9df c6d6ba slab jade',
    '74859e 3f4b64 93cdff 8dacc7 rock storm',
    '736879 362939 d3a7ff 70637e dark crypt',
    '698151 334530 e6ff71 afc789 wet orchid',
    '786a62 413843 ff925a b89c8c slab forge',
    '925745 512832 ffaf52 d69275 lava rib',
    '789492 68402e 61e4f2 add6d5 coast mast',
    'caba96 8d6640 ffe389 ffdcad slab clock',
    '927fba 473e70 99f4ff b6acd6 glass prism',
    '534567 312644 ca84ff 60417f dark void',
    '707294 49415e ffd790 928bb6 glass star',
    '47364e 281827 ff623b 622846 dark crown'
  ];
  const tombs = [
    '807888 35334b 85ceff 5b6585 dark crypt',
    '84564c 402631 ff8343 824635 lava vent',
    '79769b 403965 afceff 64688d glass star',
    '815977 432746 f781b7 6f416c dark eclipse',
    '957e64 3e3438 ffda73 735847 slab crown',
    '64888c 345464 5ae8eb 427084 wet mast',
    '77758f 433450 e4c1ff 666480 glass clock',
    '925b61 391b35 ffb461 652b48 dark void'
  ];
  const styles=kingdoms.concat(tombs).map(row=>{
    const [stone,trim,glow,haze,floor,crest]=row.split(' ');
    return {stone,trim,glow,haze,floor,crest};
  });
  const hex=s=>parseInt(s,16);
  function regionalLight(s,id,night,inside){
    const cold=['rock','glass','wet','snow'].includes(s.floor);
    const fire=s.floor==='lava'||s.crest==='crown';
    const tint=hex(s.haze), angle=id*2.4+(night?.63:0);
    const key=inside?cold?0xa8cfff:0xffd4ac:night?0x8dabff:cold?0xf3f6ff:0xffe4bb;
    return {
      exposure:inside?1.17:night?1.12:1.035,
      key:{color:key,intensity:inside?.96:night?1.62:2.31,direction:[19*Math.cos(angle),inside?22:night?12:18,19*Math.sin(angle)]},
      hemisphere:{sky:inside?0xb3c4ee:night?0x93a3e9:0xcce5ff,ground:hex(s.stone),intensity:inside?.98:night?.85:1.26},
      fog:{color:inside?(tint>>1)&0x7f7f7f:night?fire?0x371c35:0x182644:tint,density:inside?.047:night?.021:s.floor==='wet'?.024:.014},
      bloom:{threshold:.94,strength:inside?.38:night?.39:.28,radius:.29},
      lamp:{color:hex(s.glow),intensity:inside?5:3.6,distance:8}
    }
  }
  styles.forEach((s,i)=>{
    presets['sun'+i]=regionalLight(s,i,false,false);
    presets['moon'+i]=regionalLight(s,i,true,false);
    presets['vault'+i]=regionalLight(s,i,false,true);
  });
  const roads=[7,8,5,3,2,17,0],ports=[0,15,9,3,5,4,15,17,10,16,14];
  // Sub-bosques com vegetação e luz ligadas ao destino, sem sorteios de mapa.
  const groves=new Map();
  for(const [j,row] of [
    '-9 924442 d87352 ffc579 6a843c d9ba83 ffe583 eab595 orchid',
    '1 356b3e 5d974b a6bc53 55894a cab081 ffe384 a4c291 oak',
    '9 1c5265 367f83 68c4a0 356654 b1998a 94ffff 79b4b9 prism',
    '21 433926 737132 b79940 605e37 b89967 fbd482 c0be84 jade',
    '32 9c3d1f cf6020 ffad27 896132 c99b68 ffb942 e5aa53 harvest',
    '33 453158 794079 d781bd 466352 9d7f82 ff9ffe ab88bf void',
    '50 34785b 79a560 bace73 659e57 d6bb84 e6ffbd a3dbbd storm',
    '67 5b8090 95b0b9 d8ebde 496c62 b3b3a3 cdfbff b2cfdb fang',
    '74 1d3441 375154 699087 324b45 8f8a7d 9ccedb 638594 fungi',
    '81 343768 575892 97a8de 404d67 9389a3 b1c3ff 969bd9 eclipse',
    '95 682d32 b63827 df7342 726337 b9794f ff9763 b98264 rib'
  ].entries()){
    const [num,a,b,c,soil,road,glow,haze,crest]=row.split(' ');
    const forest={...styles[7],glow,haze,crest,grove:{crown:[a,b,c],soil,road,j}};
    groves.set(+num,forest);
    for(const night of [false,true]){
      const light=regionalLight(forest,j+91,night,false);
      if(!night)light.key.color=+num===-9?0xffdbab:+num===74?0x9eafc3:+num===81?0xc2c9ff:light.key.color;
      if([74,81,33].includes(+num))light.fog.density=.027;
      presets[(night?'groveNight':'groveDay')+num]=light;
    }
  }

  api.region105=(kind,index,step,terrain)=>{
    const road=kind==='road',deep=road&&index>=100, grotto=road&&terrain===5;
    const id=kind==='dungeon'?21+index:kind==='port'?ports[index]:deep?21+(index%8):road?roads[terrain]:index;
    const original=road&&terrain===0&&groves.has(index)?groves.get(index):styles[id];
    if(!original)return null;
    const village=kind==='town'||kind==='port',inside=kind==='dungeon'||kind==='cave'||deep||kind==='court';
    const roof=inside||kind==='portal'&&([3,4,11,13,18].includes(index)||step%3===0);
    const floor=kind==='cave'?'rock':village?(id===5?'snow':'meadow'):road&&terrain===6?'autumn':original.floor;
    return {...original,kind,index,step,id,road,village,inside,roof,floor,
      seed:Math.abs(index*7+step*13+id*41),key:kind+'-'+index,
      crest:road&&terrain===6?'harvest':grotto&&!deep?'prism':original.crest,
      day:original.grove?'groveDay'+index:(roof?'vault':'sun')+id,night:original.grove?'groveNight'+index:(roof?'vault':'moon')+id};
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



