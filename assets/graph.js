// Vizdawn concept chart: a 2D grouped bar chart that morphs into a rotatable 3D view.
// Sample data only. No external data or dependencies.
export const SAMPLE=Object.freeze([[58,84,70,106],[76,122,97,140],[89,115,132,155]].flatMap((r,i)=>r.map((value,j)=>Object.freeze({region:['North','Central','South'][i],quarter:j+1,value,row:i,col:j}))));
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t, ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
export const initialView=()=>({yaw:.55,pitch:.44,zoom:.9});
const FLAT={yaw:0,pitch:0,zoom:1.06}, BASE=.73, UNIT=91;
export function orbit(v,dx,dy){return {...v,yaw:(v.yaw+dx*.008)%(2*Math.PI),pitch:clamp(v.pitch+dy*.008,-.16,1.25)}}
export function project(v,w,h,x,y,z){const c=Math.cos(v.yaw),s=Math.sin(v.yaw),a=x*c+z*s,d=-x*s+z*c,b=y*Math.cos(v.pitch)-d*Math.sin(v.pitch),depth=y*Math.sin(v.pitch)+d*Math.cos(v.pitch),f=5/(5+depth),scale=Math.min(w/5.0,h/3.8)*v.zoom;return {x:w/2+a*scale*f,y:h*.55+b*scale*f,z:depth}}
// m = 0 (2D grouped bars) ... 1 (3D grid of columns)
function place(d,m){return {x:lerp((d.col-1.5)*.95+(d.row-1)*.25,(d.col-1.5)*.93,m),z:lerp(0,(d.row-1)*.94,m),rx:lerp(.1,.29,m),rz:lerp(.015,.29,m)}}
const faces=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]];
export function chartFaces(view,w,h,m=1){const all=[];for(const [id,d] of SAMPLE.entries()){const {x,z,rx,rz}=place(d,m),y=BASE,top=y-d.value/UNIT;const vertices=[[x-rx,y,z-rz],[x+rx,y,z-rz],[x+rx,y,z+rz],[x-rx,y,z+rz],[x-rx,top,z-rz],[x+rx,top,z-rz],[x+rx,top,z+rz],[x-rx,top,z+rz]].map(p=>project(view,w,h,...p));for(const [side,indices] of faces.entries()){const p=indices.map(i=>vertices[i]);all.push({id,side,p,depth:p.reduce((n,a)=>n+a.z,0)/4})}}return all.sort((a,b)=>b.depth-a.depth)}
export function contains(p,x,y){let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)yes=!yes}return yes}
export function pick(faces,x,y){return [...faces].reverse().find(f=>contains(f.p,x,y))?.id??-1}
export function mountGraph(panel,isReduced){
const c=panel.querySelector('canvas'),g=c.getContext('2d');if(!g)return null;
const value=panel.querySelector('[data-graph-value]'),select=panel.querySelector('select'),help=panel.querySelector('[data-graph-help]'),controls=panel.querySelector('[data-orbit-controls]'),modeButtons=[...panel.querySelectorAll('[data-mode]')].filter(b=>b.tagName==='BUTTON'),idle=value.textContent;
let view=initialView(),target={...view},M=0,m=0,w=1,h=1,polys=[],selected=-1,drag=null,raf=0,visible=true;
const mix=e=>({yaw:lerp(FLAT.yaw,view.yaw,e),pitch:lerp(FLAT.pitch,view.pitch,e),zoom:lerp(FLAT.zoom,view.zoom,e)});
function path(points,fill,stroke,width=1){g.beginPath();points.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));if(fill){g.closePath();g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}}
function text(str,p,align,color,dy=0){g.font='500 11px Inter,system-ui,sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.fillText(str,p.x,p.y+dy)}
function draw(){
g.clearRect(0,0,w,h);const light=document.documentElement.dataset.theme==='light',e=ease(m),cur=mix(e),P=(x,y,z)=>project(cur,w,h,x,y,z);
const grid=light?'#c9c4de':'#3a3650',label=light?'#6b6884':'#8f8ca8';
// 2D axes and value lines fade out as the chart lifts into 3D
if(e<.98){g.globalAlpha=1-e;for(const v of [0,50,100,150]){const y=BASE-v/UNIT;path([P(-1.72,y,0),P(1.72,y,0)],null,v?grid:label,1);text(String(v),P(-1.8,y,0),'right',label)}for(let q=0;q<4;q++)text('Q'+(q+1),P((q-1.5)*.95,BASE,0),'center',label,16);g.globalAlpha=1}
// 3D floor grid fades in
if(e>.02){g.globalAlpha=e;for(let j=0;j<5;j++){const x=-2+j;path([P(x,.75,-1.55),P(x,.75,1.55)],null,grid)}for(let j=0;j<4;j++){const z=-1.5+j;path([P(-2,.75,z),P(2,.75,z)],null,grid)}g.globalAlpha=1}
polys=chartFaces(cur,w,h,m);
for(const f of polys){const d=SAMPLE[f.id],hue=[247,262,284][d.row],sat=[74,70,66][d.row],base=(light?[56,62,52]:[60,68,58])[d.row],shade=[0,19,-7,3,-12,9][f.side]*e,l=base+shade+(selected===f.id?12:0);path(f.p,`hsl(${hue} ${sat}% ${clamp(l,28,88)}%)`,selected===f.id?(light?'#2b1d80':'#efe6ff'):(light?'#5a45a066':'#b7a6f440'))}
if(selected>=0){const d=SAMPLE[selected],{x,z}=place(d,m),top=project(cur,w,h,x,BASE-d.value/UNIT,z);g.font='650 12px Inter,system-ui,sans-serif';const label2=String(d.value),tw=g.measureText(label2).width+14;g.fillStyle=light?'#171923':'#f4f3fa';g.beginPath();g.roundRect(top.x-tw/2,top.y-30,tw,20,5);g.fill();text(label2,{x:top.x,y:top.y-20},'center',light?'#fff':'#090a12')}}
function animate(){raf=0;const k=isReduced()?1:.22,km=isReduced()?1:.055;let delta=0;for(const a of ['yaw','pitch','zoom']){delta+=Math.abs(target[a]-view[a]);view[a]+=(target[a]-view[a])*k}delta+=Math.abs(M-m);m+=(M-m)*km;if(delta<.002){view={...target};m=M}draw();if(delta>=.002&&visible&&!document.hidden)raf=requestAnimationFrame(animate)}
function update(){if(isReduced()||!visible||document.hidden){view={...target};m=M;draw();return}if(!raf)raf=requestAnimationFrame(animate)}
function resize(){const r=c.getBoundingClientRect();w=Math.max(1,r.width);h=Math.max(1,r.height);const d=Math.min(devicePixelRatio||1,1.75);c.width=Math.round(w*d);c.height=Math.round(h*d);g.setTransform(d,0,0,d,0,0);draw()}
function choose(id){selected=id;select.value=String(id);value.textContent=id<0?idle:`${SAMPLE[id].region} · Q${SAMPLE[id].quarter} · ${SAMPLE[id].value} units (sample)`;draw()}
function setMode(mode){M=mode==='3d'?1:0;panel.dataset.mode=mode;for(const b of modeButtons)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));if(controls)controls.hidden=!M;if(help)help.textContent=M?'Drag to rotate · Click a column to see its value':'Click a bar to see its value · Switch to 3D to add depth';if(M)target=initialView();update()}
function coords(e){const r=c.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
c.addEventListener('pointerdown',e=>{if(e.button!==0||drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,d:0};c.setPointerCapture(e.pointerId);if(M)c.classList.add('grabbing')});
c.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.d+=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY;if(!M)return;target=orbit(target,dx,dy);if(Math.abs(target.yaw-view.yaw)>Math.PI)view.yaw=target.yaw;update()});
function end(e){if(!drag||e.pointerId!==drag.id)return;if(e.type==='pointerup'&&drag.d<6){const id=pick(polys,...coords(e));choose(id===selected?-1:id)}drag=null;c.classList.remove('grabbing');if(c.hasPointerCapture(e.pointerId))c.releasePointerCapture(e.pointerId)}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(ev,end);
select.addEventListener('change',()=>choose(Number(select.value)));
for(const b of modeButtons)b.addEventListener('click',()=>setMode(b.dataset.mode));
for(const b of panel.querySelectorAll('[data-orbit]'))b.addEventListener('click',()=>{switch(b.dataset.orbit){case'left':target=orbit(target,-40,0);break;case'right':target=orbit(target,40,0);break;case'up':target=orbit(target,0,-28);break;case'down':target=orbit(target,0,28);break;case'in':target.zoom=clamp(target.zoom+.12,.7,1.35);break;case'out':target.zoom=clamp(target.zoom-.12,.7,1.35);break;default:target=initialView();choose(-1)}update()});
new ResizeObserver(resize).observe(c);
if('IntersectionObserver'in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(!visible&&raf){cancelAnimationFrame(raf);raf=0}else if(visible)update()}).observe(panel);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&raf){cancelAnimationFrame(raf);raf=0}else if(!document.hidden)update()});
resize();panel.dataset.ready='true';return{draw,update,setMode};}
