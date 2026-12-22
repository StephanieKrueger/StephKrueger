import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";

const host=document.querySelector("#meadow-canvas");
if(host){
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse=matchMedia("(pointer: coarse)").matches;
  const palette=[
    {sky:0xf4dde6,ground:0x7f8d50,grass:0x536d3d,flower:0xf5a4bb,accent:0xe5e95c},
    {sky:0xe9e1ef,ground:0x8b8a62,grass:0x66764a,flower:0x91b9d5,accent:0xe8d9a1},
    {sky:0xe9e3ed,ground:0x8d8d66,grass:0x64734a,flower:0xc0a0d7,accent:0xd7c7ee},
    {sky:0xe6e8d8,ground:0x87905c,grass:0x596f40,flower:0xc9dc6b,accent:0xf2f08b},
    {sky:0xf0dfca,ground:0x9c8158,grass:0x6c7442,flower:0xe9a26e,accent:0xf5d28c}
  ];
  const renderer=new THREE.WebGLRenderer({antialias:!coarse,alpha:false,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(devicePixelRatio,coarse?1.25:1.8));
  renderer.setSize(host.clientWidth,host.clientHeight);
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.18;
  host.appendChild(renderer.domElement);
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(palette[0].sky);
  scene.fog=new THREE.FogExp2(palette[0].sky,.025);
  const camera=new THREE.PerspectiveCamera(43,host.clientWidth/host.clientHeight,.1,120);
  camera.position.set(0,4.3,18);
  camera.lookAt(0,2.5,0);
  scene.add(new THREE.HemisphereLight(0xfff4e9,0x59633c,2.0));
  const sun=new THREE.DirectionalLight(0xfff1df,2.2);sun.position.set(-5,12,8);scene.add(sun);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.MeshStandardMaterial({color:palette[0].ground,roughness:1}));
  ground.rotation.x=-Math.PI/2;ground.position.y=-.04;scene.add(ground);
  const hillMat=new THREE.MeshStandardMaterial({color:0x9a9c78,roughness:1});
  for(let i=0;i<5;i++){const hill=new THREE.Mesh(new THREE.SphereGeometry(1,32,16),hillMat);hill.scale.set(12,1.6,2.2);hill.position.set((i-2)*11,1.3,-13-i*.5);scene.add(hill);}
  // Dense, instanced blades with a subtle GPU wind bend.
  const bladeGeo=new THREE.PlaneGeometry(.105,.9,1,4);bladeGeo.translate(0,.45,0);
  const grassMat=new THREE.MeshStandardMaterial({color:palette[0].grass,side:THREE.DoubleSide,roughness:.92});
  grassMat.onBeforeCompile=shader=>{
    shader.uniforms.uTime={value:0};
    grassMat.userData.shader=shader;
    shader.vertexShader="uniform float uTime;\n"+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed.x += sin(uTime*1.15 + instanceMatrix[3].x*0.7 + instanceMatrix[3].z*0.42 + position.y*2.1) * position.y * 0.17;");
  };
  const count=coarse?6500:17000,grass=new THREE.InstancedMesh(bladeGeo,grassMat,count);
  const dummy=new THREE.Object3D(),rnd=(a,b)=>a+Math.random()*(b-a);
  for(let i=0;i<count;i++){dummy.position.set(rnd(-32,32),0,rnd(-22,9));dummy.rotation.y=rnd(0,Math.PI);const s=rnd(.55,1.45);dummy.scale.set(s,s,s);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix);}
  scene.add(grass);
  // A distinct oversized bloom marks each portfolio project.
  const blooms=[];
  const flowerColors=[0xf29bb8,0x9bc3d7,0xb69ad2,0xc9dc69,0xf0a16b];
  for(let i=0;i<5;i++){
    const group=new THREE.Group();group.position.set((i-2)*7.2,0,-1.5+(i%2)*-1.1);scene.add(group);
    const height=4.3+rnd(-.25,.55),stem=new THREE.Mesh(new THREE.CylinderGeometry(.045,.075,height,9),new THREE.MeshStandardMaterial({color:0x4d713d,roughness:.9}));
    stem.position.y=height/2;group.add(stem);
    const head=new THREE.Group();head.position.y=height;group.add(head);
    const petalMat=new THREE.MeshStandardMaterial({color:flowerColors[i],roughness:.62,side:THREE.DoubleSide});
    for(let p=0;p<9;p++){const petal=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),petalMat);const a=p/9*Math.PI*2;petal.position.set(Math.cos(a)*.63,.02,Math.sin(a)*.63);petal.scale.set(.42,.16,.78);petal.rotation.y=-a;petal.rotation.x=-.16;head.add(petal);}
    const center=new THREE.Mesh(new THREE.SphereGeometry(.39,24,18),new THREE.MeshStandardMaterial({color:0xe8c66e,roughness:.7}));center.position.y=.1;head.add(center);
    blooms.push({group,head,baseX:group.position.x});
  }
  // Small meadow flowers add scale and depth around the hero blooms.
  const wildGeo=new THREE.SphereGeometry(.11,8,6),wildMat=new THREE.MeshStandardMaterial({color:0xf7e8d8});
  const wild=new THREE.InstancedMesh(wildGeo,wildMat,coarse?450:1200);
  for(let i=0;i<wild.count;i++){dummy.position.set(rnd(-30,30),rnd(.2,.8),rnd(-14,7));dummy.scale.set(.6,.35,.6);dummy.updateMatrix();wild.setMatrixAt(i,dummy.matrix);}
  scene.add(wild);
  // Floating petals and pollen.
  const petalCount=coarse?70:150,petalPositions=new Float32Array(petalCount*3),petalSpeeds=[];
  for(let i=0;i<petalCount;i++){petalPositions[i*3]=rnd(-22,22);petalPositions[i*3+1]=rnd(.5,10);petalPositions[i*3+2]=rnd(-13,7);petalSpeeds.push(rnd(.15,.5));}
  const petalGeo=new THREE.BufferGeometry();petalGeo.setAttribute("position",new THREE.BufferAttribute(petalPositions,3));
  const petalPoints=new THREE.Points(petalGeo,new THREE.PointsMaterial({color:0xffd5df,size:.12,transparent:true,opacity:.85,depthWrite:false}));scene.add(petalPoints);
  const pollenGeo=new THREE.BufferGeometry(),pollenPos=new Float32Array((coarse?100:260)*3);
  for(let i=0;i<pollenPos.length;i+=3){pollenPos[i]=rnd(-24,24);pollenPos[i+1]=rnd(0,9);pollenPos[i+2]=rnd(-12,8);}
  pollenGeo.setAttribute("position",new THREE.BufferAttribute(pollenPos,3));
  scene.add(new THREE.Points(pollenGeo,new THREE.PointsMaterial({color:0xfff3c6,size:.035,transparent:true,opacity:.72,depthWrite:false})));
  let active=0,targetX=0,mouseX=0,mouseY=0,last=performance.now();
  const setProject=i=>{active=(i+5)%5;targetX=blooms[active].baseX;const p=palette[active];scene.background.setHex(p.sky);scene.fog.color.setHex(p.sky);ground.material.color.setHex(p.ground);grassMat.color.setHex(p.grass);};
  window.addEventListener("portfolio:slide",e=>setProject(Number(e.detail?.index)||0));
  window.addEventListener("pointermove",e=>{mouseX=(e.clientX/innerWidth-.5)*.6;mouseY=(e.clientY/innerHeight-.5)*.25;},{passive:true});
  const resize=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};
  new ResizeObserver(resize).observe(host);
  const clock=new THREE.Clock();
  function frame(now){
    const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;
    const s=grassMat.userData.shader;if(s)s.uniforms.uTime.value=t;
    camera.position.x+=(targetX-camera.position.x)*Math.min(1,dt*1.15);
    camera.position.y+=(4.25+mouseY-camera.position.y)*Math.min(1,dt*1.2);
    camera.position.x+=mouseX*.018;
    camera.lookAt(camera.position.x*.45,2.45,0);
    blooms.forEach((b,i)=>{b.head.rotation.z=Math.sin(t*.65+i)*.035;b.head.rotation.y=Math.sin(t*.35+i*2)*.12;});
    const pp=petalGeo.attributes.position;
    for(let i=0;i<petalCount;i++){let y=pp.getY(i)-petalSpeeds[i]*dt;if(y<0){y=rnd(6,11);pp.setX(i,rnd(-22,22));}pp.setY(i,y);pp.setX(i,pp.getX(i)+Math.sin(t*.7+i)*dt*.24);}
    pp.needsUpdate=true;
    const p=pollenGeo.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+Math.sin(t+i)*dt*.045);p.needsUpdate=true;
    if(!reduced)renderer.render(scene,camera);else if(now-last>60){renderer.render(scene,camera);last=now;}
    requestAnimationFrame(frame);
  }
  setProject(0);requestAnimationFrame(frame);
}
