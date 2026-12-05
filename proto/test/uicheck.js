// まどの中の 部品どうしの かぶり・はみ出し・せまい すきまを しらべる
window.uiCheck=function(tag){const out=[];const R=e=>{if(e.tagName==='H1'){const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect()}return e.getBoundingClientRect()};
 const vis=e=>{const r=e.getBoundingClientRect();const st=getComputedStyle(e);return r.width>0&&r.height>0&&st.visibility!=='hidden'&&st.display!=='none'&&+st.opacity>0&&!e.closest('.hide')};
 const root=document.getElementById('box');if(!root||!vis(root))return out;const br=root.getBoundingClientRect();const inner={l:br.left+16,t:br.top+16,r:br.right-16,b:br.bottom-16};
 const BLK='.sb,.btn,.card,.codein,.wprev,.letter,.pip,input,canvas';
 const leaves=[...root.querySelectorAll('*')].filter(e=>vis(e)&&(e.matches(BLK)||(e.children.length===0&&e.textContent.trim())||e.tagName==='H1'));
 const nm=e=>((e.textContent||'').trim()||e.className||e.tagName).slice(0,14);
 for(const e of leaves){const r=R(e);if(r.left<inner.l-1||r.right>inner.r+1||r.top<inner.t-1||r.bottom>inner.b+1)out.push(tag+' はみだし ['+nm(e)+']');
  if(e.tagName!=='H1'&&e.tagName!=='CANVAS'&&e.tagName!=='INPUT'&&(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1))out.push(tag+' もじはみだし ['+nm(e)+']')}
 for(let i=0;i<leaves.length;i++)for(let j=i+1;j<leaves.length;j++){const a=leaves[i],b=leaves[j];if(a.contains(b)||b.contains(a))continue;const p=R(a),q=R(b);
  const ix=Math.min(p.right,q.right)-Math.max(p.left,q.left),iy=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);
  if(ix>1&&iy>1)out.push(tag+' かぶり ['+nm(a)+'] と ['+nm(b)+']');
  else if(a.matches(BLK)&&b.matches(BLK)&&!a.closest('.card')&&!b.closest('.card')){ // ブロックどうしの すきまは 8px いじょう
   if(ix>1&&iy<=0&&-iy<7.5)out.push(tag+' すきま せまい（たて '+Math.round(-iy)+'px） ['+nm(a)+'] と ['+nm(b)+']');
   if(iy>1&&ix<=0&&-ix<7.5)out.push(tag+' すきま せまい（よこ '+Math.round(-ix)+'px） ['+nm(a)+'] と ['+nm(b)+']')}}
 return [...new Set(out)]}
