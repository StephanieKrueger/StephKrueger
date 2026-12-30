// Use the reference's 3D scene when WebGPU is available, with a 2D fallback.
const ReferenceRenderer = (() => {
  let scene, pending, desired = 'off', target = 0, unavailable = false;
  const root = document.documentElement;
  function activate() {
    if (!scene) return;
    if (desired === 'off') { scene.renderer.paused = true; return; }
    scene.renderer.paused = false;
    scene.nav.enabled = false;
    if (desired === 'reading') {
      if (scene.intro.active) scene.intro.end();
      scene.transition.cancel();
      if (scene.index !== target) {
        scene.goTo(target);
        scene.transition.cancel();
        scene.show(target);
      }
      scene.setView('case');
      scene.title.setState(0);
      scene.flower.setGrow(1);
      scene.caseView = scene.caseSpring.x = 1;
      scene.caseSpring.v = 0;
      scene.updateCamera();
      root.classList.remove('gpu-intro', 'gpu-descending');
      root.classList.add('gpu-active', 'gpu-reading');
      root.dataset.renderer = 'webgpu';
      return;
    }
    if (scene.caseTarget) {
      scene.setView('home');
      scene.caseView = scene.caseSpring.x = 0;
      scene.caseSpring.v = 0;
      scene.titlePending = false;
      scene.title.setState(1);
      scene.updateCamera();
    }
    root.classList.remove('gpu-reading');
    if (desired === 'intro') {
      if (!scene.intro.active || scene.intro.phase !== 'load') {
        scene.transition.cancel();
        scene.intro.start();
      }
      // Hold the completed opening title until Start exploring is selected.
      scene.intro.t = scene.settings.intro.minLoad + 1;
      scene.intro.frames = 60;
      scene.intro.paused = true;
      scene.intro.revealed = true;
      root.classList.add('gpu-active', 'gpu-intro');
      root.classList.remove('gpu-descending');
    } else {
      const fromIntro = root.classList.contains('gpu-intro');
      root.classList.remove('gpu-intro');
      if (scene.intro.active && fromIntro && target === scene.index &&
          !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        root.classList.add('gpu-descending');
        scene.intro.begin();
      } else if (scene.intro.active) {
        scene.intro.end();
        scene.transition.cancel();
        scene.flower.setGrow(1);
        scene.title.setState(1);
      }
      if (scene.index !== target) scene.goTo(target);
      root.classList.add('gpu-active');
    }
    root.dataset.renderer = 'webgpu';
  }
  async function initialize() {
    if (new URLSearchParams(location.search).get('renderer') === 'canvas') {
      throw new Error('Canvas renderer requested');
    }
    if (!navigator.gpu || !window.ReferenceMeadow) throw new Error('WebGPU unavailable');
    const adapter = await navigator.gpu.requestAdapter({powerPreference:'high-performance'});
    if (!adapter) throw new Error('No WebGPU adapter');
    await document.fonts.load('400 100px "Steph Display"', 'Aa');
    const instance = new ReferenceMeadow.Scene(document.querySelector('#reference-scene'), {
      intro:false, tier:'medium', adapter, slug:target
    });
    const templates = instance.projects;
    instance.projects = projects.map(project => {
      const flower = flowerDesigns[project.slug];
      return {
        ...templates[flower.base],
        ...flower.scene,
        slug: project.slug,
        title: project.title,
        pop: project.color
      };
    });
    instance.settings.intro.name = 'Steph Krueger';
    instance.settings.intro.color = '#e92d20';
    await instance.init();
    scene = instance;
    scene.nav.enabled = false;
    scene.addEventListener('introend', () => {
      root.classList.remove('gpu-descending');
      scene.nav.enabled = false;
    });
    scene.addEventListener('tooslow', () => scene.setQuality('low'), {once:true});
    scene.renderer.addDeviceLostHandler(() => {
      root.classList.remove('gpu-active', 'gpu-intro', 'gpu-descending', 'gpu-reading');
      root.dataset.renderer = 'canvas';
      unavailable = true;
      if (typeof Meadow !== 'undefined') Meadow.render(desired === 'show' ? target : -1);
    });
    activate();
  }
  function request(next, index = 0) {
    desired = next;
    target = index;
    if (scene && !unavailable) { activate(); return true; }
    if (!pending && !unavailable) {
      pending = initialize().catch(error => {
        unavailable = true;
        root.dataset.renderer = 'canvas';
        console.info('WebGPU meadow unavailable; using canvas fallback.', error.message);
      });
    }
    return false;
  }
  function hide() {
    desired = 'off';
    root.classList.remove('gpu-active', 'gpu-intro', 'gpu-descending', 'gpu-reading');
    if (scene) scene.renderer.paused = true;
  }
  function pull(amount) {
    if (scene && desired === 'show') scene.flower.pullTarget = amount;
  }
  return {show:index => request('show', index), intro:() => request('intro'), reading:(index = 0) => request('reading', index), hide, pull};
})();
