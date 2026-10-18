import fs from 'node:fs';
import vm from 'node:vm';
import {Vector3} from '../src/vendor/three.module.js';
import assert from 'node:assert/strict';
import {loadSampled,dispose,staticModel} from '../src/geometry.js';
import {createActuator} from '../src/actuator.js';
import {createLinear,linearState,LEAD} from '../src/linear.js';
import {createFlow} from '../src/flow.js';
import {groups} from '../src/topics.js';
import {transmission,TAU} from '../src/mechanism-math.mjs';
const root=new URL('../',import.meta.url);
globalThis.fetch=async url=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(new URL(url,root),'utf8'))});
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(new URL('data.js',root),'utf8'),ctx);const data=ctx.window.ATLAS;
assert.equal(data.topics.length,27);assert.equal(data.companies.length,153);assert.equal(new Set(groups.flatMap(g=>g.topics)).size,27);
for(const t of data.topics)assert(groups.some(g=>g.topics.includes(t.id)),t.id);
for(const l of data.links){assert(data.topics.some(t=>t.id===l.topic_id));assert(data.companies.some(c=>c.id===l.company_id));}
let objects=0,positions=0;
function valid(root){root.updateMatrixWorld(true);root.traverse(o=>{assert(o.matrixWorld.elements.every(Number.isFinite));const a=o.geometry?.attributes.position?.array;if(a){objects++;positions+=a.length;assert(a.every(Number.isFinite),o.name+' nonfinite vertices');const n=o.geometry.attributes.normal?.array;if(n)assert(n.every(Number.isFinite));}});}
const manifest=JSON.parse(fs.readFileSync(new URL('assets/3d/capture-manifest.json',root)));
for(const id of manifest.routes){const a=await loadSampled(id);assert.equal(a.unstableTracks,0,id+' unstable geometry topology');for(const t of [0,.13,.51,.97,1])for(const mode of [[0,0],[1,0],[0,1]]){a.update(t,...mode);valid(a.root);}assert(!a.bounds.isEmpty());const fit=a.boundsFor(0,1);assert([...fit.min.toArray(),...fit.max.toArray()].every(Number.isFinite));if(id==='perception.contact')assert(fit.getSize(new Vector3()).length()<150,'tactile view includes discarded placeholder');dispose(a.root);console.log('PASS',id);}
const source=JSON.parse(fs.readFileSync(new URL('assets/3d/body.json',root)));for(const d of Object.values(source.segments)){const a=staticModel(d);valid(a);dispose(a);}
for(const route of ['harmonic','planetary']){const a=createActuator(route);for(let n=0;n<=120;n++){const input=n*TAU/30,s=a.update(input,n%2,n%3===0?1:0);valid(a.root);if(route==='harmonic')assert(Math.abs(s.output+input/50)<1e-10);else assert(Math.abs((input-s.output)*18-s.output*54)<1e-10);}dispose(a.root);console.log('PASS',route);}
const linear=createLinear();for(let n=0;n<=120;n++){const phase=n*TAU/120,s=linear.update(phase,n%2,n%3===0?1:0);assert(Math.abs(s.stroke-s.angle/TAU*LEAD)<1e-8);valid(linear.root);}dispose(linear.root);
for(const topic of data.topics.filter(t=>t.id.startsWith('decision.')||t.id.startsWith('learning.')||['compute.external','control.generation'].includes(t.id))){const a=createFlow(topic);for(const t of [0,1,10]){a.update(t);valid(a.root);}dispose(a.root);console.log('PASS',topic.id);}
console.log(JSON.stringify({topics:data.topics.length,companies:data.companies.length,links:data.links.length,geometryChecks:objects,vertexComponentsChecked:positions}));
