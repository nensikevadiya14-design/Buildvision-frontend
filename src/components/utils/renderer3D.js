
// ============================================================
// 3D ENGINE — Pure canvas isometric renderer
// Matches original HTML DesignStudio SpaceForge v4
// Enhanced: all 4 exterior walls visible from every camera angle
// ============================================================

export const SCALE = 1;

export function makeCamera() {
  return { theta: 0.52, phi: 0.55, dist: 1200, panX: 0, panY: -60, fov: 0.70 };
}

export function project(cam, x, y, z, CW, CH) {
  const rx  =  x * Math.cos(cam.theta) + z * Math.sin(cam.theta);
  const rz  = -x * Math.sin(cam.theta) + z * Math.cos(cam.theta);
  const ry2 =  y * Math.cos(cam.phi)   + rz * Math.sin(cam.phi);
  const rz2 = -y * Math.sin(cam.phi)   + rz * Math.cos(cam.phi);
  const depth = Math.max(1, cam.dist + rz2);
  const sc    = cam.fov * cam.dist / depth;
  return {
    sx: CW / 2 + (rx + cam.panX) * sc,
    sy: CH / 2 - (ry2 - cam.panY) * sc,
    sc, d: rz2,
  };
}

export function hRGB(hex) {
  hex = (hex || '#888888').replace(/[^0-9a-f]/gi, '');
  if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
  if (hex.length < 6)  hex = '888888';
  return { r: parseInt(hex.slice(0,2),16)||128, g: parseInt(hex.slice(2,4),16)||128, b: parseInt(hex.slice(4,6),16)||128 };
}
export function rStr(r,g,b,a) {
  r=Math.max(0,Math.min(255,r|0)); g=Math.max(0,Math.min(255,g|0)); b=Math.max(0,Math.min(255,b|0));
  return a!=null ? `rgba(${r},${g},${b},${a})` : `rgb(${r},${g},${b})`;
}
export function cLight(hex,f){ const c=hRGB(hex); return rStr(c.r*(1+f),c.g*(1+f),c.b*(1+f)); }
export function cDark(hex,f){  return cLight(hex,-f); }

function safeLinGrad(ctx, x1,y1,x2,y2, stops) {
  if (Math.abs(x2-x1)<0.5 && Math.abs(y2-y1)<0.5) return stops[stops.length-1][1];
  try {
    const g = ctx.createLinearGradient(x1,y1,x2,y2);
    stops.forEach(s => g.addColorStop(s[0],s[1]));
    return g;
  } catch(e) { return stops[0][1]; }
}

export function fillPoly(ctx, pts, fill, stroke, lw) {
  if (!pts || pts.length < 3) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].sx, pts[0].sy);
  for (let i=1;i<pts.length;i++) ctx.lineTo(pts[i].sx, pts[i].sy);
  ctx.closePath();
  if (fill)   { ctx.fillStyle=fill;   ctx.fill();   }
  if (stroke) { ctx.strokeStyle=stroke; ctx.lineWidth=lw||0.6; ctx.stroke(); }
}

// is this face's outward normal pointing toward the camera?
function isFaceVisible(cam, nx, nz) {
  return nx * Math.sin(cam.theta) + nz * Math.cos(cam.theta) > -0.15;
}

export function box3D(ctx, cam, cx,y,cz,w,h,d, col, sel, CW,CH, topC, frontC, rightC) {
  if (!w||!h||!d||w<=0||h<=0||d<=0) return;
  const hw=w/2, hd=d/2;
  const P=(x,yy,z)=>project(cam,x,yy,z,CW,CH);
  const tBL=P(cx-hw,y+h,cz-hd), tBR=P(cx+hw,y+h,cz-hd);
  const tFL=P(cx-hw,y+h,cz+hd), tFR=P(cx+hw,y+h,cz+hd);
  const bBL=P(cx-hw,y,  cz-hd), bBR=P(cx+hw,y,  cz-hd);
  const bFL=P(cx-hw,y,  cz+hd), bFR=P(cx+hw,y,  cz+hd);

  fillPoly(ctx,[{sx:bFL.sx+3,sy:bFL.sy+2},{sx:bFR.sx+3,sy:bFR.sy+2},{sx:bBR.sx+3,sy:bBR.sy+2},{sx:bBL.sx+3,sy:bBL.sy+2}],'rgba(60,60,100,0.14)');

  const tg = safeLinGrad(ctx,tBL.sx,tBL.sy,tFR.sx,tFR.sy,[
    [0,topC||cLight(col,0.40)],[0.5,topC||cLight(col,0.25)],[1,topC||cLight(col,0.12)],
  ]);
  fillPoly(ctx,[tBL,tBR,tFR,tFL], tg, sel?'#4f8aff':'rgba(0,0,0,0.13)', sel?2.0:0.4);

  const fg = safeLinGrad(ctx,bFL.sx,bFL.sy,tFR.sx,tFR.sy,[[0,frontC||col],[1,frontC||cDark(col,0.14)]]);
  fillPoly(ctx,[bFL,bFR,tFR,tFL], fg, 'rgba(0,0,0,0.16)', 0.4);

  const rg = safeLinGrad(ctx,bFR.sx,bFR.sy,bBR.sx,bBR.sy,[[0,rightC||cDark(col,0.22)],[1,rightC||cDark(col,0.35)]]);
  fillPoly(ctx,[bFR,bBR,tBR,tFR], rg, 'rgba(0,0,0,0.18)', 0.4);

  if (!isFaceVisible(cam, 0, 1))  fillPoly(ctx,[bBL,bBR,tBR,tBL], cDark(col,0.18), 'rgba(0,0,0,0.12)', 0.3);
  if (!isFaceVisible(cam, 1, 0))  fillPoly(ctx,[bFL,bBL,tBL,tFL], cDark(col,0.28), 'rgba(0,0,0,0.15)', 0.3);

  ctx.save(); ctx.strokeStyle='rgba(255,255,255,0.18)'; ctx.lineWidth=0.6;
  ctx.beginPath(); ctx.moveTo(tBL.sx,tBL.sy); ctx.lineTo(tBR.sx,tBR.sy); ctx.stroke();
  ctx.restore();
  if (sel) fillPoly(ctx,[tBL,tBR,tFR,tFL], null, 'rgba(79,138,255,0.75)', 2.5);
}

// ============================================================
// ROOM RENDERER — all 4 walls visible from any camera angle
// ============================================================
export function drawRoom3D(ctx, cam, room, selectedId, wallH, showWalls, offX, offZ, CW, CH) {
  const ox=room.x+offX, oz=room.y+offZ, rw=room.w, rd=room.h;
  const H=wallH||240;
  const WT=28, WE=18;
  const col=room.color||'#f0ece8';
  const sel=selectedId===room.id;
  const fc=hRGB(col);
  const P=(x,y,z)=>project(cam,x,y,z,CW,CH);

  const fBL=P(ox,0,oz),       fBR=P(ox+rw,0,oz);
  const fFL=P(ox,0,oz+rd),    fFR=P(ox+rw,0,oz+rd);
  const wBL=P(ox,H,oz),       wBR=P(ox+rw,H,oz);
  const wFL=P(ox,H,oz+rd),    wFR=P(ox+rw,H,oz+rd);
  const sBL=P(ox,H+WT,oz),    sBR=P(ox+rw,H+WT,oz);
  const sFL=P(ox,H+WT,oz+rd), sFR=P(ox+rw,H+WT,oz+rd);
  const eox=ox-WE, eoz=oz-WE, erw=rw+WE*2, erd=rd+WE*2;
  const eBL=P(eox,0,eoz),         eBR=P(eox+erw,0,eoz);
  const eFL=P(eox,0,eoz+erd),     eFR=P(eox+erw,0,eoz+erd);
  const ewBL=P(eox,H+WT,eoz),     ewBR=P(eox+erw,H+WT,eoz);
  const ewFL=P(eox,H+WT,eoz+erd), ewFR=P(eox+erw,H+WT,eoz+erd);

  // shadow
  fillPoly(ctx,[{sx:fBL.sx+4,sy:fBL.sy+4},{sx:fBR.sx+4,sy:fBR.sy+4},{sx:fFR.sx+4,sy:fFR.sy+4},{sx:fFL.sx+4,sy:fFL.sy+4}],'rgba(20,22,35,0.20)');

  // floor
  const flG=safeLinGrad(ctx,fBL.sx,fBL.sy,fFR.sx,fFR.sy,[
    [0,rStr(fc.r+32,fc.g+26,fc.b+18)],[0.45,rStr(fc.r+14,fc.g+11,fc.b+7)],[1,rStr(fc.r-12,fc.g-10,fc.b-6)],
  ]);
  fillPoly(ctx,[fBL,fBR,fFR,fFL],flG,null);

  ctx.save(); ctx.strokeStyle='rgba(0,0,0,0.055)'; ctx.lineWidth=0.35;
  for (let tx=ox;tx<=ox+rw;tx+=60){const a=P(tx,0.5,oz),b=P(tx,0.5,oz+rd);ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);ctx.stroke();}
  for (let tz=oz;tz<=oz+rd;tz+=60){const a=P(ox,0.5,tz),b=P(ox+rw,0.5,tz);ctx.beginPath();ctx.moveTo(a.sx,a.sy);ctx.lineTo(b.sx,b.sy);ctx.stroke();}
  ctx.restore();
  fillPoly(ctx,[fBL,fBR,fFR,fFL],null,'rgba(0,0,0,0.09)',0.6);

  if (showWalls) {
    const showBack  = isFaceVisible(cam,  0, -1);
    const showFront = isFaceVisible(cam,  0,  1);
    const showLeft  = isFaceVisible(cam, -1,  0);
    const showRight = isFaceVisible(cam,  1,  0);

    // interior walls
    if (showBack)  fillPoly(ctx,[fBL,fBR,wBR,wBL],safeLinGrad(ctx,fBL.sx,wBL.sy,fBR.sx,wBL.sy,[[0,'#f2efe8'],[0.3,'#faf8f4'],[0.7,'#fdfcf9'],[1,'#f5f2eb']]),'rgba(0,0,0,0.06)',0.5);
    if (showFront) fillPoly(ctx,[fFL,fFR,wFR,wFL],safeLinGrad(ctx,fFL.sx,wFL.sy,fFR.sx,wFL.sy,[[0,'#ede9e2'],[0.5,'#f5f2eb'],[1,'#e8e4dc']]),'rgba(0,0,0,0.06)',0.5);
    if (showLeft)  fillPoly(ctx,[fBL,fFL,wFL,wBL],safeLinGrad(ctx,fBL.sx,wBL.sy,fFL.sx,wFL.sy,[[0,'#e4e1da'],[0.5,'#ede9e2'],[1,'#dedad4']]),'rgba(0,0,0,0.08)',0.5);
    if (showRight) fillPoly(ctx,[fBR,fFR,wFR,wBR],'#e8e5de','rgba(0,0,0,0.07)',0.4);

    // skirting boards
    const sk=12;
    if (showBack)  fillPoly(ctx,[fBL,fBR,P(ox+rw,sk,oz),P(ox,sk,oz)],'rgba(240,238,234,0.9)','rgba(0,0,0,0.06)',0.4);
    if (showFront) fillPoly(ctx,[fFL,fFR,P(ox+rw,sk,oz+rd),P(ox,sk,oz+rd)],'rgba(238,236,232,0.9)','rgba(0,0,0,0.06)',0.4);
    if (showLeft)  fillPoly(ctx,[fBL,fFL,P(ox,sk,oz+rd),P(ox,sk,oz)],'rgba(232,230,226,0.85)','rgba(0,0,0,0.06)',0.3);
    if (showRight) fillPoly(ctx,[fBR,fFR,P(ox+rw,sk,oz+rd),P(ox+rw,sk,oz)],'rgba(228,226,222,0.85)','rgba(0,0,0,0.05)',0.3);

    // wall top shadow
    ctx.save(); ctx.strokeStyle='rgba(0,0,0,0.14)'; ctx.lineWidth=1.2;
    if (showBack)  {ctx.beginPath();ctx.moveTo(wBL.sx,wBL.sy);ctx.lineTo(wBR.sx,wBR.sy);ctx.stroke();}
    if (showLeft)  {ctx.beginPath();ctx.moveTo(wBL.sx,wBL.sy);ctx.lineTo(wFL.sx,wFL.sy);ctx.stroke();}
    if (showFront) {ctx.beginPath();ctx.moveTo(wFL.sx,wFL.sy);ctx.lineTo(wFR.sx,wFR.sy);ctx.stroke();}
    if (showRight) {ctx.beginPath();ctx.moveTo(wBR.sx,wBR.sy);ctx.lineTo(wFR.sx,wFR.sy);ctx.stroke();}
    ctx.restore();

    // slab cap
    fillPoly(ctx,[sBL,sBR,sFR,sFL],'rgba(255,255,255,0.98)','rgba(0,0,0,0.04)',0.4);
    if (showBack)  fillPoly(ctx,[wBL,wBR,sBR,sBL],'rgba(255,255,255,0.96)','rgba(0,0,0,0.06)',0.4);
    if (showLeft)  fillPoly(ctx,[wBL,wFL,sFL,sBL],'rgba(248,248,246,0.94)','rgba(0,0,0,0.06)',0.3);
    if (showFront) fillPoly(ctx,[wFL,wFR,sFR,sFL],'rgba(252,252,250,0.94)','rgba(0,0,0,0.05)',0.4);
    if (showRight) fillPoly(ctx,[wBR,wFR,sFR,sBR],'rgba(242,241,238,0.90)','rgba(0,0,0,0.05)',0.3);

    // exterior dark walls — all 4 sides
    if (showBack)  fillPoly(ctx,[eBL,eBR,ewBR,ewBL],'#2d3142','rgba(0,0,0,0.20)',0.4);
    if (showLeft)  fillPoly(ctx,[eBL,eFL,ewFL,ewBL],'#252838','rgba(0,0,0,0.25)',0.4);
    if (showFront) fillPoly(ctx,[eFL,eFR,ewFR,ewFL],'#30354a','rgba(0,0,0,0.18)',0.4);
    if (showRight) fillPoly(ctx,[eBR,eFR,ewFR,ewBR],'#282c3e','rgba(0,0,0,0.18)',0.3);

    // exterior slab rim
    ctx.save(); ctx.strokeStyle='rgba(20,22,35,0.5)'; ctx.lineWidth=1.5;
    if (showBack)  {ctx.beginPath();ctx.moveTo(ewBL.sx,ewBL.sy);ctx.lineTo(ewBR.sx,ewBR.sy);ctx.stroke();}
    if (showLeft)  {ctx.beginPath();ctx.moveTo(ewBL.sx,ewBL.sy);ctx.lineTo(ewFL.sx,ewFL.sy);ctx.stroke();}
    if (showFront) {ctx.beginPath();ctx.moveTo(ewFL.sx,ewFL.sy);ctx.lineTo(ewFR.sx,ewFR.sy);ctx.stroke();}
    if (showRight) {ctx.beginPath();ctx.moveTo(ewBR.sx,ewBR.sy);ctx.lineTo(ewFR.sx,ewFR.sy);ctx.stroke();}
    ctx.restore();
  }

  if (sel) fillPoly(ctx,[fBL,fBR,fFR,fFL],null,'rgba(79,138,255,0.85)',3);

  const mid=P(ox+rw/2,3,oz+rd/2);
  const fs=Math.max(9,Math.min(16,Math.min(rw,rd)*0.038));
  ctx.save();
  ctx.font=`bold ${fs}px system-ui,sans-serif`;
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillStyle='rgba(255,255,255,0.5)'; ctx.fillText(room.nm||'Room',mid.sx+0.5,mid.sy+1);
  ctx.fillStyle='rgba(38,28,18,0.72)';  ctx.fillText(room.nm||'Room',mid.sx,mid.sy);
  ctx.font=`${fs*0.7}px system-ui,sans-serif`;
  ctx.fillStyle='rgba(38,28,18,0.38)';
  ctx.fillText(Math.round(rw*rd/400*10.764)+' sqft',mid.sx,mid.sy+fs*0.95);
  ctx.restore();
}

// ============================================================
// FURNITURE RENDERERS
// ============================================================
function B(ctx,cam,cx,y,cz,w,h,d,col,sel,CW,CH,t,f,r){box3D(ctx,cam,cx,y,cz,w,h,d,col,sel,CW,CH,t,f,r);}

export function drawObj3D(ctx,cam,o,offX,offZ,sel3Id,wallH,CW,CH){
  const cx=(o.x+o.w/2)+offX, cz=(o.y+o.h/2)+offZ;
  const sel=sel3Id===o.id;
  const fw=o.w, fd=o.h, col=o.c||'#c8b8a2';
  if(o.s==='door'||o.s==='door-double'||o.s==='sliding'){drawDoor3D(ctx,cam,o,offX,offZ,sel,wallH,CW,CH);return;}
  if(o.s==='window'){drawWindow3D(ctx,cam,o,offX,offZ,sel,wallH,CW,CH);return;}
  const dispatch={
    bed:drawBed3D,sofa:drawSofa3D,chair:drawChair3D,table:drawTable3D,
    wardrobe:drawWardrobe3D,dresser:drawDresser3D,counter:drawCounter3D,island:drawCounter3D,
    fridge:drawFridge3D,oven:drawOven3D,sink:drawSink3D,bath:drawBath3D,
    shower:drawShower3D,toilet:drawToilet3D,plant:drawPlant3D,tree:drawTree3D,shrub:drawShrub3D,
    tv:drawTV3D,desk:drawDesk3D,book:drawBookshelf3D,lamp:drawLamp3D,fan:drawFan3D,
    rug:drawRug3D,washer:drawWasher3D,cabinet:drawCabinet3D,stool:drawStool3D,pool:drawPool3D,fire:drawFireplace3D,
  };
  const fn=dispatch[o.i];
  if(fn) fn(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH,o,wallH);
  else B(ctx,cam,cx,2,cz,fw,o.h3||60,fd,col,sel,CW,CH);
  if(sel){const np=project(cam,cx,(o.h3||60)+22,cz,CW,CH);ctx.save();ctx.font='bold 10px system-ui,sans-serif';ctx.textAlign='center';ctx.fillStyle='rgba(255,255,255,0.9)';ctx.fillText(o.nm||o.n||'',np.sx,np.sy);ctx.restore();}
}

function drawBed3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,0,cz,fw,16,fd,'#7a6555',sel,CW,CH);
  B(ctx,cam,cx,16,cz,fw-6,14,fd-8,'#e8e0d4',false,CW,CH);
  B(ctx,cam,cx,0,cz-fd/2+5,fw,58,12,'#5a3820',false,CW,CH);
  B(ctx,cam,cx,10,cz-fd/2+5,fw-18,38,4,cLight('#5a3820',0.12),false,CW,CH);
  const dc=['#7a8fa8','#8090a8','#a07858','#7a9060'][Math.abs(Math.round(cx))%4];
  B(ctx,cam,cx,30,cz+fd*0.06,fw-10,7,fd*0.52,dc,false,CW,CH,cLight(dc,0.28));
  B(ctx,cam,cx-fw*0.21,30,cz-fd*0.27,fw*0.38,8,fd*0.17,'#f5f0ea',false,CW,CH,'#fffff8');
  B(ctx,cam,cx+fw*0.21,30,cz-fd*0.27,fw*0.38,8,fd*0.17,'#f0ece6',false,CW,CH,'#fffdf5');
  [[-fw/2+5,-fd/2+6],[fw/2-5,-fd/2+6],[-fw/2+5,fd/2-6],[fw/2-5,fd/2-6]].forEach(([lx,lz])=>B(ctx,cam,cx+lx,0,cz+lz,7,16,7,'#4a3028',false,CW,CH));
}
function drawSofa3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  const aw=13;
  [[-fw/2+5,-fd/2+5],[fw/2-5,-fd/2+5],[-fw/2+5,fd/2-5],[fw/2-5,fd/2-5]].forEach(([lx,lz])=>B(ctx,cam,cx+lx,0,cz+lz,6,10,6,'#2a1a0a',false,CW,CH));
  B(ctx,cam,cx,10,cz,fw,18,fd,col,sel,CW,CH);
  B(ctx,cam,cx,28,cz-fd/2+6,fw,42,12,cDark(col,0.10),false,CW,CH);
  B(ctx,cam,cx-fw/2+aw/2,28,cz,aw,38,fd,cDark(col,0.12),false,CW,CH);
  B(ctx,cam,cx+fw/2-aw/2,28,cz,aw,38,fd,cDark(col,0.12),false,CW,CH);
  const seats=Math.max(1,Math.round((fw-aw*2)/78)),csw=(fw-aw*2-4)/seats;
  for(let si=0;si<seats;si++){const csx=cx-fw/2+aw+(si+0.5)*csw+si*3;B(ctx,cam,csx,28,cz+5,csw-4,13,fd-18,cLight(col,0.13),false,CW,CH,cLight(col,0.28));B(ctx,cam,csx,28,cz-fd/2+7,csw-4,39,10,cLight(col,0.09),false,CW,CH);}
  const tc=['#c08060','#7090c0','#a06080','#609070'][Math.abs(Math.round(cx))%4];
  B(ctx,cam,cx+fw/2-aw-25,46,cz-fd/2+10,24,24,10,tc,false,CW,CH,cLight(tc,0.28));
}
function drawChair3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  [[-fw/2+5,-fd/2+5],[fw/2-5,-fd/2+5],[-fw/2+5,fd/2-5],[fw/2-5,fd/2-5]].forEach(([lx,lz])=>B(ctx,cam,cx+lx,0,cz+lz,5,18,5,'#2a1a0a',false,CW,CH));
  B(ctx,cam,cx,18,cz,fw-6,12,fd-6,col,sel,CW,CH);
  B(ctx,cam,cx,30,cz-fd/2+6,fw-6,36,10,cDark(col,0.1),false,CW,CH);
}
function drawTable3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  [[-fw/2+7,-fd/2+7],[fw/2-7,-fd/2+7],[-fw/2+7,fd/2-7],[fw/2-7,fd/2-7]].forEach(([lx,lz])=>B(ctx,cam,cx+lx,0,cz+lz,7,70,7,cDark(col,0.2),false,CW,CH));
  B(ctx,cam,cx,70,cz,fw,6,fd,col,sel,CW,CH,cLight(col,0.38));
}
function drawWardrobe3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,0,cz,fw,215,fd,col,sel,CW,CH,cLight(col,0.08));
  B(ctx,cam,cx,215,cz,fw+4,8,fd+3,cDark(col,0.04),false,CW,CH,cLight(col,0.1));
  const nd=Math.max(2,Math.round(fw/80));
  for(let di=1;di<nd;di++)B(ctx,cam,cx-fw/2+di*(fw/nd),5,cz,3,205,fd-4,cDark(col,0.15),false,CW,CH);
  for(let di2=0;di2<nd;di2++)B(ctx,cam,cx-fw/2+(di2+0.5)*(fw/nd)+fw/(nd*5),100,cz-fd/2+2,5,5,2,cLight(col,0.65),false,CW,CH,'#e8d8b8');
}
function drawDresser3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,0,cz,fw,85,fd,col,sel,CW,CH);
  [25,50,72].forEach(yy=>B(ctx,cam,cx,yy,cz,fw,2,fd-2,cDark(col,0.12),false,CW,CH));
  [12,37,60].forEach(yy=>B(ctx,cam,cx,yy,cz-fd/2+2,fw*0.3,4,3,cLight(col,0.5),false,CW,CH));
  B(ctx,cam,cx,85,cz-fd*0.1,fw*0.7,85,4,'#b8c8d8',false,CW,CH,'#d0e4f0');
}
function drawCounter3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,0,cz,fw,82,fd,'#c0b8a0',sel,CW,CH);
  B(ctx,cam,cx,82,cz,fw+2,8,fd+2,col,false,CW,CH,cLight(col,0.28));
  const nd2=Math.max(1,Math.round(fw/70));
  for(let di=0;di<nd2;di++){const dx=cx-fw/2+(di+0.5)*(fw/nd2);B(ctx,cam,dx,5,cz,fw/nd2-6,70,fd-4,'#c8c0a8',false,CW,CH);B(ctx,cam,dx+fw/(nd2*5),42,cz-fd/2+2,4,4,2,'#d0c8b0',false,CW,CH);}
}
function drawFridge3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,0,cz,fw,185,fd,'#d4d4d4',sel,CW,CH,'#f0f0f0',null,'#b8b8b8');
  B(ctx,cam,cx,120,cz,fw,3,fd-2,'#a0a0a0',false,CW,CH);
  B(ctx,cam,cx+fw/2-4,60,cz-fd/4,4,55,5,'#a8a8a8',false,CW,CH,'#d0d0d0');
  B(ctx,cam,cx+fw/2-4,140,cz-fd/4,4,28,5,'#a8a8a8',false,CW,CH,'#d0d0d0');
}
function drawOven3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,0,cz,fw,90,fd,'#c0c0b8',sel,CW,CH);
  B(ctx,cam,cx,62,cz,fw-4,22,fd-4,'#282828',false,CW,CH,'#383838');
  [[-fw*0.22,-fd*0.22],[fw*0.22,-fd*0.22],[-fw*0.22,fd*0.22],[fw*0.22,fd*0.22]].forEach(([bx,bz])=>B(ctx,cam,cx+bx,90,cz+bz,fw*0.28,3,fd*0.28,'#1a1a1a',false,CW,CH,'#2a2a2a'));
}
function drawSink3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,0,cz,fw,85,fd,'#c8c8d0',sel,CW,CH);
  B(ctx,cam,cx,85,cz,fw+2,6,fd+2,'#d8d8e0',false,CW,CH,'#f0f0f8');
  B(ctx,cam,cx,75,cz,fw-14,10,fd-12,'#b8c8d8',false,CW,CH,'#d0e4f2');
  B(ctx,cam,cx,91,cz-fd*0.2,6,22,6,'#b8b8c0',false,CW,CH,'#d8d8e0');
  B(ctx,cam,cx,110,cz-fd*0.2,14,4,4,'#b8b8c0',false,CW,CH);
}
function drawBath3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,0,cz,fw,55,fd,'#e0eaf2',sel,CW,CH,'#f0f4f8');
  B(ctx,cam,cx,10,cz,fw-14,46,fd-12,'#a8c8e0',false,CW,CH,'#bcd8f0');
  B(ctx,cam,cx,54,cz,fw-16,2,fd-14,'#90b8d8',false,CW,CH,'#b0d0ee');
  B(ctx,cam,cx,55,cz-fd/2+8,8,20,6,'#c0c0c8',false,CW,CH);
  B(ctx,cam,cx,72,cz-fd/2+6,18,4,4,'#c0c0c8',false,CW,CH);
}
function drawShower3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,0,cz,fw,8,fd,'#d8e4ec',sel,CW,CH);
  const P=(x,y,z)=>project(cam,x,y,z,CW,CH);
  ctx.save();ctx.strokeStyle='rgba(190,220,245,0.5)';ctx.lineWidth=1;
  const pts=[P(cx-fw/2,8,cz-fd/2),P(cx+fw/2,8,cz-fd/2),P(cx+fw/2,180,cz-fd/2),P(cx-fw/2,180,cz-fd/2)];
  ctx.beginPath();ctx.moveTo(pts[0].sx,pts[0].sy);pts.forEach(p=>ctx.lineTo(p.sx,p.sy));ctx.closePath();ctx.stroke();
  ctx.restore();
  B(ctx,cam,cx,165,cz-fd/2+5,6,148,6,'#b0b8c0',false,CW,CH);
  B(ctx,cam,cx-10,165,cz-fd/2+5,26,5,14,'#a8b0b8',false,CW,CH,'#c0c8d0');
}
function drawToilet3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,0,cz-fd*0.3,fw*0.82,42,fd*0.38,'#eeeeee',sel,CW,CH,'#f8f8f8');
  B(ctx,cam,cx,42,cz-fd*0.3,fw*0.82,4,fd*0.4,'#e4e4e4',false,CW,CH,'#f0f0f0');
  B(ctx,cam,cx,42,cz+fd*0.14,fw*0.85,5,fd*0.55,'#e8e8e8',false,CW,CH,'#f8f8f8');
  B(ctx,cam,cx,0,cz+fd*0.14,fw*0.8,42,fd*0.5,'#e4e4e4',false,CW,CH);
  B(ctx,cam,cx,28,cz+fd*0.14,fw*0.6,14,fd*0.36,'#c8d8e4',false,CW,CH,'#d8e8f2');
  B(ctx,cam,cx,46,cz-fd*0.31,12,4,8,'#d4d4d4',false,CW,CH,'#e8e8e8');
}
function drawPlant3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  const pr=fw*0.45;
  B(ctx,cam,cx,0,cz,pr,28,pr,'#c87840',sel,CW,CH,'#d88848');
  B(ctx,cam,cx,28,cz,pr+6,6,pr+6,'#b86830',false,CW,CH,'#d07838');
  B(ctx,cam,cx,34,cz,5,22,5,'#3a6028',false,CW,CH);
  B(ctx,cam,cx,56,cz,fw*1.4,18,fd*1.4,col,false,CW,CH,cLight(col,0.2));
  B(ctx,cam,cx+fw*0.3,67,cz-fd*0.25,fw,15,fd,cLight(col,0.1),false,CW,CH,cLight(col,0.3));
}
function drawTree3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,0,cz,16,80,16,'#6a4020',sel,CW,CH);
  B(ctx,cam,cx,80,cz,fw*0.8,70,fd*0.8,'#2a7020',false,CW,CH,'#38901a');
  B(ctx,cam,cx,130,cz,fw*0.6,60,fd*0.6,'#309028',false,CW,CH,'#40b030');
  B(ctx,cam,cx,175,cz,fw*0.35,50,fd*0.35,'#38a030',false,CW,CH,'#50c040');
}
function drawShrub3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,0,cz,fw*0.7,35,fd*0.7,'#2a8028',sel,CW,CH,'#38a035');
  B(ctx,cam,cx-fw*0.18,12,cz+fd*0.12,fw*0.5,28,fd*0.45,'#309030',false,CW,CH,'#40b040');
  B(ctx,cam,cx+fw*0.16,15,cz-fd*0.1,fw*0.45,25,fd*0.4,'#38a038',false,CW,CH,'#50c050');
}
function drawTV3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,0,cz,fw*0.18,8,fd*0.6,'#2a2a2a',false,CW,CH);
  B(ctx,cam,cx,8,cz,fw*0.32,4,fd*0.88,'#1a1a1a',false,CW,CH);
  B(ctx,cam,cx,12,cz,fw,fd*0.06,fd,'#1c1c1c',sel,CW,CH,'#2a2a2a');
  B(ctx,cam,cx,24,cz,fw-12,fd*0.06,fd-12,'#1a2848',false,CW,CH,'#243860','#1e3058');
  B(ctx,cam,cx+fw/2-9,12,cz+fd/2-4,4,4,3,'#00dd44',false,CW,CH,'#00ff88');
}
function drawDesk3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  [[-fw/2+6,-fd/2+6],[fw/2-6,-fd/2+6],[-fw/2+6,fd/2-6],[fw/2-6,fd/2-6]].forEach(([lx,lz])=>B(ctx,cam,cx+lx,0,cz+lz,7,70,7,cDark(col,0.2),false,CW,CH));
  B(ctx,cam,cx,70,cz,fw,7,fd,col,sel,CW,CH,cLight(col,0.32));
  B(ctx,cam,cx-fw*0.15,77,cz-fd*0.28,fw*0.45,34,4,'#1c1c1c',false,CW,CH,'#1e2848');
  B(ctx,cam,cx+fw*0.05,77,cz+fd*0.05,fw*0.48,4,fd*0.35,'#d8d0c8',false,CW,CH,'#e8e0d8');
}
function drawBookshelf3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,0,cz,fw,200,fd,col,sel,CW,CH,cLight(col,0.08));
  [50,100,150].forEach(sy=>B(ctx,cam,cx,sy,cz,fw-4,5,fd-4,cLight(col,0.1),false,CW,CH));
  const bCols=['#c03030','#3060c0','#309050','#c09020','#902060','#208060'];
  const bw=14;[0,1,2].forEach(shelf=>{let bx=cx-fw/2+6,by=shelf*50+6;for(let bi=0;bx+bw<cx+fw/2-4&&bi<8;bi++,bx+=bw+2)B(ctx,cam,bx+bw/2,by,cz,bw,42,fd-8,bCols[bi%bCols.length],false,CW,CH);});
}
function drawLamp3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,0,cz,fw*0.4,12,fw*0.4,'#b8a070',sel,CW,CH,'#d0b880');
  B(ctx,cam,cx,12,cz,6,140,6,'#a89060',false,CW,CH);
  B(ctx,cam,cx,152,cz,fw*0.85,22,fw*0.85,'#e8d090',false,CW,CH,'#f0dc98');
  const gp=project(cam,cx,140,cz,CW,CH);
  if(gp&&gp.sc>0.1){try{const gr=ctx.createRadialGradient(gp.sx,gp.sy,3,gp.sx,gp.sy,fw*gp.sc*1.4);gr.addColorStop(0,'rgba(255,210,80,0.32)');gr.addColorStop(1,'rgba(255,190,60,0)');ctx.save();ctx.fillStyle=gr;ctx.fillRect(gp.sx-fw*gp.sc*2,gp.sy-fw*gp.sc*2,fw*gp.sc*4,fw*gp.sc*4);ctx.restore();}catch(e){}}
}
function drawFan3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH,o,wallH){
  const H=wallH||240;
  B(ctx,cam,cx,H-38,cz,5,28,5,'#c0b090',false,CW,CH);
  B(ctx,cam,cx,H-58,cz,26,18,26,'#c0b080',sel,CW,CH,'#d0c090');
  [[fw*0.45,0],[0,fw*0.45],[-fw*0.45,0],[0,-fw*0.45]].forEach(([dx,dz])=>B(ctx,cam,cx+dx*0.5,H-50,cz+dz*0.5,Math.abs(dx)>0?fw*0.78:16,4,Math.abs(dz)>0?fw*0.78:16,'#d0b870',false,CW,CH,'#e0c880'));
  B(ctx,cam,cx,H-70,cz,20,12,20,'#f0f0d8',false,CW,CH,'rgba(255,250,200,0.92)');
}
function drawRug3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,1,cz,fw,3,fd,col,sel,CW,CH);
  const P=(x,y,z)=>project(cam,x,y,z,CW,CH);
  fillPoly(ctx,[P(cx-fw/2+8,4,cz-fd/2+8),P(cx+fw/2-8,4,cz-fd/2+8),P(cx+fw/2-8,4,cz+fd/2-8),P(cx-fw/2+8,4,cz+fd/2-8)],null,cDark(col,0.2),1.0);
}
function drawWasher3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,0,cz,fw,85,fd,'#d0d8e0',sel,CW,CH,'#e0e8f0');
  B(ctx,cam,cx-4,28,cz,fw*0.55,28,fd*0.55,'#a8b8c8',false,CW,CH,'#b8c8d8');
  B(ctx,cam,cx-4,38,cz,fw*0.35,18,fd*0.35,'#788898',false,CW,CH,'#c0d8ea');
}
function drawCabinet3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,0,cz,fw,110,fd,col,sel,CW,CH);
  B(ctx,cam,cx,55,cz,fw-2,3,fd-2,cDark(col,0.1),false,CW,CH);
  B(ctx,cam,cx,28,cz-fd/2+2,fw*0.15,8,4,cLight(col,0.4),false,CW,CH);
  B(ctx,cam,cx,83,cz-fd/2+2,fw*0.15,8,4,cLight(col,0.4),false,CW,CH);
}
function drawStool3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  [[-fw*0.3,-fd*0.3],[fw*0.3,-fd*0.3],[-fw*0.3,fd*0.3],[fw*0.3,fd*0.3]].forEach(([lx,lz])=>B(ctx,cam,cx+lx,0,cz+lz,6,72,6,'#3a2a1a',false,CW,CH));
  B(ctx,cam,cx,72,cz,fw*0.85,8,fd*0.85,col,sel,CW,CH,cLight(col,0.22));
}
function drawPool3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,0,cz,fw,8,fd,'#c0d8e8',sel,CW,CH);
  B(ctx,cam,cx,8,cz,fw-8,4,fd-8,'#3090c0',false,CW,CH,'#40a8d8');
}
function drawFireplace3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH){
  B(ctx,cam,cx,0,cz,fw,100,fd,col,sel,CW,CH,cLight(col,0.08));
  B(ctx,cam,cx,10,cz,fw-16,70,fd-8,'#1a1a1a',false,CW,CH,'#2a1a0a');
  B(ctx,cam,cx,10,cz,fw-20,40,fd-12,'#cc4400',false,CW,CH,'#ff6600');
  B(ctx,cam,cx,42,cz,fw*0.4,22,fd*0.4,'#ffaa00',false,CW,CH,'#ffdd00');
}
function drawDoor3D(ctx,cam,o,offX,offZ,sel,wallH,CW,CH){
  const cx=(o.x+o.w/2)+offX,cz=(o.y+o.h/2)+offZ,H=wallH||240,bc='#8a5c30';
  B(ctx,cam,cx,0,cz,o.w,H*0.92,o.h,bc,sel,CW,CH,cLight(bc,0.1));
  B(ctx,cam,cx,H*0.08,cz,o.w-16,H*0.32,o.h-10,cLight(bc,0.09),false,CW,CH);
  B(ctx,cam,cx,H*0.08+H*0.38,cz,o.w-16,H*0.44,o.h-10,cLight(bc,0.07),false,CW,CH);
  B(ctx,cam,cx+o.w/2-14,H*0.45,cz-o.h/2+2,10,10,10,cLight(bc,0.72),false,CW,CH,'#d8c090');
}
function drawWindow3D(ctx,cam,o,offX,offZ,sel,wallH,CW,CH){
  const cx=(o.x+o.w/2)+offX,cz=(o.y+o.h/2)+offZ,H=wallH||240,wy=H*0.28,wh=H*0.46,fc='#e0d8c8';
  B(ctx,cam,cx,wy,cz,o.w,wh,o.h,fc,sel,CW,CH);
  B(ctx,cam,cx-o.w*0.26,wy+5,cz,o.w*0.44,wh-10,o.h-8,'#a8c8e0',false,CW,CH,'rgba(180,220,255,0.7)','rgba(160,200,240,0.6)');
  B(ctx,cam,cx+o.w*0.26,wy+5,cz,o.w*0.44,wh-10,o.h-8,'#a8c8e0',false,CW,CH,'rgba(180,220,255,0.7)','rgba(160,200,240,0.6)');
  B(ctx,cam,cx,wy+5,cz,o.w*0.06,wh-10,o.h-8,fc,false,CW,CH);
}

// ============================================================
// MAIN DRAW SCENE
// ============================================================
export function drawScene(ctx,cam,rooms,objects,wallH,showWalls,selectedId,sel3Id,lightAmbient,CW,CH){
  ctx.clearRect(0,0,CW,CH);
  try{const bg=ctx.createRadialGradient(CW*.5,CH*.38,0,CW*.5,CH*.5,Math.max(CW,CH)*.72);bg.addColorStop(0,'rgba(255,255,255,0.18)');bg.addColorStop(1,'rgba(160,165,185,0.22)');ctx.fillStyle='#eceef4';ctx.fillRect(0,0,CW,CH);ctx.fillStyle=bg;ctx.fillRect(0,0,CW,CH);}catch(e){ctx.fillStyle='#eceef4';ctx.fillRect(0,0,CW,CH);}
  if(!rooms.length&&!objects.length)return;
  const allX=rooms.map(r=>r.x),allY=rooms.map(r=>r.y);
  const minX=allX.length?Math.min(...allX):0,minY=allY.length?Math.min(...allY):0;
  const maxX=rooms.length?Math.max(...rooms.map(r=>r.x+r.w)):0,maxY=rooms.length?Math.max(...rooms.map(r=>r.y+r.h)):0;
  const offX=-((minX+maxX)/2),offZ=-((minY+maxY)/2);
  const items=[];
  rooms.forEach(r=>{const cp=project(cam,r.x+r.w/2+offX,0,r.y+r.h/2+offZ,CW,CH);items.push({t:'room',r,depth:cp.d});});
  objects.forEach(o=>{const cp=project(cam,o.x+o.w/2+offX,0,o.y+o.h/2+offZ,CW,CH);items.push({t:'obj',o,depth:cp.d});});
  items.sort((a,b)=>b.depth-a.depth);
  if(rooms.length){
    const WE=18,pad=8,sh=28;
    const mnX=Math.min(...rooms.map(r=>r.x))+offX-WE-pad,mnZ=Math.min(...rooms.map(r=>r.y))+offZ-WE-pad;
    const mxX=Math.max(...rooms.map(r=>r.x+r.w))+offX+WE+pad,mxZ=Math.max(...rooms.map(r=>r.y+r.h))+offZ+WE+pad;
    fillPoly(ctx,[project(cam,mnX+sh,-4,mnZ+sh,CW,CH),project(cam,mxX+sh,-4,mnZ+sh,CW,CH),project(cam,mxX+sh,-4,mxZ+sh,CW,CH),project(cam,mnX+sh,-4,mxZ+sh,CW,CH)],'rgba(60,65,100,0.22)');
  }
  items.forEach(it=>{try{if(it.t==='room')drawRoom3D(ctx,cam,it.r,selectedId,wallH,showWalls,offX,offZ,CW,CH);else drawObj3D(ctx,cam,it.o,offX,offZ,sel3Id,wallH,CW,CH);}catch(e){}});
}

export function pickObject(cam,mx,my,objects,offX,offZ,CW,CH){
  let best=null,bestDist=35;
  objects.forEach(o=>{
    const cx=o.x+o.w/2+offX,cz=o.y+o.h/2+offZ;
    const p=project(cam,cx,(o.h3||60)/2+2,cz,CW,CH);
    const dx=mx-p.sx,dy=my-p.sy;
    const dist=Math.sqrt(dx*dx+dy*dy);
    const radius=Math.max(15,Math.min(o.w,o.h)*p.sc*0.4);
    if(dist<radius&&dist<bestDist){bestDist=dist;best=o;}
  });
  return best;
}























































// // ============================================================
// // 3D ENGINE — Pure canvas isometric renderer
// // Ported 1:1 from the original HTML DesignStudio
// // ============================================================

// export const SCALE = 1; // canvas units are already in cm

// // ── Camera state (mutable object, passed around) ────────────────
// export function makeCamera() {
//   return { theta: 0.52, phi: 0.55, dist: 1200, panX: 0, panY: -60, fov: 0.70 };
// }

// // ── Project a 3D world point → screen {sx, sy, sc, d} ──────────
// export function project(cam, x, y, z, CW, CH) {
//   const rx  =  x * Math.cos(cam.theta) + z * Math.sin(cam.theta);
//   const rz  = -x * Math.sin(cam.theta) + z * Math.cos(cam.theta);
//   const ry2 =  y * Math.cos(cam.phi)   + rz * Math.sin(cam.phi);
//   const rz2 = -y * Math.sin(cam.phi)   + rz * Math.cos(cam.phi);
//   const depth = Math.max(1, cam.dist + rz2);
//   const sc    = cam.fov * cam.dist / depth;
//   return {
//     sx: CW / 2 + (rx + cam.panX) * sc,
//     sy: CH / 2 - (ry2 - cam.panY) * sc,
//     sc,
//     d: rz2,
//   };
// }

// // ── Colour helpers ───────────────────────────────────────────────
// export function hRGB(hex) {
//   hex = (hex || '#888888').replace(/[^0-9a-f]/gi, '');
//   if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
//   if (hex.length < 6)  hex = '888888';
//   return { r: parseInt(hex.slice(0,2),16)||128, g: parseInt(hex.slice(2,4),16)||128, b: parseInt(hex.slice(4,6),16)||128 };
// }
// export function rStr(r,g,b,a) {
//   r=Math.max(0,Math.min(255,r|0)); g=Math.max(0,Math.min(255,g|0)); b=Math.max(0,Math.min(255,b|0));
//   return a!=null ? `rgba(${r},${g},${b},${a})` : `rgb(${r},${g},${b})`;
// }
// export function cLight(hex,f){ const c=hRGB(hex); return rStr(c.r*(1+f),c.g*(1+f),c.b*(1+f)); }
// export function cDark(hex,f){  return cLight(hex,-f); }

// // ── Safe gradient helpers ────────────────────────────────────────
// function safeLinGrad(ctx, x1,y1,x2,y2, stops) {
//   if (Math.abs(x2-x1)<0.5 && Math.abs(y2-y1)<0.5) return stops[stops.length-1][1];
//   try {
//     const g = ctx.createLinearGradient(x1,y1,x2,y2);
//     stops.forEach(s => g.addColorStop(s[0],s[1]));
//     return g;
//   } catch(e) { return stops[0][1]; }
// }

// // ── Draw a filled polygon from projected points ──────────────────
// export function fillPoly(ctx, pts, fill, stroke, lw) {
//   if (!pts || pts.length < 3) return;
//   ctx.beginPath();
//   ctx.moveTo(pts[0].sx, pts[0].sy);
//   for (let i=1;i<pts.length;i++) ctx.lineTo(pts[i].sx, pts[i].sy);
//   ctx.closePath();
//   if (fill)   { ctx.fillStyle=fill;   ctx.fill();   }
//   if (stroke) { ctx.strokeStyle=stroke; ctx.lineWidth=lw||0.6; ctx.stroke(); }
// }

// // ── Draw one box (3 faces: top, front, right) ───────────────────
// export function box3D(ctx, cam, cx,y,cz,w,h,d, col, sel, CW,CH, topC, frontC, rightC) {
//   if (!w||!h||!d||w<=0||h<=0||d<=0) return;
//   const hw=w/2, hd=d/2;
//   const P=(x,yy,z)=>project(cam,x,yy,z,CW,CH);
//   const tBL=P(cx-hw,y+h,cz-hd), tBR=P(cx+hw,y+h,cz-hd);
//   const tFL=P(cx-hw,y+h,cz+hd), tFR=P(cx+hw,y+h,cz+hd);
//   const bBL=P(cx-hw,y,  cz-hd), bBR=P(cx+hw,y,  cz-hd);
//   const bFL=P(cx-hw,y,  cz+hd), bFR=P(cx+hw,y,  cz+hd);

//   // floor shadow
//   fillPoly(ctx,[
//     {sx:bFL.sx+3,sy:bFL.sy+2},{sx:bFR.sx+3,sy:bFR.sy+2},
//     {sx:bBR.sx+3,sy:bBR.sy+2},{sx:bBL.sx+3,sy:bBL.sy+2},
//   ],'rgba(60,60,100,0.14)');

//   // top face
//   const tg = safeLinGrad(ctx,tBL.sx,tBL.sy,tFR.sx,tFR.sy,[
//     [0,   topC||cLight(col,0.40)],
//     [0.5, topC||cLight(col,0.25)],
//     [1,   topC||cLight(col,0.12)],
//   ]);
//   fillPoly(ctx,[tBL,tBR,tFR,tFL], tg, sel?'#4f8aff':'rgba(0,0,0,0.13)', sel?2.0:0.4);

//   // front face
//   const fg = safeLinGrad(ctx,bFL.sx,bFL.sy,tFR.sx,tFR.sy,[
//     [0,frontC||col],[1,frontC||cDark(col,0.14)],
//   ]);
//   fillPoly(ctx,[bFL,bFR,tFR,tFL], fg, 'rgba(0,0,0,0.16)', 0.4);

//   // right face
//   const rg = safeLinGrad(ctx,bFR.sx,bFR.sy,bBR.sx,bBR.sy,[
//     [0,rightC||cDark(col,0.22)],[1,rightC||cDark(col,0.35)],
//   ]);
//   fillPoly(ctx,[bFR,bBR,tBR,tFR], rg, 'rgba(0,0,0,0.18)', 0.4);

//   // specular top edge
//   ctx.save();
//   ctx.strokeStyle='rgba(255,255,255,0.18)'; ctx.lineWidth=0.6;
//   ctx.beginPath(); ctx.moveTo(tBL.sx,tBL.sy); ctx.lineTo(tBR.sx,tBR.sy); ctx.stroke();
//   ctx.restore();

//   if (sel) fillPoly(ctx,[tBL,tBR,tFR,tFL], null, 'rgba(79,138,255,0.75)', 2.5);
// }

// // ============================================================
// // ROOM RENDERER
// // ============================================================
// export function drawRoom3D(ctx, cam, room, selectedId, wallH, showWalls, offX, offZ, CW, CH) {
//   const ox=room.x+offX, oz=room.y+offZ, rw=room.w, rd=room.h;
//   const H=wallH||240;
//   const WT=28, WE=18;
//   const col=room.color||'#f0ece8';
//   const sel=selectedId===room.id;
//   const fc=hRGB(col);
//   const P=(x,y,z)=>project(cam,x,y,z,CW,CH);

//   const fBL=P(ox,0,oz),       fBR=P(ox+rw,0,oz);
//   const fFL=P(ox,0,oz+rd),    fFR=P(ox+rw,0,oz+rd);
//   const wBL=P(ox,H,oz),       wBR=P(ox+rw,H,oz);
//   const wFL=P(ox,H,oz+rd),    wFR=P(ox+rw,H,oz+rd);
//   const sBL=P(ox,H+WT,oz),    sBR=P(ox+rw,H+WT,oz);
//   const sFL=P(ox,H+WT,oz+rd), sFR=P(ox+rw,H+WT,oz+rd);

//   // building shadow
//   fillPoly(ctx,[
//     {sx:fBL.sx+3,sy:fBL.sy+3},{sx:fBR.sx+3,sy:fBR.sy+3},
//     {sx:fFR.sx+3,sy:fFR.sy+3},{sx:fFL.sx+3,sy:fFL.sy+3},
//   ],'rgba(20,22,35,0.22)');

//   // floor gradient
//   const flG = safeLinGrad(ctx,fBL.sx,fBL.sy,fFR.sx,fFR.sy,[
//     [0,   rStr(fc.r+32,fc.g+26,fc.b+18)],
//     [0.45,rStr(fc.r+14,fc.g+11,fc.b+7)],
//     [1,   rStr(fc.r-12,fc.g-10,fc.b-6)],
//   ]);
//   fillPoly(ctx,[fBL,fBR,fFR,fFL], flG, null);

//   // floor tile grid
//   ctx.save();
//   ctx.strokeStyle='rgba(0,0,0,0.055)'; ctx.lineWidth=0.35;
//   const ts=60;
//   for (let tx=ox; tx<=ox+rw; tx+=ts) {
//     const a=P(tx,0.5,oz), b=P(tx,0.5,oz+rd);
//     ctx.beginPath(); ctx.moveTo(a.sx,a.sy); ctx.lineTo(b.sx,b.sy); ctx.stroke();
//   }
//   for (let tz=oz; tz<=oz+rd; tz+=ts) {
//     const a=P(ox,0.5,tz), b=P(ox+rw,0.5,tz);
//     ctx.beginPath(); ctx.moveTo(a.sx,a.sy); ctx.lineTo(b.sx,b.sy); ctx.stroke();
//   }
//   ctx.restore();

//   fillPoly(ctx,[fBL,fBR,fFR,fFL], null, 'rgba(0,0,0,0.09)', 0.6);

//   if (showWalls) {
//     // interior back wall
//     const ibwG=safeLinGrad(ctx,fBL.sx,wBL.sy,fBR.sx,wBL.sy,[
//       [0,'#f2efe8'],[0.3,'#faf8f4'],[0.7,'#fdfcf9'],[1,'#f5f2eb'],
//     ]);
//     fillPoly(ctx,[fBL,fBR,wBR,wBL], ibwG, 'rgba(0,0,0,0.06)', 0.4);

//     // interior left wall
//     const ilwG=safeLinGrad(ctx,fBL.sx,wBL.sy,fFL.sx,wFL.sy,[
//       [0,'#e4e1da'],[0.5,'#ede9e2'],[1,'#dedad4'],
//     ]);
//     fillPoly(ctx,[fBL,fFL,wFL,wBL], ilwG, 'rgba(0,0,0,0.08)', 0.4);
//     fillPoly(ctx,[fBR,fFR,wFR,wBR], '#e8e5de', 'rgba(0,0,0,0.07)', 0.3);

//     // skirting board
//     const skBR=P(ox+rw,12,oz), skBL=P(ox,12,oz), skFL=P(ox,12,oz+rd);
//     fillPoly(ctx,[fBL,fBR,skBR,skBL],'rgba(240,238,234,0.9)','rgba(0,0,0,0.06)',0.4);
//     fillPoly(ctx,[fBL,fFL,skFL,skBL],'rgba(232,230,226,0.85)','rgba(0,0,0,0.06)',0.3);

//     // wall top shadow
//     ctx.save();
//     ctx.strokeStyle='rgba(0,0,0,0.14)'; ctx.lineWidth=1.2;
//     ctx.beginPath(); ctx.moveTo(wBL.sx,wBL.sy); ctx.lineTo(wBR.sx,wBR.sy); ctx.stroke();
//     ctx.beginPath(); ctx.moveTo(wBL.sx,wBL.sy); ctx.lineTo(wFL.sx,wFL.sy); ctx.stroke();
//     ctx.restore();

//     // slab cap (top)
//     fillPoly(ctx,[sBL,sBR,sFR,sFL],'rgba(255,255,255,0.98)','rgba(0,0,0,0.04)',0.4);
//     fillPoly(ctx,[wBL,wBR,sBR,sBL],'rgba(255,255,255,0.96)','rgba(0,0,0,0.06)',0.4);
//     fillPoly(ctx,[wBL,wFL,sFL,sBL],'rgba(248,248,246,0.94)','rgba(0,0,0,0.06)',0.3);
//     fillPoly(ctx,[wBR,wFR,sFR,sBR],'rgba(242,241,238,0.90)','rgba(0,0,0,0.05)',0.3);

//     // exterior walls (dark charcoal)
//     const eox=ox-WE, eoz=oz-WE, erw=rw+WE*2, erd=rd+WE*2;
//     const eBL=P(eox,0,eoz), eBR=P(eox+erw,0,eoz);
//     const eLFL=P(eox,0,eoz+erd);
//     const ewBL=P(eox,H+WT,eoz), ewBR=P(eox+erw,H+WT,eoz);
//     const ewFL=P(eox,H+WT,eoz+erd);
//     fillPoly(ctx,[eBL,eBR,ewBR,ewBL],'#2d3142','rgba(0,0,0,0.2)',0.4);
//     fillPoly(ctx,[eBL,eLFL,ewFL,ewBL],'#252838','rgba(0,0,0,0.25)',0.4);
//   }

//   if (sel) fillPoly(ctx,[fBL,fBR,fFR,fFL], null,'rgba(79,138,255,0.85)',3);

//   // room label
//   const mid=P(ox+rw/2,3,oz+rd/2);
//   const fs=Math.max(9,Math.min(16,Math.min(rw,rd)*0.038));
//   ctx.save();
//   ctx.font=`bold ${fs}px system-ui,sans-serif`;
//   ctx.textAlign='center'; ctx.textBaseline='middle';
//   ctx.fillStyle='rgba(255,255,255,0.5)';
//   ctx.fillText(room.nm||'Room', mid.sx+0.5, mid.sy+1);
//   ctx.fillStyle='rgba(38,28,18,0.72)';
//   ctx.fillText(room.nm||'Room', mid.sx, mid.sy);
//   const areaSqft=Math.round(rw*rd/400*10.764);
//   ctx.font=`${fs*0.7}px system-ui,sans-serif`;
//   ctx.fillStyle='rgba(38,28,18,0.38)';
//   ctx.fillText(areaSqft+' sqft', mid.sx, mid.sy+fs*0.95);
//   ctx.restore();
// }

// // ============================================================
// // FURNITURE RENDERERS
// // ============================================================
// function B(ctx,cam,cx,y,cz,w,h,d,col,sel,CW,CH,t,f,r) {
//   box3D(ctx,cam,cx,y,cz,w,h,d,col,sel,CW,CH,t,f,r);
// }

// export function drawObj3D(ctx, cam, o, offX, offZ, sel3Id, wallH, CW, CH) {
//   const cx=(o.x+o.w/2)+offX, cz=(o.y+o.h/2)+offZ;
//   const sel=sel3Id===o.id;
//   const fw=o.w, fd=o.h, col=o.c||'#c8b8a2';
//   const h3=o.h3||60;
//   const P=(x,y,z)=>project(cam,x,y,z,CW,CH);

//   if (o.s==='door'||o.s==='door-double'||o.s==='sliding') { drawDoor3D(ctx,cam,o,offX,offZ,sel,wallH,CW,CH); return; }
//   if (o.s==='window') { drawWindow3D(ctx,cam,o,offX,offZ,sel,wallH,CW,CH); return; }

//   const dispatch = {
//     bed: drawBed3D, sofa: drawSofa3D, chair: drawChair3D, table: drawTable3D,
//     wardrobe: drawWardrobe3D, dresser: drawDresser3D, counter: drawCounter3D,
//     island: drawCounter3D, fridge: drawFridge3D, oven: drawOven3D,
//     sink: drawSink3D, bath: drawBath3D, shower: drawShower3D, toilet: drawToilet3D,
//     plant: drawPlant3D, tree: drawTree3D, shrub: drawShrub3D,
//     tv: drawTV3D, desk: drawDesk3D, book: drawBookshelf3D,
//     lamp: drawLamp3D, fan: drawFan3D, rug: drawRug3D,
//     washer: drawWasher3D, cabinet: drawCabinet3D, stool: drawStool3D,
//     pool: drawPool3D, fire: drawFireplace3D,
//   };
//   const fn = dispatch[o.i];
//   if (fn) fn(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH, o, wallH);
//   else B(ctx,cam,cx,2,cz,fw,h3,fd,col,sel,CW,CH);

//   if (sel) {
//     const np=P(cx,h3+22,cz);
//     ctx.save();
//     ctx.font='bold 10px system-ui,sans-serif'; ctx.textAlign='center';
//     ctx.fillStyle='rgba(255,255,255,0.9)';
//     ctx.fillText(o.nm||o.n||'', np.sx, np.sy);
//     ctx.restore();
//   }
// }

// function drawBed3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   B(ctx,cam,cx,0,cz,fw,16,fd,'#7a6555',sel,CW,CH);
//   B(ctx,cam,cx,16,cz,fw-6,14,fd-8,'#e8e0d4',false,CW,CH);
//   B(ctx,cam,cx,0,cz-fd/2+5,fw,58,12,'#5a3820',false,CW,CH);
//   B(ctx,cam,cx,10,cz-fd/2+5,fw-18,38,4,cLight('#5a3820',0.12),false,CW,CH);
//   const duvCols=['#7a8fa8','#8090a8','#a07858','#7a9060'];
//   const dc=duvCols[Math.abs(Math.round(cx))%4];
//   B(ctx,cam,cx,30,cz+fd*0.06,fw-10,7,fd*0.52,dc,false,CW,CH,cLight(dc,0.28));
//   B(ctx,cam,cx-fw*0.21,30,cz-fd*0.27,fw*0.38,8,fd*0.17,'#f5f0ea',false,CW,CH,'#fffff8');
//   B(ctx,cam,cx+fw*0.21,30,cz-fd*0.27,fw*0.38,8,fd*0.17,'#f0ece6',false,CW,CH,'#fffdf5');
//   [[-fw/2+5,-fd/2+6],[fw/2-5,-fd/2+6],[-fw/2+5,fd/2-6],[fw/2-5,fd/2-6]].forEach(([lx,lz])=>{
//     B(ctx,cam,cx+lx,0,cz+lz,7,16,7,'#4a3028',false,CW,CH);
//   });
// }

// function drawSofa3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   const aw=13;
//   [[-fw/2+5,-fd/2+5],[fw/2-5,-fd/2+5],[-fw/2+5,fd/2-5],[fw/2-5,fd/2-5]].forEach(([lx,lz])=>{
//     B(ctx,cam,cx+lx,0,cz+lz,6,10,6,'#2a1a0a',false,CW,CH);
//   });
//   B(ctx,cam,cx,10,cz,fw,18,fd,col,sel,CW,CH);
//   B(ctx,cam,cx,28,cz-fd/2+6,fw,42,12,cDark(col,0.10),false,CW,CH);
//   B(ctx,cam,cx-fw/2+aw/2,28,cz,aw,38,fd,cDark(col,0.12),false,CW,CH);
//   B(ctx,cam,cx+fw/2-aw/2,28,cz,aw,38,fd,cDark(col,0.12),false,CW,CH);
//   const seats=Math.max(1,Math.round((fw-aw*2)/78));
//   const csw=(fw-aw*2-4)/seats;
//   for (let si=0;si<seats;si++) {
//     const csx=cx-fw/2+aw+(si+0.5)*csw+si*3;
//     B(ctx,cam,csx,28,cz+5,csw-4,13,fd-18,cLight(col,0.13),false,CW,CH,cLight(col,0.28));
//     B(ctx,cam,csx,28,cz-fd/2+7,csw-4,39,10,cLight(col,0.09),false,CW,CH);
//   }
//   const pc=['#c08060','#7090c0','#a06080','#609070'];
//   const tcol=pc[Math.abs(Math.round(cx))%4];
//   B(ctx,cam,cx+fw/2-aw-25,46,cz-fd/2+10,24,24,10,tcol,false,CW,CH,cLight(tcol,0.28));
// }

// function drawChair3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   [[-fw/2+5,-fd/2+5],[fw/2-5,-fd/2+5],[-fw/2+5,fd/2-5],[fw/2-5,fd/2-5]].forEach(([lx,lz])=>{
//     B(ctx,cam,cx+lx,0,cz+lz,5,18,5,'#2a1a0a',false,CW,CH);
//   });
//   B(ctx,cam,cx,18,cz,fw-6,12,fd-6,col,sel,CW,CH);
//   B(ctx,cam,cx,30,cz-fd/2+6,fw-6,36,10,cDark(col,0.1),false,CW,CH);
// }

// function drawTable3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   [[-fw/2+7,-fd/2+7],[fw/2-7,-fd/2+7],[-fw/2+7,fd/2-7],[fw/2-7,fd/2-7]].forEach(([lx,lz])=>{
//     B(ctx,cam,cx+lx,0,cz+lz,7,70,7,cDark(col,0.2),false,CW,CH);
//   });
//   B(ctx,cam,cx,70,cz,fw,6,fd,col,sel,CW,CH,cLight(col,0.38));
// }

// function drawWardrobe3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   B(ctx,cam,cx,0,cz,fw,215,fd,col,sel,CW,CH,cLight(col,0.08));
//   B(ctx,cam,cx,215,cz,fw+4,8,fd+3,cDark(col,0.04),false,CW,CH,cLight(col,0.1));
//   const nd=Math.max(2,Math.round(fw/80));
//   for (let di=1;di<nd;di++) {
//     const dx=cx-fw/2+di*(fw/nd);
//     B(ctx,cam,dx,5,cz,3,205,fd-4,cDark(col,0.15),false,CW,CH);
//   }
//   for (let di2=0;di2<nd;di2++) {
//     const hx=cx-fw/2+(di2+0.5)*(fw/nd)+fw/(nd*5);
//     B(ctx,cam,hx,100,cz-fd/2+2,5,5,2,cLight(col,0.65),false,CW,CH,'#e8d8b8');
//   }
// }

// function drawDresser3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   B(ctx,cam,cx,0,cz,fw,85,fd,col,sel,CW,CH);
//   [25,50,72].forEach(yy=>B(ctx,cam,cx,yy,cz,fw,2,fd-2,cDark(col,0.12),false,CW,CH));
//   [12,37,60].forEach(yy=>B(ctx,cam,cx,yy,cz-fd/2+2,fw*0.3,4,3,cLight(col,0.5),false,CW,CH));
//   B(ctx,cam,cx,85,cz-fd*0.1,fw*0.7,85,4,'#b8c8d8',false,CW,CH,'#d0e4f0');
// }

// function drawCounter3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   B(ctx,cam,cx,0,cz,fw,82,fd,'#c0b8a0',sel,CW,CH);
//   B(ctx,cam,cx,82,cz,fw+2,8,fd+2,col,false,CW,CH,cLight(col,0.28));
//   const nd2=Math.max(1,Math.round(fw/70));
//   for (let di3=0;di3<nd2;di3++) {
//     const dx2=cx-fw/2+(di3+0.5)*(fw/nd2);
//     B(ctx,cam,dx2,5,cz,fw/nd2-6,70,fd-4,'#c8c0a8',false,CW,CH);
//     B(ctx,cam,dx2+fw/(nd2*5),42,cz-fd/2+2,4,4,2,'#d0c8b0',false,CW,CH);
//   }
// }

// function drawFridge3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   B(ctx,cam,cx,0,cz,fw,185,fd,'#d4d4d4',sel,CW,CH,'#f0f0f0',null,'#b8b8b8');
//   B(ctx,cam,cx,120,cz,fw,3,fd-2,'#a0a0a0',false,CW,CH);
//   B(ctx,cam,cx+fw/2-4,60,cz-fd/4,4,55,5,'#a8a8a8',false,CW,CH,'#d0d0d0');
//   B(ctx,cam,cx+fw/2-4,140,cz-fd/4,4,28,5,'#a8a8a8',false,CW,CH,'#d0d0d0');
// }

// function drawOven3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   B(ctx,cam,cx,0,cz,fw,90,fd,'#c0c0b8',sel,CW,CH);
//   B(ctx,cam,cx,62,cz,fw-4,22,fd-4,'#282828',false,CW,CH,'#383838');
//   [[-fw*0.22,-fd*0.22],[fw*0.22,-fd*0.22],[-fw*0.22,fd*0.22],[fw*0.22,fd*0.22]].forEach(([bx,bz])=>{
//     B(ctx,cam,cx+bx,90,cz+bz,fw*0.28,3,fd*0.28,'#1a1a1a',false,CW,CH,'#2a2a2a');
//   });
// }

// function drawSink3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   B(ctx,cam,cx,0,cz,fw,85,fd,'#c8c8d0',sel,CW,CH);
//   B(ctx,cam,cx,85,cz,fw+2,6,fd+2,'#d8d8e0',false,CW,CH,'#f0f0f8');
//   B(ctx,cam,cx,75,cz,fw-14,10,fd-12,'#b8c8d8',false,CW,CH,'#d0e4f2');
//   B(ctx,cam,cx,91,cz-fd*0.2,6,22,6,'#b8b8c0',false,CW,CH,'#d8d8e0');
//   B(ctx,cam,cx,110,cz-fd*0.2,14,4,4,'#b8b8c0',false,CW,CH);
// }

// function drawBath3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   B(ctx,cam,cx,0,cz,fw,55,fd,'#e0eaf2',sel,CW,CH,'#f0f4f8');
//   B(ctx,cam,cx,10,cz,fw-14,46,fd-12,'#a8c8e0',false,CW,CH,'#bcd8f0');
//   B(ctx,cam,cx,54,cz,fw-16,2,fd-14,'#90b8d8',false,CW,CH,'#b0d0ee');
//   B(ctx,cam,cx,55,cz-fd/2+8,8,20,6,'#c0c0c8',false,CW,CH);
//   B(ctx,cam,cx,72,cz-fd/2+6,18,4,4,'#c0c0c8',false,CW,CH);
// }

// function drawShower3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   const H=220;
//   B(ctx,cam,cx,0,cz,fw,8,fd,'#d8e4ec',sel,CW,CH);
//   // glass panels (just lines)
//   const P=(x,y,z)=>project(cam,x,y,z,CW,CH);
//   ctx.save(); ctx.strokeStyle='rgba(190,220,245,0.5)'; ctx.lineWidth=1;
//   const pts1=[P(cx-fw/2,8,cz-fd/2),P(cx+fw/2,8,cz-fd/2),P(cx+fw/2,H*0.82,cz-fd/2),P(cx-fw/2,H*0.82,cz-fd/2)];
//   ctx.beginPath(); ctx.moveTo(pts1[0].sx,pts1[0].sy);
//   pts1.forEach(p=>ctx.lineTo(p.sx,p.sy)); ctx.closePath(); ctx.stroke();
//   ctx.restore();
//   B(ctx,cam,cx,H*0.76,cz-fd/2+5,6,H*0.68,6,'#b0b8c0',false,CW,CH);
//   B(ctx,cam,cx-10,H*0.76,cz-fd/2+5,26,5,14,'#a8b0b8',false,CW,CH,'#c0c8d0');
// }

// function drawToilet3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   B(ctx,cam,cx,0,cz-fd*0.3,fw*0.82,42,fd*0.38,'#eeeeee',sel,CW,CH,'#f8f8f8');
//   B(ctx,cam,cx,42,cz-fd*0.3,fw*0.82,4,fd*0.4,'#e4e4e4',false,CW,CH,'#f0f0f0');
//   B(ctx,cam,cx,42,cz+fd*0.14,fw*0.85,5,fd*0.55,'#e8e8e8',false,CW,CH,'#f8f8f8');
//   B(ctx,cam,cx,0,cz+fd*0.14,fw*0.8,42,fd*0.5,'#e4e4e4',false,CW,CH);
//   B(ctx,cam,cx,28,cz+fd*0.14,fw*0.6,14,fd*0.36,'#c8d8e4',false,CW,CH,'#d8e8f2');
//   B(ctx,cam,cx,46,cz-fd*0.31,12,4,8,'#d4d4d4',false,CW,CH,'#e8e8e8');
// }

// function drawPlant3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   const pr=fw*0.45;
//   B(ctx,cam,cx,0,cz,pr,28,pr,'#c87840',sel,CW,CH,'#d88848');
//   B(ctx,cam,cx,28,cz,pr+6,6,pr+6,'#b86830',false,CW,CH,'#d07838');
//   B(ctx,cam,cx,34,cz,5,22,5,'#3a6028',false,CW,CH);
//   B(ctx,cam,cx,56,cz,fw*1.4,18,fd*1.4,col,false,CW,CH,cLight(col,0.2));
//   B(ctx,cam,cx+fw*0.3,67,cz-fd*0.25,fw,15,fd,cLight(col,0.1),false,CW,CH,cLight(col,0.3));
// }

// function drawTree3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   B(ctx,cam,cx,0,cz,16,80,16,'#6a4020',sel,CW,CH);
//   B(ctx,cam,cx,80,cz,fw*0.8,70,fd*0.8,'#2a7020',false,CW,CH,'#38901a');
//   B(ctx,cam,cx,130,cz,fw*0.6,60,fd*0.6,'#309028',false,CW,CH,'#40b030');
//   B(ctx,cam,cx,175,cz,fw*0.35,50,fd*0.35,'#38a030',false,CW,CH,'#50c040');
// }

// function drawShrub3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   B(ctx,cam,cx,0,cz,fw*0.7,35,fd*0.7,'#2a8028',sel,CW,CH,'#38a035');
//   B(ctx,cam,cx-fw*0.18,12,cz+fd*0.12,fw*0.5,28,fd*0.45,'#309030',false,CW,CH,'#40b040');
//   B(ctx,cam,cx+fw*0.16,15,cz-fd*0.1,fw*0.45,25,fd*0.4,'#38a038',false,CW,CH,'#50c050');
// }

// function drawTV3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   B(ctx,cam,cx,0,cz,fw*0.18,8,fd*0.6,'#2a2a2a',false,CW,CH);
//   B(ctx,cam,cx,8,cz,fw*0.32,4,fd*0.88,'#1a1a1a',false,CW,CH);
//   B(ctx,cam,cx,12,cz,fw,fd*0.06,fd,'#1c1c1c',sel,CW,CH,'#2a2a2a');
//   B(ctx,cam,cx,24,cz,fw-12,fd*0.06,fd-12,'#1a2848',false,CW,CH,'#243860','#1e3058');
//   // power LED
//   B(ctx,cam,cx+fw/2-9,12,cz+fd/2-4,4,4,3,'#00dd44',false,CW,CH,'#00ff88');
// }

// function drawDesk3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   [[-fw/2+6,-fd/2+6],[fw/2-6,-fd/2+6],[-fw/2+6,fd/2-6],[fw/2-6,fd/2-6]].forEach(([lx,lz])=>{
//     B(ctx,cam,cx+lx,0,cz+lz,7,70,7,cDark(col,0.2),false,CW,CH);
//   });
//   B(ctx,cam,cx,70,cz,fw,7,fd,col,sel,CW,CH,cLight(col,0.32));
//   B(ctx,cam,cx-fw*0.15,77,cz-fd*0.28,fw*0.45,34,4,'#1c1c1c',false,CW,CH,'#1e2848');
//   B(ctx,cam,cx+fw*0.05,77,cz+fd*0.05,fw*0.48,4,fd*0.35,'#d8d0c8',false,CW,CH,'#e8e0d8');
// }

// function drawBookshelf3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   B(ctx,cam,cx,0,cz,fw,200,fd,col,sel,CW,CH,cLight(col,0.08));
//   [50,100,150].forEach(sy=>B(ctx,cam,cx,sy,cz,fw-4,5,fd-4,cLight(col,0.1),false,CW,CH));
//   const bCols=['#c03030','#3060c0','#309050','#c09020','#902060','#208060'];
//   const bw=14;
//   [0,1,2].forEach(shelf=>{
//     let bx=cx-fw/2+6, by=shelf*50+6;
//     for (let bi=0; bx+bw<cx+fw/2-4&&bi<8; bi++,bx+=bw+2) {
//       B(ctx,cam,bx+bw/2,by,cz,bw,42,fd-8,bCols[bi%bCols.length],false,CW,CH);
//     }
//   });
// }

// function drawLamp3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   B(ctx,cam,cx,0,cz,fw*0.4,12,fw*0.4,'#b8a070',sel,CW,CH,'#d0b880');
//   B(ctx,cam,cx,12,cz,6,140,6,'#a89060',false,CW,CH);
//   B(ctx,cam,cx,152,cz,fw*0.85,22,fw*0.85,'#e8d090',false,CW,CH,'#f0dc98');
//   // glow effect
//   const P=(x,y,z)=>project(cam,x,y,z,CW,CH);
//   const gp=P(cx,140,cz);
//   if (gp && gp.sc>0.1) {
//     try {
//       const gr=ctx.createRadialGradient(gp.sx,gp.sy,3,gp.sx,gp.sy,fw*gp.sc*1.4);
//       gr.addColorStop(0,'rgba(255,210,80,0.32)'); gr.addColorStop(1,'rgba(255,190,60,0)');
//       ctx.save(); ctx.fillStyle=gr;
//       ctx.fillRect(gp.sx-fw*gp.sc*2,gp.sy-fw*gp.sc*2,fw*gp.sc*4,fw*gp.sc*4);
//       ctx.restore();
//     } catch(e){}
//   }
// }

// function drawFan3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH,o,wallH) {
//   const H=wallH||240;
//   B(ctx,cam,cx,H-38,cz,5,28,5,'#c0b090',false,CW,CH);
//   B(ctx,cam,cx,H-58,cz,26,18,26,'#c0b080',sel,CW,CH,'#d0c090');
//   [[fw*0.45,0],[0,fw*0.45],[-fw*0.45,0],[0,-fw*0.45]].forEach(([dx,dz])=>{
//     const bw2=Math.abs(dx)>0?fw*0.78:16;
//     const bd=Math.abs(dz)>0?fw*0.78:16;
//     B(ctx,cam,cx+dx*0.5,H-50,cz+dz*0.5,bw2,4,bd,'#d0b870',false,CW,CH,'#e0c880');
//   });
//   B(ctx,cam,cx,H-70,cz,20,12,20,'#f0f0d8',false,CW,CH,'rgba(255,250,200,0.92)');
// }

// function drawRug3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   B(ctx,cam,cx,1,cz,fw,3,fd,col,sel,CW,CH);
//   const P=(x,y,z)=>project(cam,x,y,z,CW,CH);
//   const p1=P(cx-fw/2+8,4,cz-fd/2+8), p2=P(cx+fw/2-8,4,cz-fd/2+8);
//   const p3=P(cx+fw/2-8,4,cz+fd/2-8), p4=P(cx-fw/2+8,4,cz+fd/2-8);
//   fillPoly(ctx,[p1,p2,p3,p4], null, cDark(col,0.2), 1.0);
// }

// function drawWasher3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   B(ctx,cam,cx,0,cz,fw,85,fd,'#d0d8e0',sel,CW,CH,'#e0e8f0');
//   B(ctx,cam,cx-4,28,cz,fw*0.55,28,fd*0.55,'#a8b8c8',false,CW,CH,'#b8c8d8');
//   B(ctx,cam,cx-4,38,cz,fw*0.35,18,fd*0.35,'#788898',false,CW,CH,'#c0d8ea');
// }

// function drawCabinet3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   B(ctx,cam,cx,0,cz,fw,110,fd,col,sel,CW,CH);
//   B(ctx,cam,cx,55,cz,fw-2,3,fd-2,cDark(col,0.1),false,CW,CH);
//   B(ctx,cam,cx,28,cz-fd/2+2,fw*0.15,8,4,cLight(col,0.4),false,CW,CH);
//   B(ctx,cam,cx,83,cz-fd/2+2,fw*0.15,8,4,cLight(col,0.4),false,CW,CH);
// }

// function drawStool3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   [[-fw*0.3,-fd*0.3],[fw*0.3,-fd*0.3],[-fw*0.3,fd*0.3],[fw*0.3,fd*0.3]].forEach(([lx,lz])=>{
//     B(ctx,cam,cx+lx,0,cz+lz,6,72,6,'#3a2a1a',false,CW,CH);
//   });
//   B(ctx,cam,cx,72,cz,fw*0.85,8,fd*0.85,col,sel,CW,CH,cLight(col,0.22));
// }

// function drawPool3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   B(ctx,cam,cx,0,cz,fw,8,fd,'#c0d8e8',sel,CW,CH);
//   B(ctx,cam,cx,8,cz,fw-8,4,fd-8,'#3090c0',false,CW,CH,'#40a8d8');
// }

// function drawFireplace3D(ctx,cam,cx,cz,fw,fd,col,sel,CW,CH) {
//   B(ctx,cam,cx,0,cz,fw,100,fd,col,sel,CW,CH,cLight(col,0.08));
//   B(ctx,cam,cx,10,cz,fw-16,70,fd-8,'#1a1a1a',false,CW,CH,'#2a1a0a');
//   B(ctx,cam,cx,10,cz,fw-20,40,fd-12,'#cc4400',false,CW,CH,'#ff6600');
//   B(ctx,cam,cx,42,cz,fw*0.4,22,fd*0.4,'#ffaa00',false,CW,CH,'#ffdd00');
// }

// function drawDoor3D(ctx,cam,o,offX,offZ,sel,wallH,CW,CH) {
//   const cx=(o.x+o.w/2)+offX, cz=(o.y+o.h/2)+offZ;
//   const H=wallH||240, bc='#8a5c30';
//   B(ctx,cam,cx,0,cz,o.w,H*0.92,o.h,bc,sel,CW,CH,cLight(bc,0.1));
//   B(ctx,cam,cx,H*0.08,cz,o.w-16,H*0.32,o.h-10,cLight(bc,0.09),false,CW,CH);
//   B(ctx,cam,cx,H*0.08+H*0.38,cz,o.w-16,H*0.44,o.h-10,cLight(bc,0.07),false,CW,CH);
//   B(ctx,cam,cx+o.w/2-14,H*0.45,cz-o.h/2+2,10,10,10,cLight(bc,0.72),false,CW,CH,'#d8c090');
// }

// function drawWindow3D(ctx,cam,o,offX,offZ,sel,wallH,CW,CH) {
//   const cx=(o.x+o.w/2)+offX, cz=(o.y+o.h/2)+offZ;
//   const H=wallH||240, wy=H*0.28, wh=H*0.46, fc='#e0d8c8';
//   B(ctx,cam,cx,wy,cz,o.w,wh,o.h,fc,sel,CW,CH);
//   B(ctx,cam,cx-o.w*0.26,wy+5,cz,o.w*0.44,wh-10,o.h-8,'#a8c8e0',false,CW,CH,'rgba(180,220,255,0.7)','rgba(160,200,240,0.6)');
//   B(ctx,cam,cx+o.w*0.26,wy+5,cz,o.w*0.44,wh-10,o.h-8,'#a8c8e0',false,CW,CH,'rgba(180,220,255,0.7)','rgba(160,200,240,0.6)');
//   B(ctx,cam,cx,wy+5,cz,o.w*0.06,wh-10,o.h-8,fc,false,CW,CH);
// }

// // ============================================================
// // MAIN DRAW SCENE
// // ============================================================
// export function drawScene(ctx, cam, rooms, objects, wallH, showWalls, selectedId, sel3Id, lightAmbient, CW, CH) {
//   ctx.clearRect(0,0,CW,CH);

//   // Background gradient
//   try {
//     const bg=ctx.createRadialGradient(CW*.5,CH*.38,0,CW*.5,CH*.5,Math.max(CW,CH)*.72);
//     bg.addColorStop(0,'rgba(255,255,255,0.18)');
//     bg.addColorStop(1,'rgba(160,165,185,0.22)');
//     ctx.fillStyle='#eceef4'; ctx.fillRect(0,0,CW,CH);
//     ctx.fillStyle=bg; ctx.fillRect(0,0,CW,CH);
//   } catch(e) {
//     ctx.fillStyle='#eceef4'; ctx.fillRect(0,0,CW,CH);
//   }

//   if (!rooms.length && !objects.length) return;

//   // Compute offsets to centre the scene
//   const allX=rooms.map(r=>r.x), allY=rooms.map(r=>r.y);
//   const minX=allX.length?Math.min(...allX):0, minY=allY.length?Math.min(...allY):0;
//   const maxX=rooms.length?Math.max(...rooms.map(r=>r.x+r.w)):0;
//   const maxY=rooms.length?Math.max(...rooms.map(r=>r.y+r.h)):0;
//   const offX=-((minX+maxX)/2);
//   const offZ=-((minY+maxY)/2);

//   // Sort all items back→front
//   const items=[];
//   rooms.forEach(r=>{
//     const cp=project(cam,r.x+r.w/2+offX,0,r.y+r.h/2+offZ,CW,CH);
//     items.push({t:'room',r,depth:cp.d});
//   });
//   objects.forEach(o=>{
//     const cp=project(cam,o.x+o.w/2+offX,0,o.y+o.h/2+offZ,CW,CH);
//     items.push({t:'obj',o,depth:cp.d});
//   });
//   items.sort((a,b)=>b.depth-a.depth);

//   // Building shadow
//   if (rooms.length) {
//     const WE=18, pad=8, sh=28;
//     const mnX=Math.min(...rooms.map(r=>r.x))+offX-WE-pad;
//     const mnZ=Math.min(...rooms.map(r=>r.y))+offZ-WE-pad;
//     const mxX=Math.max(...rooms.map(r=>r.x+r.w))+offX+WE+pad;
//     const mxZ=Math.max(...rooms.map(r=>r.y+r.h))+offZ+WE+pad;
//     fillPoly(ctx,[
//       project(cam,mnX+sh,-4,mnZ+sh,CW,CH),
//       project(cam,mxX+sh,-4,mnZ+sh,CW,CH),
//       project(cam,mxX+sh,-4,mxZ+sh,CW,CH),
//       project(cam,mnX+sh,-4,mxZ+sh,CW,CH),
//     ],'rgba(60,65,100,0.22)');
//   }

//   items.forEach(it=>{
//     try {
//       if (it.t==='room') drawRoom3D(ctx,cam,it.r,selectedId,wallH,showWalls,offX,offZ,CW,CH);
//       else drawObj3D(ctx,cam,it.o,offX,offZ,sel3Id,wallH,CW,CH);
//     } catch(e){}
//   });
// }

// // ============================================================
// // PICK object under mouse (simple depth-sorted bbox test)
// // ============================================================
// export function pickObject(cam, mx, my, objects, offX, offZ, CW, CH) {
//   let best=null, bestDist=35;
//   objects.forEach(o=>{
//     const cx=o.x+o.w/2+offX, cz=o.y+o.h/2+offZ;
//     const p=project(cam,cx,(o.h3||60)/2+2,cz,CW,CH);
//     const dx=mx-p.sx, dy=my-p.sy;
//     const dist=Math.sqrt(dx*dx+dy*dy);
//     const radius=Math.max(15,Math.min(o.w,o.h)*p.sc*0.4);
//     if (dist<radius&&dist<bestDist) { bestDist=dist; best=o; }
//   });
//   return best;
// }