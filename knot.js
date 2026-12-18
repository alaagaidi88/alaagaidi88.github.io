const c=document.querySelector('canvas'),ctx=c.getContext('2d'),{sin,cos,PI}=Math;
function draw(){
 const w=c.width=c.clientWidth*2,h=c.height=c.clientHeight*2;
 const rings=[];
 for(let i=0;i<322;i++){
 let t=i*2*PI/322,a=2*t+.38,r=2+.93*cos(3*t),x=r*cos(a),y=r*sin(a),z=1.34*sin(3*t);
 let dx=-2.79*sin(3*t)*cos(a)-2*r*sin(a),dy=-2.79*sin(3*t)*sin(a)+2*r*cos(a),dz=4.02*cos(3*t);
 rings.push({x,y,z,b:Math.atan2(dy,dx),f:Math.abs(dz)/Math.hypot(dx,dy,dz),t})}
 let xs=rings.map(q=>q.x),ys=rings.map(q=>q.y),mx=Math.max(...xs),my=Math.max(...ys),lx=Math.min(...xs),ly=Math.min(...ys);
 const s=Math.min(w/(mx-lx+2.4),h/(my-ly+2.65));
 ctx.translate(w/2,h/2);ctx.scale(s,s);ctx.translate(-(mx+lx)/2,-(my+ly)/2);
 for(let {x,y,z,b,f,t} of rings.sort((a,b)=>a.z-b.z)){
 ctx.save();ctx.translate(x,y);ctx.rotate(b);
 ctx.beginPath();ctx.ellipse(0,0,.68*f+.008,.68,0,0,2*PI);
 let g=ctx.createLinearGradient(0,-.68,0,.68),u=252+25*sin(t*2)+13*cos(t),l=65+10*z;
 for(let [p,k] of [[0,1],[.12,1.17],[.35,.91],[.77,.5],[1,1.12]])g.addColorStop(p,'hsl('+u+',95%,'+Math.min(92,l*k)+'%)');
 ctx.fillStyle='#100c24';ctx.fill();ctx.lineWidth=.019;ctx.strokeStyle=g;ctx.stroke();ctx.restore()
 }
}
new ResizeObserver(draw).observe(c);draw();
