// O universo e os controles continuam pertencendo ao jogo. A cena recebe somente dados visuais.
(function(api){
  if(!api) return;
  let zone, active = false, busy = false, failed = false, scene, lastBlocks;
  const creatures = [];
  const stats = () => ({ ready: !!scene, active, failed, ...scene?.stats() });
  function stop() {
    scene?.dispose();
    scene = lastBlocks = null;
    creatures.length = 0;
  }
  function fail(err) {
    failed = true;
    console.warn('Cenário em modo compatível.',err);
    stop();
  }
  async function load(requested) {
    busy = true;
    try {
      const { createWorld } = await import('./world.js?v=105');
      if (zone!==requested) return;
      const instance = await createWorld(api,requested);
      if (zone===requested) scene = instance;
      else instance.dispose();
    } catch(err) { if(zone===requested)fail(err); }
    finally { busy = false; }
  }
  api.desert = {
    stats,
    get props(){return scene?.props??null},
    begin(enabled,blocks) {
      const next = enabled==='realms'?'realms':enabled==='citadel'?'citadel':enabled==='mine'?'mine':enabled==='frost'?'frost':enabled?'desert':null;
      if(next!==zone){stop();zone=next;failed=false}
      active = !!zone;
      creatures.length = 0;
      if(!active) {
        if(scene) stop();
        failed = false;
        return;
      }
      if(!scene && !busy && !failed) load(zone);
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

