import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {MASCOTS,mascotFor} from '../src/utils/journeyMascots.js';

test('Field Guide shares the approved 24 culture characters and their image assets',()=>{
 assert.equal(MASCOTS.length,24);
 assert.equal(new Set(MASCOTS.map(m=>m.id)).size,24);
 assert.ok(MASCOTS.some(m=>m.id==='globie'));
 assert.ok(MASCOTS.some(m=>m.id==='neparun'));
 assert.ok(MASCOTS.some(m=>m.id==='bolicchi'));
 assert.ok(!MASCOTS.some(m=>['panda','cat','rabbit','penguin','fox','bear','koala','lion'].includes(m.id)));
 for(const m of MASCOTS)assert.ok(existsSync(new URL('../public/mascots/'+m.id+'.webp',import.meta.url)),m.id);
 assert.equal(mascotFor('panda').id,'piratto');
 const source=readFileSync(new URL('../src/components/world-learning/AdventureFieldMap.jsx',import.meta.url),'utf8');
 assert.match(source,/journeyMascots\.js/);
 assert.match(source,/'globie'/);
 assert.doesNotMatch(source,/'panda'/);
});
