import {groups as techGroups} from './topics.js';
const groups=[...techGroups,{id:'ecosystem',name:'应用与制造',color:'#9d8a70',topics:['learning.deployment']}];
const NS='http://www.w3.org/2000/svg';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const priority=['nvidia','tesla-optimus','ubtech','unitree','figure-ai','agibot','sanhua','tuopu','leaderdrive','paxini','world-labs','physical-intelligence','one-x','orbbec','hesai','catl','qualcomm','google-deepmind','limx-dynamics'];
export const relationColors={ecosystem:'#71899b',cooperation:'#627c68','model-testing':'#8877a4',application:'#a97e4d',deployment:'#3f8775',integration:'#638da1','model-license':'#9a7194',marketplace:'#9b8c58',investment:'#af7852','development-supply':'#a85e53'};
const companyGroup=c=>c.groupId||c.primaryGroup||'intelligence';
const topicGroups=c=>groups.filter(g=>g.id==='system'?(c.humanoid===true||companyGroup(c)==='system'):(g.id===companyGroup(c)||(g.id!=='ecosystem'&&(c.topics||[]).some(t=>g.topics.includes(t)))));
function shortName(name,width){let result='',units=0;for(const ch of name){units+=/[^\x00-\xff]/.test(ch)?2:1;if(units>Math.max(5,(width-8)/5.8))return result+'…';result+=ch;}return result;}

// Weighted partitions use the entire dataset. Filtering never moves a node.
function partition(items,box,result){
 if(items.length===1){result.set(items[0].id,box);return;}
 const total=items.reduce((sum,x)=>sum+x.weight,0);let sum=0,split=1,best=Infinity;
 for(let i=1;i<items.length;i++){sum+=items[i-1].weight;const difference=Math.abs(total/2-sum);if(difference<best){best=difference;split=i;}}
 const fraction=items.slice(0,split).reduce((s,x)=>s+x.weight,0)/total,gap=20;
 if(box.w>=box.h){const w=(box.w-gap)*fraction;partition(items.slice(0,split),{...box,w},result);partition(items.slice(split),{...box,x:box.x+w+gap,w:box.w-w-gap},result);}
 else{const h=(box.h-gap)*fraction;partition(items.slice(0,split),{...box,h},result);partition(items.slice(split),{...box,y:box.y+h+gap,h:box.h-h-gap},result);}
}

export class CompanyGraph{
 constructor(host,{companies,relations,onCompany,onGroup,onRelation}){
  Object.assign(this,{host,companies,relations,onCompany,onGroup,onRelation,selection:null,visibleIds:null,focusTopics:[],scale:1,pan:{x:0,y:0},showRelations:true,showTechnology:true});
  this.points=new Map();this.centers=new Map();this.layout();
  host.innerHTML='<svg class="company-network" viewBox="0 0 1230 960" aria-label="机器人产业公司关系图" style="touch-action:none"><defs><filter id="node-shadow"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#3b4935" flood-opacity=".08"/></filter><marker id="network-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7" fill="context-stroke"/></marker></defs><g class="graph-world"></g></svg>';
  this.svg=host.querySelector('svg');this.world=host.querySelector('.graph-world');
  this.svg.addEventListener('click',e=>{if(e.detail&&performance.now()<(this.suppressClickUntil||0))return;const c=e.target.closest('[data-network-company]'),g=e.target.closest('[data-network-group]'),r=e.target.closest('[data-network-relation]');if(c)this.onCompany?.(c.dataset.networkCompany);else if(g)this.onGroup?.(g.dataset.networkGroup);else if(r)this.onRelation?.(r.dataset.networkRelation);});
  this.svg.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const n=e.target.closest('[role=button]');if(n){e.preventDefault();n.dispatchEvent(new MouseEvent('click',{bubbles:true}));}}});
  // Reveal only the edge under the pointer/focus, avoiding repeated labels at a hub.
  const edgeLabel=(event,show)=>{const edge=event.target.closest('[data-network-relation]');if(!edge||(!show&&edge.contains(event.relatedTarget)))return;const label=edge.querySelector('.relation-label');if(label)label.style.opacity=show?'1':'0';};
  this.svg.addEventListener('pointerover',e=>edgeLabel(e,true));this.svg.addEventListener('pointerout',e=>edgeLabel(e,false));this.svg.addEventListener('focusin',e=>edgeLabel(e,true));this.svg.addEventListener('focusout',e=>edgeLabel(e,false));
  this.svg.addEventListener('pointerdown',e=>{if(e.button!==0||this.down)return;this.down={id:e.pointerId,x:e.clientX,y:e.clientY,pan:{...this.pan}};this.dragged=false;});
  this.svg.addEventListener('pointermove',e=>{
   if(!this.down||this.down.id!==e.pointerId)return;const dx=e.clientX-this.down.x,dy=e.clientY-this.down.y;
   if(!this.dragged&&Math.hypot(dx,dy)>5){this.dragged=true;this.svg.setPointerCapture(e.pointerId);this.svg.style.cursor='grabbing';}
   if(this.dragged){const matrix=this.svg.getScreenCTM();if(!matrix)return;const inverse=matrix.inverse(),origin=new DOMPoint(0,0).matrixTransform(inverse),delta=new DOMPoint(dx,dy).matrixTransform(inverse);this.pan={x:this.down.pan.x+delta.x-origin.x,y:this.down.pan.y+delta.y-origin.y};this.transform();}
  });
  const end=e=>{if(!this.down||this.down.id!==e.pointerId)return;if(this.dragged)this.suppressClickUntil=performance.now()+350;this.down=null;this.svg.style.cursor='';if(this.svg.hasPointerCapture(e.pointerId))this.svg.releasePointerCapture(e.pointerId);};
  this.svg.addEventListener('pointerup',end);this.svg.addEventListener('pointercancel',end);this.svg.addEventListener('pointerleave',e=>{if(this.down&&!this.dragged)end(e);});
  this.svg.addEventListener('lostpointercapture',()=>{this.down=null;this.svg.style.cursor='';});
  this.svg.addEventListener('wheel',e=>{e.preventDefault();this.zoom(e.deltaY<0?1.15:1/1.15);},{passive:false});this.render();
 }
 layout(){
  const lists=new Map(groups.map(g=>[g.id,this.companies.filter(c=>companyGroup(c)===g.id).sort((a,b)=>{const ai=priority.indexOf(a.id),bi=priority.indexOf(b.id);return (ai<0?1000:ai)-(bi<0?1000:bi)||a.name.localeCompare(b.name,'zh');})]));
  const boxes=new Map();partition(groups.map(g=>({id:g.id,weight:lists.get(g.id).length+7})).sort((a,b)=>b.weight-a.weight),{x:28,y:22,w:1174,h:908},boxes);
  for(const g of groups){const box=boxes.get(g.id),list=lists.get(g.id);this.centers.set(g.id,[box.x+box.w/2,box.y+23]);if(!list.length)continue;
   const area={x:box.x+7,y:box.y+64,w:box.w-14,h:Math.max(50,box.h-82)};let cols=1,score=-Infinity;
   for(let candidate=1;candidate<=list.length;candidate++){const rows=Math.ceil(list.length/candidate),value=Math.min(area.w/candidate/65,area.h/rows/67);if(value>score){score=value;cols=candidate;}}
   const rows=Math.ceil(list.length/cols),dx=area.w/cols,dy=area.h/rows;
   list.forEach((c,i)=>{const row=Math.floor(i/cols),rowCount=Math.min(cols,list.length-row*cols),offset=(cols-rowCount)*dx/2;this.points.set(c.id,{x:area.x+dx*(i%cols+.5)+offset,y:area.y+dy*(row+.5)-7,labelWidth:Math.max(42,dx-7),c});});
  }
 }
 setState({selected,visibleIds,topicIds,groupId}={}){
  const previousKey=this.filterKey,hadDetailLayout=!!this.filteredPoints;this.selection=selected||null;this.visibleIds=visibleIds?new Set(visibleIds):null;this.focusTopics=topicIds||[];this.groupId=groupId||null;
  this.filterKey=this.visibleIds?[...this.visibleIds].sort().join('|')+'::'+this.groupId+'::'+this.focusTopics.join('|'):null;
  this.filteredPoints=null;this.filteredCenters=null;
  if(this.visibleIds&&this.visibleIds.size<=20&&!this.selection){
   // A temporary detail layout keeps distant global hubs from defeating the fit.
   // The overview coordinates in points/centers remain untouched.
   const shown=[...this.points.values()].filter(p=>this.visibleIds.has(p.c.id)),cols=Math.min(5,Math.max(1,Math.ceil(Math.sqrt(shown.length*1.4))));
   this.filteredPoints=new Map(shown.map((p,i)=>{const row=Math.floor(i/cols),rowCount=Math.min(cols,shown.length-row*cols);return [p.c.id,{...p,x:615+(i%cols-(rowCount-1)/2)*130,y:470+row*95,labelWidth:120}];}));
   const hubs=this.displayedGroups(),hubCols=Math.min(5,hubs.length);this.filteredCenters=new Map(hubs.map((g,i)=>{const row=Math.floor(i/hubCols),rowCount=Math.min(hubCols,hubs.length-row*hubCols);return [g.id,[615+(i%hubCols-(rowCount-1)/2)*180,280+row*90]];}));
  }
  if(previousKey!==this.filterKey||hadDetailLayout!==!!this.filteredPoints){this.scale=1;this.pan={x:0,y:0};if(this.filteredPoints)this.fitFiltered();}
  this.render();
 }
 groupCount(g){return this.companies.filter(c=>(!this.visibleIds||this.visibleIds.has(c.id))&&topicGroups(c).some(link=>link.id===g.id)).length;}
 displayedGroups(){return groups.filter(g=>!this.visibleIds||this.groupCount(g)>0||g.id===this.groupId);}
 drawPoint(p){return this.filteredPoints?.get(p.c.id)||p;}
 centerFor(id){return this.filteredCenters?.get(id)||this.centers.get(id);}
 fitFiltered(){
  const bounds=[];for(const original of this.points.values())if(this.visibleIds.has(original.c.id)){const p=this.drawPoint(original);bounds.push([p.x-Math.max(40,p.labelWidth/2),p.y-28,p.x+Math.max(40,p.labelWidth/2),p.y+43]);}
  for(const g of this.displayedGroups()){const [x,y]=this.centerFor(g.id);bounds.push([x-68,y-25,x+68,y+25]);}
  if(!bounds.length)return;const left=Math.min(...bounds.map(b=>b[0])),top=Math.min(...bounds.map(b=>b[1])),right=Math.max(...bounds.map(b=>b[2])),bottom=Math.max(...bounds.map(b=>b[3]));
  this.scale=Math.min(3,Math.max(.65,Math.min(1050/Math.max(160,right-left),780/Math.max(140,bottom-top))));this.pan={x:(615-(left+right)/2)*this.scale,y:(480-(top+bottom)/2)*this.scale};
 }
 relatedIds(){const ids=new Set();if(this.selection){ids.add(this.selection);for(const r of this.relations)if(r.source===this.selection||r.target===this.selection){ids.add(r.source);ids.add(r.target);}}return ids;}
 render(){
  const neighbors=this.relatedIds(),selected=this.companies.find(c=>c.id===this.selection),activeTopics=new Set(this.focusTopics.length?this.focusTopics:selected?.topics||[]),selectedGroups=new Set(selected?topicGroups(selected).map(g=>g.id):[]);
  const visible=c=>!this.visibleIds||this.visibleIds.has(c.id),relevant=c=>(!selected&&!activeTopics.size&&!this.groupId)||neighbors.has(c.id)||(c.topics||[]).some(t=>activeTopics.has(t))||companyGroup(c)===this.groupId;
  let hubs='';for(const g of this.displayedGroups()){const [x,y]=this.centerFor(g.id),count=this.groupCount(g);hubs+=`<g class="network-hub ${this.groupId===g.id||selectedGroups.has(g.id)?'active':''}" data-network-group="${g.id}" role="button" tabindex="0" aria-label="${esc(g.name)} ${count} 家"><rect x="${x-62}" y="${y-20}" width="124" height="40" rx="20" fill="${g.color}"/><text x="${x}" y="${y-1}" text-anchor="middle">${esc(g.name)}</text><text class="hub-count" x="${x}" y="${y+13}" text-anchor="middle">${count} 家</text></g>`;}
  let technology='';for(const p of [...this.points.values()].map(p=>this.drawPoint(p))){if(!visible(p.c))continue;const active=p.c.id===this.selection,links=(active||this.filteredPoints)?topicGroups(p.c):topicGroups(p.c).filter(g=>g.id===companyGroup(p.c)||(this.visibleIds&&g.id===this.groupId));for(const g of links){const [x,y]=this.centerFor(g.id);technology+=`<path class="technical-link ${relevant(p.c)?'related':''} ${active?'selected-technical-link':''}" d="M${x},${y} Q${p.x},${y} ${p.x},${p.y}" fill="none" stroke="${g.color}" style="stroke:${g.color};${active||this.visibleIds?'opacity:.85;stroke-width:2.2;':''}" vector-effect="non-scaling-stroke"><title>${esc(p.c.name+' · '+g.name)}</title></path>`;}}
  let direct='';for(const r of this.relations){const originalA=this.points.get(r.source),originalB=this.points.get(r.target),a=originalA&&this.drawPoint(originalA),b=originalB&&this.drawPoint(originalB);if(!a||!b||!visible(a.c)||!visible(b.c))continue;const active=r.source===this.selection||r.target===this.selection,color=relationColors[r.type]||'#8b8174',dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy)||1,ax=a.x+dx/length*24,ay=a.y+dy/length*24,bx=b.x-dx/length*24,by=b.y-dy/length*24,bend=Math.min(52,length*.13),mx=(ax+bx)/2-dy/length*bend,my=(ay+by)/2+dx/length*bend,path=`M${ax},${ay} Q${mx},${my} ${bx},${by}`,labelX=(ax+2*mx+bx)/4,labelY=(ay+2*my+by)/4;
   direct+=`<g class="relationship ${active?'active':''}" data-relation-type="${esc(r.type)}" data-network-relation="${esc(r.id)}" role="button" tabindex="0" style="--relation-color:${color};color:${color}" aria-label="${esc(a.c.name+'与'+b.c.name+'：'+r.label)}"><path d="${path}" fill="none" style="stroke:${color};stroke-width:${active?2.4:1.2};opacity:${active?.95:.32}" vector-effect="non-scaling-stroke" marker-end="url(#network-arrow)"/><path class="edge-hit" d="${path}" fill="none" style="stroke:transparent;stroke-width:14;pointer-events:stroke"/><title>${esc(a.c.name+' → '+b.c.name+' · '+r.label)}</title>${`<text class="relation-label" x="${labelX}" y="${labelY-5}" text-anchor="middle" style="opacity:0;fill:${color};font-size:11px;paint-order:stroke;stroke:#f8f8f3;stroke-width:4;stroke-linejoin:round;pointer-events:none">${esc(r.label)}</text>`}</g>`;
  }
  let nodes='';const ordered=[...this.points.values()].map(p=>this.drawPoint(p)).sort((a,b)=>Number(neighbors.has(a.c.id))-Number(neighbors.has(b.c.id))||Number(a.c.id===this.selection)-Number(b.c.id===this.selection));
  for(const p of ordered){const c=p.c;if(!visible(c))continue;const active=c.id===this.selection,neighbor=neighbors.has(c.id),dim=!relevant(c),showName=active||neighbor||priority.includes(c.id)||(this.visibleIds&&this.visibleIds.size<40)||this.scale>1.55,logo=window.LOGOS?.[c.id],color=groups.find(g=>g.id===companyGroup(c)).color;
   nodes+=`<g class="company-node ${active?'selected':''} ${neighbor?'neighbor':''} ${dim?'dim':''}" transform="translate(${p.x},${p.y})" data-network-company="${esc(c.id)}" role="button" tabindex="0" aria-label="${esc(c.name)} 查看公司关系" style="${dim?'opacity:.22;':neighbor?'opacity:1;':''}"><title>${esc(c.name+' · '+(c.one||c.capabilityLabels?.join('；')||''))}</title><circle class="node-halo" r="${active?25:23}" stroke="${color}" fill="none" style="${neighbor?'opacity:1;stroke-width:2;':''}"/><rect class="node-card" x="-18" y="-18" width="36" height="36" rx="9" style="${active?'stroke:'+color+';stroke-width:2;':''}"/>${logo?`<image href="${esc(logo)}" x="-13" y="-13" width="26" height="26" preserveAspectRatio="xMidYMid meet" data-logo-for="${esc(c.id)}"/>`:`<text class="node-initial" x="0" y="5" text-anchor="middle">${esc(c.name.slice(0,1))}</text>`}${c.ticker?'<circle class="listed-dot" cx="15" cy="-15" r="4"/>':''}${showName?`<text class="node-name" y="32" text-anchor="middle" style="font-size:11px;paint-order:stroke;stroke:#f8f8f3;stroke-width:3;stroke-linejoin:round">${esc(shortName(c.name,p.labelWidth))}</text>`:''}</g>`;
  }
  this.world.innerHTML=`<g class="technology-edges ${this.showTechnology?'':'off'}">${technology}</g><g class="direct-edges ${this.showRelations?'':'off'}">${direct}</g>${hubs}<g>${nodes}</g>`;
  for(const img of this.world.querySelectorAll('image[data-logo-for]'))img.addEventListener('error',()=>{const c=this.points.get(img.dataset.logoFor)?.c;if(!c)return;const initial=document.createElementNS(NS,'text');initial.setAttribute('class','node-initial');initial.setAttribute('x','0');initial.setAttribute('y','5');initial.setAttribute('text-anchor','middle');initial.textContent=c.name.slice(0,1);img.replaceWith(initial);},{once:true});
  this.transform();
 }
 transform(){this.world.setAttribute('transform',`translate(${615+this.pan.x},${480+this.pan.y}) scale(${this.scale}) translate(-615,-480)`);}
 zoom(factor){const names=this.scale>1.55,labels=this.scale>1.8;this.scale=Math.min(3.5,Math.max(.65,this.scale*factor));if(names!==(this.scale>1.55)||labels!==(this.scale>1.8))this.render();else this.transform();}
 reset(){this.scale=1;this.pan={x:0,y:0};this.render();}
 focus(){const p=this.points.get(this.selection);if(!p)return;this.scale=1.8;this.pan={x:(615-p.x)*this.scale,y:(480-p.y)*this.scale};this.render();}
}
