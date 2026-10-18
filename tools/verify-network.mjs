import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {companyNetwork as n} from '../src/company-network-data.js';
import {groups,presentationFor} from '../src/topics.js';
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(new URL('../data.js',import.meta.url),'utf8'),ctx);
const a=ctx.window.ATLAS,ids=new Set(a.companies.map(c=>c.id)),topics=new Set(a.topics.map(t=>t.id));
assert.equal(ids.size,153);assert.equal(topics.size,27);assert.equal(groups.length,8);
assert.deepEqual(n,JSON.parse(fs.readFileSync(new URL('../content/data/company-network.json',import.meta.url))));
assert.equal(n.humanoidCompanyIds.length,29);assert.equal(n.topicLinks.length,339);assert.equal(n.relations.length,20);
assert.equal(n.companies.filter(c=>c.listed).length,43);assert.equal(n.companies.filter(c=>c.listingType==='listed-parent').length,13);
assert.equal(new Set(groups.flatMap(g=>g.topics)).size,27);
for(const c of n.companies){assert(ids.has(c.id));assert(c.topics.length);for(const t of c.topics)assert(topics.has(t));assert.deepEqual([...c.topics].sort(),Array.from(a.companies.find(x=>x.id===c.id).topics).sort());if(c.listingType==='listed-parent'){assert(!c.listed);assert(c.listingLabel.includes('母公司'));}}
for(const r of n.relations){assert(ids.has(r.source)&&ids.has(r.target));assert(r.source!==r.target);assert(r.sourceUrls.length);r.sourceUrls.forEach(u=>assert(/^https:\/\//.test(u)));}
for(const l of n.topicLinks)assert(a.links.some(x=>x.topic_id===l.topicId&&x.company_id===l.companyId));
assert(!n.topicLinks.some(l=>l.topicId==='body.fixed'));
assert.equal(n.companies.find(c=>c.id==='bmw').primaryGroup,'ecosystem');assert.equal(n.companies.find(c=>c.id==='catl').primaryGroup,'energy');
assert.equal(n.companies.find(c=>c.id==='paxini').primaryGroup,'hand');assert(n.humanoidCompanyIds.includes('paxini'));assert(!n.humanoidCompanyIds.includes('sanmina'));
for(const [id,type] of [['actuation.rotary','mechanical'],['body.fixed','mobility'],['perception.contact','sensing'],['control.execution','control'],['decision.prediction','control'],['learning.validation','training'],['compute.edge','computing'],['power.supply','energy']])assert.equal(presentationFor(id),type);
const logoContext={window:{}};vm.runInNewContext(fs.readFileSync(new URL('../logos.js',import.meta.url),'utf8'),logoContext);for(const path of Object.values(logoContext.window.LOGOS))assert(fs.existsSync(new URL('../'+path,import.meta.url)),path);
const ui=fs.readFileSync(new URL('../src/app-ui.js',import.meta.url),'utf8');assert(!/通用原理模型|不对应某一家|未核验|待核|免责声明|边界说明/.test(ui));
console.log('PASS: 8 technical groups; 27 topics; 153 companies; 339 technical links; 20 source-backed relations; 29 humanoid companies; 56 listed-related entries; '+Object.keys(logoContext.window.LOGOS).length+' logos.');
