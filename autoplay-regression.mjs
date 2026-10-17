// Development check: import('./autoplay-regression.mjs').then(m => m.runAutoplayChecks())
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
async function settled(a) {
  const until = performance.now()+7000;
  while (a.busy()) { if (performance.now()>until) throw new Error('Navigation did not settle'); await wait(40); }
}
export async function runAutoplayChecks() {
  const a=window.atlas, rows=[];
  if (a.S.paused) a.togglePlayback();
  for (const topic of ['hand.tendon','hand.linkage','hand.geared','hand.gripper','actuation.rotary','actuation.linear','body.wheel_leg','body.fixed','body.biped']) {
    a.pick(topic); await settled(a); await wait(100);
    const before=a.S.demoTime; await wait(400);
    const invalid=document.querySelectorAll('[d*=NaN],[transform*=NaN]').length;
    const outOfRange=Object.entries(a.S.q).some(([k,v])=>!Number.isFinite(v)||v<a.RB.DOF[k][0]-1e-6||v>a.RB.DOF[k][1]+1e-6);
    rows.push({topic,plays:a.S.demoTime>before,invalid,outOfRange});
  }
  a.togglePlayback(); const time=a.S.demoTime, q=JSON.stringify(a.S.q);
  const art=document.querySelector('#art');
  for (const [type,x,y] of [['pointerdown',300,300],['pointermove',500,150],['pointerup',500,150]]) art.dispatchEvent(new PointerEvent(type,{bubbles:true,clientX:x,clientY:y}));
  await wait(250);
  const pauseAndNoDrag=a.S.demoTime===time&&JSON.stringify(a.S.q)===q&&!('dragBy' in a)&&!document.querySelector('.slider');
  a.pick('body.integration');await settled(a);
  a.openCompany('figure-ai');
  const systemIsStatic=a.S.view==='system'&&Object.values(a.S.w).every(v=>v===0)&&!('integ' in a.S.w);
  const allMapped=a.A.companies.every(c=>c.topics.every(t=>a.DET.some(d=>d.topics.includes(t))));
  const fourForms=a.DET.find(d=>d.id==='body').topics.join(',')==='body.biped,body.wheeled,body.wheel_leg,body.fixed';
  a.closePop();a.go('over');if(a.S.paused)a.togglePlayback();
  const passed=rows.every(r=>r.plays&&!r.invalid&&!r.outOfRange)&&pauseAndNoDrag&&systemIsStatic&&allMapped&&fourForms;
  return {passed,rows,pauseAndNoDrag,systemIsStatic,allMapped,fourForms};
}
