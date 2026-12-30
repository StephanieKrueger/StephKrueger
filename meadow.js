// A layered, deterministic canvas landscape. Each project has its own palette.
const Meadow = (() => {
  const palettes = [
    {sky:'#efdae1', haze:'#f5e5e7', hill:'#dca6b5', grass:'#ae586e', light:'#f6aabd', dark:'#843f57', petal:'#eb4894', edge:'#f7a4c9', core:'#d89e39'},
    {sky:'#efdfd6', haze:'#f5e6dd', hill:'#dcac94', grass:'#ad7140', light:'#f4bc70', dark:'#78502e', petal:'#ed895d', edge:'#f5bd83', core:'#d9a535'},
    {sky:'#e4d5ef', haze:'#efe2f4', hill:'#b897d1', grass:'#8462a6', light:'#d5a8ef', dark:'#594478', petal:'#9562cb', edge:'#caa5ed', core:'#665174'},
    {sky:'#dce4d1', haze:'#eff0df', hill:'#abbc87', grass:'#759644', light:'#c1db7f', dark:'#4d6634', petal:'#80bc56', edge:'#c7e6a3', core:'#cfaa3a'},
    {sky:'#e9e1c9', haze:'#f1e9d7', hill:'#c9b57b', grass:'#95913c', light:'#e1d778', dark:'#64632a', petal:'#d7bb52', edge:'#f1df95', core:'#a88134'}
  ];
  let canvas, ctx, width, height, seed, textures;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function rgba(hex,a){const n=parseInt(hex.slice(1),16);return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')'}
  function glow(x,y,r,color,alpha){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,rgba(color,alpha));g.addColorStop(1,rgba(color,0));
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function sky(p,intro){
    const g=ctx.createLinearGradient(0,0,width,height);
    g.addColorStop(0,p.sky);g.addColorStop(.48,p.haze);g.addColorStop(1,intro?p.sky:p.hill);
    ctx.fillStyle=g;ctx.fillRect(0,0,width,height);
    if(intro){
      glow(width*.04,height*.02,Math.max(width,height)*.65,p.hill,.20);
      glow(width*.78,height*.15,Math.max(width,height)*.54,p.haze,.45);
      glow(width*.20,height*.90,Math.max(width,height)*.55,p.hill,.12);
    }
    for(let i=0;i<75;i++){
      const x=random()*width,y=random()*height*(intro?1:.55);
      ctx.save();ctx.translate(x,y);ctx.scale(1.8,.45);
      glow(0,0,(.05+random()*.21)*Math.max(width,height),random()>.46?p.haze:p.hill,intro?.035:.075);
      ctx.restore();
    }
    if(intro)return;
    ctx.save();ctx.filter='blur('+Math.max(5,height*.013)+'px)';
    for(let layer=0;layer<3;layer++){
      const y=height*(.34+layer*.047);
      ctx.beginPath();ctx.moveTo(0,height*.56);ctx.lineTo(0,y);
      for(let i=0;i<=12;i++){
        const x=width*i/12;
        ctx.lineTo(x,y+Math.sin(i*.8+layer*1.7)*height*.026+random()*height*.018);
      }
      ctx.lineTo(width,height*.57);ctx.closePath();
      ctx.fillStyle=rgba(p.hill,.09+layer*.025);ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle=rgba(p.haze,.26);ctx.fillRect(0,height*.44,width,height*.055);
  }
  function grass(p){
    const horizon=height*.47;
    const g=ctx.createLinearGradient(0,horizon,0,height);
    g.addColorStop(0,p.hill);g.addColorStop(.32,p.light);g.addColorStop(1,p.grass);
    ctx.fillStyle=g;ctx.fillRect(0,horizon,width,height-horizon);
    const colors=[p.grass,p.light,p.dark,p.hill,p.haze];
    // Draw fine blades in depth order so the foreground covers the distant field.
    for(let layer=0;layer<14;layer++){
      for(let c=0;c<colors.length;c++){
        ctx.beginPath();
        for(let j=0;j<1050;j++){
          const d=(layer+random())/14;
          const x=random()*width, y=horizon+Math.pow(d,1.65)*(height-horizon);
          const len=(1.5+d*d*(height*.083))*(.35+random()*.9);
          const lean=len*(.1+random()*.65);
          const thick=.35+d*1.1;
          ctx.moveTo(x,y);ctx.lineTo(x+lean,y-len);ctx.lineTo(x+thick,y);ctx.closePath();
        }
        ctx.fillStyle=rgba(colors[c],.22+layer*.018);ctx.fill();
      }
    }
    // Tiny distant flowers and seed heads.
    for(let i=0;i<1700;i++){
      const d=random(),x=random()*width,y=horizon+Math.pow(d,1.55)*(height-horizon)*.7;
      const r=(.3+random()*1.8)*(.45+d);
      ctx.fillStyle=rgba(random()>.5?p.edge:p.haze,.2+random()*.6);
      ctx.beginPath();ctx.ellipse(x,y,r,r*.7,0,0,Math.PI*2);ctx.fill();
    }
    for(let i=0;i<420;i++){
      const x=(random()+random()+random())/3*width;
      const d=random(),y=height*(.51+d*.24);
      const r=(.6+random()*2.8)*(.5+d);
      const col=random()>.34?p.haze:p.edge;
      ctx.fillStyle=rgba(col,.35+random()*.5);
      ctx.beginPath();
      for(let j=0;j<10;j++){
        const a=j*Math.PI/5,rr=r*(j%2?.54:1);
        const xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr*.85;
        if(j)ctx.lineTo(xx,yy);else ctx.moveTo(xx,yy);
      }
      ctx.closePath();ctx.fill();
      if(i%7===0)glow(x,y,r*3,col,.19);
    }
    // Atmospheric perspective softens the far edge of the field.
    const mist=ctx.createLinearGradient(0,height*.405,0,height*.59);
    mist.addColorStop(0,rgba(p.haze,0));mist.addColorStop(.34,rgba(p.haze,.82));
    mist.addColorStop(.55,rgba(p.haze,.49));mist.addColorStop(1,rgba(p.haze,0));
    ctx.fillStyle=mist;ctx.fillRect(0,height*.405,width,height*.185);
    // Pale seed heads rise above the field near the edges.
    for(let i=0;i<22;i++){
      const x=(i%2?random()*.18:.82+random()*.18)*width;
      const y=height*(.48+random()*.16),len=height*(.035+random()*.075);
      const dx=len*(.22+random()*.4);
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+dx*.3,y-len*.65,x+dx,y-len);
      ctx.strokeStyle=rgba(p.haze,.42);ctx.lineWidth=1.1;ctx.stroke();
      for(let j=0;j<24;j++){
        const t=j/24,xx=x+dx*(.65+t*.35),yy=y-len*(.68+t*.32);
        const spread=Math.sin(t*Math.PI)*len*.065;
        ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+(random()-.5)*spread*2,yy-len*.025);
        ctx.strokeStyle=rgba(p.haze,.55);ctx.lineWidth=.8+random();ctx.stroke();
      }
    }
  }
  function stem(p,x,y,r){
    const end=height*.75;
    ctx.beginPath();ctx.moveTo(x-r*.024,y-r*.05);
    ctx.bezierCurveTo(x+r*.015,y+r*.6,x-r*.08,end-r*.4,x-r*.035,end);
    ctx.lineTo(x+r*.012,end);
    ctx.bezierCurveTo(x-r*.01,end-r*.6,x+r*.07,y+r*.5,x+r*.025,y-r*.05);
    const g=ctx.createLinearGradient(x-r*.05,0,x+r*.06,0);
    g.addColorStop(0,'#485229');g.addColorStop(.5,'#68703a');g.addColorStop(1,'#3d4323');
    ctx.fillStyle=g;ctx.fill();
    for(let i=0;i<3;i++){
      const sy=y+r*(.38+i*.28),side=i%2?1:-1,dx=side*r*(.32+random()*.13);
      ctx.beginPath();ctx.moveTo(x,sy);
      ctx.bezierCurveTo(x+dx*.3,sy-r*.16,x+dx*.75,sy-r*.19,x+dx,sy-r*.14);
      ctx.bezierCurveTo(x+dx*.55,sy-r*.12,x+dx*.3,sy-r*.03,x,sy);
      ctx.fillStyle=i%2?'#657637':'#53622f';ctx.fill();
    }
  }
  function makePetal(p,variant,shape={}){
    const tile=document.createElement('canvas');tile.width=160;tile.height=240;
    const c=tile.getContext('2d'),image=c.createImageData(tile.width,tile.height);
    const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
    const base=rgb(p.petal),light=rgb(p.edge),dark=rgb(p.dark);
    for(let py=0;py<240;py++){
      const t=(239-py)/239;
      const breadth=Math.pow(Math.max(0,Math.sin(Math.PI*t)),shape.tipShape||.55)*(.55+.6*t);
      const bend=Math.sin(t*Math.PI)*(variant-1)*.14+(shape.curl||0)*t*t*.22;
      for(let px=0;px<160;px++){
        const u=(px-79.5)/75-bend;
        const edge=breadth*(1+(.025+(shape.ruffle||0)*.45)*Math.sin(t*25+variant));
        const q=u/Math.max(.001,edge);
        if(Math.abs(q)>=1)continue;
        const rim=Math.min(1,(1-Math.abs(q))*22,t*32,(1-t)*40);
        const vein=Math.sin((q*19+Math.sin(t*6)*.35)*Math.PI)*.022;
        const grain=(Math.sin(px*91.7+py*17.3+variant)*43758.5%1)*.035;
        const shine=Math.max(0,1-Math.abs(q+.40-t*.22)*1.6)*.32;
        const shade=Math.min(.9,Math.pow(1-t,2)*.65+Math.max(0,q)*.15);
        const lit=Math.max(0,Math.min(1,t*.28+shine+Math.pow(Math.abs(q),8)*.34+vein+grain));
        const at=(py*160+px)*4;
        for(let k=0;k<3;k++){
          const mixed=base[k]*(1-shade)+dark[k]*shade;
          image.data[at+k]=mixed*(1-lit)+light[k]*lit;
        }
        image.data[at+3]=255*rim*(.82+Math.abs(q)*.10);
      }
    }
    c.putImageData(image,0,0);return tile;
  }
  function petal(p,x,y,length,breadth,angle,alpha){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.globalAlpha=alpha;
    ctx.drawImage(textures[Math.floor(random()*textures.length)],-breadth*1.25,-length,breadth*2.5,length);
    ctx.restore();
  }
  function flower(p,design){
    const x=width*.52,y=height*.36,r=Math.min(width*.32,height*.32);
    stem(p,x,y,r);
    ctx.save();ctx.translate(x,y);
    function draw(length,breadth,angle,alpha=.88,dy=0){
      petal(p,0,dy,r*length,r*breadth/2.25,angle,alpha);
    }
    if(design.mode==='cup'){
      design.layers.forEach(([count,length,breadth],layer)=>{
        const spread=design.name==='Tulip'?.92:1.3;
        for(let i=0;i<count;i++){
          const angle=count===1?0:-spread+2*spread*i/(count-1);
          draw(length*(.96+random()*.08),breadth,angle,.68+layer*.07,layer*r*.012);
        }
      });
    }else if(design.mode==='iris'){
      ctx.save();ctx.scale(1,.78);
      for(const angle of [-.55,0,.55])draw(.86,.29,angle,.88);
      for(const angle of [1.8,-1.8,Math.PI])draw(1,.48,angle,.88);
      ctx.restore();
      // The golden beards sit on the three falls.
      for(const angle of [1.8,-1.8,Math.PI]){
        ctx.save();ctx.rotate(angle);ctx.fillStyle=rgba(p.core,.85);
        ctx.beginPath();ctx.ellipse(0,-r*.22,r*.035,r*.13,0,0,Math.PI*2);ctx.fill();ctx.restore();
      }
    }else if(design.mode==='spiral'){
      ctx.save();ctx.scale(1,.65);
      const count=74;
      for(let i=0;i<count;i++){
        const t=i/(count-1),length=1-.73*t;
        draw(length,.22*(1-.55*t),i*2.399963,.84);
      }
      ctx.restore();
    }else{
      ctx.save();ctx.scale(1,design.mode==='spider'?.72:.62);
      design.layers.forEach(([count,length,breadth],layer)=>{
        for(let i=0;i<count;i++){
          const angle=(i+layer*.5)/count*Math.PI*2;
          draw(length*(.96+random()*.08),breadth,angle,.87);
        }
      });
      ctx.restore();
    }
    if(design.mode==='spider'){
      for(let i=0;i<12;i++){
        const angle=i/12*Math.PI*2,ex=Math.sin(angle)*r*.72,ey=Math.cos(angle)*r*.36-r*.24;
        ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(ex*.2,-r*.22,ex*.8,ey-r*.12,ex,ey);
        ctx.strokeStyle=rgba(p.edge,.9);ctx.lineWidth=1.2;ctx.stroke();
        ctx.fillStyle=p.core;ctx.beginPath();ctx.ellipse(ex,ey,2.5,1,angle,0,Math.PI*2);ctx.fill();
      }
    }else if(design.name!=='Tulip'){
      const count=design.name==='Carnation'?35:150;
      for(let i=0;i<count;i++){
        const a=random()*Math.PI*2,rad=Math.sqrt(random())*r*.18;
        const ex=Math.cos(a)*rad,ey=Math.sin(a)*rad*.48-r*.06;
        ctx.fillStyle=rgba(p.core,.8);ctx.beginPath();
        ctx.ellipse(ex,ey,.8+random()*1.2,1.1,0,0,Math.PI*2);ctx.fill();
      }
    }
    ctx.restore();
  }
  function foreground(p){
    // A soft foreground gives the meadow depth.
    const soft=document.createElement('canvas');
    soft.width=Math.max(1,Math.round(width/5));soft.height=Math.max(1,Math.round(height/5));
    const s=soft.getContext('2d');
    for(let i=0;i<7500;i++){
      const x=random()*soft.width,y=soft.height*(.76+random()*.27);
      const len=(1+random()*7)*(y/soft.height);
      s.strokeStyle=rgba(random()>.45?p.light:p.grass,.08+random()*.17);
      s.lineWidth=.4+random()*1.2;s.beginPath();s.moveTo(x,y);s.lineTo(x+len*.55,y-len);s.stroke();
    }
    ctx.drawImage(soft,0,0,width,height);
  }
  function grain(){
    const tile=document.createElement('canvas');tile.width=160;tile.height=160;
    const t=tile.getContext('2d'),im=t.createImageData(160,160);
    for(let i=0;i<im.data.length;i+=4){
      const v=random()>.5?255:35;
      im.data[i]=v;im.data[i+1]=v;im.data[i+2]=v;im.data[i+3]=Math.floor(random()*7);
    }
    t.putImageData(im,0,0);ctx.fillStyle=ctx.createPattern(tile,'repeat');ctx.fillRect(0,0,width,height);
  }
  function render(index=-1){
    if(!canvas)return;
    width=window.innerWidth;height=window.innerHeight;
    const ratio=Math.min(window.devicePixelRatio||1,1.5);
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    ctx=canvas.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);
    seed=92031+(index+1)*713;
    const design=index>=0?flowerDesigns[projects[index].slug]:null;
    const p=design?design.palette:palettes[0];
    if(design)textures=[0,1,2].map(v=>makePetal(p,v,design.shape));
    sky(p,index<0);
    if(design){grass(p);flower(p,design);foreground(p)}
    grain();
  }
  return {init(el){canvas=el},render,palettes};
})();
