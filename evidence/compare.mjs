import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=(dir,label)=>readFileSync(new URL('../'+dir+'/'+label+'.png',import.meta.url))
for(const dir of ['evidence','captures']){
 assert.deepEqual(read(dir,'before-current'),read(dir,'after-current'))
 assert.deepEqual(read(dir,'after-current'),read(dir,'after-race'))
 assert.notDeepEqual(read(dir,'before-race'),read(dir,'after-race'))
}
console.log('The selected board is unchanged after the first request resolves on the patched viewer.')
