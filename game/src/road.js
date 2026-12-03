const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function trackPoint(seg){return Math.sin(seg*.007)*.72+Math.sin(seg*.017+1.7)*.31+Math.sin(seg*.0031)*.5;}
export function paintRoad(ctx,st,w,h){
 const horizon=125,base=horizon+280,segments=58,offset=st.distance||0, weather=st.race?.weather||'dry';
 const night=weather==='night', rain=weather==='rain'||weather==='storm';
 const sky=ctx.createLinearGradient(0,0,0,horizon+50);sky.addColorStop(0,night?'#071321':rain?'#526e78':'#347c91');sky.addColorStop(1,night?'#27334c':rain?'#9aaeb0':'#f3b36c');ctx.fillStyle=sky;ctx.fillRect(0,0,w,horizon+50);
 ctx.fillStyle=night?'#18263a':rain?'#667d7c':'#d8a877';ctx.beginPath();ctx.moveTo(0,horizon+20);for(let x=0;x<=w;x+=60){const y=horizon+20+Math.sin(x*.013+offset*.0003)*19;ctx.lineTo(x,y)}ctx.lineTo(w,base);ctx.lineTo(0,base);ctx.fill();
 ctx.fillStyle=night?'#152336':'#536657';ctx.fillRect(0,base,w,h-base);
 let last={x:w/2,y:base};
 for(let i=segments;i>0;i--){const z=i/segments,seg=offset/160+i,elevation=Math.sin((seg+offset/420)*.012)*18+Math.sin((seg+offset/420)*.029)*5,y=horizon+(1-z)*(h-horizon)+elevation*(1-z),curve=trackPoint(seg),x=w/2+curve*(1-z)*430+Math.sin((offset/650+i*.35))*(1-z)*32;const width=32+(1-z)*670;
   const stripe=Math.floor((seg+offset/380)%2);ctx.fillStyle=stripe?(night?'#7f3441':'#dfefdc'):(night?'#242d42':'#f5f1e6');ctx.beginPath();ctx.moveTo(last.x-last.w*.58,last.y);ctx.lineTo(x-width*.58,y);ctx.lineTo(x-width*.5,y+Math.max(2,(1-z)*18));ctx.lineTo(last.x-last.w*.5,last.y);ctx.fill();
   ctx.fillStyle=night?'#333c51':rain?'#424e53':stripe?'#44484b':'#393d40';ctx.beginPath();ctx.moveTo(x-width/2,y);ctx.lineTo(x+width/2,y);ctx.lineTo(x+width/2,y+Math.max(2,(1-z)*20));ctx.lineTo(x-width/2,y+Math.max(2,(1-z)*20));ctx.fill();
   ctx.strokeStyle=night?'#d6bd83':'#e7d9a2';ctx.lineWidth=Math.max(1,(1-z)*4);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(last.x,last.y);ctx.stroke();
   if(i%7===0){const side=i%14===0?-1:1, ox=x+side*(width*.62+20*(1-z));ctx.fillStyle=night?'#ffda91':'#e0d5ad';ctx.fillRect(ox,y-28*(1-z),Math.max(2,5*(1-z)),Math.max(5,28*(1-z)));ctx.fillStyle='#ffdf91';ctx.beginPath();ctx.arc(ox,y-29*(1-z),Math.max(2,5*(1-z)),0,Math.PI*2);ctx.fill();}
   if(i%5===0){ctx.fillStyle='#d4e1d0';ctx.fillRect(x-width*.14,y,Math.max(1,width*.012),Math.max(2,(1-z)*17));ctx.fillRect(x+width*.13,y,Math.max(1,width*.012),Math.max(2,(1-z)*17));}
   last={x,y,w:width};
 }
 // competitors remain part of the same perspective road scene
 for(let i=11;i>=0;i--){const p=st.rivals?.[i];if(!p)continue;const d=(p.progress-(st.progress||0));if(Math.abs(d)>820)continue;const z=clamp(1-Math.abs(d)/820,.08,.85),x=w/2+(p.lane-(st.lane||0))*310*z+trackPoint((offset+d)/160)*(1-z)*330,y=horizon+(1-z)*330,size=8+z*36;drawCar(ctx,x,y,size,p.color,false);}
 drawCar(ctx,w/2+(st.lane||0)*245,h-120,44,st.car?.color||'#f5b942',true);
 if(rain){ctx.strokeStyle='rgba(193,229,240,.35)';ctx.lineWidth=1;for(let i=0;i<42;i++){const x=(i*137+offset*.31)%w,y=(i*83+offset*.7)%(horizon+245);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-6,y+13);ctx.stroke();}}
}
function drawCar(ctx,x,y,s,color,player){ctx.save();ctx.translate(x,y);ctx.fillStyle='rgba(0,0,0,.42)';ctx.beginPath();ctx.ellipse(0,s*.12,s*.62,s*.24,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-s*.38,s*.34);ctx.lineTo(-s*.48,-s*.08);ctx.lineTo(-s*.29,-s*.48);ctx.lineTo(s*.29,-s*.48);ctx.lineTo(s*.48,-s*.08);ctx.lineTo(s*.38,s*.34);ctx.closePath();ctx.fill();ctx.fillStyle=player?'#d8f5f4':'#bdd6df';ctx.fillRect(-s*.23,-s*.37,s*.46,s*.2);ctx.fillStyle='#171c22';ctx.fillRect(-s*.51,s*.08,s*.13,s*.27);ctx.fillRect(s*.38,s*.08,s*.13,s*.27);ctx.fillStyle='#ffe7b4';ctx.fillRect(-s*.3,s*.24,s*.12,s*.07);ctx.fillRect(s*.18,s*.24,s*.12,s*.07);if(player){ctx.strokeStyle='#fff1bd';ctx.lineWidth=2;ctx.stroke();}ctx.restore();}
