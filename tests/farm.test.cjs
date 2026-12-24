const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, '../src/web', name+'.js'),'utf8');
let source=read('studio');
for (const name of ['observatory','farm','words','gallery','village'])
  source=source.replace('// '+name.toUpperCase(),()=>read(name));
new Function(source.replace('export default function','return function'));
const paths=new Function(read('farm')+';return farmPaths()')();
const doors=[[400,352],[1312,352],[368,720],[1272,736]];
for (const origin of [[824,520], ...doors]){
  for(const door of doors){
    const route=paths.route(...origin,...door);
    assert.deepEqual(route[0],origin);
    assert.deepEqual(route.at(-1),door);
    route.forEach(([x,y],i)=>{
      assert.ok(paths.valid(x,y));
      if(i)assert.ok(Math.hypot(x-route[i-1][0],y-route[i-1][1])<=12);
    });
  }
}
assert.ok(paths.route(824,520,1272,736).some(([x,y])=>x===816 && y>=752 && y<=808));
assert.ok(!paths.valid(830,680));
console.log('All doors connected, bridge traversable, waterfall blocked.');
