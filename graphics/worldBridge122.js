// O universo e os controles continuam pertencendo ao jogo. A cena recebe somente dados visuais.
(function(api){
  if(!api) return;
  let zone, active = false, busy = false, failed = false, scene, lastBlocks;
  const creatures = [];
  let open107=false,api106,previews=true;
  import('./bestiary.js?v=118').then(m=>api106=m).catch(()=>previews=false);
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
      const { createWorld } = await import('./world122.js?v=122').catch(err=>{console.warn('Magias em modo compatível',err);return import('./world119.js?v=119')});
      if (zone!==requested) return;
      const instance = await createWorld(api,requested);
      if (zone===requested) scene = instance;
      else instance.dispose();
    } catch(err) { if(zone===requested)fail(err); }
    finally { busy = false; }
  }
  api.desert = {
    get magic122(){return !!scene?.magic122},
    stats,
    get props(){return scene?.props??null},
    begin(enabled,blocks) {
      const next = enabled==='realms'?'realms':enabled==='citadel'?'citadel':enabled==='mine'?'mine':enabled==='frost'?'frost':enabled?'desert':null;
      if(next!==zone){stop();zone=next;failed=false}
      open107=true; active = !!zone; scene?.actors.reset();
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
    get party107(){return api106?.party107},
    live107(){return open107&&active?scene?.actors:null},
    actor(r){return !!(active&&scene?.actors.request(r))},
    preview(out,r,t){if(previews&&api106)try{return api106.display(out,r,t)}catch{previews=false}},
    agent(id,m,flash,wing,phase) {
      if(!active || !scene?.supports(id)) return false;
      creatures.push({id,m,flash,wing,phase});
      return true;
    },
    render(frame) {open107=false;
      if(!active || !scene) return;
      try { return scene.draw(frame,creatures); }
      catch(err) { fail(err); }
    }
  };
})(window.AmbarGraphics);

