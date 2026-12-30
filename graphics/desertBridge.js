// O universo e os controles continuam pertencendo ao jogo. A cena recebe somente dados visuais.
(function(api){
  if(!api) return;
  let active = false, busy = false, failed = false, scene, lastBlocks;
  const creatures = [];
  const stats = () => ({ ready: !!scene, active, failed, ...scene?.stats() });
  function stop() {
    scene?.dispose();
    scene = lastBlocks = null;
    creatures.length = 0;
  }
  function fail(err) {
    failed = true;
    console.warn('Deserto em modo compatível.',err);
    stop();
  }
  async function load() {
    busy = true;
    try {
      const { createDesert } = await import('./desert.js?v=101');
      if (!active) return;
      const instance = await createDesert(api);
      if (active) scene = instance;
      else instance.dispose();
    } catch(err) { fail(err); }
    finally { busy = false; }
  }
  api.desert = {
    stats,
    begin(enabled,blocks) {
      active = !!enabled;
      creatures.length = 0;
      if(!active) {
        if(scene) stop();
        failed = false;
        return;
      }
      if(!scene && !busy && !failed) load();
      if(scene && lastBlocks!==blocks) {
        try { scene.build(blocks); lastBlocks=blocks; }
        catch(err) { fail(err); }
      }
    },
    agent(id,m,flash,wing,phase) {
      if(!active || !scene?.supports(id)) return false;
      creatures.push({id,m,flash,wing,phase});
      return true;
    },
    render(frame) {
      if(!active || !scene) return;
      try { return scene.draw(frame,creatures); }
      catch(err) { fail(err); }
    }
  };
})(window.AmbarGraphics);
