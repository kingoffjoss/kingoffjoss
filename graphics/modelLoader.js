import {GLTFLoader, TextureLoader, SRGBColorSpace, RepeatWrapping, MeshStandardMaterial, Vector2, DoubleSide} from './three-runtime.js';
const gltf = new GLTFLoader(), images = new TextureLoader();
function path(name) {
  return new URL('../assets/'+name,import.meta.url).href;
}
async function loadModel(name){
  const {scene}=await gltf.loadAsync(path('models/'+name+'.glb'));
  scene.traverse(child=>{
    if(!child.isMesh) return;
    child.castShadow=child.receiveShadow=true;
    const m=child.material;
    m.metalness=Math.min(.47,m.metalness);
    if(child.name.includes('wing') && !m.emissive.getHex()) {
      m.metalness=.08;
      m.transparent=true; m.opacity=.74; m.depthWrite=false;
      m.emissive.copy(m.color); m.emissiveIntensity=.26;
    }
  });
  return scene;
}
export async function loadAssets(){
  const names=['rocha','vespa','besouro'];
  const models={};
  const maps={};
  const tasks=names.map(async name=>{models[name]=await loadModel(name)});
  for(const prefix of ['','rocha_']) for(const key of ['Diffuse','nor_gl','Rough']){
    const id=prefix+key;
    tasks.push(images.loadAsync(path('textures/'+id+'.jpg')).then(texture=>{
      texture.wrapS=texture.wrapT=RepeatWrapping;
      if(key==='Diffuse')texture.colorSpace=SRGBColorSpace;
      texture.anisotropy=4;
      maps[id]=texture;
    }));
  }
  const results=await Promise.allSettled(tasks);
  const missing=results.filter(r=>r.status==='rejected').length;
  if(missing)console.warn('Deserto com recursos de reserva:',missing);
  function surface(stone){
    const p=stone?'rocha_':'';
    return new MeshStandardMaterial({
      color:stone?0xe7aa83:0xfff2d8,
      map:maps[p+'Diffuse']??null,roughnessMap:maps[p+'Rough']??null,
      normalMap:maps[p+'nor_gl']??null,normalScale:new Vector2(1.25,1.25),
      roughness:stone?.94:.85,metalness:stone?.015:.05,side:DoubleSide
    });
  }
  return {models,maps,missing,surface};
}
