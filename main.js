// ========= 基础工具 =========
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));

function clamp(v, min, max){ return Math.max(min, Math.min(max, v)); }

function smoothScrollTo(hash){
  const el = document.querySelector(hash);
  if(!el) return;
  el.scrollIntoView({ behavior:"smooth", block:"start" });
}

// ========= 顶部导航：移动端抽屉 =========
const menuBtn = $("#menuBtn");
const drawer = $("#drawer");

function setDrawer(open){
  menuBtn.setAttribute("aria-expanded", String(open));
  drawer.setAttribute("aria-hidden", String(!open));
  drawer.style.display = open ? "block" : "none";
}

menuBtn?.addEventListener("click", () => {
  const isOpen = menuBtn.getAttribute("aria-expanded") === "true";
  setDrawer(!isOpen);
});

$$(".nav__drawer a").forEach(a=>{
  a.addEventListener("click", ()=>{
    setDrawer(false);
  });
});

// CTA 按钮演示：滚动到推广区
$("#buyBtn")?.addEventListener("click", ()=>smoothScrollTo("#promo"));
$("#buyBtn2")?.addEventListener("click", ()=>smoothScrollTo("#promo"));
$("#heroPrimary")?.addEventListener("click", ()=>smoothScrollTo("#product"));

$("#joinBtn")?.addEventListener("click", ()=>{
  alert("已加入体验计划（演示）。你可以在这里接入表单/埋点/支付。");
});

$("#shareBtn")?.addEventListener("click", async ()=>{
  const data = { title: "Nova Drink", text: "来看看这个炫酷的 Nova Drink 官网演示～", url: location.href };
  try{
    if(navigator.share){
      await navigator.share(data);
    }else{
      await navigator.clipboard.writeText(location.href);
      alert("链接已复制（你的浏览器不支持系统分享）。");
    }
  }catch(e){
    // 用户取消分享也会进这里，忽略即可
  }
});

$("#year").textContent = String(new Date().getFullYear());

// ========= 粒子背景（tsParticles） =========
(async function initParticles(){
  if(!window.tsParticles) return;

  await tsParticles.load("particles", {
    fpsLimit: 60,
    background: { color: "transparent" },
    detectRetina: true,
    particles: {
      number: { value: 60, density: { enable: true, area: 900 } },
      color: { value: ["#ffffff", "#AAB6FF", "#7BFFEA"] },
      opacity: { value: { min: 0.08, max: 0.35 } },
      size: { value: { min: 1, max: 3 } },
      links: { enable: true, opacity: 0.10, distance: 120 },
      move: { enable: true, speed: 0.6, direction: "none", outModes: "out" }
    },
    interactivity: {
      events: {
        onHover: { enable: true, mode: "repulse" },
        onClick: { enable: true, mode: "push" }
      },
      modes: {
        repulse: { distance: 110, duration: 0.4 },
        push: { quantity: 2 }
      }
    }
  });
})();

// ========= 3D（Three.js）：能量核心 + 轻微“液态”感 =========
const canvas = $("#scene");
let renderer, scene, camera, core, ring, stars;
let w = window.innerWidth, h = window.innerHeight;

function initThree(){
  if(!canvas || !window.THREE) return;

  renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
renderer.physicallyCorrectLights = true;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(w, h);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

  scene = new THREE.Scene();
  const loader = new THREE.TextureLoader();

loader.load(
  "https://threejs.org/examples/textures/2294472375_24a3b8ef46_o.jpg",
  (texture) => {
    texture.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = texture;
  }
);

  camera = new THREE.PerspectiveCamera(55, w / h, 0.1, 100);
  camera.position.set(0, 0.1, 4.2);

  // 光
  const ambient = new THREE.AmbientLight(0xffffff, 0.25);
  scene.add(ambient);

  const key = new THREE.DirectionalLight(0xffffff, 1.05);
  key.position.set(4, 3, 5);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x7bffea, 0.65);
  rim.position.set(-3, 1.5, -1);
  scene.add(rim);

  const top = new THREE.PointLight(0xffffff, 1.2, 50);
top.position.set(0, 4, 3);
scene.add(top);
  // 核心球：高光 + 透亮感（用标准材质模拟）
  const geo = new THREE.SphereGeometry(1.05, 96, 96);
  const mat = new THREE.MeshPhysicalMaterial({
  color: new THREE.Color(0x9fb3ff),

  metalness: 0.65,
  roughness: 0.08,

  transmission: 0.35,      // 玻璃感
  thickness: 1.2,
  ior: 1.45,

  clearcoat: 1.0,
  clearcoatRoughness: 0.15,

  emissive: new THREE.Color(0x3b6cff),
  emissiveIntensity: 0.35
});
  core = new THREE.Mesh(geo, mat);
  scene.add(core);

  // 外环：类似“科技光环”
  const ringGeo = new THREE.TorusGeometry(1.45, 0.06, 28, 220);
  const ringMat = new THREE.MeshPhysicalMaterial({
  color: new THREE.Color(0xbffcff),

  metalness: 0.9,
  roughness: 0.05,

  transmission: 0.6,
  thickness: 0.6,
  ior: 1.4,

  emissive: new THREE.Color(0x7bffea),
  emissiveIntensity: 0.25
});
  ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI * 0.5;
  ring.rotation.y = Math.PI * 0.2;
  scene.add(ring);

  // 星点：非常轻的空间层次
  const starCount = 120;
  const starGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(starCount * 3);
  for(let i=0;i<starCount;i++){
    const r = 10 * Math.random() + 2.5;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2*Math.random()-1);
    positions[i*3+0] = r * Math.sin(phi) * Math.cos(theta);
    positions[i*3+1] = r * Math.sin(phi) * Math.sin(theta) * 0.55;
    positions[i*3+2] = -r * Math.cos(phi);
  }
  starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const starMat = new THREE.PointsMaterial({ size: 0.02, transparent:true, opacity: 0.45 });
  stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // ===== 鼠标/触摸：靠近主视觉时“活过来” =====
const heroEl = document.querySelector(".hero") || canvas; // 有 .hero 就用它，没有就用 canvas

function setPointerFromEvent(e){
  const rect = heroEl.getBoundingClientRect();
  const cx = (e.clientX - rect.left) / rect.width;   // 0~1
  const cy = (e.clientY - rect.top) / rect.height;   // 0~1
  pointerX = (cx - 0.5) * 2;                          // -1~1
  pointerY = (cy - 0.5) * 2;                          // -1~1
}

heroEl.addEventListener("mouseenter", () => { targetHover = 1; });
heroEl.addEventListener("mouseleave", () => { targetHover = 0; });

heroEl.addEventListener("mousemove", (e) => {
  setPointerFromEvent(e);
});

heroEl.addEventListener("touchstart", () => { targetHover = 1; }, { passive: true });
heroEl.addEventListener("touchend",   () => { targetHover = 0; }, { passive: true });
heroEl.addEventListener("touchmove", (e) => {
  if (!e.touches || !e.touches[0]) return;
  setPointerFromEvent(e.touches[0]);
}, { passive: true });
  animate();
}

let t = 0;
let targetRotX = 0, targetRotY = 0;
let scroll01 = 0;
let pointerX = 0, pointerY = 0;
let hover = 0;
let targetHover = 0;

function animate(){
  requestAnimationFrame(animate);
  if(!renderer) return;

  t += 0.007;

  // “液态呼吸”：用少量顶点扰动的假象（通过缩放 + 旋转 + emissive 变化）
  const breathe = 1 + Math.sin(t) * 0.016;
  core.scale.setScalar(breathe);

  core.rotation.x += 0.002 + scroll01 * 0.002;
  core.rotation.y += 0.003 + scroll01 * 0.003;

  // 鼠标/触控带来的“指向感”
  core.rotation.x += (targetRotX - core.rotation.x) * 0.03;
  core.rotation.y += (targetRotY - core.rotation.y) * 0.03;
  // ===== hover 平滑（进入/离开区域会丝滑变化）=====
hover += (targetHover - hover) * 0.08;

// ===== 鼠标跟随（克制的 Apple 风格视差）=====
const followX = pointerY * 0.22;  // 鼠标上下 → 控制 X
const followY = pointerX * 0.28;  // 鼠标左右 → 控制 Y

core.rotation.x += (followX) * 0.06 * hover;
core.rotation.y += (followY) * 0.06 * hover;

// ===== 靠近时：发光更强 + 呼吸更明显 =====
if (core.material && core.material.emissiveIntensity !== undefined) {
  core.material.emissiveIntensity = 0.30 + hover * 0.25 + Math.sin(t * 1.6) * 0.06;
}

// ===== 环：更灵动（亮度轻微起伏）=====
if (ring && ring.material && ring.material.emissiveIntensity !== undefined) {
  ring.material.emissiveIntensity = 0.18 + hover * 0.18 + Math.sin(t * 2.2) * 0.05;
}

// ===== 轻微推进（沉浸感）=====
core.position.z = -(hover * 0.15);
ring.position.z = -(hover * 0.20);

  ring.rotation.z += 0.004 + scroll01 * 0.004;
  ring.material.emissiveIntensity = 0.25 + Math.sin(t * 2.0) * 0.08;
  ring.rotation.y += 0.002;

  // 跟随滚动，让 3D 有“叙事”
  core.position.z = -scroll01 * 0.9;
  ring.position.z = -scroll01 * 1.2;
  core.position.x = 1.25;
ring.position.x = 1.25;
core.position.y = -0.05;
ring.position.y = -0.05;

  // 轻微变亮
  core.material.emissiveIntensity = 0.45 + scroll01 * 0.40;
  ring.material.emissiveIntensity = 0.25 + scroll01 * 0.35;

  stars.rotation.y += 0.0008;

  renderer.render(scene, camera);
}

window.addEventListener("mousemove", (e)=>{
  const x = (e.clientX / window.innerWidth) * 2 - 1;
  const y = (e.clientY / window.innerHeight) * 2 - 1;
  targetRotY = x * 0.35;
  targetRotX = -y * 0.18;
}, { passive:true });

window.addEventListener("touchmove", (e)=>{
  const touch = e.touches?.[0];
  if(!touch) return;
  const x = (touch.clientX / window.innerWidth) * 2 - 1;
  const y = (touch.clientY / window.innerHeight) * 2 - 1;
  targetRotY = x * 0.35;
  targetRotX = -y * 0.18;
}, { passive:true });

window.addEventListener("resize", ()=>{
  w = window.innerWidth; h = window.innerHeight;
  if(renderer && camera){
    renderer.setSize(w,h);
    camera.aspect = w/h;
    camera.updateProjectionMatrix();
  }
});

// ========= GSAP 滚动动效（Apple 式：淡入、微位移、丝滑） =========
function initMotion(){
  if(!window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);

  // reveal：进入视口时淡入上移
  $$(".reveal").forEach((el)=>{
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: "power2.out",
      scrollTrigger: {
        trigger: el,
        start: "top 86%",
      }
    });
  });

  // Hero：标题与 meta 再加一点层次
  gsap.fromTo(".hero__meta", { opacity:0, y:18 }, {
    opacity:1, y:0, duration:1.0, ease:"power2.out",
    delay: 0.15
  });

  // 用滚动驱动 3D 的 “scroll01”
  ScrollTrigger.create({
    trigger: document.body,
    start: "top top",
    end: "bottom bottom",
    onUpdate: self => { scroll01 = self.progress; }
  });

  // 让 hero 内容在滚动时微缩/上移（类似 Apple 的轻视差）
  gsap.to(".hero__content", {
    y: -60,
    scale: 0.98,
    ease: "none",
    scrollTrigger: {
      trigger: ".hero",
      start: "top top",
      end: "bottom top",
      scrub: true
    }
  });
}

initThree();
initMotion();

// ========= 小彩蛋：按钮“光晕跟随” =========
function addMagnet(btn){
  if(!btn) return;
  const strength = 12;

  btn.addEventListener("mousemove", (e)=>{
    const r = btn.getBoundingClientRect();
    const x = e.clientX - r.left - r.width/2;
    const y = e.clientY - r.top - r.height/2;
    btn.style.transform = `translate(${clamp(x/10, -strength, strength)}px, ${clamp(y/10, -strength, strength)}px)`;
  });

  btn.addEventListener("mouseleave", ()=>{
    btn.style.transform = "translate(0px, 0px)";
  });
}

addMagnet($("#buyBtn"));
addMagnet($("#heroPrimary"));
addMagnet($("#joinBtn"));