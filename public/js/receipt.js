const exportPhotoCache=new Map();let dgcThumbLoad;function loadExportThumbs(){return dgcThumbLoad??=new Promise((resolve,reject)=>{const s=document.createElement("script");s.src="js/export-thumbnails.js";s.onload=resolve;s.onerror=reject;document.head.append(s);});}
function exportPhoto(src){if(!src)return Promise.resolve(null);if(location.protocol==='file:'){if(typeof dgcExportThumbnails==='undefined')return loadExportThumbs().then(()=>exportPhoto(src)).catch(()=>null);src=dgcExportThumbnails[src]||src;}if(exportPhotoCache.has(src))return exportPhotoCache.get(src);const p=new Promise(resolve=>{const im=new Image();let done=false;const finish=v=>{if(done)return;done=true;clearTimeout(timer);resolve(v);};const timer=setTimeout(()=>finish(null),1800);if(/^https?:/i.test(src))im.crossOrigin='anonymous';im.onload=()=>finish(im);im.onerror=()=>{const k=Object.keys(A).find(k=>k.startsWith('brand-')&&A[k]===src),fallback=k&&A['fallback-'+k.slice(6)];if(fallback){im.onerror=()=>finish(null);im.src=fallback;}else finish(null);};im.src=src;});exportPhotoCache.set(src,p);return p;}
function exportFont(size,weight=500){return `${weight} ${size}px -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif`;}
function exportWrap(ctx,value,max,size,weight=500){ctx.font=exportFont(size,weight);let output=[];for(const paragraph of String(value??'—').split('\n')){let line='';for(const word of paragraph.split(/\s+/)){let candidate=line?line+' '+word:word;if(ctx.measureText(candidate).width<=max){line=candidate;continue;}if(line){output.push(line);line='';}if(ctx.measureText(word).width<=max){line=word;continue;}for(const ch of word){if(line&&ctx.measureText(line+ch).width>max){output.push(line);line='';}line+=ch;}}output.push(line);}return output;}
// Compose the same layered basket using the order snapshot, not the live cart.
// Each unit is drawn, with the original basket foreground covering the product bottoms.
function drawOrderBasket(ctx,basket,items,images,x,y,w,h){
 if(!basket)return;
 const units=[];for(let copy=0;copy<18&&units.length<18;copy++)for(const [i,r] of items.entries()){if(units.length>=18)break;if(copy<r.qty)units.push({r,im:images[i]});}
 ctx.drawImage(basket,x,y,w,h);
 const n=units.length,columns=Math.min(5,n),rows=Math.ceil(n/Math.max(1,columns)),holderW=w*.8,holderH=h*.83,holderX=x+w*.1,holderY=y-h*.28;
 units.forEach(({r,im},i)=>{
  const row=Math.floor(i/columns),col=i%columns,rowCount=Math.min(columns,n-row*columns),spread=Math.min(76,23*(rowCount-1)),shift=rows>1?(row%2===0?-3:3):0,jitter=rows>4?((row%5)-2)*1.1:0;
  const cx=Math.max(11,Math.min(89,50+(rowCount===1?0:(col/(rowCount-1)-.5)*spread)+shift+jitter));
  const bottom=rows===1?15:34-26*(row/Math.max(1,rows-1)),width=n===1?34:n===2?31:Math.min(30,22+Math.min(4,rows)),tilt=[-12,8,-5,10,-8,5,-10,12][i%8]*Math.PI/180;
  const pw=holderW*width/100,ph=holderH*.76,px=holderX+holderW*cx/100,py=holderY+holderH*(1-bottom/100)-ph;
  ctx.save();ctx.translate(px,py+ph*.9);ctx.rotate(tilt);ctx.shadowColor='#002c3666';ctx.shadowBlur=4;ctx.shadowOffsetY=3;
  if(im){const scale=Math.min(pw/im.naturalWidth,ph/im.naturalHeight),iw=im.naturalWidth*scale,ih=im.naturalHeight*scale;ctx.drawImage(im,-iw/2,ph*.1-ih,iw,ih);}
  else{ // If an external photo is blocked, show the actual product name rather than unrelated artwork.
   const name=String(r.name||'Product'),label=name.replace(/^\d+\.\s*/, '');
   const tw=pw*.78,th=Math.min(ph*.78,tw);ctx.fillStyle='#0b5b63';ctx.beginPath();ctx.roundRect(-tw/2,ph*.1-th,tw,th,8);ctx.fill();ctx.shadowColor='transparent';
   const size=Math.max(10,Math.min(15,tw/5.2));ctx.font=exportFont(size,800);ctx.textAlign='center';ctx.textBaseline='top';ctx.fillStyle='#fff3cb';const lines=exportWrap(ctx,label,tw-10,size,800).slice(0,3);lines.forEach((line,j)=>ctx.fillText(line,0,ph*.1-th+8+j*(size+2)));
  }ctx.restore();
 });
 ctx.save();ctx.beginPath();[[0,.19],[.06,.21],[.14,.22],[.86,.22],[.94,.21],[1,.19],[1,1],[0,1]].forEach(([a,b],i)=>i?ctx.lineTo(x+w*a,y+h*b):ctx.moveTo(x+w*a,y+h*b));ctx.closePath();ctx.clip();ctx.drawImage(basket,x,y,w,h);ctx.restore();
}
async function premiumExport({title,subtitle,meta,art,sections,summary,footer,basketItems=null}){
 const W=1100, M=58, CW=W-2*M, c=document.createElement('canvas'),ctx=c.getContext('2d');
 const color={deep:'#07383f',teal:'#0b5b63',muted:'#42767b',gold:'#a47718',light:'#f5d98b',paper:'#f4f9f8',white:'#ffffff',line:'#d9e6e3'};
 const isOrder=Array.isArray(basketItems);
 const allPhotos=[isOrder?null:A.logo,isOrder?basketArt:art,...sections.flatMap(s=>(s.items||[]).map(i=>i.photo))];const loaded=await Promise.all(allPhotos.map(exportPhoto));let logo=loaded[0],hero=loaded[1],photoIndex=2;
 let commands=[],y=0;
 function rect(x,yy,w,h,fill,r=0,stroke=null){commands.push(()=>{ctx.beginPath();ctx.roundRect(x,yy,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke();}});}
 function text(value,x,yy,max,size,weight,fill,lineHeight=Math.ceil(size*1.38)){const lines=exportWrap(ctx,value,max,size,weight);commands.push(()=>{ctx.font=exportFont(size,weight);ctx.fillStyle=fill;ctx.textBaseline='top';lines.forEach((l,i)=>ctx.fillText(l,x,yy+i*lineHeight));});return lines.length*lineHeight;}
 function photo(im,x,yy,w,h){if(!im)return;commands.push(()=>{const scale=Math.min(w/im.naturalWidth,h/im.naturalHeight);const iw=im.naturalWidth*scale,ih=im.naturalHeight*scale;ctx.drawImage(im,x+(w-iw)/2,yy+(h-ih)/2,iw,ih);});}
 // Shared export header: title on the left, filled order basket or calculator logo on the right.
 const artW=isOrder?360:300,artX=W-M-artW,titleX=M,titleWidth=artX-titleX-32;
 const titleH=exportWrap(ctx,title,titleWidth,47,800).length*60;
 const subH=exportWrap(ctx,subtitle,titleWidth,27,600).length*37;
 const textH=titleH+5+subH;
 const basketH=isOrder?artW*(hero?hero.naturalHeight/hero.naturalWidth:.451):0;
 const artH=isOrder?basketH*1.28:145;
 const headH=Math.ceil(Math.max(isOrder?270:230,textH+80,artH+64));
 const titleY=Math.round((headH-textH)/2);
 commands.push(()=>{let g=ctx.createLinearGradient(0,0,W,headH);g.addColorStop(0,'#062f36');g.addColorStop(1,'#126b70');ctx.fillStyle=g;ctx.fillRect(0,0,W,headH);ctx.strokeStyle='#ffffff18';ctx.lineWidth=2;for(let j=0;j<5;j++){ctx.beginPath();ctx.moveTo(W-300+j*48,0);ctx.lineTo(W-520+j*48,headH);ctx.stroke();}});
 text(title,titleX,titleY,titleWidth,47,800,color.light,60);
 text(subtitle,titleX,titleY+titleH+5,titleWidth,27,600,'#d9eeeb',37);
 if(isOrder){
  const basketY=(headH-artH)/2+basketH*.28;
  commands.push(()=>drawOrderBasket(ctx,hero,basketItems,loaded.slice(2),artX,basketY,artW,basketH));
 }else{
  if(logo)photo(logo,artX,(headH-145)/2,artW,145);else text('DGC eStore',artX,(headH-50)/2,artW,36,800,color.light);
 }
 rect(0,headH,W,6,'#d4af37');y=headH+37;
 if(meta){y+=text(meta,M,y,CW,21,650,color.muted)+25;}
 for(const section of sections){const sy=y;const headingH=exportWrap(ctx,section.title,CW-48,26,800).length*36;let rowsY=sy+24+headingH+15;const start=commands.length;
   text(section.title,M+24,sy+20,CW-48,26,800,color.gold,36);
   if(section.rows){for(const [label,value] of section.rows){const top=rowsY, labelW=370, valueX=M+labelW+38,valueW=CW-labelW-62;const lh=text(label,M+24,top,labelW,23,600,color.muted,32);const vh=text(value,valueX,top,valueW,25,700,color.teal,34);rowsY+=Math.max(lh,vh)+15;rect(M+24,rowsY-6,CW-48,1,color.line);rowsY+=10;}}
   if(section.items){for(const item of section.items){const im=loaded[photoIndex++];const top=rowsY,ix=M+24,has=!!im,tx=has?ix+124:ix,tw=W-M-24-tx;let pos=top+3;if(has){rect(ix,top,104,104,'#eef6f4',15,color.line);photo(im,ix+7,top+7,90,90);}pos+=text(item.name,tx,pos,tw,29,800,color.teal,39);pos+=text(item.pkg,tx,pos+3,tw,23,600,color.muted,32)+6;pos+=text(item.price,tx,pos,tw,25,750,color.teal,35);if(item.details)pos+=text(item.details,tx,pos+6,tw,23,500,color.teal,32)+6;rowsY=Math.max(pos,top+(has?104:0))+19;rect(ix,rowsY-5,CW-48,1,color.line);rowsY+=10;}}
   if(section.note){rowsY+=text(section.note,M+24,rowsY,CW-48,23,500,color.teal,33)+8;}
   const h=rowsY-sy+9;const old=commands.splice(start);rect(M,sy,CW,h,color.white,20,color.line);rect(M,sy+22,5,headingH,'#d4af37',2);commands.push(...old);y=sy+h+24;
 }
 if(summary){let sy=y;const sh=exportWrap(ctx,summary.label,CW-48,24,800).length*34;const vh=exportWrap(ctx,summary.value,CW-48,42,800).length*55;let noteH=summary.note?exportWrap(ctx,summary.note,CW-48,23,500).length*32:0;rect(M,sy,CW,24+sh+10+vh+noteH+26,color.deep,20);text(summary.label,M+24,sy+20,CW-48,24,800,color.light,34);text(summary.value,M+24,sy+24+sh,CW-48,42,800,color.white,55);if(summary.note)text(summary.note,M+24,sy+24+sh+vh+4,CW-48,23,500,'#c7e1df',32);y=sy+24+sh+10+vh+noteH+26+30;}
 if(footer)y+=text(footer,M,y,CW,22,500,color.muted,31)+24;
 const bottom=y;rect(0,bottom,W,114,color.deep);rect(0,bottom,W,4,'#d4af37');text('CHAT US TO ORDER  ·  m.me/dgcestore',M,bottom+23,CW,25,750,color.light);text('facebook.com/dgcestore  •  DGC eStore © 2026',M,bottom+64,CW,22,500,'#e1f1ee');
 c.width=W;c.height=Math.ceil(bottom+114);ctx.fillStyle=color.paper;ctx.fillRect(0,0,c.width,c.height);commands.forEach(draw=>draw());ctx.save();ctx.globalAlpha=.12;ctx.fillStyle="#0d5d65";ctx.font="700 27px Arial";ctx.translate(W/2,c.height/2);ctx.rotate(-Math.PI/7);ctx.textAlign="center";ctx.fillText("DGC eStore Property",0,0);ctx.restore();
 return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('PNG generation failed')),'image/png'));
}
async function receiptCanvas(d){const cust=d.customer||{};return premiumExport({title:'OFFICIAL ORDER FORM',subtitle:'Order request · Awaiting confirmation',meta:`${d.id}  |  ${d.date} (PHT)`,basketItems:d.items,sections:[{title:'01  CUSTOMER DETAILS',rows:customerRows(cust).length?customerRows(cust):[['Status','Checkout details not yet provided']]},{title:'02  ORDER DETAILS',items:d.items.map((x,i)=>{const p=products.find(p=>p.id===x.productId)||products.find(p=>p.name===x.name);return {name:`${i+1}. ${x.name}`,pkg:x.pkg,price:`${x.qty} × ${x.price===null?'Quote required':money(x.price)}  =  ${x.price===null?'Pending quote':money(x.price*x.qty)}`,details:x.details,photo:A[x.artKey]||(p?A[packageArt(p,p.packages.find(k=>k.name===x.pkg))]:null)};})}],summary:{label:d.quotes?'KNOWN SUBTOTAL':'TOTAL AMOUNT',value:money(d.total),note:d.quotes?`Final total pending quote for ${d.quotes} item(s).`:null},footer:'Order request only, not proof of payment. Send this form manually through DGC Messenger for confirmation.'});}
