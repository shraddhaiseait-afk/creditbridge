/* CreditBridge — js/hero3d.js
   Three.js bridge hero: scattered transaction particles on the left travel
   across a glowing suspension bridge and settle into an ordered dashboard
   on the right. Mouse parallax; respects prefers-reduced-motion.
   THREE is loaded from CDN in index.html (three@0.152.2) — the whole
   Three.js bundle is NOT inlined in this project. If THREE is undefined,
   this file returns early and the CSS gradient hero remains.
*/
/* ================= 3D BRIDGE HERO (Three.js) =================
   Scattered transaction particles on the left travel across a glowing
   suspension bridge and settle into an ordered dashboard on the right. */
(function(){
  var canvas = document.getElementById("bridge3d");
  if (!canvas || typeof THREE === "undefined") return; /* CSS gradient remains as fallback */
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({canvas:canvas, antialias:true, alpha:true});
  } catch(e){ return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0A1F2E, 16, 34);
  var camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
  camera.position.set(0, 3.4, 15.5);

  scene.add(new THREE.AmbientLight(0x8FB8D8, 0.85));
  var key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(6,10,8); scene.add(key);
  var glowL = new THREE.PointLight(0xF59E0B, 26, 22); glowL.position.set(-7.5,2.5,3); scene.add(glowL);
  var glowR = new THREE.PointLight(0x10B981, 34, 24); glowR.position.set(7.5,3.2,3); scene.add(glowR);

  var world = new THREE.Group(); scene.add(world);

  /* ---- water / ground ---- */
  var water = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 30),
    new THREE.MeshStandardMaterial({color:0x0C2A3F, roughness:0.32, metalness:0.55})
  );
  water.rotation.x = -Math.PI/2; water.position.y = -3.1; world.add(water);
  var grid = new THREE.GridHelper(56, 56, 0x1D5C7A, 0x123A52);
  grid.position.y = -3.08; grid.material.transparent = true; grid.material.opacity = 0.34; world.add(grid);

  /* ---- bridge deck: gentle arc from (-7.5,0) to (7.5,0) ---- */
  function deckY(x){ return 1.15 * (1 - Math.pow(x/7.5, 2)); }
  var deckPts = [];
  for (var i=0;i<=40;i++){ var x=-7.5+15*i/40; deckPts.push(new THREE.Vector3(x, deckY(x), 0)); }
  var deckCurve = new THREE.CatmullRomCurve3(deckPts);

  var railMat = new THREE.MeshStandardMaterial({color:0x10B981, emissive:0x0B7A57, emissiveIntensity:0.9, roughness:0.3, metalness:0.4});
  [-0.85, 0.85].forEach(function(z){
    var pts = deckPts.map(function(p){ return new THREE.Vector3(p.x, p.y, z); });
    var tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.055, 10), railMat);
    world.add(tube);
    var pts2 = deckPts.map(function(p){ return new THREE.Vector3(p.x, p.y+0.62, z); });
    var hand = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts2), 64, 0.032, 8),
      new THREE.MeshStandardMaterial({color:0x6EE7B7, emissive:0x10B981, emissiveIntensity:0.85, roughness:0.35}));
    world.add(hand);
  });

  /* planks */
  var plankGeo = new THREE.BoxGeometry(0.34, 0.07, 1.9);
  var plankMat = new THREE.MeshStandardMaterial({color:0x17486B, roughness:0.45, metalness:0.5, emissive:0x0A2E47, emissiveIntensity:0.5});
  var planks = new THREE.InstancedMesh(plankGeo, plankMat, 41);
  var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), eul = new THREE.Euler(), one = new THREE.Vector3(1,1,1);
  for (var pi=0; pi<41; pi++){
    var px = -7.5 + 15*pi/40;
    var slope = Math.atan((deckY(px+0.1)-deckY(px-0.1))/0.2);
    eul.set(0,0,slope); q.setFromEuler(eul);
    m4.compose(new THREE.Vector3(px, deckY(px)-0.06, 0), q, one);
    planks.setMatrixAt(pi, m4);
  }
  world.add(planks);

  /* towers + suspension cables + suspenders */
  var towerMat = new THREE.MeshStandardMaterial({color:0x1B4A68, roughness:0.35, metalness:0.65, emissive:0x0E3550, emissiveIntensity:0.55});
  var cableMat = new THREE.MeshStandardMaterial({color:0x38BDF8, emissive:0x1D7FB8, emissiveIntensity:0.95, roughness:0.3});
  [-4.6, 4.6].forEach(function(tx){
    [-0.85, 0.85].forEach(function(z){
      var tower = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 6.4, 14), towerMat);
      tower.position.set(tx, 0.35, z); world.add(tower);
      var tip = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 16),
        new THREE.MeshStandardMaterial({color:0x6EE7B7, emissive:0x10B981, emissiveIntensity:2.2}));
      tip.position.set(tx, 3.62, z); world.add(tip);
    });
    var cross = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 1.9), towerMat);
    cross.position.set(tx, 3.35, 0); world.add(cross);
  });
  [-0.85, 0.85].forEach(function(z){
    var cablePts = [];
    for (var ci=0; ci<=60; ci++){
      var cx = -7.5 + 15*ci/60;
      var cy;
      /* parabola sagging between tower tops, rising to anchors at ends */
      var t = (cx+7.5)/15;
      cy = 0.35 + 3.2*Math.pow(Math.abs(t-0.5)*2, 1.65);
      cablePts.push(new THREE.Vector3(cx, Math.max(cy, deckY(cx)+0.75), z));
    }
    var cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cablePts), 96, 0.035, 8), cableMat);
    world.add(cable);
    /* suspenders */
    var sMat = new THREE.LineBasicMaterial({color:0x5EC8E8, transparent:true, opacity:0.55});
    var sPts = [];
    for (var si=0; si<=24; si++){
      var sx = -7.2 + 14.4*si/24;
      var st = (sx+7.5)/15;
      var sy = Math.max(0.35 + 3.2*Math.pow(Math.abs(st-0.5)*2,1.65), deckY(sx)+0.75);
      sPts.push(new THREE.Vector3(sx, sy, z), new THREE.Vector3(sx, deckY(sx)+0.05, z));
    }
    var sGeo = new THREE.BufferGeometry().setFromPoints(sPts);
    world.add(new THREE.LineSegments(sGeo, sMat));
  });

  /* ---- left: scattered records cloud ---- */
  function softSprite(){
    var c = document.createElement("canvas"); c.width = c.height = 64;
    var g = c.getContext("2d");
    var grad = g.createRadialGradient(32,32,0,32,32,32);
    grad.addColorStop(0,"rgba(255,255,255,1)");
    grad.addColorStop(0.35,"rgba(255,255,255,.75)");
    grad.addColorStop(1,"rgba(255,255,255,0)");
    g.fillStyle = grad; g.fillRect(0,0,64,64);
    return new THREE.CanvasTexture(c);
  }
  var sprite = softSprite();

  /* ---- flowing particles: scatter -> bridge -> ordered grid ---- */
  var N = 850;
  var pGeo = new THREE.BufferGeometry();
  var pos = new Float32Array(N*3), col = new Float32Array(N*3);
  var seeds = [];
  var cAmber = new THREE.Color(0xF59E0B), cMint = new THREE.Color(0x34D399),
      cSky = new THREE.Color(0x38BDF8), cWhite = new THREE.Color(0xE8FFF5), tmpC = new THREE.Color();
  for (var n=0;n<N;n++){
    var gx = n % 34, gy = Math.floor(n/34) % 25;
    seeds.push({
      phase: Math.random(),
      speed: 0.028 + Math.random()*0.03,
      sx: -11.5 + Math.random()*3.4, sy: -1.6 + Math.random()*5.2, sz: -2.6 + Math.random()*5.2,
      ex: 8.6 + (gx%6)*0.34, ey: -0.9 + gy*0.17, ez: -1.15 + Math.floor(gx/6)*0.46,
      wob: Math.random()*Math.PI*2
    });
  }
  pGeo.setAttribute("position", new THREE.BufferAttribute(pos,3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(col,3));
  var points = new THREE.Points(pGeo, new THREE.PointsMaterial({
    size:0.17, map:sprite, vertexColors:true, transparent:true, opacity:0.95,
    depthWrite:false, blending:THREE.AdditiveBlending, sizeAttenuation:true
  }));
  world.add(points);

  function particlePos(s, t, time, out){
    /* t: 0 scattered, .18-.82 crossing bridge, 1 ordered */
    if (t < 0.18){
      var k = t/0.18, ease = k*k*(3-2*k);
      out.set(
        s.sx + (-7.5 - s.sx)*ease,
        s.sy + (deckY(-7.5)+0.35 - s.sy)*ease + Math.sin(time*1.4+s.wob)*0.08,
        s.sz*(1-ease) + Math.sin(s.wob)*0.5*ease
      );
    } else if (t < 0.82){
      var k2 = (t-0.18)/0.64;
      var x = -7.5 + 15*k2;
      out.set(x, deckY(x)+0.38+Math.sin(time*2.2+s.wob+k2*9)*0.07, Math.sin(s.wob+k2*4.5)*0.55);
    } else {
      var k3 = (t-0.82)/0.18, e3 = k3*k3*(3-2*k3);
      out.set(
        7.5 + (s.ex-7.5)*e3,
        (deckY(7.5)+0.35) + (s.ey-(deckY(7.5)+0.35))*e3,
        Math.sin(s.wob+4.5)*0.55*(1-e3) + s.ez*e3
      );
    }
    return out;
  }
  var v = new THREE.Vector3();
  function updateParticles(time){
    for (var i=0;i<N;i++){
      var s = seeds[i];
      var t = (s.phase + time*s.speed) % 1;
      particlePos(s, t, time, v);
      pos[i*3]=v.x; pos[i*3+1]=v.y; pos[i*3+2]=v.z;
      if (t < 0.3) tmpC.copy(cAmber).lerp(cWhite, t/0.3*0.55);
      else if (t < 0.75) tmpC.copy(cWhite).lerp(cMint, (t-0.3)/0.45);
      else tmpC.copy(cMint).lerp(cSky, (t-0.75)/0.25*0.7);
      col[i*3]=tmpC.r; col[i*3+1]=tmpC.g; col[i*3+2]=tmpC.b;
    }
    pGeo.attributes.position.needsUpdate = true;
    pGeo.attributes.color.needsUpdate = true;
  }

  /* ---- right: floating glass dashboard ---- */
  var dashGroup = new THREE.Group();
  dashGroup.position.set(8.95, 1.15, -0.4);
  dashGroup.rotation.y = -0.42;
  var glass = new THREE.Mesh(new THREE.BoxGeometry(2.5, 3.3, 0.09),
    new THREE.MeshPhysicalMaterial({color:0xBFE9FF, transparent:true, opacity:0.16, roughness:0.12, metalness:0.1}));
  dashGroup.add(glass);
  var frameMesh = new THREE.Mesh(new THREE.BoxGeometry(2.62, 3.42, 0.05),
    new THREE.MeshStandardMaterial({color:0x10B981, emissive:0x0B7A57, emissiveIntensity:0.7, transparent:true, opacity:0.35}));
  frameMesh.position.z = -0.05; dashGroup.add(frameMesh);
  var barHeights = [0.85, 1.25, 1.05, 1.6, 1.95];
  barHeights.forEach(function(h, i){
    var bar = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, 0.12),
      new THREE.MeshStandardMaterial({color: i%2?0x38BDF8:0x10B981, emissive: i%2?0x1D7FB8:0x0B7A57, emissiveIntensity:1.15, roughness:0.3}));
    bar.position.set(-0.85 + i*0.43, -1.25 + h/2, 0.1);
    dashGroup.add(bar);
  });
  var trendPts = barHeights.map(function(h,i){ return new THREE.Vector3(-0.85+i*0.43, -1.05+h, 0.22); });
  var trend = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trendPts), 32, 0.035, 8),
    new THREE.MeshStandardMaterial({color:0xFDE68A, emissive:0xF59E0B, emissiveIntensity:1.4}));
  dashGroup.add(trend);
  [0.95, 0.62, 0.3].forEach(function(y, i){
    var line = new THREE.Mesh(new THREE.BoxGeometry(1.9 - i*0.45, 0.09, 0.06),
      new THREE.MeshStandardMaterial({color:0xE8FFF5, emissive:0x9ADBC4, emissiveIntensity:0.75, transparent:true, opacity:0.85}));
    line.position.set(-0.18 - i*0.22, y+0.45, 0.1);
    dashGroup.add(line);
  });
  world.add(dashGroup);

  /* distant stars / dust */
  var starN = 420, starPos = new Float32Array(starN*3);
  for (var si2=0; si2<starN; si2++){
    starPos[si2*3] = -20 + Math.random()*40;
    starPos[si2*3+1] = -2 + Math.random()*13;
    starPos[si2*3+2] = -14 + Math.random()*8;
  }
  var starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos,3));
  world.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
    size:0.09, map:sprite, color:0x9AD0E8, transparent:true, opacity:0.65, depthWrite:false
  })));

  world.position.y = -0.55; world.position.x = 0.7;

  /* ---- interaction: mouse parallax + gentle sway ---- */
  var mx = 0, my = 0, tx2 = 0, ty2 = 0;
  window.addEventListener("pointermove", function(e){
    mx = (e.clientX/window.innerWidth - 0.5)*2;
    my = (e.clientY/window.innerHeight - 0.5)*2;
  }, {passive:true});

  function resize(){
    var w = canvas.clientWidth || canvas.parentElement.clientWidth;
    var h = canvas.clientHeight || canvas.parentElement.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w/h;
    /* narrow/tall hero: scale the bridge up and lift it behind the copy
       so the arches and particles stay striking on phones */
    if (camera.aspect < 0.75){
      camera.position.z = 21; world.scale.setScalar(1.55); world.position.y = 1.7;
    } else if (camera.aspect < 1.15){
      camera.position.z = 20; world.scale.setScalar(1.15); world.position.y = -0.2;
    } else {
      camera.position.z = 16.5; world.scale.setScalar(1); world.position.y = -0.55;
    }
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  resize();

  var visible = true;
  if ("IntersectionObserver" in window){
    new IntersectionObserver(function(en){ visible = en[0].isIntersecting; }).observe(canvas);
  }

  var start = performance.now();
  function frame(now){
    requestAnimationFrame(frame);
    if (!visible) return;
    var time = reduced ? 14 : (now-start)/1000;
    tx2 += (mx - tx2)*0.045; ty2 += (my - ty2)*0.045;
    world.rotation.y = Math.sin(time*0.11)*0.07 + tx2*0.14;
    world.rotation.x = ty2*0.045;
    camera.position.y = 3.4 - ty2*0.7;
    camera.lookAt(0.4, 0.55, 0);
    dashGroup.position.y = 1.15 + Math.sin(time*0.9)*0.13;
    dashGroup.rotation.y = -0.42 + Math.sin(time*0.5)*0.06;
    glowR.intensity = 34 + Math.sin(time*1.7)*6;
    updateParticles(time);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
})();
