import assert from 'node:assert/strict';
import * as R from './robot.mjs';

let cases = 0;
function check(q, o) {
  const items = R.posedItems(q, {curl:[.35,.35,.35,.35,.35],handMode:'hand.tendon',...o});
  assert(items.length);
  for (const item of items) {
    assert(!/NaN|Infinity/.test(item.svg), `${item.id}: invalid SVG`);
    assert((item.A || [item.dx,item.dy]).every(Number.isFinite));
    const actual = R.__cache().get(item.ver);
    assert(actual, `${item.id}: version is not a built geometry key`);
    assert.equal(actual.items[Number(item.id.split(':')[1])].svg, item.svg,
      `${item.id}: DOM cache version does not identify the geometry it displays`);
  }
  cases++;
}
for (const mode of ['hand.tendon','hand.linkage','hand.geared','hand.gripper']) {
  for (const t of [0,.35,1]) check(R.restPose(), {handMode:mode,curl:[t,t,t,t,t],grip:t,mod:mode==='hand.gripper'?{gripR:{op:1}}:{}});
}
const q = {...R.restPose(),'hipR.f':.83,knR:-1.59,'hipL.f':.83,knL:-1.59};
check(q, {lazy:true});
check({...q,'hipR.f':.85}, {lazy:true});
await new Promise(r=>setTimeout(r,250));
check({...q,'hipR.f':.85}, {lazy:true});
console.log(JSON.stringify({geometryCases:cases,invalidCoordinates:0,cacheIdentityFailures:0}));
