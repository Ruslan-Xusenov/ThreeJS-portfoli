import * as THREE from 'three';

let scene, camera, renderer, clock;
let codeBlocks=[], floatingSymbols=[], stars, nebulaClouds=[];
let mouseX=0,mouseY=0,tMX=0,tMY=0;
let currentSpeedMult=1, targetSpeedMult=1;
const TUNNEL_DEPTH = 60;
const SPEED_BASE = 0.06;

function init(){
  clock=new THREE.Clock();
  scene=new THREE.Scene();
  scene.background=new THREE.Color(0x020208);
  scene.fog=new THREE.FogExp2(0x020208, 0.015);

  camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,0.1,300);
  camera.position.set(0,0,5);

  const canvas=document.getElementById('three-canvas');
  renderer=new THREE.WebGLRenderer({canvas,antialias:true});
  renderer.setSize(innerWidth,innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.1;

  setupLights();
  createStarField();
  createNebula();
  createWarpCodeBlocks();
  createFloatingSymbols();
  createCosmicDust();
  setupEvents();
  animate();

  setTimeout(()=>{
    const l=document.getElementById('loader');
    if(l){l.classList.add('done');setTimeout(()=>l.style.display='none',600);}
  },2200);
}

function setupLights(){
  scene.add(new THREE.AmbientLight(0x0a0a20,0.6));
  const d1=new THREE.DirectionalLight(0x00ff88,1);d1.position.set(3,5,5);scene.add(d1);
  const d2=new THREE.DirectionalLight(0x4488ff,0.6);d2.position.set(-4,2,-3);scene.add(d2);
  const d3=new THREE.DirectionalLight(0xaa44ff,0.4);d3.position.set(0,-3,2);scene.add(d3);
  const p=new THREE.PointLight(0x00ff88,0.8,15);p.position.set(0,0,6);p.name='mLight';scene.add(p);
}

// ── Canvas helpers ──
function roundRect(ctx,x,y,w,h,r){
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);
  ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
}
function tokenize(line){
  const kw=['const','let','var','function','return','import','from','export','async','await','if','else','class','new','this','for','of'];
  const tokens=[];line.split(/(\s+|[{}()\[\];:,=><.+\-*/!?&|@#"']+)/).forEach(w=>{
    if(!w)return;
    if(kw.includes(w))tokens.push({text:w,color:'#c678dd'});
    else if(/^["'`].*["'`]$/.test(w))tokens.push({text:w,color:'#98c379'});
    else if(/^\d+$/.test(w))tokens.push({text:w,color:'#d19a66'});
    else if(/^[{}()\[\];:,=><.+\-*/!?&|@]+$/.test(w))tokens.push({text:w,color:'#56b6c2'});
    else tokens.push({text:w,color:'#abb2bf'});
  });return tokens;
}
function makeCodeCanvas(text,title){
  const lines=text.split('\n');const w=360,lh=17,h=lines.length*lh+48;
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d');
  ctx.fillStyle='rgba(6,10,16,0.88)';roundRect(ctx,0,0,w,h,10);ctx.fill();
  ctx.strokeStyle='rgba(0,255,136,0.12)';ctx.lineWidth=1;roundRect(ctx,0,0,w,h,10);ctx.stroke();
  // Header
  ctx.fillStyle='rgba(255,255,255,0.025)';ctx.fillRect(0,0,w,28);
  const dots=[[14,14,'#ff5f57'],[30,14,'#ffbd2e'],[46,14,'#28ca41']];
  dots.forEach(d=>{ctx.fillStyle=d[2];ctx.beginPath();ctx.arc(d[0],d[1],4.5,0,Math.PI*2);ctx.fill();});
  ctx.fillStyle='rgba(255,255,255,0.25)';ctx.font='10px monospace';ctx.fillText(title,62,17);
  // Code
  ctx.font='12px monospace';
  lines.forEach((line,i)=>{
    const y=40+i*lh;
    ctx.fillStyle='rgba(255,255,255,0.12)';ctx.fillText(String(i+1).padStart(2,' '),6,y);
    let x=28;tokenize(line).forEach(t=>{ctx.fillStyle=t.color;ctx.fillText(t.text,x,y);x+=ctx.measureText(t.text).width;});
  });
  return c;
}

// ═══════════════════════════════════════
//  1. STAR FIELD — cosmic background
// ═══════════════════════════════════════
function createStarField(){
  const count=2000;
  const geo=new THREE.BufferGeometry();
  const pos=new Float32Array(count*3);
  const sizes=new Float32Array(count);
  const cols=new Float32Array(count*3);
  for(let i=0;i<count;i++){
    pos[i*3]=(Math.random()-0.5)*100;
    pos[i*3+1]=(Math.random()-0.5)*60;
    pos[i*3+2]=-Math.random()*TUNNEL_DEPTH-5;
    sizes[i]=Math.random()*2+0.5;
    const bright=0.5+Math.random()*0.5;
    const tint=Math.random();
    cols[i*3]=tint>0.7?bright*0.6:bright;
    cols[i*3+1]=tint>0.3?bright:bright*0.7;
    cols[i*3+2]=tint<0.5?bright:bright*0.8;
  }
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  geo.setAttribute('size',new THREE.BufferAttribute(sizes,1));
  geo.setAttribute('color',new THREE.BufferAttribute(cols,3));
  const mat=new THREE.ShaderMaterial({
    uniforms:{uTime:{value:0}},
    vertexShader:`attribute float size;attribute vec3 color;varying vec3 vColor;varying float vAlpha;uniform float uTime;
      void main(){vColor=color;vec4 mv=modelViewMatrix*vec4(position,1.0);
      gl_PointSize=size*(100.0/-mv.z);gl_Position=projectionMatrix*mv;
      vAlpha=smoothstep(80.0,5.0,-mv.z)*0.8;}`,
    fragmentShader:`varying vec3 vColor;varying float vAlpha;
      void main(){float d=length(gl_PointCoord-0.5);if(d>0.5)discard;
      float a=smoothstep(0.5,0.0,d)*vAlpha;gl_FragColor=vec4(vColor,a);}`,
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true
  });
  stars=new THREE.Points(geo,mat);
  scene.add(stars);
}

// ═══════════════════════════════════════
//  2. NEBULA CLOUDS — cosmic gas
// ═══════════════════════════════════════
function createNebula(){
  const nebulaData=[
    {x:-8,y:4,z:-30,size:15,color:'#2a0845',opacity:0.08},
    {x:10,y:-3,z:-40,size:20,color:'#0a2463',opacity:0.06},
    {x:-5,y:-6,z:-50,size:18,color:'#003d1a',opacity:0.05},
    {x:6,y:5,z:-25,size:12,color:'#1a0033',opacity:0.07},
  ];
  nebulaData.forEach(n=>{
    const geo=new THREE.PlaneGeometry(n.size,n.size);
    const c=document.createElement('canvas');c.width=256;c.height=256;
    const ctx=c.getContext('2d');
    const grad=ctx.createRadialGradient(128,128,0,128,128,128);
    grad.addColorStop(0,n.color+'cc');grad.addColorStop(0.5,n.color+'44');grad.addColorStop(1,'transparent');
    ctx.fillStyle=grad;ctx.fillRect(0,0,256,256);
    const tex=new THREE.CanvasTexture(c);
    const mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:n.opacity,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending});
    const mesh=new THREE.Mesh(geo,mat);
    mesh.position.set(n.x,n.y,n.z);
    mesh.userData={basePos:mesh.position.clone()};
    scene.add(mesh);
    nebulaClouds.push(mesh);
  });
}

// ═══════════════════════════════════════
//  3. WARP CODE BLOCKS — flying toward camera
// ═══════════════════════════════════════
function createWarpCodeBlocks(){
  const snippets=[
    {code:`const app = express();\napp.use(cors());\napp.use(json());\n\napp.get('/api', async (req, res) => {\n  const data = await db.query();\n  res.json({ data });\n});\n\napp.listen(3000);`,title:'server.js'},
    {code:`import React, { useState } from 'react';\n\nexport default function App() {\n  const [count, setCount] =\n    useState(0);\n\n  return (\n    <button onClick={() =>\n      setCount(c => c + 1)}>\n      {count}\n    </button>\n  );\n}`,title:'App.jsx'},
    {code:`FROM node:20-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --production\nCOPY . .\nEXPOSE 3000\nHEALTHCHECK CMD curl -f /health\nCMD ["node", "server.js"]`,title:'Dockerfile'},
    {code:`CREATE TABLE users (\n  id SERIAL PRIMARY KEY,\n  name VARCHAR(100) NOT NULL,\n  email VARCHAR(255) UNIQUE,\n  role VARCHAR(50) DEFAULT 'user',\n  created_at TIMESTAMPTZ\n    DEFAULT NOW()\n);`,title:'schema.sql'},
    {code:`async function deploy() {\n  await lint();\n  await build();\n  await test();\n  await push('main');\n  console.log('Deployed!');\n}`,title:'deploy.js'},
    {code:`const router = express.Router();\n\nrouter.get('/users', auth, async\n  (req, res) => {\n  const users = await User\n    .find()\n    .limit(20);\n  res.json(users);\n});`,title:'routes.js'},
    {code:`name: CI/CD Pipeline\non: [push]\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm ci\n      - run: npm test\n      - run: npm run build`,title:'.github/ci.yml'},
    {code:`import { PrismaClient } from\n  '@prisma/client';\n\nconst prisma = new PrismaClient();\n\nexport async function getUser(id) {\n  return prisma.user.findUnique({\n    where: { id },\n    include: { posts: true }\n  });\n}`,title:'database.ts'},
  ];

  const total=20; // spawn many blocks
  for(let i=0;i<total;i++){
    const s=snippets[i%snippets.length];
    const canvas=makeCodeCanvas(s.code,s.title);
    const tex=new THREE.CanvasTexture(canvas);tex.minFilter=THREE.LinearFilter;
    const aspect=canvas.width/canvas.height;
    const h=1.8+Math.random()*1.2;
    const geo=new THREE.PlaneGeometry(h*aspect,h);
    const mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0,side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(geo,mat);

    // Random position in tunnel
    const lane=5+Math.random()*8;
    const angle=Math.random()*Math.PI*2;
    mesh.position.set(Math.cos(angle)*lane,Math.sin(angle)*lane*0.6,-Math.random()*TUNNEL_DEPTH-10);
    mesh.rotation.y=(Math.random()-0.5)*0.6;
    mesh.rotation.x=(Math.random()-0.5)*0.2;
    mesh.userData={
      speed:SPEED_BASE+Math.random()*0.04,
      laneX:Math.cos(angle)*lane,
      laneY:Math.sin(angle)*lane*0.6,
      rotSpeed:(Math.random()-0.5)*0.003,
    };
    scene.add(mesh);
    codeBlocks.push(mesh);
  }
}

// ═══════════════════════════════════════
//  4. FLOATING CODE SYMBOLS
// ═══════════════════════════════════════
function createFloatingSymbols(){
  const symbols=['{ }','< />','( )','=> ','//','::','&&','[ ]','fn()','$ _','git','npm','API','0x','#!',':wq'];
  const colors=['#00ff88','#4488ff','#c678dd','#e06c75','#61afef','#98c379','#d19a66','#00ffcc'];
  const total=30;
  for(let i=0;i<total;i++){
    const sym=symbols[i%symbols.length];
    const c=document.createElement('canvas');c.width=96;c.height=48;
    const ctx=c.getContext('2d');
    ctx.font='bold 22px "JetBrains Mono",monospace';
    ctx.textAlign='center';ctx.textBaseline='middle';
    const col=colors[i%colors.length];
    ctx.shadowColor=col;ctx.shadowBlur=12;
    ctx.fillStyle=col;ctx.fillText(sym,48,24);
    const tex=new THREE.CanvasTexture(c);tex.minFilter=THREE.LinearFilter;
    const geo=new THREE.PlaneGeometry(0.8,0.4);
    const mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending});
    const mesh=new THREE.Mesh(geo,mat);
    const lane=3+Math.random()*12;
    const angle=Math.random()*Math.PI*2;
    mesh.position.set(Math.cos(angle)*lane,Math.sin(angle)*lane*0.5,-Math.random()*TUNNEL_DEPTH-5);
    mesh.userData={speed:SPEED_BASE*0.8+Math.random()*0.05,laneX:Math.cos(angle)*lane,laneY:Math.sin(angle)*lane*0.5};
    scene.add(mesh);
    floatingSymbols.push(mesh);
  }
}

// ═══════════════════════════════════════
//  5. COSMIC DUST — tiny particles
// ═══════════════════════════════════════
function createCosmicDust(){
  const count=1500;const geo=new THREE.BufferGeometry();
  const pos=new Float32Array(count*3);
  for(let i=0;i<count;i++){
    const lane=2+Math.random()*20;const angle=Math.random()*Math.PI*2;
    pos[i*3]=Math.cos(angle)*lane;
    pos[i*3+1]=Math.sin(angle)*lane*0.5;
    pos[i*3+2]=-Math.random()*TUNNEL_DEPTH-5;
  }
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  geo.userData={speeds:Array.from({length:count},()=>SPEED_BASE*0.5+Math.random()*0.03)};
  const mat=new THREE.PointsMaterial({color:0x00ff88,size:0.02,transparent:true,opacity:0.35,blending:THREE.AdditiveBlending,depthWrite:false});
  const pts=new THREE.Points(geo,mat);
  pts.name='dust';
  scene.add(pts);
}

// ── Events ──
function setupEvents(){
  window.addEventListener('resize',()=>{
    camera.aspect=innerWidth/innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth,innerHeight);
  });
  window.addEventListener('mousemove',e=>{
    tMX=(e.clientX/innerWidth)*2-1;
    tMY=(e.clientY/innerHeight)*2-1;
  });

  // Menu interactions
  document.querySelectorAll('.menu-item').forEach(item => {
    item.addEventListener('mouseenter', () => {
      targetSpeedMult = 6; // Hyper warp speed
      item.classList.add('active');
    });
    item.addEventListener('mouseleave', () => {
      targetSpeedMult = 1; // Normal speed
      item.classList.remove('active');
    });
    
    // Click to toggle accordion
    item.addEventListener('click', (e) => {
      // Prevent closing if clicking on links inside content
      if(e.target.tagName === 'A' || e.target.closest('a')) return;
      
      const isOpen = item.classList.contains('open');
      
      // Close all items
      document.querySelectorAll('.menu-item').forEach(m => m.classList.remove('open'));
      
      // Toggle current item
      if (!isOpen) {
        item.classList.add('open');
      }
    });
  });
}

// ── Animate ──
function animate(){
  requestAnimationFrame(animate);
  const t=clock.getElapsedTime();
  mouseX+=(tMX-mouseX)*0.04;mouseY+=(tMY-mouseY)*0.04;

  // Smooth speed transition
  currentSpeedMult += (targetSpeedMult - currentSpeedMult) * 0.05;
  const speedMult = currentSpeedMult;

  // ── Code blocks fly toward camera ──
  codeBlocks.forEach(b=>{
    b.position.z+=b.userData.speed*speedMult;
    b.rotation.y+=b.userData.rotSpeed;

    // Fade in/out based on distance
    const dz=b.position.z;
    if(dz<-5) b.material.opacity=THREE.MathUtils.lerp(b.material.opacity,0.65,0.05);
    else if(dz>2) b.material.opacity=THREE.MathUtils.lerp(b.material.opacity,0,0.1);
    else b.material.opacity=0.65;

    // Reset when past camera
    if(b.position.z>8){
      b.position.z=-TUNNEL_DEPTH-Math.random()*15;
      const lane=5+Math.random()*8;const angle=Math.random()*Math.PI*2;
      b.position.x=Math.cos(angle)*lane;
      b.position.y=Math.sin(angle)*lane*0.6;
      b.material.opacity=0;
    }
  });

  // ── Symbols fly toward camera ──
  floatingSymbols.forEach(s=>{
    s.position.z+=s.userData.speed*speedMult;
    s.lookAt(camera.position);
    const dz=s.position.z;
    if(dz<-3) s.material.opacity=THREE.MathUtils.lerp(s.material.opacity,0.5,0.05);
    else if(dz>1) s.material.opacity=THREE.MathUtils.lerp(s.material.opacity,0,0.15);
    else s.material.opacity=0.5;
    if(s.position.z>6){
      s.position.z=-TUNNEL_DEPTH-Math.random()*10;
      const lane=3+Math.random()*12;const angle=Math.random()*Math.PI*2;
      s.position.x=Math.cos(angle)*lane;s.position.y=Math.sin(angle)*lane*0.5;
      s.material.opacity=0;
    }
  });

  // ── Cosmic dust moves ──
  const dust=scene.getObjectByName('dust');
  if(dust){
    const pos=dust.geometry.attributes.position.array;
    const spds=dust.geometry.userData.speeds;
    for(let i=0;i<pos.length/3;i++){
      pos[i*3+2]+=spds[i]*speedMult;
      if(pos[i*3+2]>6){pos[i*3+2]=-TUNNEL_DEPTH-Math.random()*10;}
    }
    dust.geometry.attributes.position.needsUpdate=true;
  }

  // ── Stars twinkle ──
  if(stars) stars.material.uniforms.uTime.value=t;

  // ── Nebula drift ──
  nebulaClouds.forEach((n,i)=>{
    n.position.x=n.userData.basePos.x+Math.sin(t*0.1+i)*1.5;
    n.position.y=n.userData.basePos.y+Math.cos(t*0.08+i*2)*1;
  });

  // ── Camera tilt based on speed ──
  camera.rotation.x = THREE.MathUtils.lerp(camera.rotation.x, (currentSpeedMult - 1) * 0.015, 0.05);

  // ── Mouse parallax ──
  camera.position.x+=(mouseX*1.5-camera.position.x)*0.03;
  camera.rotation.y=mouseX*0.015;
  camera.rotation.x+=-mouseY*0.01;

  const ml=scene.getObjectByName('mLight');
  if(ml){ml.position.x=mouseX*4;ml.position.y=-mouseY*2+1;}

  renderer.render(scene,camera);
}

init();
