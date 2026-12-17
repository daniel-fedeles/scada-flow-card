/* SCADA Flow Card — standalone Home Assistant Lovelace resource */
const TYPES = {
  solar: ["Panouri", "#4169e1", "M4 5h16l3 13H1z M3 11h18 M9 5l-1 13 M15 5l1 13 M8 21h8"],
  grid: ["Rețea", "#ff7066", "M12 2L5 22 M12 2l7 20 M7 16h10 M8 11h8 M4 8h16 M9 5h6"],
  battery: ["Stocare", "#a6ff37", "M2 7h18v10H2z M20 10h3v4h-3 M6 10v4 M10 10v4 M14 10v4"],
  inverter: ["Invertor", "#64f3ff", "M2 5h20v14H2z M4 13h3l3-6 4 10 3-6h3"],
  home: ["Locuință", "#ffb52e", "M2 11L12 3l10 8 M5 10v11h14V10 M10 21v-7h4v7"],
  car: ["Mașină", "#39ff77", "M2 14l3-2 3-6h9l4 6 2 2v4h-3 M5 18H2v-4h21 M8 18h8 M9 12l1-5 M17 12l-2-5 M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M20 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0"],
  outlet: ["Priză", "#39ff77", "M8 2v6 M16 2v6 M5 8h14v4a7 7 0 0 1-14 0z M12 19v4"],
  appliance: ["Electrocasnic", "#ffb52e", "M4 2h16v20H4z M4 7h16 M17 4h1 M12 10a5 5 0 1 0 0 10 5 5 0 0 0 0-10"],
  camera: ["Cameră", "#64f3ff", "M2 6h14v12H2z M16 10l6-4v12l-6-4z"],
  gate: ["Poartă", "#64f3ff", "M2 3v19 M22 3v19 M4 7h16v12H4z M8 7v12 M12 7v12 M16 7v12"],
  ac: ["AC", "#ffb52e", "M2 5h20v7H2z M5 10h14 M6 15v4 M12 15v6 M18 15v4"],
  washer: ["Rufe", "#ffb52e", "M3 2h18v20H3z M3 7h18 M12 10a5 5 0 1 0 0 10 5 5 0 0 0 0-10"],
  dryer: ["Uscător", "#ffb52e", "M3 2h18v20H3z M3 7h18 M12 10a5 5 0 1 0 0 10 5 5 0 0 0 0-10 M9 17l2-4 M13 17l2-4"],
  oven: ["Cuptor", "#ffb52e", "M2 3h20v18H2z M2 8h20 M5 11h14v7H5z M5 5h2 M11 5h2 M17 5h2"],
  dishwasher: ["Vase", "#ffb52e", "M3 2h18v20H3z M3 7h18 M6 18h12 M7 16l2-6 M11 16l2-6 M15 16l2-6"],
  coffee: ["Cafea", "#ffb52e", "M5 2h14v4H5z M7 6v10 M17 6v10 M3 21h18 M8 12h8v4a4 4 0 0 1-8 0z M16 13h3v3h-3"],
  generic: ["Element", "#64f3ff", "M12 2l10 10-10 10L2 12z"]
};
const NS = "http://www.w3.org/2000/svg";
const clamp = (x, a, b) => Math.min(b, Math.max(a, Number(x) || 0));
const safeColor = c => /^#[0-9a-f]{6}$/i.test(c || "") ? c : "#64f3ff";
const uid = () => "n" + Math.random().toString(36).slice(2, 10);
const svg = (tag, attrs = {}) => {
  const e = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([k,v]) => e.setAttribute(k, String(v)));
  return e;
};
const html = (tag, text, parent) => {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (parent) parent.append(e);
  return e;
};
const copy = obj => JSON.parse(JSON.stringify(obj));
const entityOK = id => /^[a-z0-9_]+\.[a-z0-9_]+$/.test(id || "");
const usable = state => state && !["unknown","unavailable",""].includes(state.state);
const emit = (el, name, detail) => el.dispatchEvent(new CustomEvent(name,{detail,bubbles:true,composed:true}));
const defaultNode = (type, x, y) => ({
  id:uid(), type, label:TYPES[type][0], entity:"", x, y, w:150, h:90
});
function starter() {
  const specs = [
    ["solar",10,15,140,100,"MPPT 1"],["solar",165,15,140,100,"MPPT 2"],
    ["grid",320,15,140,100,"Rețea"],["battery",475,15,270,100,"Stocare"],
    ["inverter",320,170,140,100,"SH6.0RS"],["home",320,320,140,100,"Locuință"],
    ["outlet",165,320,140,100,"Priză EV"],["car",10,320,140,100,"Mașină"],
    ...["ac","washer","dryer","oven","dishwasher","coffee"].map((t,i)=>[t,10+i*123,470,112,90,TYPES[t][0]]),
    ...[15,195,375,555].map((y,i)=>["camera",780,y,325,170,"Cameră "+(i+1)]),
    ["gate",10,605,735,130,"Poartă"]
  ];
  const nodes=specs.map(([type,x,y,w,h,label])=>({...defaultNode(type,x,y),w,h,label}));
  const pairs=[[0,4],[1,4],[2,4],[3,4],[4,5],[5,6],[6,7],...[8,9,10,11,12,13,14,15,16,17,18].map(i=>[5,i])];
  const edges=pairs.map(([a,b])=>({id:uid(),from:nodes[a].id,to:nodes[b].id,entity:"",threshold:0,reverse:false}));
  return {type:"custom:scada-flow-card",title:"SCADA Home",width:1120,height:750,fit:true,nodes,edges};
}
function normalize(c) {
  const width=clamp(c.width || 920,400,2400), height=clamp(c.height || 710,300,1800);
  const seen=new Set();
  const nodes=(Array.isArray(c.nodes)?c.nodes:[]).slice(0,100).filter(n => n && typeof n.id==="string" && !seen.has(n.id) && seen.add(n.id)).map(n => {
    const type=TYPES[n.type]?n.type:"generic";
    const w=clamp(n.w || 150,70,width), h=clamp(n.h || 90,55,height);
    return {...n,type,w,h,x:clamp(n.x,0,width-w),y:clamp(n.y,0,height-h)};
  });
  const ids=new Set(nodes.map(n=>n.id));
  const edges=(Array.isArray(c.edges)?c.edges:[]).slice(0,200).filter(e=>e && ids.has(e.from) && ids.has(e.to) && e.from!==e.to);
  return {...c,width,height,nodes,edges};
}
function route(a,b) {
  const ax=a.x+a.w/2, ay=a.y+a.h/2, bx=b.x+b.w/2, by=b.y+b.h/2;
  if (Math.abs(bx-ax)>Math.abs(by-ay)) {
    const x1=bx>ax?a.x+a.w:a.x, x2=bx>ax?b.x:b.x+b.w, mid=(x1+x2)/2;
    return `M${x1} ${ay} H${mid} V${by} H${x2}`;
  }
  const y1=by>ay?a.y+a.h:a.y, y2=by>ay?b.y:b.y+b.h, mid=(y1+y2)/2;
  return `M${ax} ${y1} V${mid} H${bx} V${y2}`;
}
function flowState(edge, states) {
  if (!entityOK(edge.entity)) return 0;
  const state=states?.[edge.entity];
  if (!usable(state)) return 0;
  if (state.state==="on") return 1;
  const value=Number(state.state);
  if (!Number.isFinite(value)) return 0;
  const threshold=Math.max(0,Number(edge.threshold)||0);
  return Math.abs(value)>threshold ? (value<0?-1:1) : 0;
}
const css = `
:host{display:block;color:#d4edf7;--cyan:#64f3ff}
ha-card{overflow:hidden;padding:14px;box-sizing:border-box;background:radial-gradient(ellipse at top,#163247,#071320 70%);border:1px solid #28546a;color:inherit}
h2{font:600 1.05rem system-ui;letter-spacing:.06em;color:var(--cyan);margin:0 0 10px}
.canvas{display:block;width:100%;height:auto;border-radius:12px;background:#081621}
.node rect.frame{fill:#0b2232;stroke:var(--node-color);stroke-width:1.6;filter:drop-shadow(0 0 3px var(--node-color))}
.node .icon{fill:none;stroke:var(--node-color);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.node text{font:600 14px system-ui;fill:#d0eef7;text-anchor:middle}
.node .value{font-weight:700;fill:var(--node-color)}
.node[role=button],:host([editing]) .node{cursor:pointer}
.node:focus-visible .frame,.node:hover .frame{stroke:white}
.edge{fill:none;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}
.particles{display:none;fill:none;stroke-width:3;stroke-linecap:round;stroke-dasharray:1 12;filter:drop-shadow(0 0 3px currentColor);animation:travel 2s linear infinite}
.particles.active{display:block}.particles.reverse{animation-direction:reverse}
@keyframes travel{to{stroke-dashoffset:-26}}
@media(prefers-reduced-motion:reduce){.particles{animation:none}}
.camera{width:100%;height:100%;overflow:hidden;border-radius:8px;background:#071320}
.camera>*{display:block;height:100%}
.gate-actions{display:flex;flex-wrap:wrap;gap:3px;justify-content:center;align-content:center;height:100%}
.gate-actions button{background:#102b3c;color:#64f3ff;border:1px solid #3985a0;border-radius:5px;font:600 11px system-ui;padding:4px;cursor:pointer}
.gate-actions button:disabled{opacity:.45}
.fit{max-height:calc(100dvh - 145px);min-height:80px}
`;
class ScadaFlowCard extends HTMLElement {
  constructor(){super();this.attachShadow({mode:"open"});this.nodesById=new Map();this.edgeEls=[];this.cameras=[];}
  static getConfigElement(){return document.createElement("scada-flow-editor");}
  static getStubConfig(){return starter();}
  setConfig(config){
    if (!config || !Array.isArray(config.nodes)) throw new Error("Configurația trebuie să conțină nodes.");
    this.config=normalize(config);this.render();
  }
  set hass(hass){this._hass=hass;this.update();}
  getCardSize(){return 10;}
  getGridOptions(){return {columns:12,rows:"auto"};}
  render(){
    const root=this.shadowRoot;root.replaceChildren();this.nodesById.clear();this.edgeEls=[];this.cameras=[];
    html("style",css,root);
    const card=html("ha-card",undefined,root);
    if(this.config.title)html("h2",this.config.title,card);
    const {width:w,height:h,nodes,edges}=this.config;
    const canvas=svg("svg",{viewBox:`0 0 ${w} ${h}`,class:"canvas"+(this.config.fit?" fit":""),role:"group","aria-label":this.config.title||"SCADA"});
    card.append(canvas);this.canvas=canvas;
    const defs=svg("defs"), pattern=svg("pattern",{id:"grid",width:24,height:24,patternUnits:"userSpaceOnUse"});
    pattern.append(svg("path",{d:"M24 0H0V24",fill:"none",stroke:"#193648","stroke-width":.8}));defs.append(pattern);canvas.append(defs);
    canvas.append(svg("rect",{width:w,height:h,fill:"url(#grid)"}));
    const map=new Map(nodes.map(n=>[n.id,n]));
    for(const e of edges){
      const a=map.get(e.from),b=map.get(e.to),d=route(a,b);
      const color=safeColor(e.color||a.color||TYPES[a.type][1]);
      const base=svg("path",{d,class:"edge",stroke:color,opacity:.65});
      const flow=svg("path",{d,class:"particles",stroke:color,style:`color:${color}`});
      canvas.append(base,flow);this.edgeEls.push({e,flow,base});
    }
    for(const n of nodes){
      const color=safeColor(n.color||TYPES[n.type][1]);
      const g=svg("g",{class:"node",transform:`translate(${n.x} ${n.y})`,style:`--node-color:${color}`});
      g.append(svg("rect",{class:"frame",width:n.w,height:n.h,rx:10}));
      const label=svg("text",{x:n.w/2,y:n.h-26});label.textContent=n.label||TYPES[n.type][0];
      const value=svg("text",{x:n.w/2,y:n.h-8,class:"value"});g.append(label,value);
      if(n.type==="camera" && entityOK(n.entity) && !this.editing){
        const fo=svg("foreignObject",{x:5,y:5,width:n.w-10,height:Math.max(20,n.h-36)});
        const host=html("div",undefined);host.className="camera";fo.append(host);g.append(fo);
        this.cameras.push({n,host});this.loadCamera(n,host);
      }else if(n.type==="battery"){
        const gauge=svg("g",{class:"battery-gauge",transform:`translate(${n.w*.1} 12)`});
        const gw=n.w*.8, step=gw/20;
        gauge.append(svg("rect",{width:gw,height:23,rx:3,fill:"none",stroke:"var(--node-color)"}));
        for(let i=0;i<20;i++)gauge.append(svg("rect",{x:i*step+1,y:3,width:Math.max(1,step-2),height:17,fill:"var(--node-color)",opacity:.15}));
        g.append(gauge);
      }else if(!(n.type==="gate" && n.controls && !this.editing && entityOK(n.entity))){
        const size=Math.min(34,n.h-42,n.w-20);
        const icon=svg("path",{d:TYPES[n.type][2],class:"icon",transform:`translate(${(n.w-size)/2} 7) scale(${size/24})`});
        g.append(icon);
      }
      if(n.type==="gate" && n.controls && !this.editing && entityOK(n.entity)){
        label.setAttribute("y",16);value.setAttribute("y",32);
        const fo=svg("foreignObject",{x:4,y:36,width:n.w-8,height:Math.max(24,n.h-40)});
        const actions=html("div");actions.className="gate-actions";fo.append(actions);g.append(fo);
        const cmds=[["open_cover","→ Deschide",1,n.entity],["stop_cover","STOP",8,n.entity],["close_cover","← Închide",2,n.entity]];
        if(entityOK(n.pedestrian_entity))cmds.push(["open_cover","Pietonal +",1,n.pedestrian_entity],["close_cover","Pietonal −",2,n.pedestrian_entity]);
        for(const [service,text,feature,entity] of cmds){
          const button=html("button",text,actions);button.title=service;button.type="button";
          button.dataset.feature=feature;button.dataset.entity=entity;
          button.onclick=()=>this.command({...n,entity},service,feature);
        }
      } else if(!this.editing && entityOK(n.entity)){
        g.setAttribute("role","button");g.setAttribute("tabindex","0");
        const open=()=>emit(this,"hass-more-info",{entityId:n.entity});
        g.addEventListener("click",open);
        g.addEventListener("keydown",ev=>{if(["Enter"," "].includes(ev.key)){ev.preventDefault();open();}});
      }
      g.setAttribute("aria-label",n.label||TYPES[n.type][0]);
      canvas.append(g);this.nodesById.set(n.id,{n,g,value});
      if(this.editing)this.enableDrag(n,g);
    }
    this.update();
  }
  async loadCamera(n,host){
    try{
      const helpers=await window.loadCardHelpers();
      const card=helpers.createCardElement({type:"picture-entity",entity:n.entity,camera_view:"live",show_name:false,show_state:false});
      card.hass=this._hass;host.replaceChildren(card);
    }catch{host.textContent="Cameră indisponibilă";}
  }
  async command(n,service,feature){
    const state=this._hass?.states?.[n.entity];
    if(!n.entity.startsWith("cover.") || !usable(state) || !(state.attributes.supported_features & feature) || !this._hass?.services?.cover?.[service])return;
    if(!window.confirm(`Trimiți comanda ${service} pentru ${n.label}?`))return;
    try{await this._hass.callService("cover",service,{entity_id:n.entity});}
    catch{emit(this,"hass-notification",{message:"Comanda nu a putut fi trimisă."});}
  }
  update(){
    if(!this._hass || !this.config)return;
    const states=this._hass.states;
    for(const {n,g,value} of this.nodesById.values()){
      const s=states[n.entity];
      if(n.type==="battery"){
        const percent=usable(s)&&s.attributes.unit_of_measurement==="%"?clamp(s.state,0,100):null;
        const bars=g.querySelectorAll(".battery-gauge rect");
        for(let i=1;i<bars.length;i++)bars[i].setAttribute("opacity",percent!==null && i<=Math.round(percent/5)?1:.15);
      }
      let text=!n.entity?"Neconfigurat":!usable(s)?"—":this._hass.formatEntityState?.(s) || (s.state+(s.attributes.unit_of_measurement?" "+s.attributes.unit_of_measurement:""));
      if(value.textContent!==text)value.textContent=text;
      for(const b of g.querySelectorAll("button[data-feature]")){
        const f=Number(b.dataset.feature);
        const target=states[b.dataset.entity];
        b.disabled=!usable(target)||!b.dataset.entity.startsWith("cover.")||!(target.attributes.supported_features & f);
      }
    }
    for(const {e,flow} of this.edgeEls){
      const v=flowState(e,states);
      flow.classList.toggle("active",v!==0);
      flow.classList.toggle("reverse",v!==0 && ((v<0)!==Boolean(e.reverse)));
    }
    for(const {host} of this.cameras)if(host.firstElementChild)host.firstElementChild.hass=this._hass;
  }
  enableDrag(n,g){
    g.style.cursor="grab";
    let drag;
    const point=ev=>{
      const p=this.canvas.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;
      return p.matrixTransform(this.canvas.getScreenCTM().inverse());
    };
    g.addEventListener("pointerdown",ev=>{
      if(ev.button!==0)return;
      ev.preventDefault();ev.stopPropagation();const p=point(ev);
      drag={x:n.x,y:n.y,px:p.x,py:p.y};g.setPointerCapture(ev.pointerId);
      emit(this,"scada-select",{id:n.id});
    });
    g.addEventListener("pointermove",ev=>{
      if(!drag)return;
      const p=point(ev),snap=v=>Math.round(v/5)*5;
      n.x=clamp(snap(drag.x+p.x-drag.px),0,this.config.width-n.w);
      n.y=clamp(snap(drag.y+p.y-drag.py),0,this.config.height-n.h);
      g.setAttribute("transform",`translate(${n.x} ${n.y})`);
      const map=new Map(this.config.nodes.map(node=>[node.id,node]));
      for(const {e,base,flow} of this.edgeEls){
        const d=route(map.get(e.from),map.get(e.to));
        base.setAttribute("d",d);flow.setAttribute("d",d);
      }
    });
    const finish=()=>{if(!drag)return;drag=null;emit(this,"scada-moved",{id:n.id,x:n.x,y:n.y});};
    g.addEventListener("pointerup",finish);g.addEventListener("pointercancel",finish);
  }
}
class ScadaFlowEditor extends HTMLElement {
  constructor(){super();this.attachShadow({mode:"open"});this.selected=null;this.edge=null;}
  setConfig(config){
    this.config=normalize(copy(config?.nodes?config:starter()));
    this.selected??=this.config.nodes[0]?.id;
    this.render();
  }
  set hass(hass){
    this._hass=hass;
    if(this.preview)this.preview.hass=hass;
  }
  save(){
    emit(this,"config-changed",{config:copy(this.config)});
  }
  change(fn){fn();this.config=normalize(this.config);this.save();this.render();}
  field(parent,label,value,onChange,options={}){
    const row=html("label",undefined,parent);html("span",label,row);
    let input;
    if(options.items){
      input=html("select",undefined,row);
      for(const [v,t] of options.items){const o=html("option",t,input);o.value=v;}
    }else{
      input=html("input",undefined,row);input.type=options.type||"text";
      if(options.min!==undefined)input.min=options.min;
      if(options.max!==undefined)input.max=options.max;
      if(options.step)input.step=options.step;
    }
    if(input.type==="checkbox")input.checked=Boolean(value);else input.value=value??"";
    input.addEventListener("change",()=>onChange(input.type==="checkbox"?input.checked:input.type==="number"?Number(input.value):input.value));
    return input;
  }
  entityField(parent,label,value,fn){
    const input=this.field(parent,label,value,fn);
    const list=html("datalist",undefined,parent);list.id=uid();input.setAttribute("list",list.id);
    input.placeholder="sensor.exemplu";
    const fill=()=>{
      list.replaceChildren();
      const q=input.value.toLowerCase();
      for(const id of Object.keys(this._hass?.states||{}).filter(x=>!q||x.includes(q)).slice(0,100)){
        const o=html("option",undefined,list);o.value=id;
      }
    };
    input.addEventListener("input",fill);input.addEventListener("focus",fill);
  }
  button(parent,text,fn){
    const b=html("button",text,parent);b.type="button";b.onclick=fn;return b;
  }
  render(){
    if(!this.config)return;
    const root=this.shadowRoot;root.replaceChildren();
    html("style",`
      :host{display:block;color:var(--primary-text-color)}
      .toolbar,.fields{display:flex;flex-wrap:wrap;gap:8px;align-items:end}
      .section{border:1px solid var(--divider-color,#9996);border-radius:10px;padding:12px;margin:12px 0}
      label{display:flex;flex-direction:column;gap:4px;flex:1 1 130px;min-width:0;margin:3px 0}
      label span{font-size:.82rem;color:var(--secondary-text-color)}
      input,select,textarea,button{box-sizing:border-box;font:inherit;color:inherit;background:var(--card-background-color,#263238);border:1px solid var(--divider-color,#888);border-radius:6px;padding:8px;min-width:0}
      input[type=checkbox]{align-self:start}input[type=color]{height:38px;width:100%}
      button{cursor:pointer;color:var(--primary-color,#008fa5)}
      h3{margin:0 0 8px;font-size:1rem}
      .hint{font-size:.82rem;color:var(--secondary-text-color)}
      textarea{width:100%;min-height:120px}
    `,root);
    const general=html("div",undefined,root);general.className="section";
    html("h3","Setări generale",general);
    const fields=html("div",undefined,general);fields.className="fields";
    this.field(fields,"Titlu",this.config.title,v=>this.change(()=>this.config.title=v));
    this.field(fields,"Lățime schemă",this.config.width,v=>this.change(()=>this.config.width=v),{type:"number",min:400,max:2400});
    this.field(fields,"Înălțime schemă",this.config.height,v=>this.change(()=>this.config.height=v),{type:"number",min:300,max:1800});
    this.field(fields,"Încadrare în ecran",this.config.fit,v=>this.change(()=>this.config.fit=v),{type:"checkbox"});
    const previewBox=html("div",undefined,root);previewBox.className="section";
    html("h3","Previzualizare",previewBox);
    html("p","Trage elementele pentru a le poziționa pe grilă.",previewBox).className="hint";
    const preview=document.createElement("scada-flow-card");
    preview.editing=true;preview.setConfig(this.config);preview.hass=this._hass;
    previewBox.append(preview);this.preview=preview;
    preview.addEventListener("scada-select",ev=>{this.selected=ev.detail.id;this.renderFields();});
    preview.addEventListener("scada-moved",ev=>{
      const n=this.config.nodes.find(x=>x.id===ev.detail.id);
      if(n){n.x=ev.detail.x;n.y=ev.detail.y;this.save();this.render();}
    });
    this.fieldsHost=html("div",undefined,root);this.renderFields();
    const imp=html("details",undefined,root);imp.className="section";
    html("summary","Import / export configurație",imp);
    const raw=html("textarea",undefined,imp);raw.value=JSON.stringify(this.config,null,2);
    this.button(imp,"Importă JSON",()=>{
      try{
        const c=JSON.parse(raw.value);
        if(!Array.isArray(c.nodes))throw Error();
        this.change(()=>{this.config=normalize(c);this.selected=this.config.nodes[0]?.id;this.edge=null;});
      }catch{raw.setCustomValidity("Configurație JSON invalidă.");raw.reportValidity();}
    });
  }
  renderFields(){
    const root=this.fieldsHost;if(!root)return;root.replaceChildren();
    const section=html("div",undefined,root);section.className="section";
    html("h3","Elemente",section);
    const bar=html("div",undefined,section);bar.className="toolbar";
    this.field(bar,"Element selectat",this.selected,v=>{this.selected=v;this.renderFields();},{
      items:this.config.nodes.map(n=>[n.id,n.label||n.type])
    });
    const add=html("select",undefined,bar);
    for(const [k,t] of Object.entries(TYPES)){const o=html("option",t[0],add);o.value=k;}
    this.button(bar,"Adaugă element",()=>this.change(()=>{
      const n=defaultNode(add.value,20,20);this.config.nodes.push(n);this.selected=n.id;
    }));
    const n=this.config.nodes.find(x=>x.id===this.selected);
    if(n){
      const f=html("div",undefined,section);f.className="fields";
      this.field(f,"Tip",n.type,v=>this.change(()=>{n.type=v;}),{items:Object.entries(TYPES).map(([k,t])=>[k,t[0]])});
      this.field(f,"Etichetă",n.label,v=>this.change(()=>{n.label=v;}));
      this.entityField(f,"Entitate Home Assistant",n.entity,v=>this.change(()=>{n.entity=v.trim();}));
      this.field(f,"Culoare",n.color||TYPES[n.type][1],v=>this.change(()=>{n.color=v;}),{type:"color"});
      for(const [k,label] of [["x","Poziție X"],["y","Poziție Y"],["w","Lățime"],["h","Înălțime"]]){
        this.field(f,label,n[k],v=>this.change(()=>{n[k]=v;}),{type:"number",min:0});
      }
      if(n.type==="gate"){
        this.field(f,"Comenzi poartă",n.controls,v=>this.change(()=>{n.controls=v;}),{type:"checkbox"});
        this.entityField(f,"Entitate acces pietonal",n.pedestrian_entity,v=>this.change(()=>{n.pedestrian_entity=v.trim();}));
      }
      this.button(section,"Șterge elementul",()=>this.change(()=>{
        this.config.nodes=this.config.nodes.filter(x=>x.id!==n.id);
        this.config.edges=this.config.edges.filter(e=>e.from!==n.id&&e.to!==n.id);
        this.selected=this.config.nodes[0]?.id;this.edge=null;
      }));
    }
    const edges=html("div",undefined,root);edges.className="section";html("h3","Conexiuni",edges);
    const items=this.config.nodes.map(n=>[n.id,n.label||n.type]);
    this.field(edges,"Conexiune selectată",this.edge||"",v=>{this.edge=v;this.renderFields();},{
      items:[["","Selectează"],...this.config.edges.map(e=>[e.id,(this.config.nodes.find(n=>n.id===e.from)?.label||"?")+" → "+(this.config.nodes.find(n=>n.id===e.to)?.label||"?")])]
    });
    this.button(edges,"Adaugă conexiune",()=>{
      if(items.length<2)return;
      this.change(()=>{const e={id:uid(),from:items[0][0],to:items[1][0],entity:"",threshold:0};this.config.edges.push(e);this.edge=e.id;});
    });
    const e=this.config.edges.find(x=>x.id===this.edge);
    if(e){
      const f=html("div",undefined,edges);f.className="fields";
      for(const [k,label] of [["from","De la"],["to","Către"]]){
        this.field(f,label,e[k],v=>{
          if(v!==e[k==="from"?"to":"from"])this.change(()=>{e[k]=v;});
        },{items});
      }
      this.entityField(f,"Senzor flux / binary_sensor",e.entity,v=>this.change(()=>{e.entity=v.trim();}));
      this.field(f,"Prag absolut",e.threshold,v=>this.change(()=>{e.threshold=Math.max(0,v);}),{type:"number",min:0,step:"any"});
      this.field(f,"Inversează sensul",e.reverse,v=>this.change(()=>{e.reverse=v;}),{type:"checkbox"});
      this.field(f,"Culoare",e.color||"#64f3ff",v=>this.change(()=>{e.color=v;}),{type:"color"});
      this.button(edges,"Șterge conexiunea",()=>this.change(()=>{this.config.edges=this.config.edges.filter(x=>x.id!==e.id);this.edge=null;}));
    }
  }
}
if(!customElements.get("scada-flow-card"))customElements.define("scada-flow-card",ScadaFlowCard);
if(!customElements.get("scada-flow-editor"))customElements.define("scada-flow-editor",ScadaFlowEditor);
window.customCards=window.customCards||[];
if(!window.customCards.some(c=>c.type==="scada-flow-card"))window.customCards.push({
  type:"scada-flow-card",name:"SCADA Flow",description:"Editor vizual pentru scheme energetice și fluxuri Home Assistant.",preview:true
});
