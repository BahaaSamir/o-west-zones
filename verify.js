(async()=>{
 const out=document.createElement('pre');out.id='verification';out.textContent='Checking phases…';document.body.append(out);
 const failed=[];
 for(const z of zones){
  const p=new DOMPoint(...z.sample).matrixTransform(svg.getScreenCTM());const hit=document.elementFromPoint(p.x,p.y);
  if(hit?.dataset.zone!==z.slug){failed.push(z.name+' (boundary)');continue}
  hit.dispatchEvent(new PointerEvent('pointerenter',{pointerType:'mouse'}));
  try{
   const img=await loadZone(z);
   if(active!==z.slug||img.naturalWidth!==2*z.width||img.naturalHeight!==2*z.height||rim.getAttribute('href')!=='#shape-'+z.slug)throw Error();
   hit.dispatchEvent(new PointerEvent('pointerleave'));if(active)throw Error();
   hit.dispatchEvent(new MouseEvent('click',{bubbles:true}));if(pinned!==z.slug||Boolean(z.detail)===detail.hidden)throw Error();
   hit.dispatchEvent(new MouseEvent('click',{bubbles:true}));if(active||pinned)throw Error();
  }catch{failed.push(z.name)}
 }
 out.dataset.passed=String(!failed.length);out.textContent=(zones.length-failed.length)+'/'+zones.length+' map targets passed'+(failed.length?' · '+failed.join(', '):'');
})();