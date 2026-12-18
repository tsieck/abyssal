// Build a transparent 600 × 440 plate at double resolution once on load.
// The distant lights and the docking crane remain legible after glyph sampling.
function stationArt() {
  const canvas = document.createElement('canvas');
  canvas.width = 1200; canvas.height = 880;
  const g = canvas.getContext('2d');
  g.scale(2, 2);
  g.lineJoin = 'round';
  let seed = 913236;
  const rand = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const ink = '#041422', coal = '#081e2e', silver = '#8bced2', verdigris = '#35738a';
  function gradient(gr, stops) {
    stops.forEach((c,i) => gr.addColorStop(i/(stops.length-1), c));
    return gr;
  }
  function across(x,w,...colors) {
    return gradient(g.createLinearGradient(x,0,x+w,0),colors);
  }
  function down(y,h,...colors) {
    return gradient(g.createLinearGradient(0,y,0,y+h),colors);
  }
  function rect(c,x,y,w,h) { g.fillStyle=c; g.fillRect(x,y,w,h); }
  function shape(pts) {
    g.beginPath();
    for (let i=0;i<pts.length;i+=2) g.lineTo(pts[i],pts[i+1]);
  }
  function poly(c,...pts) { shape(pts); g.fillStyle=c; g.fill(); }
  function line(c,w,...pts) { shape(pts); g.strokeStyle=c; g.lineWidth=w; g.stroke(); }
  function oval(c,x,y,a,b) {
    g.beginPath(); g.ellipse(x,y,a,b,0,0,2*Math.PI);
    g.fillStyle=c; g.fill();
  }
  function glow(x,y,r,c) {
    const halo = g.createRadialGradient(x,y,0,x,y,r);
    halo.addColorStop(0,c+'ea'); halo.addColorStop(.2,c+'81');
    halo.addColorStop(.48,c+'29'); halo.addColorStop(1,c+'00');
    g.save(); g.globalCompositeOperation='lighter';
    rect(halo,x-r,y-r,r*2,r*2); g.restore();
  }
  function steel(x,w) {
    return across(x,w,'#0a2334','#20465b','#081d30','#153548','#326479','#67aab3','#16364b');
  }
  function pipe(w,...pts) {
    line(ink,w+4,...pts); line('#284a5f',w,...pts);
    g.save(); g.translate(w*.23,-w*.26);
    line('#6399a5',w*.22,...pts); g.restore();
  }
  function cable(x,y,u,v,sag,w=2.4) {
    g.beginPath(); g.moveTo(x,y);
    g.quadraticCurveTo((x+u)*.5,(y+v)*.5+sag,u,v);
    g.strokeStyle=ink; g.lineWidth=w; g.stroke();
  }
  function ring(x,y,r,h=9) {
    oval('#5a9bac',x,y,r,h*.68);
    rect(steel(x-r,r*2),x-r,y,r*2,h);
    line(ink,2,x-r,y+h,x+r,y+h);
    line('#8ce2de',1.7,x+r*.39,y+1,x+r-.5,y+1);
    for(let p=-r+5;p<r;p+=9) rect('#01092592',x+p,y+3,3,h*.4);
  }
  function railing(x,y,w,h) {
    line(ink,2.6,x,y-h,x+w,y-h);
    line('#67a6b1',1,x,y-h-1,x+w,y-h-1);
    line('#37667b',1,x,y-h*.44,x+w,y-h*.44);
    const steps=Math.ceil(w/14);
    for(let i=0;i<=steps;i++) line('#163744',2.7,x+w*i/steps,y-h,x+w*i/steps,y);
  }
  function strut(x,y,u,v,r) {
    g.save(); g.translate(x,y); g.rotate(-Math.atan2(u-x,v-y));
    const len=Math.hypot(v-y,u-x);
    rect(steel(-r,2*r),-r,0,2*r,len);
    for(let k of [.13,.3,.75,.82,.94]){
      rect(ink,-r-2,k*len,2*r+4,6);
      rect('#397184',-r-2,k*len,2*r+4,1.8);
    }
    rect('#0a1a28',-1.55*r,len-8,r*3.1,13);
    g.restore();
  }
  function bridge(x,u,y) {
    const n=Math.ceil((u-x)/25),w=(u-x)/n;
    railing(x,y,u-x,14);
    rect(ink,x,y,u-x,7);
    rect('#517b83',x,y,u-x,2);
    for(let i=0;i<n;i++){
      let t=x+i*w;
      line('#153145',5,t,y+6,t+w*.5,y+23,t+w,y+6);
    }
    rect('#061925',x,y+23,u-x,4);
  }
  // Riveted pressure skin lit from the water above and to the right.
  function cap(x,y,r,h,panels,tone) {
    g.save();g.translate(x,y);g.scale(1,h/r);
    const shell=gradient(g.createRadialGradient(r*.5,-r*.97,0,r*.29,-r*.62,r*1.35),
      ['#cbfffa',tone,'#246079','#0c314f','#04142b']);
    g.beginPath();g.arc(0,0,r,Math.PI,2*Math.PI);g.closePath();
    g.fillStyle=shell;g.fill(); g.clip();
    for(let i=0;i<panels;i++){
      const a=i/panels*Math.PI, cx=r*Math.cos(a);
      g.beginPath();g.moveTo(0,-r);
      g.bezierCurveTo(.62*cx,-.91*r,cx,-.37*r,cx,0);
      g.lineWidth=r*.05;g.strokeStyle='#092238c4';g.stroke();
      g.translate(1.8,0);g.lineWidth=1.6;g.strokeStyle='#a3eefa9c';g.stroke();g.translate(-1.8,0);
    }
    for(let i=0;i<550;i++){
      const dx=(2*rand()-1)*r,dy=-r*rand();
      rect(rand()>.4?'#082b401a':'#68bfd326',dx,dy,.4+rand()*2,rand()*11);
    }
    for(let i=1;i<=3;i++)line('#133a4f8f',1.3,-r,-r*.22*i,r,-r*.22*i);
    g.beginPath(); g.arc(0,0,r-2,Math.PI,2*Math.PI); g.lineWidth=4;
    g.strokeStyle=across(-r,2*r,'#12708f','#68dbe6','#dbffff');g.stroke();
    g.restore();
  }
  // A curved band of warm windows with dark frames, curtains and consoles.
  function windows(x,y,r,h,n,cool=false) {
    const light=cool?['#035f83','#52fff6','#d1fffb','#1299af']:['#ad4720','#ffba42','#fff4ad','#f48924'];
    const pane=down(y,h,...light);
    rect('#051527',x-r-2,y-3,2*r+4,h+7);
    for(let i=0;i<n;i++){
      const a=Math.PI*i/n,b=Math.PI*(i+1)/n;
      const X=x-r*Math.cos(a)+2, W=(Math.cos(a)-Math.cos(b))*r-4;
      if(W<1)continue;
      const pale=(i%7===0);
      rect(pale?'#288594':pane,X,y,W,h);
      if(pale)rect('#a3fcff',X,y+4,W,h*.46);
      rect('#09172655',X,y+h*.28,W,1.6);
      if(W>14)rect('#0c23308e',X+W*.62,y,1.8,h);
      if(i%4===1)rect('#3426319a',X,y,W*.38,h);
      if(rand()>.45)rect('#0f1c2fc4',X,y+h*.78,W*.6,h*.22);
      glow(X+W*.45,y+h*.5,Math.max(W*1.45,h*1.16),pale||cool?'#39c6da':'#fa7114');
    }
  }
  function light(x,y,angle) {
    g.save();g.translate(x,y);g.rotate(angle);
    rect('#16394c',-21,-11,21,22); rect('#598e9c',-19,-9,16,4);
    rect('#aaffff',-6,-8,11,16);
    rect('#fffede',-4,-6,10,12);
    glow(0,0,34,'#47c5fc'); g.restore();
  }

  // Foundation struts and a flexible gas umbilical.
  cable(73,192,53,405,105,5);
  cable(92,228,212,282,188,8);
  cable(281,294,449,303,156,6);
  strut(108,252,72,403,13);
  strut(147,252,172,417,12);
  strut(215,259,181,423,18);
  strut(328,263,357,415,18);
  strut(414,288,407,403,12);
  strut(494,282,520,408,16);
  for (let x of [86,219,411]) {
    line('#184059',6,x,383,x+76,305);
    line('#0c2638',7,x,300,x+84,389);
  }
  pipe(8,254,289,254,341,225,364,225,407);
  pipe(5,266,287,266,351,239,371,239,410);
  pipe(8,459,321,459,351,481,365,481,406);
  pipe(6,506,303,531,311,539,343,578,369,579,417);
  bridge(105,465,288);
  bridge(138,233,200);

  // Main hoist. Its little bathyscaphe waits between dives.
  const boom = [[360,188],[347,162],[475,74],[497,82]];
  line(ink,7,...boom.flat(),360,188);
  line('#61b2c0',3,347,160,475,72,497,80);
  for(let i=0;i<7;i++){
    const dx=18.2*i,dy=-12.6*i;
    line('#28536a',5,347+dx,162+dy,370+dx,181+dy-i*1.9,365+dx,149+dy);
  }
  line('#133144',4,337,181,340,83,374,158);
  line('#69a1a5',2,340,83,475,72);
  line(ink,3,340,83,475,74);
  line('#326479',2,340,83,398,125);
  rect(steel(333,26),333,150,26,57);
  ring(346,147,18,6);
  oval('#092335',490,83,11,11);oval('#83c3ca',490,83,6,6);
  line(ink,3,489,88,489,141,478,153);
  line(ink,2,494,88,494,141,505,154);
  cable(354,161,487,89,59,2);
  cable(354,164,482,143,95,3);
  line('#86d1ce',3,474,184,509,184);
  rect('#09283c',477,174,5,11);rect('#09283c',503,174,5,11);
  rect('#17384e',462,155,14,21);
  oval(down(149,31,'#fff2ac','#ffac27','#b84e16','#42211d'),490,165,26,16);
  rect('#162231',470,158,41,12);
  rect('#72e9f8',486,158,14,10);
  oval('#fef8dc',515,166,7,8); glow(516,166,27,'#5ed4fa');
  rect('#a1dad6',471,151,37,3);

  // Tall relay tower at the left.
  cable(127,62,211,189,82,3);cable(127,71,241,184,68);
  line(ink,5,127,113,127,30);
  poly('#285265',117,115,127,49,140,113);
  line('#6ea4b6',2,127,30,135,109);
  for(let i=0;i<4;i++){
    let y=59+i*14;
    line(ink,3,122,y,134,y+13,120,y+13);
  }
  line('#174260',3,97,126,97,61,103,61);
  line('#377d8b',3,154,126,154,79,164,79);
  rect(steel(105,42),105,102,42,46);
  ring(126,99,24,7);
  cap(127,152,50,36,8,'#447f9c');
  rect(steel(77,100),77,151,100,99);
  ring(127,146,53,9);
  windows(127,159,46,18,7,true);
  ring(127,177,54);
  rect('#10263b',75,186,9,49);
  for(let i=0;i<5;i++)rect('#438592',73,189+i*7,26,3);
  windows(127,219,45,14,8);
  railing(69,201,115,14);
  ring(127,201,59,10);
  ring(127,236,54,9);
  poly('#0b2136',75,245,179,245,153,271,101,271);
  ring(127,262,34);
  pipe(6,83,160,70,167,70,254,85,269,89,310);
  light(72,205,Math.PI-.21);
  oval('#ffb350',127,30,5,7); glow(127,30,26,'#ff5f1a');

  // The smaller science deck.
  cap(461,245,65,43,9,'#2d89a1');
  rect(steel(396,130),396,242,130,61);
  ring(461,240,67,8);
  windows(461,251,62,19,8);
  ring(461,272,71,8);
  line('#80a391',5,406,286,521,286);
  ring(461,295,69,10);
  poly('#0a2234',392,306,530,306,496,331,424,331);
  ring(461,321,47,8);
  light(535,273,-.21);

  // Grand central pressure dome and observation gallery.
  poly(down(257,68,'#376780','#0c273b','#031527'),165,258,376,258,335,321,207,321);
  for(let i=0;i<11;i++) {
    const x=176+18*i;
    line('#07192a',6,x,265,270+(x-270)*.68,316);
  }
  ring(270,311,70,10);
  rect(steel(169,202),169,204,202,61);
  cap(270,214,102,103,12,'#3f95ad');
  ring(270,116,25,8);oval('#96d9dc',270,114,18,5);
  ring(270,198,104,10);
  windows(270,209,100,32,13);
  railing(161,251,218,13);
  ring(270,248,112,13);
  line('#a3e4df',3,167,247,373,247);
  for(let x of [179,198,336,354]){
    oval('#091c2d',x,280,6,7);oval('#72cfe6',x,280,3,4);
  }
  light(356,278,.42);
  pipe(10,164,194,153,202,155,265,186,289,195,337);
  pipe(5,166,267,197,288,207,334);

  // A broken basalt shelf catches scraps of the observation deck light.
  for(let i=0;i<105;i++){
    const x=27+rand()*546, y=394+rand()*25;
    const h=(12+rand()*32)*Math.min(1,x/105,(600-x)/104), w=12+rand()*28;
    const a=x-w*.53, b=x+w*.58, c=x+w*.29;
    const k=Math.max(0,1-Math.abs(259-x)/66);
    poly(down(y-h,h+16,'#1b4259','#0a1c30','#040f20'),a,y-h*.37,x-w*.25,y-h,c,y-h*.85,b,y-h*.43,b-2,433,a,433);
    poly(rand()<k?'#a16b46':'#235067',a,y-h*.37,x-w*.25,y-h,c,y-h*.85,x,y-h*.65);
    poly('#04122965',a,y-h*.37,x,y-h*.65,x-3,429,a,431);
  }
  g.globalCompositeOperation='destination-in';
  rect(down(398,32,'#000','#0000'),0,0,600,440);
  rect(across(0,600,'#0000','#000','#000','#000','#000','#000','#000','#000','#0000'),0,0,600,440);
  return canvas;
}
