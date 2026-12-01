const svg=document.querySelector('#map');
const zones=JSON.parse(document.querySelector('#zones').textContent).zones;
const bySlug=new Map(zones.map(z=>[z.slug,z]));
const cut=document.querySelector('#cut'), rim=document.querySelector('#rim'), clip=document.querySelector('#clip-shape');
const panel=document.querySelector('#selection'),caption=document.querySelector('#caption'),detail=document.querySelector('#detail');
const loaded=new Map();let active=null,pinned=null;
function loadZone(z){
 if(!loaded.has(z.slug)){
  const image=new Image();image.src='assets/'+z.slug+'.png?v='+(z.assetRevision||'client-phases');
  loaded.set(z.slug,image.decode().then(()=>image).catch(error=>{loaded.delete(z.slug);throw error}));
 }
 return loaded.get(z.slug);
}
function show(slug){
 if(slug===active)return;
 active=slug;svg.dataset.active=slug||'';panel.hidden=!slug;cut.setAttribute('visibility','hidden');
 if(!slug){caption.textContent='';detail.hidden=true;return;}
 const z=bySlug.get(slug);caption.textContent=z.name;detail.hidden=!z.detail;
 rim.setAttribute('href','#shape-'+slug);clip.setAttribute('href','#shape-'+slug);
 if(z.kind==='facility')return;
 loadZone(z).then(img=>{if(active!==slug)return;
  for(const k of ['x','y','width','height'])cut.setAttribute(k,z[k]);
  cut.setAttribute('href',img.getAttribute('src'));cut.setAttribute('visibility','visible');
 }).catch(()=>{});
}
function toggle(slug){pinned=pinned===slug?null:slug;show(pinned);}
for(const hit of document.querySelectorAll('.hit')){
 const slug=hit.dataset.zone;
 hit.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!pinned)show(slug)});
 hit.addEventListener('pointerleave',()=>{if(!pinned)show(null)});
 hit.addEventListener('focus',()=>{if(!pinned)show(slug)});
 hit.addEventListener('blur',e=>{if(!pinned&&e.relatedTarget!==detail)show(null)});
 hit.addEventListener('click',()=>toggle(slug));
 hit.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle(slug);if(slug==='mid-yard'&&pinned)detail.focus()}});
}
svg.addEventListener('click',e=>{if(!e.target.closest('.hit')){pinned=null;show(null)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){pinned=null;show(null)}});
if(new URLSearchParams(location.search).get('verify')==='zones'){const s=document.createElement('script');s.src='verify.js?v=client-phases';document.body.append(s);}
