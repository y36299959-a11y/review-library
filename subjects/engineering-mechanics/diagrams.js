const ink = "#20384c";
const force = "#b23220";
const reaction = "#086972";
const gray = "#647b8f";
const soft = "#dce9f1";

function drawing(canvas) {
  const {width, height} = canvas.getBoundingClientRect();
  const density = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(width * density);
  canvas.height = Math.round(height * density);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(density, 0, 0, density, 0, 0);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  function line(x1, y1, x2, y2, color = ink, weight = 2) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
  }
  function polygon(points, color, fill) {
    ctx.beginPath(); ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    if (fill) {ctx.fillStyle = fill; ctx.fill();}
    ctx.stroke();
  }
  function arrow(x1,y1,x2,y2,color=force) {
    line(x1,y1,x2,y2,color,2.4);
    const angle = Math.atan2(y2-y1,x2-x1);
    polygon([[x2,y2], [x2-8*Math.cos(angle-.42),y2-8*Math.sin(angle-.42)],
      [x2-8*Math.cos(angle+.42),y2-8*Math.sin(angle+.42)]],color,color);
  }
  function label(text,x,y,color=ink,align="center",small=false) {
    ctx.font = (small ? "13px" : "15px") + " system-ui, Microsoft YaHei, sans-serif";
    ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillStyle = color;
    ctx.fillText(text,x,y);
  }
  function circle(x,y,r=4,stroke=ink,fill="#fbfdff") {
    ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2);
    ctx.strokeStyle=stroke; ctx.fillStyle=fill; ctx.lineWidth=1.8;
    ctx.fill(); ctx.stroke();
  }
  function support(x,y,roller=false) {
    polygon([[x,y],[x-11,y+15],[x+11,y+15]],ink,"#fbfdff");
    if(roller){
      circle(x-6,y+18,2.6); circle(x+6,y+18,2.6);
    }
    const ground = y+(roller?22:15);
    line(x-16,ground,x+16,ground);
    circle(x,y);
  }
  function dashed(x1,y1,x2,y2,color=gray) {
    ctx.save(); ctx.setLineDash([5,4]); line(x1,y1,x2,y2,color,1.3); ctx.restore();
  }
  return {width,height,ctx,line,polygon,arrow,label,circle,support,dashed};
}

const painters = {
  bar(g) {
    const {width:w,height:h,line,arrow,label,circle}=g;
    const a=w*.2,b=w*.8,d=(a+b)/2,y=h*.45;
    line(a,y,b,y,ink,3.5);
    circle(a,y); circle(b,y);
    arrow(a,y-4,a,y-35,reaction); label("Aᵧ",a-14,y-31,reaction);
    arrow(a+4,y,a+34,y,reaction); label("Aₓ",a+27,y-13,reaction);
    arrow(d,y+4,d,y+37); label("10 kN",d-7,y+53,force);
    arrow(b-2,y+4,b-23,y+32,reaction); label("T",b-14,y+39,reaction);
    label("A",a-4,y+19); label("B",b+9,y-13); label("D",d,y-13);
  },
  brace(g) {
    const {width:w,height:h,line,arrow,label,circle}=g;
    const y=.30*h, length=.40*h;
    const b=w*.60,c=b-length*.75;
    line(b,y,c,y+length,ink,3.5); circle(b,y); circle(c,y+length);
    arrow(b+2,y-3,b+19,y-25,reaction); label("T",b+32,y-20,reaction);
    arrow(c-2,y+length+3,c-19,y+length+25,reaction); label("T",c-32,y+length+20,reaction);
    label("B",b-14,y); label("C",c+14,y+length);
  },
  whole(g) {
    const {width:w,height:h,line,arrow,label,circle}=g;
    const a=w*.23,b=w*.79,y=h*.38,c=a+(b-a)/4,d=(a+b)/2;
    const bottom=y+Math.min(60,(b-c)*4/3);
    line(a,y,b,y,ink,3.5); line(b,y,c,bottom,ink,3.5);
    circle(a,y); circle(b,y); circle(c,bottom);
    arrow(a,y-4,a,y-30,reaction); arrow(a-4,y,a-30,y,reaction);
    arrow(c,bottom-4,c,bottom-28,reaction); arrow(c+4,bottom,c+31,bottom,reaction);
    arrow(d,y+4,d,y+30); label("10 kN",d+8,y+45,force);
    label("A",a+11,y-10); label("B",b+10,y-10); label("C",c-13,bottom+10);
  },
  beam(g) {
    const {width:w,height:h,line,arrow,label,support,ctx}=g;
    const a=.10*w,b=.90*w,span=b-a, y=.60*h, qy=.30*h;
    line(a,y,b,y,ink,4);
    support(a,y); support(b,y,true);
    line(a,qy,a+span/2,qy,force,1.6);
    for(let i=0;i<=7;i++){const x=a+span*i/14;arrow(x,qy,x,y-5);}
    label("4 kN/m",a+span*.24,qy-15,force);
    const point=a+span*2/3;
    arrow(point,qy,point,y-5); label("6 kN",point,qy-15,force);
    const center=b-8, cy=.36*h;
    ctx.beginPath(); ctx.arc(center,cy,15,.48,5.30); ctx.strokeStyle=force; ctx.lineWidth=2.2; ctx.stroke();
    arrow(center+6,cy-16,center+11,cy-12);
    label("8 kN·m",center,cy-30,force);
    label("A",a,y+31);label("B",b,y+34);
    const dimY=h-23, middle=(a+b)/2;
    line(a,dimY,b,dimY,gray,1);for(const x of [a,middle,point,b])line(x,dimY-4,x,dimY+4,gray,1.2);
    label("3 m",(a+middle)/2,dimY+12,gray,"center",true);
    label("1 m",(middle+point)/2,dimY+12,gray,"center",true);
    label("2 m",(point+b)/2,dimY+12,gray,"center",true);
  },
  truss(g) {
    const {width:w,height:h,line,arrow,label,support,circle,dashed}=g;
    const c=w/2, y=.28*h, bottom=.72*h, dx=Math.min(.34*w,.75*(bottom-y));
    const a=c-dx,b=c+dx;
    line(a,bottom,c,y,ink,3.4);line(c,y,b,bottom,ink,3.4);line(a,bottom,b,bottom,ink,3.4);
    support(a,bottom);support(b,bottom,true);circle(c,y);
    arrow(c,10,c,y-6);label("16 kN",c+14,y*.45,force,"left");
    label("A",a-20,bottom);label("B",b+20,bottom);label("C",c-16,y);
    dashed(c,y+7,c,bottom-2);
    label("4 m",c+17,(y+bottom)/2,gray,"left",true);
    label("3 m",(c+a)/2,bottom+17,gray,"center",true);
    label("3 m",(c+b)/2,bottom+17,gray,"center",true);
  },
  platform(g) {
    const {width:w,height:h,line,arrow,label,circle,polygon}=g;
    const s=Math.min((w-100)/4.6,(h-50)/3.3),a=(w-4*s)/2,y=h-30;
    polygon([[a,y],[a+4*s,y],[a,y-3*s]],ink,soft);
    arrow(a,y,a+4.48*s,y,gray);
    arrow(a,y,a,y-3.29*s,gray);
    label("x",a+4.54*s,y,gray,"left",true); label("y",a+10,y-3.26*s,gray,"left",true);
    for(const [x,z,name,ox,oy] of [[0,0,"A",0,16],[4,0,"B",0,16],[0,3,"C",-15,0]]) {
      circle(a+x*s,y-z*s,4,reaction);label(name,a+x*s+ox,y-z*s+oy,reaction);
    }
    for(const [x,z,name] of [[1,1,"12 kN"],[1,2,"6 kN"]]){
      const px=a+x*s,py=y-z*s;
      circle(px,py,6,force);line(px-2.5,py-2.5,px+2.5,py+2.5,force,1.5);line(px-2.5,py+2.5,px+2.5,py-2.5,force,1.5);
      label(name,px+13,py,force,"left");
    }
  },
  centroid(g) {
    const {width:w,height:h,line,label,circle,polygon,dashed}=g;
    const s=Math.min((w-80)/6,(h-40)/4),a=(w-6*s)/2,y=h-24;
    const point=(x,z)=>[a+x*s,y-z*s];
    polygon([[0,0],[6,0],[6,2],[4,2],[4,4],[0,4]].map(v=>point(...v)),ink,soft);
    dashed(...point(4,4),...point(6,4));dashed(...point(6,4),...point(6,2));
    const [cx,cy]=point(2.6,1.8);
    circle(cx,cy,4,reaction,reaction);
    dashed(...point(2.6,0),cx,cy);dashed(...point(0,1.8),cx,cy);
    label("C",cx+10,cy-8,reaction,"left");
    label("(2.60, 1.80) cm",cx+13,cy+11,reaction,"left",true);
    label("切去",...point(5,3),gray,"center",true);
    label("6 cm",...point(3,-.37),gray,"center",true);
    const [lx,ly]=point(0,2);
    label("4 cm",lx-9,ly,gray,"right",true);
    line(...point(0,0),...point(0,4),ink,2);
  },
  incline(g) {
    const {width:w,height:h,line,arrow,label,polygon}=g;
    const theta=Math.PI/6, tx=Math.cos(theta),ty=-Math.sin(theta),nx=-Math.sin(theta),ny=-Math.cos(theta);
    const x=w*.53,y=h*.67;
    const at=(t,n)=>[x+t*tx+n*nx,y+t*ty+n*ny];
    const reach=Math.min(w*.38,h*.52);
    line(...at(-reach,0),...at(reach,0),ink,3);
    polygon([at(-26,0),at(26,0),at(26,36),at(-26,36)],ink,soft);
    const [cx,cy]=at(0,20);
    arrow(cx,cy,cx,cy+55,force);label("P",cx+11,cy+49,force,"left");
    arrow(cx-62,cy,cx-5,cy,force);label("H",cx-58,cy-13,force);
    arrow(...at(0,3),...at(0,67),reaction);
    label("N",...at(0,79),reaction);
    arrow(...at(25,-6),...at(71,-6),reaction);
    label("Fₛ 正向",...at(63,12),reaction,"left",true);
    const [lx,ly]=at(-reach,0);
    line(lx,ly,lx+45,ly,gray,1.2);label("30°",lx+36,ly+13,gray,"center",true);
  },
  tipping(g) {
    const {width:w,height:h,line,arrow,label,circle,polygon,dashed}=g;
    const horizontal=Number(document.getElementById("push").value);
    const y=h-42, top=.27*h, wBox=Math.min(208,.42*w),right=(w+wBox)/2,left=right-wBox;
    const tippingForce=800*.30/.90;
    const d=Math.max(0,.30-.90*horizontal/800), xr=right-d/.60*wBox;
    polygon([[left,top],[right,top],[right,y],[left,y]],ink,soft);
    line(left-26,y,right+30,y,ink,2.9);
    const center=(left+right)/2;
    arrow(center,top+15,center,top+39,force);label("P",center-12,top+27,force);
    if(horizontal>0){
      arrow(right,top,right+Math.min(69, .22*w),top,force);
      label("H",right+23,top-13,force);
    }
    if(horizontal<tippingForce){
      arrow(xr,y-3,xr,y-43,reaction);label("N",xr+10,y-42,reaction,"left");
      if(horizontal>0){
        arrow(xr-2,y-3,xr-31,y-3,reaction);
        label("Fₛ",xr-35,y-13,reaction,"right",true);
      }
      dashed(xr,y+4,xr,y+17);dashed(right,y+4,right,y+17);
      line(xr,y+16,right,y+16,gray,1);
      label("d",Math.min(right-5,(xr+right)/2),y+27,gray,"center",true);
    }
    circle(right,y,4,reaction);
    label("B",right+14,y+12);
  }
};

const push=document.getElementById("push");
const pushValue=document.getElementById("push-value");
const pushStatus=document.getElementById("push-status");
const tip=document.getElementById("tipping");
function updatePush() {
  const horizontal=Number(push.value);
  const distance=.30-.90*horizontal/800;
  pushValue.value=horizontal+" N";
  pushStatus.value=distance>0
    ? "静止平衡可成立，法向合力距 B 为 "+(distance*100).toFixed(1)+" cm。"
    : "已越过翻倒阈值，静止平衡无法维持。";
  painters.tipping(drawing(tip));
}

const observe=new ResizeObserver(entries=>{
  for(const entry of entries){
    const canvas=entry.target;
    if(entry.contentRect.width>0) painters[canvas.id](drawing(canvas));
  }
});
for(const canvas of document.querySelectorAll("canvas")) observe.observe(canvas);
if(push){
  push.addEventListener("input",updatePush);
  updatePush();
}
