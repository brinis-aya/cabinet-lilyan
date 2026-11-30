/* =========================================================
   Hero 3D — perle liquide irisée (Three.js / WebGL)
   - se déforme en continu (bruit 3D dans le vertex shader)
   - couleurs irisées rose / lilas / pêche / or
   - suit la souris (ordinateur) ou l'inclinaison (téléphone)
   - tourne au scroll, se met en pause hors écran
   Sans WebGL : le dégradé CSS .stage3d__fallback reste visible.
   ========================================================= */
(() => {
  const canvas = document.getElementById("hero3d");
  const stage = document.getElementById("stage3d");
  if (!canvas || !window.THREE) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true, powerPreference:"high-performance" }); }
  catch { return; }
  stage.classList.add("is-3d");

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 6.2);

  /* ---------- Bruit simplex 3D (Ashima / Stefan Gustavson, domaine public) ---------- */
  const NOISE = `
  vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
  vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
  float snoise(vec3 v){
    const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
    vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
    i=mod289(i);
    vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
    float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
    vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
    vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
    return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }`;

  const uniforms = {
    uTime:{ value:0 }, uAmp:{ value:0.22 }, uFreq:{ value:0.85 },
    uC1:{ value:new THREE.Color("#ffb8c9") }, uC2:{ value:new THREE.Color("#c9b6ff") },
    uC3:{ value:new THREE.Color("#ffd9b0") }, uC4:{ value:new THREE.Color("#8a3b5c") }
  };

  const blobMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: NOISE + `
      uniform float uTime, uAmp, uFreq;
      varying vec3 vN; varying vec3 vView; varying float vD;
      float field(vec3 p){ return snoise(p*uFreq + vec3(uTime*0.22, uTime*0.17, uTime*0.13)) * uAmp
                               + snoise(p*uFreq*2.3 - uTime*0.25) * uAmp * 0.28; }
      void main(){
        vec3 p = position; float d = field(normalize(p));
        vec3 displaced = p + normal * d;
        // normale recalculée par différences finies pour un éclairage correct
        vec3 t = normalize(cross(normal, vec3(0.0,1.0,0.001))); vec3 b = normalize(cross(normal, t));
        float e = 0.01, R = length(p);
        vec3 pt = normalize(p + t*e) * R; vec3 pb = normalize(p + b*e) * R;
        vec3 dt = pt + normalize(pt) * field(normalize(pt)) - displaced;
        vec3 db = pb + normalize(pb) * field(normalize(pb)) - displaced;
        vN = normalize(normalMatrix * normalize(cross(dt, db)));
        vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
        vView = normalize(-mv.xyz); vD = d;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uC1, uC2, uC3, uC4;
      varying vec3 vN; varying vec3 vView; varying float vD;
      void main(){
        vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
        float fres = pow(1.0 - max(dot(n, vView), 0.0), 2.2);
        // irisation : la teinte dépend de l'angle de vue et du relief
        float k = n.y*0.5 + 0.5 + vD*0.9 + sin(uTime*0.3)*0.1;
        vec3 col = mix(uC1, uC2, smoothstep(0.0, 0.55, k));
        col = mix(col, uC3, smoothstep(0.45, 1.0, k + n.x*0.35));
        col = mix(col, uC4, smoothstep(0.55, 1.0, fres) * 0.55);
        // reflets spéculaires doux (deux lumières)
        vec3 l1 = normalize(vec3(0.6, 0.8, 0.7)); vec3 l2 = normalize(vec3(-0.8, -0.2, 0.5));
        float s1 = pow(max(dot(reflect(-l1, n), vView), 0.0), 40.0);
        float s2 = pow(max(dot(reflect(-l2, n), vView), 0.0), 18.0);
        col += vec3(1.0)*s1*0.9 + uC2*s2*0.35;
        col += fres * vec3(1.0, 0.92, 0.97) * 0.45;
        gl_FragColor = vec4(col, 1.0);
      }`
  });

  const isMobile = innerWidth < 760;
  const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, isMobile ? 48 : 96), blobMat);
  scene.add(blob);

  /* ---------- Perles satellites + anneau ---------- */
  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  const key = new THREE.DirectionalLight(0xffffff, 1.1); key.position.set(3, 4, 5); scene.add(key);
  const rim = new THREE.PointLight(0xc9b6ff, 1.3, 20); rim.position.set(-4, -2, 3); scene.add(rim);
  const pearlMat = new THREE.MeshStandardMaterial({ color:0xfff1f4, roughness:0.18, metalness:0.35, emissive:0x2a0a18, emissiveIntensity:0.05 });
  const goldMat = new THREE.MeshStandardMaterial({ color:0xe3b77a, roughness:0.25, metalness:0.9 });
  const sats = [
    { m:new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 32), pearlMat), r:2.05, s:0.45, o:0.0, y:0.6 },
    { m:new THREE.Mesh(new THREE.SphereGeometry(0.11, 32, 32), goldMat),  r:2.3,  s:0.32, o:2.1, y:-0.5 },
    { m:new THREE.Mesh(new THREE.SphereGeometry(0.08, 32, 32), pearlMat), r:1.85, s:0.6,  o:4.0, y:-0.9 }
  ];
  sats.forEach(s => scene.add(s.m));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.012, 16, 160), new THREE.MeshBasicMaterial({ color:0xd9a6b8, transparent:true, opacity:0.55 }));
  ring.rotation.set(1.25, 0.2, 0); scene.add(ring);

  /* ---------- Poussière d'étoiles ---------- */
  const N = isMobile ? 140 : 260, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++){
    const r = 2.4 + Math.random() * 2.2, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.7, r * Math.sin(ph) * Math.sin(th) - 1], i * 3);
  }
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color:0xb8935a, size:0.025, transparent:true, opacity:0.7 }));
  scene.add(dust);

  /* ---------- Taille, interaction ---------- */
  function resize(){
    const r = stage.getBoundingClientRect();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
    // un peu plus petit sur téléphone pour laisser respirer le texte
    const s = r.width < 500 ? 0.82 : 1; blob.scale.setScalar(s); ring.scale.setScalar(s);
  }
  addEventListener("resize", resize); resize();

  let tx = 0, ty = 0, mx = 0, my = 0, scrollY0 = 0, hover = 0, hoverT = 0;
  addEventListener("pointermove", e => { tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2; });
  addEventListener("deviceorientation", e => { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); });
  addEventListener("scroll", () => { scrollY0 = scrollY; }, { passive:true });
  stage.parentElement.addEventListener("pointerenter", () => hoverT = 1);
  stage.parentElement.addEventListener("pointerleave", () => hoverT = 0);
  stage.parentElement.addEventListener("pointerdown", () => { hover = 1.6; }); // « pulse » au toucher

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); }, { threshold:0 }).observe(stage);

  const clock = new THREE.Clock();
  let raf = 0;
  function loop(){
    cancelAnimationFrame(raf);
    if (!visible) return;
    const t = clock.getElapsedTime();
    uniforms.uTime.value = reduce ? 0 : t;
    hover += (hoverT - hover) * 0.04;
    uniforms.uAmp.value = 0.22 + hover * 0.1;
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    const sc = scrollY0 * 0.0025;
    blob.rotation.set(my * 0.35 + sc * 0.4, mx * 0.5 + t * 0.08 + sc, 0);
    ring.rotation.z = t * 0.12; ring.rotation.x = 1.25 + my * 0.2;
    dust.rotation.y = t * 0.03 + mx * 0.1;
    sats.forEach(s => { const a = t * s.s + s.o; s.m.position.set(Math.cos(a) * s.r, s.y + Math.sin(a * 1.3) * 0.25, Math.sin(a) * s.r * 0.6); });
    camera.position.x += (mx * 0.35 - camera.position.x) * 0.05;
    camera.position.y += (-my * 0.25 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    if (!reduce) raf = requestAnimationFrame(loop);
  }
  loop();
  stage.classList.add("ready");
})();
