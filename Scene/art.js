// Painter in design coordinates. Cache detailed layers at the viewport resolution.
function painter(g){
  const line=(c,w,...v)=>{g.beginPath();for(let i=0;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.strokeStyle=c;g.lineWidth=w;g.stroke()};
  const poly=(c,...v)=>{g.beginPath();for(let i=0;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.closePath();g.fillStyle=c;g.fill()};
  const box=(c,x,y,w,h,r=0)=>{g.fillStyle=c;if(!r)g.fillRect(x,y,w,h);else{g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}};
  const oval=(c,x,y,a,b=a,theta=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,Math.abs(a),Math.abs(b),theta,0,Math.PI*2);g.fill()};
  function ramp(x,y,u,v,...colors){const r=g.createLinearGradient(x,y,u,v);colors.forEach((c,i)=>r.addColorStop(i/(colors.length-1),c));return r}
  function haze(c,x,y,a,b=a,k=1){
    g.save();g.translate(x,y);g.scale(a,b);g.globalCompositeOperation='lighter';g.globalAlpha*=k;
    const r=g.createRadialGradient(0,0,0,0,0,1);r.addColorStop(0,c);r.addColorStop(.21,c+'7f');r.addColorStop(.53,c+'29');r.addColorStop(1,c+'00');
    box(r,-1,-1,2,2);g.restore();
  }
  return {line,poly,box,oval,ramp,haze};
}
function seedRand(start){return ()=>((start=(Math.imul(start,1664525)+1013904223)>>>0)/4294967296);}
function sheet(w,h,func){
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  const g=cv.getContext('2d');g.scale(h/1000,h/1000);func(g,1000*w/h);return cv;
}
const tau=Math.PI*2, {sin,cos,atan2,abs,floor,exp,pow,min,max,sqrt}=Math;
const wrap=(x,size)=>((x%size)+size)%size;


// The bell contracts on the power stroke, changing both its height and radius.
// All the trailing filaments inherit that motion with a delay along their lengths.
function medusa(g,x,y,size,t,tilt,n,alpha=1){
  const {haze,line,poly,oval,ramp}=painter(g), pulse=pow(.5+.5*cos(t*1.7),2);
  const a=168-24*pulse, b=121+26*pulse, teal=n!==1;
  const moon=teal?'#66fcff':'#f7a6ff',veil=teal?'#16bfd2':'#ae60ee',ice=teal?'#affaf3':'#eed1ff';
  g.save();g.translate(x,y+7*sin(t*1.7));g.scale(size,size);g.rotate(tilt+.06*sin(t*.54));g.globalAlpha=alpha;
  haze(veil,0,-40,343,253,.35+pulse*.09);
  g.lineCap='round';
  for(let i=0;i<(size<.38?9:23);i++){
    const side=i%2?1:-1, q=sin(84*i+46.), root=q*(a*.87),len=196+(.5+.5*sin(i*17.2))*(i%3?282:205.);
    const path=[],right=[];
    for(let j=0;j<=25;j++){
      const f=j/25,theta=t*1.65-f*8+i*2,lag=t*1.7-3*f;
      const tx=root*(1.-.27*f)+(.26+f)*(19*sin(theta)+32*sin(3.4*f-t*.62)+18*sin(4*f+i))+36*f*f*sin(t*.76+.9);
      const ty=7+len*f+8*cos(lag)+11*sin(i);
      const r=(1.-f)*max(0,7*sin(theta*4)+6)*.85;
      path.push(tx,ty);
      if(i%4===0)right.unshift(tx+r,ty);
    }
    if(i%4===0)poly(veil+'5e',...path,...right);
    const color=i%3===0?'#b092ff':i%3===1?moon:'#4e98f5';
    line(ramp(0,5,0,len,color+'cd',color+'84',color+'18'),i%4===0?5:2.4,...path);
    const id=floor(wrap(t*.88+i*2.21,26))*2;
    oval(ice+'cf',path[id],path[id+1],2.85);
  }
  // Four folded oral arms softly twine and taper independently.
  for(let i=0;i<4;i++){
    const path=[],right=[];
    for(let j=0;j<68;j++){
      const f=j/68,angle=12*f-t*1.55+i*2.45;
      const r=(1-f)*(.53+.47*cos(angle*3.2))*12+5;
      const px=(i-1.5)*26+14*cos(angle*1.23)+12*sin(angle*3)+37*f*sin(f*4.-t*.79);
      const py=-9+(294+55*cos(13*i))*f+6*sin(i+angle*3);
      path.push(px-r,py);right.unshift(px+r,py);
    }
    poly(ramp(0,-20,0,334,ice+'e8','#7168e397','#6792ff13'),...path,...right);
    line(ice+'5e',3,...path);
  }
  const membrane=g.createRadialGradient(-26,-57,8,0,0,a*1.03);
  membrane.addColorStop(0,ice+'e0');membrane.addColorStop(.29,veil+'9f');
  membrane.addColorStop(.74,'#153b93bd');membrane.addColorStop(1,moon+'d9');
  const edge=[];
  for(let i=0;i<=84;i++){
    const p=i/84*Math.PI;
    edge.push(-a*cos(p),-b*pow(sin(p),.86)+3*sin(p*9+t));
  }
  for(let j=0;j<=84;j++){
    let r=j/84;edge.push(a*(1-2*r),8+23*sin(r*Math.PI)+6*sin(r*18*Math.PI+t*.7));
  }
  poly(membrane,...edge);
  line(moon,5,...edge);
  g.save();g.beginPath();for(let i=0;i<edge.length;i+=2)g.lineTo(edge[i],edge[i+1]);g.clip();
  for(let i=-6;i<=6;i++){
    const k=i/6, path=[];
    for(let j=0;j<=28;j++){
      const p=j/28*Math.PI*.53;
      path.push(a*k*sin(p)+9*sin(p*3-i+t*.55)*sin(p),-b*cos(p)+15*sin(p)**4);
    }
    line((i%2?moon:ice)+'99',3.4,...path);
    if(i%2) for(let j=3;j<27;j+=5)oval(ice+'c0',path[j*2],path[j*2+1],2.9);
  }
  g.restore();
  for(let i=0;i<18;i++){
    let s=i/17;oval(ice,(-.94+1.88*s)*a,5+23*sin(s*Math.PI)+6*sin(s*18*Math.PI+t*.7),3+1.7*sin(t*2+i),4);
  }
  haze(moon,-21,-b+32,135,66,.41);haze(veil,0,22,175,90,.44);
  g.restore();
}

function rayFish(g,x,y,s,t){
  g.save();g.translate(x,y);g.scale(s,s);
  const {poly,line,oval,haze,ramp}=painter(g);
  const flap=sin(t*1.33),body=ramp(-45,-47,50,91,'#326078','#081831','#0c2848');
  g.beginPath();g.moveTo(34,-4);g.quadraticCurveTo(184,16,372,72+31*sin(t));g.lineWidth=4;g.strokeStyle='#26728b';g.stroke();
  for(const j of [-1,1]){
    g.beginPath();g.moveTo(-143,0);
    g.bezierCurveTo(-82,-6,-80,j*(66+55*flap),40,j*129+flap*94);
    g.bezierCurveTo(1,j*64+flap*75,58,j*15,140,16);
    g.lineTo(-107,23);g.closePath();g.fillStyle=body;g.fill();
    g.strokeStyle='#29778b';g.lineWidth=3;g.stroke();
    for(let i=0;i<9;i++)oval('#57c4db',-66+i*11, j*(17+.62*i*i)+flap*i*6,2+i%2);
  }
  oval(body,-21,4,125,30);oval('#89eee9',-121,2,6);
  haze('#3bf3fc',-120,0,24,20);g.restore();
}
function makeArt(){
  const station=stationArt(),r=seedRand(3401);
  let base,near,stand;
  const flecks=Array.from({length:1450},()=>[r(),r(),r(),r()*tau]);
  function background(g,W){
    const {poly,box,line,ramp,haze,oval}=painter(g),rand=seedRand(9);
    box(ramp(0,0,0,1000,'#09203c','#052240','#03182c','#020c1c','#020713'),0,0,W,1000);
    haze('#04688c',W*.48,-14,W*.62,839,.54);
    haze('#1b6e8d',W*.82,501,W*.4,526,.32);
    for(let j=0;j<3;j++)for(let sign of [-1,1]){
      const x=sign<0?0:W,pts=[x,1001,x,205+j*171];
      for(let i=0;i<80;i++){
        let q=i/80;
        pts.push(x-sign*W*(.50-j*.085)*q,209+j*170+290*q+56*sin(q*14+j+sign)+61*rand()+q*133);
      }
      poly(['#03152b82','#020d1db5','#030917ea'][j],...pts,W/2,1001);
    }
    haze('#016684',stand.x+279*stand.z,stand.y+288*stand.z,640,365,.86);
    const level=stand.y+389*stand.z;
    for(let x=0;x<W;x+=16){
      const mountain=level+Math.max(x-stand.x-465*stand.z,0)*.64;
      const y=mountain+21*sin(x*.028)+33*rand();
      box('#030b16',x,y,18,1060-y);
      poly('#062341',x,y+8,x+13,y-17*rand(),x+55,y+8,x+20,y+37);
    }
    for(let j=0;j<8;j++){
      const x=stand.x+stand.z*(j*57+49),y=level+27;
      line('#183b4a',9,x,y,x+44,y-22,x+92,y+45);
    }
    g.drawImage(station,stand.x,stand.y,600*stand.z,440*stand.z);
  }
  function shelf(g,W){
    const {poly,line,haze,oval,ramp,box}=painter(g),r=seedRand(625);
    function branch(x,y,len,theta,rank,hue){
      let a=x+len*sin(theta),b=y-len*cos(theta);
      line(rank>1?'#16435a':hue+'95',rank*1.7,x,y,a,b);
      if(rank>1){branch(a,b,len*(.59+r()*.28),theta-.3-r()*.42,rank-1,hue);
                  branch(a,b,len*(.58+r()*.28),theta+.29+r()*.42,rank-1,hue)}
      else{oval(hue,a,b,1.5+r()*2.8);if(r()>.84)haze(hue,a,b,17,18,.42)}
    }
    for(let j=0;j<3;j++){
      const pts=[0,1002];
      for(let x=0;x<W+24;x+=14){
        const f=x/W,y=901+j*54-150*Math.pow(abs(f*2-1),3)+23*sin(f*22+j)+r()*28;
        pts.push(x,y);
        if(r()<.076 && j<2)branch(x,y+18,23+r()*61,(r()-.5)*.65,5,r()>.49?'#03d7b8':'#bd73d6');
        if(r()>.67)poly('#081b30',x,y+10,x-36,y-16,x-6,y-34,x+24,y-13,x+32,y+8);
      }
      poly(['#031226','#020a1b','#020714'][j],...pts,W+28,1002);
    }
    for(let i=0;i<65;i++){
      const x=W*r(),y=956-129*pow(abs(x/W*2-1),3)+r()*54;
      const c=r()>.31?'#12cebb':'#786dde';haze(c,x,y,12,10,.42);oval(c,x,y,2.3);
    }
    box(ramp(0,865,0,1000,'#02041300','#010411a5'),0,865,W,150);
  }
  function beam(g,x,y,length,angle,spread){
    const {ramp,poly,oval,haze}=painter(g);g.save();g.translate(x,y);g.rotate(angle);g.globalCompositeOperation='lighter';
    poly(ramp(0,0,length,0,'#63dcff9c','#2dcafd25','#17a5ef00'),0,-5,length,-spread,length,spread,0,5);
    glowLamp();
    function glowLamp(){haze('#46cfff',0,0,80,75,.62);oval('#dbffff',0,0,7)}
    g.restore();
  }
  return function paint(g,w,h,opts){
    const W=1000*w/h,t=opts.distance,v=opts.seconds;
    if(!base||base.width!==w||base.height!==h){
      const z=min(1.13,W/1170);
      stand={x:max(7,W*.256-z*300),y:793-z*386,z};
      base=sheet(w,h,background);near=sheet(w,h,shelf);
    }
    const {ramp,poly,oval,line,haze,box}=painter(g);g.drawImage(base,0,0);g.scale(h/1000,h/1000);
    for(let i=0;i<11;i++){
      let x=W*.46+W*.19*sin(19*i+.072*t);
      poly(ramp(x,0,x,541,'#32b7d808','#3cebf500'),x,-10,x-167,558,x-59+(.5+.5*cos(i*23))*45,558,x+21+i*5,-10);
    }
    g.save();g.translate(stand.x,stand.y);g.scale(stand.z,stand.z);
    beam(g,535,273,530,-.22+.10*sin(.19*t),95);beam(g,356,278,307,.48,55);
    beam(g,72,205,332,Math.PI-.24,70);beam(g,516,166,227,.11*sin(.33*t),45);
    haze('#ffb24a',127,30,56,56,.48+.46*sin(t*1.8));
    for(let j=0;j<25;j++){
      const f=wrap(t*22+j*19,400);
      oval('#75e9ff52',156+16*sin(j*4+t)+.06*f,109-f,2.6+.8*cos(j));
    }
    g.restore();
    const far=wrap(t*24,2900+W);
    if(far<W+480)rayFish(g,W+310-far,165+42*sin(t*.14),.62,t*.77);
    for(let j=0;j<42;j++){
      const u=wrap(542+t*31+83*sin(6.7*j)+j*14,W+910)-438;
      let y=463+119*sin(j*8.32)+47*sin(t*.27+u*.004);
      if(u<stand.x+593*stand.z&&y>stand.y+130)continue;
      const k=1+.43*sin(j*24),turn=sin(t*3.6+j*43);
      oval('#267893',u,y,12*k,3.4*k);oval('#83fff1',u+6*k,y,2.3);
      poly('#328ba2',u-7*k,y,u-19*k+turn*3,y-6,u-18*k,y+6);
    }
    const fade=min(1,W/1330),rise=wrap(.0067*t+.56,1);
    medusa(g,W*(.75+.085*cos(.065*t)),1030-rise*1260,.50*fade,t*.84+8,-.25,1,.75);
    medusa(g,W*(.875+.033*sin(.095*t)),530+91*sin(.082*t),.31*fade,t+.8,.30,0,.7);
    medusa(g,W*(.493+.085*sin(.063*t)),183+64*cos(t*.084),.36*fade,1.08*t-.4,-.16,1,.69);
    const hero=min(1.18,W/1580);
    medusa(g,W*(.652+.083*sin(t*.069)),305+76*sin(.106*t)+.036*(1-hero)*100,hero,t,.21*cos(.077*t)+.1,0);
    const visitor=wrap(t*46-35*46,W+4100);
    if(visitor<W+760)rayFish(g,W+212-visitor,675+55*sin(t*.13),1.05,t);
    g.drawImage(near,0,0,W,1000);
    const total=floor(opts.amount*min(1450,W*.74));
    for(let i=0;i<total;i++){
      const [px,py,s,p]=flecks[i],x=wrap(px*W+v*(2+5*s)+12*sin(v*.39+p),W), y=wrap(py*1000+v*(5+18*s)+7*sin(.41*v+p),1000);
      const size=2.6+4.9*s**3;
      g.globalAlpha=(.24+s*.66)*(.81+.18*sin(v+p));
      box(i%11?'#7bd7ff':'#bbffdf',x,y,size,size*1.15);
    }
    g.globalAlpha=1;
  };
}
