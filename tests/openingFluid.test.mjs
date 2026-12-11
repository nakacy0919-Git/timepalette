import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../src/components/opening/'+p,import.meta.url),'utf8');
test('opening camera interpolates one transform without intermediate stops',()=>{
 const css=read('openingFluid.css');
 const rule=css.match(/@keyframes tpFluidCamera\{([^\n]+)\}/)?.[1];
 assert.ok(rule);assert.equal((rule.match(/transform:/g)||[]).length,2);assert.ok(rule.startsWith('from{'));assert.ok(rule.includes('to{'));
 assert.doesNotMatch(css,/animation:[^;]*(?:steps\(|stroke-dashoffset)/);
 assert.ok(css.includes('.tp-opening:not(.tp-opening--exit)+div{visibility:hidden}'));
});
test('Earth uses one prepared canvas and no animation loop',()=>{
 const globe=read('CinematicGlobe.jsx'),opening=read('OpeningSplash.jsx');
 assert.ok(globe.includes('image.decode()'));assert.ok(globe.includes('paintEarth(canvas,image)'));assert.ok(globe.includes('deadline=performance.now()+850'));assert.doesNotMatch(globe,/requestAnimationFrame|setInterval/);
 assert.ok(opening.includes('MAX_IMAGE_WAIT=900'));assert.ok(opening.includes('OPENING_DURATION=6500'));assert.ok(opening.includes('finishOpening'));assert.ok(opening.includes('requestAnimationFrame'));
 assert.ok(read('openingFluid.css').includes('prefers-reduced-motion:reduce'));
});
