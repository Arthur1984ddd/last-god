/* Orthographic globe. Derive land and coastlines from the existing Winkel Tripel
   atlas, so that the flat map, the illuminated globe and its pins agree.
   Nothing is requested from a mapping service. */
(() => {
  'use strict';
  const {sin, cos, PI, acos, sqrt, max, min, hypot} = Math;
  const deg=PI/180, tau=PI*2, R=232, cx=280;
  const clamp=(n,lo,hi)=>min(hi,max(lo,n));
  const turn=a=>a-tau*Math.floor((a+PI)/tau);
  const scale=2272/(PI+2);
  function winkel(lon,lat){
    const a=acos(clamp(cos(lat)*cos(lon/2),-1,1));
    const q=a<1e-8?1:a/sin(a);
    return [1200+scale*(lon/PI + q*cos(lat)*sin(lon/2)),723-scale*(lat+q*sin(lat))/2];
  }
  function inverse(X,Y){
    let l=(X-1200)*PI/1136, b=(723-Y)/scale;
    for(let i=0;i<7;i++){
      const h=.00001,[u,v]=winkel(l,b), [u1,v1]=winkel(l+h,b), [u2,v2]=winkel(l,b+h);
      const a=u1-u,c=u2-u,d=v1-v,e=v2-v, det=a*e-c*d;
      if(hypot(X-u,Y-v)<.015||Math.abs(det)<1e-12)break;
      l=clamp(l+h*((X-u)*e-(Y-v)*c)/det,-PI,PI);
      b=clamp(b+h*((Y-v)*a-(X-u)*d)/det,-PI/2,PI/2);
    }
    return [l,b];
  }
  function point(l,b){return [cos(b)*sin(l),sin(b),cos(b)*cos(l)]}
  function landModel(path){
    const off=document.createElement('canvas');
    off.width=1200;off.height=723;
    const g=off.getContext('2d',{willReadFrequently:true});
    g.scale(.5,.5);
    g.fill(new Path2D(path),'evenodd');
    const mask=g.getImageData(0,0,1200,723).data;
    const points=[], coast=[];
    for(let lat=-89;lat<=89;lat+=1.2){
      const b=lat*deg, spacing=1.2/max(.03,cos(b));
      for(let l=-180;l<180;l+=spacing){
        const [x,y]=winkel(l*deg,b);
        if(mask[4*(Math.floor(y*.5)*1200+Math.floor(x*.5))+3]>116)points.push(point(l*deg,b));
      }
    }
    // The lines along the antimeridian are projection seams, not coastlines.
    for(const ring of path.match(/M[^Z]+Z/g)||[]){
      const outline=[];
      let seam=false;
      for(const pair of ring.matchAll(/[ML](\d+) (\d+)/g)){
        const [x,y]=inverse(+pair[1],+pair[2]);
        const edge=Math.abs(x)>3.136||Math.abs(y)>1.568;
        if(edge&&seam)outline.push(null);
        outline.push(point(x,y));
        seam=edge;
      }
      if(outline.length>1)coast.push(outline.concat([outline[0]]));
    }
    const grid=[];
    for(let i=-165;i<=180;i+=15){
      const row=[];
      for(let n=-90;n<=90;n+=3)row.push(point(i*deg,n*deg));
      grid.push(row);
    }
    for(let i=-75;i<=75;i+=15){
      const row=[];
      for(let n=-180;n<=180;n+=3)row.push(point(n*deg,i*deg));
      grid.push(row);
    }
    return {points,coast,grid};
  }

  window.HopeGlobe=function HopeGlobe({vertices,onOpen,atlas='atlas.svg'}){
    const $=id=>document.getElementById(id);
    const canvas=$('planet'),layer=$('stars'), sphere=$('sphere');
    if(!canvas?.getContext || typeof Path2D==='undefined')return null;
    const g=canvas.getContext('2d');
    if(!g)return null;
    const slow=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const centroids=Object.fromEntries(Object.entries(vertices).map(([key,[x,y]])=>[
      key,inverse(24*x,14.46*y)
    ]));
    let azimuth=19*deg, elevation=24*deg, model, pins=[], draft, selection='', show=true;
    let dragging=null,frame=0,target=null,last=0;
    const ring=document.createElement('span');
    ring.className='beacon private';
    ring.hidden=true;ring.setAttribute('aria-hidden','true');
    layer.append(ring);
    const unitHeight=560;
    const ratio=clamp(window.devicePixelRatio||1,1.5,2);
    canvas.width=canvas.height=unitHeight*ratio;
    g.scale(ratio,ratio);g.translate(cx,cx);
    function arc(radius){g.beginPath();g.arc(0,0,radius,0,tau)}
    function gradient(x,y,r,a,b,c){
      const color=g.createRadialGradient(x,y,0,x,y,r);
      color.addColorStop(0,a);color.addColorStop(.6,b);color.addColorStop(1,c);
      return color;
    }
    function paint(){
      if(!model||!show)return;
      const A=cos(azimuth),B=sin(azimuth),C=cos(elevation),D=sin(elevation);
      let x=0,y=0,z=0;
      function project(p){
        const near=B*p[0]+A*p[2];
        x=R*(A*p[0]-B*p[2]);y=R*(D*near-C*p[1]);
        z=C*near+D*p[1];return z>0;
      }
      function traces(lines){
        g.beginPath();
        for(const row of lines){
          let pen=false;
          for(const p of row){
            if(!p||!project(p)){pen=false;continue}
            if(pen)g.lineTo(x,y);else g.moveTo(x,y);
            pen=true;
          }
        }
        g.stroke();
      }
      g.clearRect(-cx,-cx,560,560);
      // Brass bezel with bearings, a thin sunlit limb and a dark side.
      arc(R);g.fillStyle='#170f08';
      g.shadowBlur=30*ratio;g.shadowColor='#d8753344';g.fill();g.shadowBlur=0;
      const gleam=g.createLinearGradient(-150,-248,190,211);
      gleam.addColorStop(0,'#ffe3a7');gleam.addColorStop(.5,'#bb8249');gleam.addColorStop(1,'#523a29');
      g.strokeStyle=gleam;g.lineWidth=.9;g.globalAlpha=.55;
      arc(R+12);g.stroke();
      g.beginPath();
      for(let i=0;i<120;i++){
        const a=i*tau/120,s=sin(a),c=cos(a),r=R+(i%10===0?26:i%5===0?21:16);
        g.moveTo((R+12)*s,(R+12)*c);g.lineTo(s*r,c*r);
      }
      g.stroke();g.globalAlpha=1;g.lineWidth=1.1;
      g.save();
      arc(R);g.clip();
      g.fillStyle=gradient(-125,-162,429,'#4e3620','#21160f','#0d0a08');
      g.fillRect(-R,-R,R*2,R*2);
      g.lineWidth=.78;g.strokeStyle='#f3c57938';traces(model.grid);
      g.lineWidth=1.22;g.lineJoin='round';g.strokeStyle=gleam;traces(model.coast);
      g.beginPath();
      for(const p of model.points){
        if(!project(p))continue;
        const r=.48+1.32*sqrt(z);
        g.moveTo(x+r,y);g.arc(x,y,r,0,tau);
      }
      g.fillStyle=gleam;g.fill();
      g.fillStyle=gradient(-100,-140,400,'#ffe5a61c','#260e030a','#070505b0');
      g.fillRect(-R,-R,2*R,2*R);
      const halo=g.createRadialGradient(0,0,R-16,0,0,R);
      halo.addColorStop(0,'#f5bb5800');halo.addColorStop(.8,'#f5bb5815');halo.addColorStop(1,'#ffd18a70');
      g.fillStyle=halo;g.fillRect(-R,-R,2*R,2*R);
      g.restore();
      arc(R);g.lineWidth=1.6;g.strokeStyle=gleam;g.stroke();
      function position(node,coordinates){
        const visible=coordinates&&project(coordinates);
        node.hidden=!visible;
        if(!visible)return;
        node.style.left=50+100*x/560+'%';
        node.style.top=50+100*y/560+'%';
      }
      for(const {node,p} of pins)position(node,p);
      position(ring,draft);
    }
    function queue(){
      if(!frame&&model&&show)frame=requestAnimationFrame(tick);
    }
    function tick(time){
      frame=0;
      if(!show)return;
      if(target){
        const f=slow()?1:1-Math.exp(-clamp(time-last,8,48)/104);
        const dx=turn(target[0]-azimuth),dy=target[1]-elevation;
        azimuth+=dx*f;elevation+=dy*f;
        if(f===1||Math.abs(dx)+Math.abs(dy)<.001){
          [azimuth,elevation]=target;target=null;
        }else queue();
      }
      last=time;
      paint();
    }
    function focus(code){
      if(!centroids[code])return;
      target=centroids[code];queue();
    }
    function mode(round){
      show=round;
      $('globeView').hidden=!round;
      $('atlas').hidden=round;
      $('flat').setAttribute('aria-pressed',String(!round));
      $('round').setAttribute('aria-pressed',String(round));
      if(round)queue();
    }
    function preview(code){
      draft=centroids[code]?point(...centroids[code]):null;
      if(draft)focus(code);
      else queue();
    }
    function choose(code){
      selection=code;
      for(const p of pins)p.node.setAttribute('aria-pressed',String(code===p.code));
      if(code)focus(code);
    }
    function update(entries,words){
      $('round').textContent=words.globe;
      $('flat').textContent=words.flatMap;
      $('motionHint').textContent=words.motion;
      canvas.setAttribute('aria-label',words.globe);
      $('west').setAttribute('aria-label',words.westward);
      $('east').setAttribute('aria-label',words.eastward);
      $('viewControls').setAttribute('aria-label',words.world);
      layer.replaceChildren(ring);
      pins=entries.map(([code,label])=>{
        const node=document.createElement('button');
        node.className='beacon';node.type='button';node.hidden=true;
        node.title=label;node.setAttribute('aria-label',label);
        node.setAttribute('aria-pressed',String(code===selection));
        node.onclick=()=>onOpen(code);
        layer.append(node);
        return {node,code,p:point(...centroids[code])};
      });
      queue();
    }
    function nudge(x,y){
      const [a,b]=target||[azimuth,elevation];
      target=[turn(a+x*deg),clamp(b+y*deg,-PI/2,PI/2)];
      queue();
    }
    $('round').onclick=()=>mode(true);
    $('flat').onclick=()=>mode(false);
    $('west').onclick=()=>nudge(-32,0);
    $('east').onclick=()=>nudge(32,0);
    canvas.onkeydown=event=>{
      const arrows={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,15],ArrowDown:[0,-15]};
      if(!Object.hasOwn(arrows,event.key))return;
      event.preventDefault();nudge(...arrows[event.key]);
    };
    canvas.onpointerdown=event=>{
      if(!event.isPrimary||event.button!==0)return;
      target=null;
      dragging={id:event.pointerId,x:event.clientX,y:event.clientY,a:azimuth,b:elevation};
      canvas.setPointerCapture(event.pointerId);
    };
    canvas.onpointermove=event=>{
      if(dragging?.id!==event.pointerId)return;
      const factor=3.3/max(100,sphere.clientWidth);
      azimuth=turn(dragging.a-(event.clientX-dragging.x)*factor);
      elevation=clamp(dragging.b+(event.clientY-dragging.y)*factor,-PI/2,PI/2);
      queue();
    };
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=event=>{
      if(dragging?.id===event.pointerId)dragging=null;
    };
    async function init(){
      const response=await fetch(atlas,{credentials:'omit',referrerPolicy:'no-referrer'});
      if(!response.ok)throw new Error();
      const source=await response.text();
      const d=source.match(/<path id="land" [^>]*?\bd="([MLZ\d ]+)"/)?.[1];
      if(!d)throw new Error();
      model=landModel(d);
      if(!model.points.length||!model.coast.length)throw new Error();
      if(target){[azimuth,elevation]=target;target=null}
      paint();
      mode(true);$('viewControls').hidden=false;
    }
    init().catch(()=>{mode(false);$('viewControls').hidden=true});
    return {update,choose,focus,preview};
  };
})();
