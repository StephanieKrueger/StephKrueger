const intro=document.querySelector('.intro');
const showcase=document.querySelector('.showcase');
const header=document.querySelector('.site-header');
const reading=document.querySelector('.reading-page');
const title=document.querySelector('.project-title');
const description=document.querySelector('.project-description');
const projectLink=document.querySelector('.project-link');
const previewLink=document.querySelector('.project-preview');
const soundButton=document.querySelector('.sound-button');
const cursor=document.querySelector('.cursor');
const contactDialog=document.querySelector('.contact-dialog');
const contactForm=document.querySelector('.contact-form');
const contactStatus=document.querySelector('.contact-status');
let lastPageHash='#meadow', pageReady=false;
let current=0, mode='intro', sound=false, audioContext, lastMove=0, touchStart=null, dragStart=null, toastTimer, resizeTimer;
const meadowAudio=new Audio('assets/meadow-breeze.mp3');
meadowAudio.loop=true;
meadowAudio.volume=.35;
meadowAudio.preload='none';
Meadow.init(document.querySelector('#landscape'));

function displayTitle(text){
  const words=text.split(' ');
  return words.map((word,i)=>i===0||/^[A-Z]/.test(word)
    ? '<span class="initial">'+word[0]+'</span>'+word.slice(1) : word).join(' ');
}
function setColor(color){
  document.documentElement.style.setProperty('--accent',color);
}
function fitTitle(){
  if(showcase.hidden)return;
  title.style.fontSize='';
  const size=parseFloat(getComputedStyle(title).fontSize);
  const width=title.getBoundingClientRect().width;
  if(width)title.style.fontSize=(size*window.innerWidth*.66/width)+'px';
}
function renderScene(index,animate=true){
  current=(index+projects.length)%projects.length;
  const p=projects[current];
  setColor(p.color);
  title.innerHTML=displayTitle(p.title);
  title.setAttribute('aria-label',p.title);
  title.classList.remove('animate');
  fitTitle();
  if(animate){void title.offsetWidth;title.classList.add('animate')}
  description.textContent=p.description;
  projectLink.href='#work/'+p.slug;
  previewLink.href=projectLink.href;
  previewLink.setAttribute('aria-label','View '+p.title+' project');
  previewLink.classList.toggle('is-hidden',p.hidePreview===true);
  if(p.preview)previewLink.querySelector('img').src=p.preview;
  
  document.querySelector('.scene-count').textContent=String(current+1).padStart(2,'0')+' / '+String(projects.length).padStart(2,'0');
  document.querySelectorAll('.petal').forEach(el=>el.style.setProperty('--petal-tint',p.color));
  if(!ReferenceRenderer.show(current))Meadow.render(current);
}
function showMode(next){
  mode=next;
  document.body.classList.remove('about-view');
  if(next!=='showcase')ReferenceRenderer.hide();
  intro.hidden=next!=='intro';
  showcase.hidden=next!=='showcase';
  reading.hidden=next!=='reading';
  header.hidden=next==='intro';
  document.body.classList.toggle('reading',next==='reading');
  document.querySelector('.petals').hidden=next==='reading';
  if(next!=='reading')window.scrollTo(0,0);
}
function aboutMarkup(){
  const list=items=>'<div class="practice-list">'+items.map(item=>'<div>'+item+'</div>').join('')+'</div>';
  const tools=['HTML, CSS, JavaScript','React','Tailwind CSS','Three.js and WebGL','Lucide icons','Photoshop','Illustrator','InDesign','Electron','Supabase','GitHub and Vercel'];
  const services=['Visual identities','Flyers, one page and one purpose','Menus with clear hierarchy','Custom websites','Editorial layout','App interfaces','Motion and interaction'];
  return `<div class="page-inner about-page about-layout">
    <div class="about-column about-bio">
      <div>
        <h1 class="about-lead"><span class="initial">I</span> make design people actually read.</h1>
        <p>I am Steph Krueger, a designer and developer based in Texoma, working everywhere. I build identities, flyers, menus, and websites for small businesses.</p>
        <p>Available for select creative projects. Send me a message about your brief and timeline.</p>
      </div>
      <section><h2 class="list-heading">Contact</h2><div class="practice-list">
        <a href="#contact">Project inquiry <span aria-hidden="true">${lucideIcon('arrow-up-right')}</span></a>
        <a href="mailto:hello@stephkrueger.com">hello@stephkrueger.com <span aria-hidden="true">${lucideIcon('arrow-up-right')}</span></a>
        <a href="https://stephkrueger.gumroad.com/l/marginbloom" target="_blank" rel="noopener noreferrer">Marginbloom on Gumroad <span aria-hidden="true">${lucideIcon('arrow-up-right')}</span></a>
      </div></section>
    </div>
    <div class="about-column">
      <section><h2 class="list-heading">Experience</h2><div class="practice-list">
        <div>Steph Krueger Creative <span>Independent practice</span></div>
        <a href="#work/marginbloom">Marginbloom <span>Reading journal app ${lucideIcon('arrow-up-right')}</span></a>
        <a href="#work/the-commonplace">The Commonplace <span>Brand &amp; website ${lucideIcon('arrow-up-right')}</span></a>
      </div></section>
      <section><h2 class="list-heading">Design services</h2>${list(services)}</section>
    </div>
    <div class="about-column">
      <section><h2 class="list-heading">Selected work</h2><div class="practice-list selected-work">
        ${projects.map(p=>'<a href="#work/'+p.slug+'">'+p.title+' <span aria-hidden="true">'+lucideIcon('arrow-up-right')+'</span></a>').join('')}
      </div></section>
      <section><h2 class="list-heading">Tools</h2>${list(tools)}</section>
      <div class="about-notes">
        <p>Self-initiated and fictional projects are labeled as such. No invented clients, testimonials, or results.</p>
        <p>Meadow sound: gentle breeze and birds singing by ezwa, public domain.</p>
      </div>
    </div>
  </div>
  <a class="about-close" href="#meadow" aria-label="Close About">{ &nbsp;${lucideIcon('x')} close &nbsp;}</a>`;
}
function route(){
  const hash=location.hash.slice(1);
  if(hash==='contact'){
    if(!pageReady){showMode('showcase');renderScene(current,false);pageReady=true}
    if(!contactDialog.open){contactStatus.textContent='';contactDialog.showModal()}
    return;
  }
  if(contactDialog.open){
    contactDialog.close();
    if(location.hash===lastPageHash)return;
  }
  if(hash==='content'){document.querySelector('#content').focus();return}
  lastPageHash=location.hash;pageReady=true;
  if(hash==='meadow'){
    showMode('showcase');renderScene(current,false);
  }else if(hash==='about'){
    showMode('reading');setColor('#382d16');
    document.body.classList.add('about-view');
    if(!ReferenceRenderer.show(current))Meadow.render(current);
    reading.innerHTML=aboutMarkup();
    window.scrollTo(0,0);
  }else if(hash.startsWith('work/')&&projects.some(p=>p.slug===hash.slice(5))){
    current=projects.findIndex(p=>p.slug===hash.slice(5));
    const p=projects[current];
    showMode('reading');setColor('#382d16');if(!ReferenceRenderer.reading(current))Meadow.render(-1);
    const next=projects[(current+1)%projects.length];
    const m=p;
    const gallery=p.gallery.map((file,i)=>{
      const src=file;
      return file.endsWith('.mp4')
        ? '<video class="detail-image" autoplay muted loop playsinline preload="none" poster="'+src.replace('.mp4','.webp')+'" src="'+src+'" tabindex="0" aria-label="'+p.title+' demo '+(i+1)+'"></video>'
        : '<img class="detail-image" loading="lazy" src="'+src+'" alt="'+p.title+' project artwork '+(i+1)+'">';
    }).join('');
    const divider='<span class="meta-divider" aria-hidden="true">'+lucideIcon('asterisk')+'</span>';
    const detailMeta='<span class="detail-label">Project type</span><p>'+p.projectType+'</p>'+divider+'<span class="detail-label">Scope</span><p>'+p.scope+'</p>'+divider+'<span class="detail-label">Status</span><p>'+p.client+'</p>';
    const detailCredit='';
    const detailLayout=gallery?'detail-page':'detail-page text-only';
    const galleryMarkup=gallery?'<div class="detail-gallery">'+gallery+'</div>':'';
    reading.innerHTML='<div class="page-inner"><div class="'+detailLayout+'"><div class="detail-sidebar"><h1 aria-label="'+p.title+'">'+displayTitle(p.title)+'</h1><p class="detail-intro">'+m.text+'</p><div class="detail-meta">'+detailMeta+'</div>'+detailCredit+'</div>'+galleryMarkup+'</div><div class="page-actions"><a class="brace-button" href="#meadow"><span>Back to the meadow</span></a><a class="brace-button" href="#work/'+next.slug+'"><span>Next project</span></a></div></div>';
    reading.querySelectorAll('video').forEach(video=>{
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)video.pause();
      video.addEventListener('pointerenter',()=>{video.controls=true});
      video.addEventListener('pointerleave',()=>{if(document.activeElement!==video)video.controls=false});
      video.addEventListener('focus',()=>{video.controls=true});
      video.addEventListener('blur',()=>{video.controls=false});
    });
    window.scrollTo(0,0);
  }else{
    showMode('intro');setColor('#eb4039');
    if(!ReferenceRenderer.intro())Meadow.render(-1);
  }
}
function advance(delta){
  if(mode==='intro'&&delta>0){location.hash='meadow';playSound('tap');return}
  if(mode!=='showcase')return;
  const now=Date.now();
  if(now-lastMove<850)return;
  lastMove=now;renderScene(current+delta);playSound('note');
}
function playSound(kind){
  if(!sound)return;
  try{
    audioContext=audioContext||new (window.AudioContext||window.webkitAudioContext)();
    if(audioContext.state==='suspended')audioContext.resume();
    const oscillator=audioContext.createOscillator(),gain=audioContext.createGain(),t=audioContext.currentTime;
    oscillator.type='sine';oscillator.frequency.value=kind==='tap'?440:523.25+current*55;
    gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.045,t+.025);gain.gain.exponentialRampToValueAtTime(.001,t+.35);
    oscillator.connect(gain);gain.connect(audioContext.destination);oscillator.start(t);oscillator.stop(t+.36);
  }catch(error){/* Sound is optional when Web Audio is unavailable. */}
}
function notify(message){
  const toast=document.querySelector('.toast');
  toast.textContent=message;toast.classList.add('visible');clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.classList.remove('visible'),2600);
}
function closeContact(){location.hash=lastPageHash||''}
document.querySelector('.contact-close').addEventListener('click',closeContact);
contactDialog.addEventListener('cancel',event=>{event.preventDefault();closeContact()});
contactDialog.addEventListener('click',event=>{
  if(event.target!==contactDialog)return;
  const box=contactDialog.getBoundingClientRect();
  if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)closeContact();
});
contactForm.addEventListener('submit',async event=>{
  event.preventDefault();
  if(!contactForm.reportValidity())return;
  const submit=contactForm.querySelector('[type="submit"]');
  submit.disabled=true;contactStatus.textContent='Sending your inquiry…';
  try{
    const response=await fetch(contactForm.action,{
      method:'POST',body:new FormData(contactForm),headers:{Accept:'application/json'}
    });
    if(!response.ok)throw new Error('Form submission failed');
    contactForm.reset();
    contactStatus.textContent='Thank you. Your inquiry has been sent.';
  }catch(error){
    contactStatus.textContent='Your inquiry could not be sent. Please try again or email hello@stephkrueger.com.';
  }finally{submit.disabled=false}
});
document.querySelector('.start').addEventListener('click',()=>{location.hash='meadow';playSound('tap')});
document.querySelector('.previous').addEventListener('click',()=>advance(-1));
document.querySelector('.next').addEventListener('click',()=>advance(1));
soundButton.addEventListener('click',async()=>{
  sound=!sound;soundButton.setAttribute('aria-pressed',String(sound));
  soundButton.setAttribute('aria-label',sound?'Mute sound':'Enable sound');
  soundButton.innerHTML=lucideIcon(sound?'volume-2':'volume-x');
  if(sound){
    try{await meadowAudio.play()}
    catch(error){
      sound=false;soundButton.setAttribute('aria-pressed','false');
      soundButton.setAttribute('aria-label','Enable sound');
      soundButton.innerHTML=lucideIcon('volume-x');
      notify('Meadow sound could not be played');return;
    }
  }else meadowAudio.pause();
  notify(sound?'Sound on':'Sound off');
});
let wheelAmount=0,wheelTimer;
window.addEventListener('wheel',event=>{
  if(mode==='reading'||contactDialog.open)return;
  event.preventDefault();
  wheelAmount+=event.deltaY||event.deltaX;
  clearTimeout(wheelTimer);wheelTimer=setTimeout(()=>{wheelAmount=0},140);
  if(Math.abs(wheelAmount)>38){advance(wheelAmount>0?1:-1);wheelAmount=0}
},{passive:false});
window.addEventListener('keydown',event=>{
  if(contactDialog.open||mode==='reading'||event.target.closest('input,textarea,select'))return;
  if(event.key===' '&&event.target.closest('a,button'))return;
  if(['ArrowDown','ArrowRight','PageDown',' '].includes(event.key)){event.preventDefault();advance(1)}
  if(['ArrowUp','ArrowLeft','PageUp'].includes(event.key)){event.preventDefault();advance(-1)}
  if(event.key==='Escape')location.hash=mode==='showcase'?'':'meadow';
});
window.addEventListener('touchstart',event=>{
  const touch=event.changedTouches[0];
  touchStart={x:touch.clientX,y:touch.clientY};
},{passive:true});
window.addEventListener('touchend',event=>{
  if(touchStart===null||mode==='reading'||contactDialog.open){touchStart=null;return}
  const touch=event.changedTouches[0],dx=touchStart.x-touch.clientX,dy=touchStart.y-touch.clientY;
  const delta=Math.abs(dx)>Math.abs(dy)?dx:dy;
  if(Math.abs(delta)>45)advance(delta>0?1:-1);
  touchStart=null;
},{passive:true});
window.addEventListener('pointerdown',event=>{
  if(contactDialog.open||mode!=='showcase'||event.pointerType==='touch'||event.button!==0||event.target.closest('a,button'))return;
  dragStart={x:event.clientX,time:performance.now()};
});
window.addEventListener('pointermove',event=>{
  if(!dragStart)return;
  ReferenceRenderer.pull(Math.tanh((event.clientX-dragStart.x)/(innerWidth*.35)));
});
window.addEventListener('pointerup',event=>{
  if(!dragStart)return;
  const dx=event.clientX-dragStart.x,elapsed=Math.max(1,performance.now()-dragStart.time);
  dragStart=null;ReferenceRenderer.pull(0);
  if(Math.abs(dx)>innerWidth*.14||(Math.abs(dx)>30&&Math.abs(dx)/elapsed>.6))advance(dx<0?1:-1);
});
window.addEventListener('pointercancel',()=>{dragStart=null;ReferenceRenderer.pull(0)});
window.addEventListener('pointermove',event=>{
  if(event.pointerType!=='mouse')return;
  cursor.style.left=event.clientX+'px';cursor.style.top=event.clientY+'px';
  cursor.classList.toggle('over',Boolean(event.target.closest('a,button')));
});
document.documentElement.addEventListener('pointerleave',()=>{cursor.style.left='-100px'});
window.addEventListener('resize',()=>{
  clearTimeout(resizeTimer);
  resizeTimer=setTimeout(()=>{fitTitle();Meadow.render(mode==='showcase'?current:-1)},180);
});
window.addEventListener('hashchange',route);
const petals=document.querySelector('.petals');
for(let i=0;i<18;i++){
  const el=document.createElement('i');el.className='petal';
  el.style.left=((i*37+11)%100)+'%';
  el.style.setProperty('--size',(5+(i*7)%18)+'px');
  el.style.setProperty('--duration',(10+(i*3)%13)+'s');
  el.style.setProperty('--delay',(-((i*13)%23))+'s');
  petals.appendChild(el);
}
route();
