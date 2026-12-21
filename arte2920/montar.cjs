// Execute "node arte2920/montar.cjs" na cópia do repositório após editar os modelos.
const fs = require('node:fs');
const path = require('node:path');
const target = path.join(__dirname, '..', 'reinos2920.html');
const input = fs.readFileSync(target, 'utf8');
const start = '/*BEGIN_ACTORS_320*/', end = '/*END_ACTORS_320*/';
const left = input.indexOf(start) + start.length, right = input.indexOf(end);
if(left < start.length || right <= left) throw Error('Bloco de modelos não encontrado');
const sources = JSON.parse(input.slice(left, right));
if(Object.keys(sources).length !== 21) throw Error('Conjunto de modelos incompleto');
for(const file of Object.keys(sources)) {
  if(!/^(pets|montarias)\/[a-z_]+\.js$/.test(file)) throw Error(file);
  const source = fs.readFileSync(path.join(__dirname,file), 'utf8').replace(/\r\n/g,'\n');
  const id = (file.startsWith('pets/') ? 'pet_' : 'mount_') + path.basename(file,'.js');
  if(!source.startsWith('function '+id+'(') || /<\/script/i.test(source)) throw Error('Nome ou conteúdo inválido em '+file);
  new Function(source);
  sources[file] = source;
}
const output = input.slice(0,left) + JSON.stringify(sources,null,2) + input.slice(right);
if(process.argv.includes('--check')) {
  if(input !== output) throw Error('Os modelos do HTML estão desatualizados');
} else if(input !== output) fs.writeFileSync(target,output);
console.log('21 modelos conferidos');
