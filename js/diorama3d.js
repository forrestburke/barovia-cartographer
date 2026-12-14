// ============================================================================
// Barovia 3D Gothic Topographical Diorama Engine (Three.js UMD)
// High-detail antique parchment cartography + realistic miniature gothic
// architecture + dense instanced Svalich spruce forests + Indiana Jones
// inked expedition trail + opaque valley mist sea + lifelike animations.
// ============================================================================

window.BaroviaDiorama3D = (() => {
  const WORLD_W = 240;
  const WORLD_D = 158;

  // Map 2D data coordinates (0..1600, 0..1050) -> 3D world (X: -120..120, Z: -79..79)
  function mapToWorld(mx, my) {
    return {
      x: (mx / 1600 - 0.5) * WORLD_W,
      z: (my / 1050 - 0.5) * WORLD_D
    };
  }

  // Fast deterministic 2D value noise + Ridged Multifractal fBm for sharp, eroded alpine ridges!
  function hash2(ix, iy) {
    let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  function valueNoise(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy);
    const b = hash2(ix + 1, iy);
    const c = hash2(ix, iy + 1);
    const d = hash2(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }

  // Ridged Multifractal Noise (1 - |2n - 1|)^2 creates authentic jagged mountain spines & dendritic valleys
  function ridgedNoise(x, y) {
    let sum = 0;
    let amp = 0.56;
    let freq = 1.0;
    let weight = 1.0;
    for (let i = 0; i < 4; i++) {
      let n = valueNoise(x * freq, y * freq);
      n = 1.0 - Math.abs(n * 2.0 - 1.0);
      n = n * n * weight;
      weight = Math.min(1.0, Math.max(0.15, n * 1.65));
      sum += n * amp;
      freq *= 2.15;
      amp *= 0.48;
    }
    return sum;
  }

  // Distance from point (px, py) to segment (ax, ay)-(bx, by) for carving true river canyons
  function distToSegment(px, py, ax, ay, bx, by) {
    const vx = bx - ax;
    const vy = by - ay;
    const wx = px - ax;
    const wy = py - ay;
    const t = Math.max(0, Math.min(1, (wx * vx + wy * vy) / (vx * vx + vy * vy + 1e-6)));
    return Math.hypot(px - (ax + t * vx), py - (ay + t * vy));
  }

  // Canonical Barovian Relief Elevation (informed directly by the 3D topographical relief map!)
  function sampleElevation(mx, my) {
    let h = 0.85;

    const ridgeMask = (cx, cy, amp, rx, ry, rotDeg = 0) => {
      const rad = (rotDeg * Math.PI) / 180;
      const dx = mx - cx;
      const dy = my - cy;
      const lx = (dx * Math.cos(rad) + dy * Math.sin(rad)) / rx;
      const ly = (-dx * Math.sin(rad) + dy * Math.cos(rad)) / ry;
      const d2 = lx * lx + ly * ly;
      if (d2 > 4.5) return 0;
      return amp * Math.exp(-d2);
    };

    // High-frequency sharp alpine ridge modulation
    const rMain = ridgedNoise(mx * 0.0085 + 3.1, my * 0.0085 + 7.4);
    const rFine = ridgedNoise(mx * 0.021 + 11.7, my * 0.021 + 2.3);
    const alpineFactor = 0.42 + rMain * 0.88 + rFine * 0.24;

    // 1. Mount Baratok & Northern Balinok Wall (north of Lake Zarovich & Lake Baratok)
    h += ridgeMask(680, 105, 16.5, 240, 105, -4) * alpineFactor;
    h += ridgeMask(1040, 155, 14.5, 220, 115, 14) * alpineFactor;   // NE crags east of Lake Zarovich
    h += ridgeMask(1380, 110, 13.5, 210, 100, -10) * alpineFactor;

    // 2. Lake Baratok Horseshoe Mountain Ring (NW)
    h += ridgeMask(245, 255, 11.5, 145, 95, -18) * alpineFactor;    // North Baratok ridge (Werewolf Den)
    h += ridgeMask(165, 360, 8.8, 95, 85, 12) * alpineFactor;       // Cliffs above Krezk / Abbey

    // 3. Pillarstone of Ravenloft (sheer isolated crag spire overlooking Barovia & Tser Gorge)
    h += ridgeMask(1058, 452, 10.4, 56, 48, 0) * (0.72 + rFine * 0.45);
    h += ridgeMask(935, 395, 7.6, 85, 65, 20) * alpineFactor;       // Ridge between Ravenloft & Lake Zarovich

    // 4. Colossal Central-South Mount Ghakis Alpine Massif (core mountain spine of Barovia!)
    h += ridgeMask(860, 745, 18.5, 235, 175, -18) * alpineFactor;   // Central-south Ghakis massif
    h += ridgeMask(960, 910, 19.5, 250, 130, 8) * alpineFactor;     // High Amber Temple peaks
    h += ridgeMask(740, 625, 12.2, 145, 115, -24) * alpineFactor;   // Northern Ghakis spurs south of Vallaki
    h += ridgeMask(1265, 915, 12.5, 225, 115, -8) * alpineFactor;   // SE Balinok wall

    // 5. Western Highlands (Yester Hill, Bloodfang Hills & Argynvostholt ridge)
    h += ridgeMask(325, 755, 8.6, 135, 95, 16) * alpineFactor;      // Yester Hill & Whispering ridge
    h += ridgeMask(475, 595, 6.2, 105, 80, -12) * alpineFactor;     // Argynvostholt highland bluff
    h += ridgeMask(485, 925, 11.0, 240, 105, 5) * alpineFactor;     // Bloodfang Hills
    h += ridgeMask(882, 462, 3.8, 68, 56, 0) * (0.75 + rFine * 0.35); // Old Bonegrinder promontory

    // 6. Carve Flat Eastern Barovia Valley Basin (around Village of Barovia & Eastern Gates)
    const eastBasin = ridgeMask(1365, 558, 1.0, 185, 105, 0);
    h *= (1 - eastBasin * 0.72);

    // 7. Carve True River Canyons (Luna River, River Ivlis / Tser Gorge, Raven River)
    const carveRiver = (pts, width, depthFactor) => {
      let minD = 9999;
      for (let i = 1; i < pts.length; i++) {
        const d = distToSegment(mx, my, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
        if (d < minD) minD = d;
      }
      if (minD < width) {
        const t = Math.cos((minD / width) * (Math.PI / 2));
        h *= (1 - t * t * depthFactor);
      }
    };
    // Luna River canyon (flowing south from Lake Zarovich past Argynvostholt & Berez)
    carveRiver([[665, 375], [628, 510], [568, 632], [638, 742], [755, 830]], 64, 0.78);
    // River Ivlis & Tser Gorge
    carveRiver([[1075, 510], [1126, 575], [1235, 618], [1390, 685]], 58, 0.72);
    // Raven River valley
    carveRiver([[196, 452], [355, 428], [485, 515], [560, 632]], 54, 0.68);
    // Old Svalich Road pass trough so the main road stays navigable through the hills
    carveRiver([[1445, 558], [1218, 572], [1055, 525], [882, 462], [718, 404], [455, 472], [196, 452]], 42, 0.52);

    // 8. Carve Flat Glacial Lake Basins (Lake Zarovich, Lake Baratok, Luna Lake, Tser Pool)
    const lakeCarve = (cx, cy, rx, ry) => {
      const dx = (mx - cx) / rx;
      const dy = (my - cy) / ry;
      const d2 = dx * dx + dy * dy;
      if (d2 < 1.35) {
        const t = Math.max(0, 1 - d2 / 1.35);
        h *= (1 - t * t * 0.92);
      }
    };
    lakeCarve(705, 318, 128, 64); // Lake Zarovich
    lakeCarve(355, 428, 82, 50);  // Lake Baratok
    lakeCarve(560, 632, 56, 40);  // Luna Lake
    lakeCarve(1126, 575, 48, 36); // Tser Pool

    return Math.max(0.15, h);
  }

  // Paint high-detail antique parchment cartography onto a reusable base canvas
  function createBaseMapCanvas(data) {
    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 1050;
    const ctx = canvas.getContext('2d');

    // 1. Moody aged parchment base
    const grad = ctx.createRadialGradient(800, 510, 120, 800, 525, 1020);
    grad.addColorStop(0, '#dfd2b5');
    grad.addColorStop(0.55, '#cbb996');
    grad.addColorStop(0.86, '#a9936d');
    grad.addColorStop(1, '#7c6749');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1600, 1050);

    // Fine antique vellum grain & subtle foxing stains
    let seed = 9187;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    ctx.fillStyle = 'rgba(48, 34, 20, 0.045)';
    for (let i = 0; i < 2600; i++) {
      ctx.fillRect(rand() * 1600, rand() * 1050, 0.9 + rand() * 1.3, 0.9 + rand() * 1.3);
    }

    // Subtle fine survey graticule lines
    ctx.strokeStyle = 'rgba(72, 56, 36, 0.14)';
    ctx.lineWidth = 0.7;
    for (let x = 140; x < 1520; x += 120) {
      ctx.beginPath(); ctx.moveTo(x, 32); ctx.lineTo(x, 1018); ctx.stroke();
    }
    for (let y = 130; y < 980; y += 120) {
      ctx.beginPath(); ctx.moveTo(32, y); ctx.lineTo(1568, y); ctx.stroke();
    }

    // 2. Elevation contour bands with delicate sepia survey lines
    for (const band of data.ELEVATION_CONTOURS) {
      ctx.fillStyle = band.fill;
      for (const d of band.paths) {
        ctx.fill(new Path2D(d));
      }
      ctx.strokeStyle = band.stroke;
      ctx.lineWidth = 1.05;
      for (const d of band.paths) {
        ctx.stroke(new Path2D(d));
      }
    }

    // 3. Detailed hand-inked mountain hachure strokes around all Balinok / Baratok / Ghakis peaks
    ctx.strokeStyle = 'rgba(54, 40, 26, 0.42)';
    for (const p of data.MOUNTAIN_PEAKS) {
      const rays = 14;
      const len = 18 * (p.scale || 1);
      for (let i = 0; i < rays; i++) {
        const a = (i / rays) * Math.PI * 2;
        const r1 = 4;
        const r2 = len * (0.75 + (i % 3) * 0.22);
        ctx.lineWidth = (Math.cos(a) > 0) ? 1.15 : 0.65; // Shaded east slopes
        ctx.beginPath();
        ctx.moveTo(p.x + Math.cos(a) * r1, p.y + Math.sin(a) * r1);
        ctx.lineTo(p.x + Math.cos(a) * r2, p.y + Math.sin(a) * r2);
        ctx.stroke();
      }
    }

    // Frosted alpine snow ridges on highest peaks
    ctx.fillStyle = 'rgba(232, 228, 220, 0.36)';
    for (const [cx, cy, rx, ry] of [[665, 110, 74, 26], [945, 932, 92, 32], [1335, 120, 62, 20]]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Deep forest-floor moss & shadow under Svalich Woods
    for (const f of data.FOREST_POLYGONS) {
      const p = new Path2D(f.d);
      ctx.fillStyle = 'rgba(38, 52, 34, 0.38)';
      ctx.fill(p);
      ctx.strokeStyle = 'rgba(32, 44, 28, 0.42)';
      ctx.lineWidth = 1.1;
      ctx.stroke(p);
    }

    // Berez marsh reed stippling
    ctx.strokeStyle = 'rgba(42, 62, 46, 0.45)';
    ctx.lineWidth = 0.9;
    for (let i = 0; i < 42; i++) {
      const mx = 565 + rand() * 155;
      const my = 685 + rand() * 95;
      ctx.beginPath();
      ctx.moveTo(mx - 6, my); ctx.lineTo(mx + 6, my);
      ctx.moveTo(mx - 2, my); ctx.lineTo(mx - 3, my - 5);
      ctx.moveTo(mx + 2, my); ctx.lineTo(mx + 3, my - 5);
      ctx.stroke();
    }

    // 5. Rivers & Lakes with delicate cartographic shoreline contour ripples
    for (const r of data.RIVERS) {
      const p = new Path2D(r.d);
      ctx.strokeStyle = 'rgba(44, 70, 86, 0.48)';
      ctx.lineWidth = 5.4;
      ctx.lineCap = 'round';
      ctx.stroke(p);
      ctx.strokeStyle = '#2d4e61';
      ctx.lineWidth = 2.2;
      ctx.stroke(p);
    }
    for (const lake of data.LAKES) {
      const p = new Path2D(lake.d);
      ctx.fillStyle = '#38596c';
      ctx.fill(p);
      ctx.strokeStyle = '#213846';
      ctx.lineWidth = 1.8;
      ctx.stroke(p);
      // Inner shoreline water ripples
      ctx.save();
      ctx.clip(p);
      ctx.strokeStyle = 'rgba(195, 218, 228, 0.22)';
      ctx.lineWidth = 1.0;
      for (let w = 0; w < 18; w++) {
        const lx = lake.labelPos.x - 105 + rand() * 210;
        const ly = lake.labelPos.y - 52 + rand() * 104;
        ctx.beginPath();
        ctx.moveTo(lx - 10, ly);
        ctx.quadraticCurveTo(lx, ly - 2.5, lx + 10, ly);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 6. Old Svalich Road & Mountain Trails (crisp antique cartographic road lines)
    for (const road of data.ROADS) {
      const p = new Path2D(road.d);
      if (road.primary) {
        ctx.strokeStyle = '#3e2d1b';
        ctx.lineWidth = 5.2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke(p);
        ctx.strokeStyle = '#d8c7a4';
        ctx.lineWidth = 2.4;
        ctx.stroke(p);
      } else {
        ctx.save();
        ctx.setLineDash([6, 4.5]);
        ctx.strokeStyle = '#4e3924';
        ctx.lineWidth = 1.9;
        ctx.stroke(p);
        ctx.restore();
      }
    }

    // 7. Fine antique serif cartographic watermarks (regions, lakes, rivers)
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(46, 33, 20, 0.56)';
    for (const lbl of data.REGION_LABELS) {
      ctx.save();
      ctx.translate(lbl.x, lbl.y);
      if (lbl.rot) ctx.rotate((lbl.rot * Math.PI) / 180);
      ctx.font = `700 ${lbl.size + 1}px Cinzel, Georgia, serif`;
      ctx.fillText(lbl.text, 0, 0);
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(218, 232, 238, 0.65)';
    ctx.font = 'italic 600 13px "Crimson Text", Georgia, serif';
    for (const lake of data.LAKES) {
      ctx.fillText(lake.name, lake.labelPos.x, lake.labelPos.y + 4);
    }

    // 8. Ornate Top-Right Cartouche baked onto the parchment corner
    ctx.save();
    ctx.translate(1415, 96);
    ctx.fillStyle = 'rgba(226, 213, 185, 0.88)';
    ctx.strokeStyle = '#2d2014';
    ctx.lineWidth = 2.2;
    ctx.fillRect(-118, -42, 236, 84);
    ctx.strokeRect(-118, -42, 236, 84);
    ctx.lineWidth = 0.9;
    ctx.strokeRect(-112, -36, 224, 72);
    ctx.fillStyle = '#4a3520';
    ctx.font = 'italic 13px "Crimson Text", Georgia, serif';
    ctx.fillText('Topographical Survey of', 0, -14);
    ctx.fillStyle = '#21160d';
    ctx.font = '700 23px Cinzel, Georgia, serif';
    ctx.fillText('BAROVIA', 0, 14);
    ctx.fillStyle = '#4a3520';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText('0     2     4 Miles', 0, 30);
    ctx.restore();

    // 9. Classic black-and-white cartographic neatline border
    const pad = 18;
    const inner = 27;
    ctx.strokeStyle = '#1f160e';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(pad, pad, 1600 - pad * 2, 1050 - pad * 2);
    ctx.lineWidth = 1.3;
    ctx.strokeRect(inner, inner, 1600 - inner * 2, 1050 - inner * 2);
    ctx.fillStyle = '#1f160e';
    const seg = 40;
    for (let x = inner; x < 1600 - inner; x += seg * 2) {
      const w = Math.min(seg, 1600 - inner - x);
      ctx.fillRect(x, pad + 1, w, inner - pad - 2);
      ctx.fillRect(x, 1050 - inner + 1, w, inner - pad - 2);
    }
    for (let y = inner; y < 1050 - inner; y += seg * 2) {
      const h = Math.min(seg, 1050 - inner - y);
      ctx.fillRect(pad + 1, y, inner - pad - 2, h);
      ctx.fillRect(1600 - inner + 1, y, inner - pad - 2, h);
    }

    return canvas;
  }

  // Procedural parchment fiber bump texture (256x256, tiny RAM footprint)
  function createPaperBumpTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1400; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const len = 3 + Math.random() * 10;
      const ang = Math.random() * Math.PI * 2;
      const lum = 108 + Math.floor(Math.random() * 44);
      ctx.strokeStyle = `rgba(${lum},${lum},${lum},0.42)`;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(10, 7);
    return tex;
  }

  // Multi-variant lighter ethereal moonlit mist cloud textures
  function createMistCloudTextures() {
    const variants = [];
    for (let v = 0; v < 3; v++) {
      const c = document.createElement('canvas');
      c.width = 160;
      c.height = 128;
      const ctx = c.getContext('2d');
      const puffs = [
        [80, 68, 46, 32, 0.68],
        [50, 64, 36, 24, 0.58],
        [110, 66, 38, 26, 0.58],
        [68, 48 + v * 4, 34, 22, 0.52],
        [96, 52 - v * 3, 32, 20, 0.48],
        [78, 82, 40, 18, 0.42]
      ];
      for (const [px, py, rx, ry, alpha] of puffs) {
        const g = ctx.createRadialGradient(px, py - 4, 4, px, py, rx);
        g.addColorStop(0, `rgba(226, 228, 232, ${alpha})`);
        g.addColorStop(0.5, `rgba(188, 194, 204, ${alpha * 0.68})`);
        g.addColorStop(0.84, `rgba(146, 154, 168, ${alpha * 0.24})`);
        g.addColorStop(1, 'rgba(120, 130, 145, 0)');
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(1, ry / rx);
        ctx.translate(-px, -py);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      variants.push(new THREE.CanvasTexture(c));
    }
    return variants;
  }

  // Soft moonlight dust / bokeh particle texture
  function createBokehTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    g.addColorStop(0, 'rgba(220, 228, 238, 0.65)');
    g.addColorStop(0.6, 'rgba(180, 194, 214, 0.25)');
    g.addColorStop(1, 'rgba(150, 165, 190, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  // Dispose only non-shared geometries & materials (preserve cached GothicAssets PBR materials!)
  function disposeGroupChildren(group, preserveMaterials = false) {
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      child.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (!preserveMaterials && obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    }
  }

  // ==========================================================================
  // Realistic Gothic Architectural Miniatures (seated organically on terrain!)
  // ==========================================================================
  function buildLandmarkDiorama(loc) {
    const group = new THREE.Group();
    const stoneLight = new THREE.MeshStandardMaterial({ color: 0x7e7870, roughness: 0.9 });
    const stoneDark = new THREE.MeshStandardMaterial({ color: 0x4b4744, roughness: 0.92 });
    const obsidian = new THREE.MeshStandardMaterial({ color: 0x252328, roughness: 0.85 });
    const timber = new THREE.MeshStandardMaterial({ color: 0x35261b, roughness: 0.92 });
    const slateRoof = new THREE.MeshStandardMaterial({ color: 0x2d3038, roughness: 0.84 });
    const roofTile = new THREE.MeshStandardMaterial({ color: 0x522624, roughness: 0.86 });
    const plaster = new THREE.MeshStandardMaterial({ color: 0xb7aa96, roughness: 0.92 });
    const warmWindow = new THREE.MeshBasicMaterial({ color: 0xe6a855 });
    const crimsonWindow = new THREE.MeshBasicMaterial({ color: 0x9e231e });

    // Helper: realistic gothic gable house with stone foundation, pitched roof & chimney
    const addGothicHouse = (x, z, w, h, d, rotY, roofMat = slateRoof, lit = true) => {
      const hg = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), plaster);
      body.position.y = h / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      // Timber foundation trim
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, h * 0.25, d + 0.08), stoneDark);
      plinth.position.y = h * 0.12;
      // Steep pitched gothic roof (triangular prism via 4-sided cone stretched or 3-sided cylinder)
      const roofGeo = new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.95, 4);
      roofGeo.rotateY(Math.PI / 4);
      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.position.y = h + h * 0.45;
      roof.castShadow = true;
      // Brick chimney
      const chim = new THREE.Mesh(new THREE.BoxGeometry(w * 0.2, h * 0.75, w * 0.2), stoneDark);
      chim.position.set(w * 0.25, h + h * 0.35, -d * 0.2);
      hg.add(body, plinth, roof, chim);
      if (lit) {
        const win = new THREE.Mesh(new THREE.BoxGeometry(w * 0.22, h * 0.26, 0.05), warmWindow);
        win.position.set(0, h * 0.56, d / 2 + 0.02);
        hg.add(win);
      }
      hg.position.set(x, -0.12, z);
      hg.rotation.y = rotY;
      group.add(hg);
    };

    switch (loc.type) {
      case 'castle': {
        // Towering realistic Gothic Castle Ravenloft
        const curtain = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.5, 3.0), obsidian);
        curtain.position.y = 0.65;
        curtain.castShadow = true;
        group.add(curtain);

        const keep = new THREE.Mesh(new THREE.BoxGeometry(2.3, 4.2, 1.9), obsidian);
        keep.position.set(0, 2.1, -0.15);
        keep.castShadow = true;
        group.add(keep);

        // Buttresses along keep walls
        for (const bx of [-1.2, 1.2]) {
          const but = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.1, 0.45), stoneDark);
          but.position.set(bx, 1.5, 0.5);
          group.add(but);
        }

        // Tall asymmetric gothic spires & bartizans
        const spires = [
          [-1.35, 3.2, -1.1, 0.44, 3.6],
          [1.35, 3.0, -1.1, 0.4, 3.2],
          [0.0, 4.8, -0.2, 0.56, 4.6],
          [-1.55, 2.0, 1.2, 0.36, 2.4],
          [1.55, 2.0, 1.2, 0.36, 2.4]
        ];
        spires.forEach(([sx, sy, sz, rad, h]) => {
          const tw = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.88, rad, h, 10), obsidian);
          tw.position.set(sx, sy - h * 0.32, sz);
          tw.castShadow = true;
          const cone = new THREE.Mesh(new THREE.ConeGeometry(rad * 1.18, h * 0.72, 10), slateRoof);
          cone.position.set(sx, sy + h * 0.46, sz);
          cone.castShadow = true;
          group.add(tw, cone);
        });

        // Subtle gothic lancet crimson windows
        for (const wx of [-0.45, 0, 0.45]) {
          const w = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.58, 0.06), crimsonWindow);
          w.position.set(wx, 2.9, 0.83);
          group.add(w);
        }
        break;
      }

      case 'town': {
        // Walled palisade town (Vallaki / Krezk) with gatehouse, church steeple & clustered houses
        const palisade = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.42, 0.95, 16, 1, true), timber);
        palisade.position.y = 0.38;
        palisade.castShadow = true;
        group.add(palisade);

        // Timber watchtowers at cardinal gates
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + 0.3;
          const wt = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.35, 0.42), timber);
          wt.position.set(Math.cos(a) * 2.35, 0.55, Math.sin(a) * 2.35);
          group.add(wt);
        }

        // St. Andral's / Town Church Steeple
        const church = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.25, 1.4), stoneLight);
        church.position.set(-0.55, 0.52, -0.4);
        church.castShadow = true;
        const steeple = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.75, 4), slateRoof);
        steeple.position.set(-0.55, 1.95, -0.85);
        steeple.rotation.y = Math.PI / 4;
        group.add(church, steeple);

        addGothicHouse(0.85, -0.5, 0.85, 0.85, 0.72, 0.2, roofTile, true);
        addGothicHouse(0.65, 0.75, 0.95, 0.78, 0.68, -0.4, slateRoof, true);
        addGothicHouse(-0.85, 0.75, 0.78, 0.72, 0.65, 0.6, roofTile, false);
        break;
      }

      case 'village': {
        // Village of Barovia: brooding church + weathered cottages
        const church = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.2, 1.35), stoneDark);
        church.position.set(-0.75, 0.5, -0.55);
        church.castShadow = true;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.55, 4), slateRoof);
        spire.position.set(-0.75, 1.8, -0.95);
        spire.rotation.y = Math.PI / 4;
        group.add(church, spire);

        addGothicHouse(0.65, -0.35, 0.9, 0.82, 0.7, 0.15, slateRoof, true);
        addGothicHouse(0.25, 0.75, 0.85, 0.72, 0.65, -0.35, roofTile, true);
        addGothicHouse(-0.85, 0.65, 0.72, 0.68, 0.6, 0.45, slateRoof, false);
        break;
      }

      case 'windmill': {
        // Old Bonegrinder: tapered stone tower + conical weathered cap
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.08, 2.9, 12), stoneLight);
        body.position.y = 1.35;
        body.castShadow = true;
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.92, 1.05, 12), slateRoof);
        cap.position.y = 3.25;
        const door = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.65, 0.1), timber);
        door.position.set(0, 0.32, 1.02);
        group.add(body, cap, door);
        break;
      }

      case 'tower': {
        const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 3.6, 12), stoneLight);
        tw.position.y = 1.7;
        tw.castShadow = true;
        const battlement = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.74, 0.45, 12), stoneDark);
        battlement.position.y = 3.55;
        group.add(tw, battlement);
        break;
      }

      case 'abbey':
      case 'fortress':
      case 'temple': {
        const mat = loc.type === 'temple' ? obsidian : stoneLight;
        const main = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 1.6), mat);
        main.position.y = 0.82;
        main.castShadow = true;
        const wing = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.6, 1.1), mat);
        wing.position.set(-0.9, 1.2, -0.2);
        wing.castShadow = true;
        const roof = new THREE.Mesh(new THREE.ConeGeometry(1.55, 1.25, 4), slateRoof);
        roof.position.y = 2.3;
        roof.rotation.y = Math.PI / 4;
        group.add(main, wing, roof);
        break;
      }

      case 'camp': {
        // Vistani Camp: realistic pitched canvas pavilions + covered wagon
        const wagon = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.15, 8, 1, false, 0, Math.PI), plaster);
        wagon.rotation.z = Math.PI / 2;
        wagon.position.set(-0.75, 0.45, 0.35);
        const wagonBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.35, 0.78), timber);
        wagonBase.position.set(-0.75, 0.25, 0.35);
        const tent = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.45, 8), roofTile);
        tent.position.set(0.65, 0.68, -0.25);
        tent.castShadow = true;
        group.add(wagon, wagonBase, tent);
        break;
      }

      case 'gate': {
        // Old Svalich Gates: tall weathered stone pillars + wrought-iron arch
        const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.8, 0.55), stoneDark);
        p1.position.set(-1.05, 1.3, 0);
        p1.castShadow = true;
        const p2 = p1.clone();
        p2.position.x = 1.05;
        const arch = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.24, 0.22), obsidian);
        arch.position.set(0, 2.55, 0);
        group.add(p1, p2, arch);
        break;
      }

      case 'monolith': {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const st = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.5 + (i % 2) * 0.55, 0.24), stoneDark);
          st.position.set(Math.cos(a) * 1.15, 0.75, Math.sin(a) * 1.15);
          st.rotation.y = -a;
          st.rotation.z = (i % 2 === 0 ? 0.08 : -0.06);
          st.castShadow = true;
          group.add(st);
        }
        break;
      }

      default: {
        addGothicHouse(0, 0, 1.1, 0.9, 0.85, 0.25, slateRoof, true);
        break;
      }
    }

    return group;
  }

  // ==========================================================================
  // Lifelike Animated Gothic Story Vignettes (organic motion, no toy rings!)
  // ==========================================================================
  function buildStoryDiorama(evt) {
    const group = new THREE.Group();
    let updateFn = () => {};

    switch (evt.animType) {
      case 'rider': {
        // Fallen skeletal courier + wind-fluttering letter + stalking werewolf crouching in shadow
        const boneMat = new THREE.MeshStandardMaterial({ color: 0xcfc4ac, roughness: 0.85 });
        const wolfMat = new THREE.MeshStandardMaterial({ color: 0x221e1d, roughness: 0.92 });
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0xe8a238 });

        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.16, 0.78), boneMat);
        torso.position.set(-0.55, 0.12, 0.18);
        torso.rotation.y = 0.45;
        const skull = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), boneMat);
        skull.position.set(-0.74, 0.2, -0.25);
        const letter = new THREE.Mesh(
          new THREE.PlaneGeometry(0.36, 0.26),
          new THREE.MeshStandardMaterial({ color: 0xefe3c6, side: THREE.DoubleSide, roughness: 0.9 })
        );
        letter.rotation.x = -Math.PI / 2 + 0.18;
        letter.position.set(-0.22, 0.14, 0.36);
        group.add(torso, skull, letter);

        // Articulated crouching werewolf silhouette (body + neck/head + glowing eyes)
        const wolf = new THREE.Group();
        const wBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 1.15, 8), wolfMat);
        wBody.rotation.x = Math.PI / 2;
        wBody.position.set(0, 0.68, 0);
        const wHeadGroup = new THREE.Group();
        wHeadGroup.position.set(0, 0.92, 0.52);
        const snout = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.56, 6), wolfMat);
        snout.rotation.x = Math.PI / 2;
        snout.position.z = 0.22;
        const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), eyeMat);
        e1.position.set(-0.09, 0.08, 0.14);
        const e2 = e1.clone();
        e2.position.x = 0.09;
        wHeadGroup.add(snout, e1, e2);
        wolf.add(wBody, wHeadGroup);
        wolf.position.set(0.85, 0, -0.25);
        wolf.rotation.y = -1.2;
        group.add(wolf);

        updateFn = (t) => {
          // Slow predatory breathing crouch & head scan (lifelike, not bouncy!)
          const breath = Math.sin(t * 2.1);
          wolf.position.y = breath * 0.05;
          wBody.scale.set(1 + breath * 0.04, 1, 1 + breath * 0.03);
          wHeadGroup.rotation.y = Math.sin(t * 0.85) * 0.32;
          wHeadGroup.rotation.x = 0.08 + Math.sin(t * 1.4) * 0.08;
          letter.rotation.x = -Math.PI / 2 + 0.18 + Math.sin(t * 3.8) * 0.14;
        };
        break;
      }

      case 'stirges': {
        // Weathered timber crossroads gallows + gently swinging rope + erratic banking Stirge swarm
        const woodMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1c, roughness: 0.92 });
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.0, 0.2), woodMat);
        post.position.set(-0.7, 1.45, 0);
        post.castShadow = true;
        const beam = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 0.18), woodMat);
        beam.position.set(-0.05, 2.88, 0);
        const brace = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.12, 0.12), woodMat);
        brace.position.set(-0.38, 2.52, 0);
        brace.rotation.z = Math.PI / 4;

        const ropePivot = new THREE.Group();
        ropePivot.position.set(0.55, 2.82, 0);
        const rope = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 1.05, 5),
          new THREE.MeshStandardMaterial({ color: 0x9c8868, roughness: 0.95 })
        );
        rope.position.y = -0.52;
        ropePivot.add(rope);
        group.add(post, beam, brace, ropePivot);

        const stirges = [];
        const wingMat = new THREE.MeshStandardMaterial({ color: 0x2f1c18, roughness: 0.85, side: THREE.DoubleSide });
        const beakMat = new THREE.MeshStandardMaterial({ color: 0x8f201b, roughness: 0.6 });
        for (let i = 0; i < 6; i++) {
          const s = new THREE.Group();
          const body = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.42, 6), wingMat);
          body.rotation.x = Math.PI / 2;
          const beak = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.34, 5), beakMat);
          beak.rotation.x = Math.PI / 2;
          beak.position.z = 0.32;
          const lw = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.2), wingMat);
          lw.position.x = -0.26;
          lw.rotation.x = Math.PI / 2;
          const rw = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.2), wingMat);
          rw.position.x = 0.26;
          rw.rotation.x = Math.PI / 2;
          s.add(body, beak, lw, rw);
          group.add(s);
          stirges.push({
            mesh: s, lw, rw,
            rx: 1.15 + (i % 3) * 0.4,
            rz: 0.95 + ((i + 1) % 3) * 0.35,
            speed: 1.35 + (i % 3) * 0.35,
            baseY: 1.85 + (i % 3) * 0.45,
            phase: i * 1.17
          });
        }

        updateFn = (t) => {
          ropePivot.rotation.z = Math.sin(t * 1.35) * 0.14;
          stirges.forEach((st) => {
            const a = t * st.speed + st.phase;
            const nx = Math.cos(a) * st.rx + Math.sin(a * 2.1) * 0.25;
            const nz = Math.sin(a) * st.rz;
            const ny = st.baseY + Math.sin(t * 3.4 + st.phase) * 0.38;
            // Bank smoothly into flight tangent
            const dx = -Math.sin(a) * st.rx;
            const dz = Math.cos(a) * st.rz;
            st.mesh.position.set(nx, ny, nz);
            st.mesh.rotation.y = Math.atan2(dx, dz);
            st.mesh.rotation.z = Math.sin(a) * 0.32;
            const flap = Math.sin(t * 26 + st.phase) * 0.72;
            st.lw.rotation.z = flap;
            st.rw.rotation.z = -flap;
          });
        };
        break;
      }

      case 'zombies': {
        // Gnarled ancient oak tree + Van Richten's open iron-bound crate + slow, heavy shambling undead family
        const barkMat = new THREE.MeshStandardMaterial({ color: 0x382a1e, roughness: 0.95 });
        const oakTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.48, 2.2, 7), barkMat);
        oakTrunk.position.set(-0.85, 1.0, -0.35);
        oakTrunk.rotation.z = 0.08;
        const limb1 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 1.3, 6), barkMat);
        limb1.position.set(-0.45, 1.9, -0.25);
        limb1.rotation.z = -0.75;
        group.add(oakTrunk, limb1);

        // Iron-bound weapons cache crate with silver blade glint
        const crate = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.52, 0.62), new THREE.MeshStandardMaterial({ color: 0x4f3822, roughness: 0.9 }));
        crate.position.set(-0.35, 0.25, 0.35);
        const blade = new THREE.Mesh(
          new THREE.BoxGeometry(0.09, 0.78, 0.03),
          new THREE.MeshStandardMaterial({ color: 0xdce8f2, metalness: 0.88, roughness: 0.18 })
        );
        blade.position.set(-0.35, 0.68, 0.35);
        blade.rotation.z = 0.38;
        group.add(crate, blade);

        // 3 slow, heavy shambling undead silhouettes
        const zMat = new THREE.MeshStandardMaterial({ color: 0x4b5449, roughness: 0.92 });
        const figures = [];
        [[0.75, 0.25, 1.0], [1.18, -0.38, 0.9], [0.42, -0.58, 0.65]].forEach(([fx, fz, sc], idx) => {
          const fig = new THREE.Group();
          const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.92, 7), zMat);
          body.position.y = 0.55;
          const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), zMat);
          head.position.y = 1.14;
          const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.52, 5), zMat);
          armL.rotation.x = Math.PI / 2 - 0.18;
          armL.position.set(-0.18, 0.84, 0.22);
          const armR = armL.clone();
          armR.position.x = 0.18;
          fig.add(body, head, armL, armR);
          fig.position.set(fx, 0, fz);
          fig.scale.setScalar(sc);
          fig.rotation.y = -0.8 + idx * 0.3;
          group.add(fig);
          figures.push({ mesh: fig, head, phase: idx * 2.1 });
        });

        updateFn = (t) => {
          // Slow, heavy asymmetric shambling limp
          figures.forEach((f) => {
            const s = Math.sin(t * 1.05 + f.phase);
            f.mesh.rotation.z = s * 0.11;
            f.mesh.rotation.x = 0.08 + Math.sin(t * 0.7 + f.phase) * 0.07;
            f.head.rotation.z = -s * 0.16;
          });
        };
        break;
      }

      case 'siege': {
        // Realistic flickering village firelight + layered translucent flames + drifting smoke & embers
        const fireLight = new THREE.PointLight(0xff7b29, 1.6, 18);
        fireLight.position.set(0, 1.6, 0);
        group.add(fireLight);

        const flames = [];
        for (let i = 0; i < 4; i++) {
          const f = new THREE.Mesh(
            new THREE.ConeGeometry(0.32 - i * 0.04, 1.25 + (i % 2) * 0.45, 7),
            new THREE.MeshBasicMaterial({
              color: i === 0 ? 0xffc45e : (i === 1 ? 0xe86724 : 0xa82816),
              transparent: true,
              opacity: 0.86
            })
          );
          f.position.set((i - 1.5) * 0.32, 0.65, (i % 2 - 0.5) * 0.25);
          group.add(f);
          flames.push({ mesh: f, phase: i * 1.9 });
        }

        const embers = [];
        for (let i = 0; i < 8; i++) {
          const e = new THREE.Mesh(
            new THREE.SphereGeometry(0.07, 5, 5),
            new THREE.MeshBasicMaterial({ color: 0xffc86b })
          );
          group.add(e);
          embers.push({
            mesh: e,
            ox: (Math.random() - 0.5) * 1.1,
            oz: (Math.random() - 0.5) * 1.1,
            speed: 0.65 + Math.random() * 0.65,
            offset: i * 0.42
          });
        }

        updateFn = (t) => {
          fireLight.intensity = 1.45 + Math.sin(t * 11) * 0.35 + Math.cos(t * 19) * 0.2;
          flames.forEach((f) => {
            f.mesh.scale.y = 0.78 + Math.sin(t * 10.5 + f.phase) * 0.26 + Math.cos(t * 17 + f.phase) * 0.1;
            f.mesh.rotation.z = Math.sin(t * 6.5 + f.phase) * 0.16;
          });
          embers.forEach((e) => {
            const p = ((t * e.speed + e.offset) % 2.6) / 2.6;
            e.mesh.position.set(
              e.ox + Math.sin(t * 2.2 + e.offset) * 0.45 * p,
              0.5 + p * 3.8,
              e.oz + Math.cos(t * 1.8 + e.offset) * 0.35 * p
            );
            e.mesh.scale.setScalar(1 - p * 0.85);
          });
        };
        break;
      }

      case 'strahd': {
        // Tall gaunt cloaked Strahd silhouette + organic banking flock of bats
        const cloakMat = new THREE.MeshStandardMaterial({ color: 0x161012, roughness: 0.8 });
        const liningMat = new THREE.MeshStandardMaterial({ color: 0x6b1414, roughness: 0.72 });
        const figure = new THREE.Group();
        const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.35, 9), cloakMat);
        cloak.position.y = 1.18;
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.2, 0.45, 7, 1, true), liningMat);
        collar.position.y = 2.25;
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), new THREE.MeshStandardMaterial({ color: 0xd8cfc4, roughness: 0.75 }));
        head.position.y = 2.52;
        figure.add(cloak, collar, head);
        group.add(figure);

        const batMat = new THREE.MeshBasicMaterial({ color: 0x140d0e, side: THREE.DoubleSide });
        const bats = [];
        for (let i = 0; i < 6; i++) {
          const b = new THREE.Group();
          const lw = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.2), batMat);
          lw.position.x = -0.25;
          lw.rotation.x = Math.PI / 2;
          const rw = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.2), batMat);
          rw.position.x = 0.25;
          rw.rotation.x = Math.PI / 2;
          b.add(lw, rw);
          group.add(b);
          bats.push({
            mesh: b, lw, rw,
            radius: 1.45 + (i % 3) * 0.45,
            height: 2.6 + (i % 3) * 0.55,
            speed: 1.05 + (i % 2) * 0.35,
            phase: (i / 6) * Math.PI * 2
          });
        }

        updateFn = (t) => {
          figure.rotation.y = Math.sin(t * 0.55) * 0.22;
          bats.forEach((b) => {
            const a = t * b.speed + b.phase;
            b.mesh.position.set(
              Math.cos(a) * b.radius,
              b.height + Math.sin(t * 2.4 + b.phase) * 0.32,
              Math.sin(a) * b.radius
            );
            b.mesh.rotation.y = -a;
            b.mesh.rotation.z = 0.28;
            const flap = Math.sin(t * 14 + b.phase) * 0.62;
            b.lw.rotation.z = flap;
            b.rw.rotation.z = -flap;
          });
        };
        break;
      }

      case 'tarokka': {
        // Warm Vistani bonfire light + 3 gently levitating antique parchment Tarokka cards
        const fireLight = new THREE.PointLight(0xff9f45, 1.25, 14);
        fireLight.position.set(0, 0.9, 0);
        group.add(fireLight);

        const fire = new THREE.Mesh(
          new THREE.ConeGeometry(0.36, 0.78, 7),
          new THREE.MeshBasicMaterial({ color: 0xea8b2e, transparent: true, opacity: 0.9 })
        );
        fire.position.y = 0.42;
        group.add(fire);

        const cards = [];
        const accents = [0x7d1e1a, 0xa8813c, 0x3a2f52];
        for (let i = 0; i < 3; i++) {
          const ch = new THREE.Group();
          const cm = new THREE.Mesh(
            new THREE.BoxGeometry(0.62, 0.98, 0.04),
            new THREE.MeshStandardMaterial({ color: 0xebe0c4, roughness: 0.72 })
          );
          const pip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.38, 0.05), new THREE.MeshBasicMaterial({ color: accents[i] }));
          ch.add(cm, pip);
          const ang = (i - 1) * 0.72;
          ch.position.set(Math.sin(ang) * 1.15, 2.25 + (i === 1 ? 0.38 : 0), Math.cos(ang) * 0.3);
          group.add(ch);
          cards.push({ mesh: ch, baseY: ch.position.y, phase: i * 1.9 });
        }

        updateFn = (t) => {
          fireLight.intensity = 1.15 + Math.sin(t * 9.5) * 0.25;
          fire.scale.y = 0.85 + Math.sin(t * 11) * 0.2;
          cards.forEach((c) => {
            c.mesh.position.y = c.baseY + Math.sin(t * 1.45 + c.phase) * 0.2;
            c.mesh.rotation.y = Math.sin(t * 0.8 + c.phase) * 0.42;
          });
        };
        break;
      }

      case 'windmill': {
        // Eerie curling violet-green hag chimney smoke & glowing cauldron embers at Old Bonegrinder
        const hagLight = new THREE.PointLight(0x9b5de5, 1.1, 14);
        hagLight.position.y = 2.8;
        group.add(hagLight);

        const puffs = [];
        for (let i = 0; i < 5; i++) {
          const pf = new THREE.Mesh(
            new THREE.SphereGeometry(0.22 + (i % 2) * 0.08, 7, 7),
            new THREE.MeshBasicMaterial({ color: 0x8b6ba8, transparent: true, opacity: 0.45 })
          );
          group.add(pf);
          puffs.push({ mesh: pf, offset: i * 0.55, speed: 0.48 + (i % 3) * 0.12 });
        }
        updateFn = (t) => {
          hagLight.intensity = 0.95 + Math.sin(t * 2.6) * 0.25;
          puffs.forEach((pf) => {
            const p = ((t * pf.speed + pf.offset) % 2.8) / 2.8;
            pf.mesh.position.set(0.75 + Math.sin(t * 1.4 + pf.offset) * 0.35 * p, 2.95 + p * 2.6, -0.5);
            pf.mesh.scale.setScalar(0.65 + p * 1.1);
            pf.mesh.material.opacity = (1 - p) * 0.45;
          });
        };
        break;
      }

      case 'beacon': {
        const beaconLight = new THREE.PointLight(0x8cd2f5, 2.2, 32);
        beaconLight.position.y = 3.2;
        const beam = new THREE.Mesh(
          new THREE.CylinderGeometry(0.2, 1.35, 6.0, 12, 1, true),
          new THREE.MeshBasicMaterial({ color: 0x8cd2f5, transparent: true, opacity: 0.32, side: THREE.DoubleSide })
        );
        beam.position.y = 3.4;
        group.add(beaconLight, beam);
        updateFn = (t) => {
          beaconLight.intensity = 2.0 + Math.sin(t * 2.4) * 0.45;
          beam.rotation.y = t * 0.7;
        };
        break;
      }

      case 'wisps': {
        const wisps = [];
        for (let i = 0; i < 4; i++) {
          const w = new THREE.Mesh(
            new THREE.SphereGeometry(0.2, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0x7fd494, transparent: true, opacity: 0.82 })
          );
          group.add(w);
          wisps.push({ mesh: w, angle: (i / 4) * Math.PI * 2, baseY: 1.5 + (i % 2) * 0.45 });
        }
        updateFn = (t) => {
          wisps.forEach((w, idx) => {
            const a = w.angle + t * 0.45;
            w.mesh.position.set(Math.cos(a) * 1.05, w.baseY + Math.sin(t * 1.6 + idx * 1.7) * 0.42, Math.sin(a) * 1.05);
          });
        };
        break;
      }

      default: {
        // Subtle gothic floating lantern / blood-moon aura
        const color = evt.animType === 'feast' ? 0x9e231e :
                      evt.animType === 'amber' || evt.animType === 'dawn' ? 0xdba344 : 0x7ec2cc;
        const orbLight = new THREE.PointLight(color, 1.2, 14);
        orbLight.position.y = 2.1;
        const orb = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.34, 1),
          new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.88 })
        );
        orb.position.y = 2.1;
        group.add(orbLight, orb);
        updateFn = (t) => {
          orb.position.y = 2.1 + Math.sin(t * 1.8) * 0.22;
          orb.rotation.y = t * 0.9;
          orbLight.intensity = 1.05 + Math.sin(t * 2.8) * 0.25;
        };
        break;
      }
    }

    return { group, update: updateFn };
  }

  // ==========================================================================
  // Main 3D Diorama Engine
  // ==========================================================================
  class DioramaEngine {
    constructor(containerEl, callbacks) {
      this.container = containerEl;
      this.callbacks = callbacks || {};
      this.data = window.BAROVIA_DATA;

      this.target = new THREE.Vector3(40, 2, 0);
      this.goalTarget = new THREE.Vector3(40, 2, 0);
      this.distance = 104;
      this.goalDistance = 104;
      this.azimuth = 0.05;
      this.goalAzimuth = 0.05;
      this.polar = 0.72;

      this.isPanning = false;
      this.isSpinning = false;
      this.pointerStart = { x: 0, y: 0 };
      this.hasDragged = false;
      this.activeTool = 'pan';

      this.locationEntries = [];
      this.rumoredEntries = [];
      this.storyEntries = [];
      this.pinEntries = [];
      this.rulerPoints = [];
      this.weatherMood = 'moonlit'; // 'moonlit' | 'dusk' | 'heavyfog' | 'rain' | 'storm' | 'snow' | 'bloodmoon'
      this.moonIllumination = 0.75; // 0.0 (New Moon) .. 1.0 (Full Moon)
      this.lightningTimer = 4;
      this.lightningFlash = 0;
      this.mistPuffs = [];
      this.ravenFlocks = [];
      this.smokePuffs = [];
      this.waterfallPuffs = [];
      this.lakeEntries = [];
      this.treeSpots = [];
      this.treeInstMeshes = null;
      this.fogCloudCanvas = null;
      this.fogCompositeCanvas = null;
      this.fogCompositeCtx = null;
      this.baseMapCanvas = null;
      this.liveMapCanvas = null;
      this.liveMapCtx = null;
      this.liveMapTex = null;
      this.animatedUpdaters = [];
      this.raycaster = new THREE.Raycaster();
      this.pointerNDC = new THREE.Vector2();
      this.hoveredEventId = null;

      this._initThree();
      this._buildLighting();
      this._buildDioramaTerrain();
      this._buildDenseGothicForests();
      this._buildMistLayer();
      this._buildLivingAtmosphere();
      this._buildBokehDust();
      this._bindControls();
      this._startLoop();
    }

    _initThree() {
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;

      this.scene = new THREE.Scene();
      // Spookier moonlit charcoal-indigo nocturnal backdrop
      this.scene.background = new THREE.Color(0x0c0b0f);
      this.scene.fog = new THREE.FogExp2(0x0e0d12, 0.0034);

      this.camera = new THREE.PerspectiveCamera(35, w / h, 0.5, 520);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'default' });
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.02;

      this.container.innerHTML = '';
      this.container.appendChild(this.renderer.domElement);

      this.locationsGroup = new THREE.Group();
      this.rumoredGroup = new THREE.Group();
      this.storiesGroup = new THREE.Group();
      this.pinsGroup = new THREE.Group();
      this.rulerGroup = new THREE.Group();
      this.scene.add(this.locationsGroup, this.rumoredGroup, this.storiesGroup, this.pinsGroup, this.rulerGroup);

      window.addEventListener('resize', () => {
        const nw = this.container.clientWidth || window.innerWidth;
        const nh = this.container.clientHeight || window.innerHeight;
        this.camera.aspect = nw / nh;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(nw, nh);
      });
    }

    _buildLighting() {
      // Realistic nocturnal Barovian moonlight: cool silver-blue key light, deep indigo shadows, warm hearth contrast
      this.hemiLight = new THREE.HemisphereLight(0x6e8cb8, 0x161926, 0.44);
      this.scene.add(this.hemiLight);

      this.keyLight = new THREE.DirectionalLight(0xbcd4f2, 1.32);
      // Dramatic low-angle raking moonlight casting long crisp nocturnal shadows across ridges & spires
      this.keyLight.position.set(112, 66, 44);
      this.keyLight.castShadow = true;
      this.keyLight.shadow.mapSize.width = 2048;
      this.keyLight.shadow.mapSize.height = 2048;
      this.keyLight.shadow.camera.near = 10;
      this.keyLight.shadow.camera.far = 320;
      this.keyLight.shadow.camera.left = -145;
      this.keyLight.shadow.camera.right = 145;
      this.keyLight.shadow.camera.top = 110;
      this.keyLight.shadow.camera.bottom = -110;
      this.keyLight.shadow.bias = -0.0005;
      this.scene.add(this.keyLight);

      // Subtle cool lunar rim backlight silhouetting Castle Ravenloft & mountain ridges
      this.rimLight = new THREE.DirectionalLight(0x4b74ad, 0.78);
      this.rimLight.position.set(-95, 58, -82);
      this.scene.add(this.rimLight);

      // Soft silvery moonlight pool illuminating the valley center & lakes
      this.moonSpot = new THREE.PointLight(0xa8c8f0, 0.65, 210);
      this.moonSpot.position.set(18, 62, -14);
      this.scene.add(this.moonSpot);

      // Distant thunderstorm lightning flash light (active only in 'storm' mood)
      this.lightningLight = new THREE.DirectionalLight(0xd8e8ff, 0);
      this.lightningLight.position.set(45, 110, -30);
      this.scene.add(this.lightningLight);

      // Subtle warm off-frame tallow study candlelights for gothic chiaroscuro on the mahogany plinth
      this.studyCandleL = new THREE.PointLight(0xffa44a, 0.72, 135);
      this.studyCandleL.position.set(-128, 18, 86);
      this.studyCandleR = new THREE.PointLight(0xff963c, 0.62, 135);
      this.studyCandleR.position.set(130, 16, 84);
      this.scene.add(this.studyCandleL, this.studyCandleR);
    }

    setWeatherMood(mood) {
      this.weatherMood = mood || 'moonlit';
      const moods = {
        moonlit: {
          bg: 0x070910, fog: 0x0a0d16, fogDensity: 0.0036,
          hemiSky: 0x6e8cb8, hemiGround: 0x161926, hemiInt: 0.44,
          keyCol: 0xbcd4f2, keyInt: 1.32, rimCol: 0x4b74ad, rimInt: 0.78,
          moonSpotInt: 0.65
        },
        dusk: {
          bg: 0x1a1310, fog: 0x1e1612, fogDensity: 0.0031,
          hemiSky: 0xd49c74, hemiGround: 0x332218, hemiInt: 0.66,
          keyCol: 0xffc082, keyInt: 1.38, rimCol: 0x7c5c6e, rimInt: 0.55,
          moonSpotInt: 0.0
        },
        heavyfog: {
          bg: 0x191d24, fog: 0x222832, fogDensity: 0.0082,
          hemiSky: 0x8b95a6, hemiGround: 0x2a2e36, hemiInt: 0.68,
          keyCol: 0xbcc4d0, keyInt: 0.82, rimCol: 0x6c7a8e, rimInt: 0.55,
          moonSpotInt: 0.25
        },
        rain: {
          bg: 0x0b0e14, fog: 0x10151e, fogDensity: 0.0046,
          hemiSky: 0x6a7d96, hemiGround: 0x1c2028, hemiInt: 0.52,
          keyCol: 0xb8c8dc, keyInt: 0.96, rimCol: 0x4b688a, rimInt: 0.64,
          moonSpotInt: 0.2
        },
        storm: {
          bg: 0x06080d, fog: 0x090c14, fogDensity: 0.0052,
          hemiSky: 0x4c5e78, hemiGround: 0x14171e, hemiInt: 0.42,
          keyCol: 0x9cb2cf, keyInt: 0.88, rimCol: 0x3e5c82, rimInt: 0.82,
          moonSpotInt: 0.1
        },
        snow: {
          bg: 0x12161f, fog: 0x181e2a, fogDensity: 0.0048,
          hemiSky: 0xb4c4dc, hemiGround: 0x2c323d, hemiInt: 0.72,
          keyCol: 0xdce6f5, keyInt: 1.15, rimCol: 0x7b98be, rimInt: 0.74,
          moonSpotInt: 0.45
        },
        bloodmoon: {
          bg: 0x140709, fog: 0x1a090c, fogDensity: 0.0038,
          hemiSky: 0xb84a4a, hemiGround: 0x241010, hemiInt: 0.54,
          keyCol: 0xff9284, keyInt: 1.24, rimCol: 0xa82626, rimInt: 0.85,
          moonSpotInt: 0.0
        }
      };
      const m = moods[this.weatherMood] || moods.moonlit;
      this.scene.background.setHex(m.bg);
      this.scene.fog.color.setHex(m.fog);
      this.scene.fog.density = m.fogDensity;
      this.hemiLight.color.setHex(m.hemiSky);
      this.hemiLight.groundColor.setHex(m.hemiGround);
      this.hemiLight.intensity = m.hemiInt;
      this.keyLight.color.setHex(m.keyCol);
      this.keyLight.intensity = m.keyInt;
      this.rimLight.color.setHex(m.rimCol);
      this.rimLight.intensity = m.rimInt;
      if (this.moonSpot) {
        this.moonSpot.intensity = m.moonSpotInt ?? 0.3;
      }
      this._applyMoonPhaseLighting();
      if (this.weatherMood !== 'storm') {
        this.lightningLight.intensity = 0;
      }

      if (this.waterMat) {
        if (this.weatherMood === 'bloodmoon') {
          this.waterMat.color.setHex(0xc86b68);
          this.waterMat.emissive.setHex(0x2e0b0c);
          this.waterMat.emissiveIntensity = 0.26;
        } else if (this.weatherMood === 'dusk') {
          this.waterMat.color.setHex(0xd4a47c);
          this.waterMat.emissive.setHex(0x24170e);
          this.waterMat.emissiveIntensity = 0.24;
        } else if (this.weatherMood === 'snow') {
          this.waterMat.color.setHex(0xc2d8ec);
          this.waterMat.emissive.setHex(0x142434);
          this.waterMat.emissiveIntensity = 0.28;
        } else if (this.weatherMood === 'storm' || this.weatherMood === 'rain') {
          this.waterMat.color.setHex(0x7c9cb5);
          this.waterMat.emissive.setHex(0x0a1622);
          this.waterMat.emissiveIntensity = 0.18;
        } else {
          this.waterMat.color.setHex(0x9ec4dc);
          this.waterMat.emissive.setHex(0x0b1e2c);
          this._applyMoonPhaseLighting();
        }
      }

      // Toggle real 3D rain-streak LineSegments vs soft particle system
      const isRainy = this.weatherMood === 'rain' || this.weatherMood === 'storm';
      if (this.rainLines) {
        this.rainLines.visible = isRainy;
        this.rainMat.opacity = this.weatherMood === 'storm' ? 0.48 : 0.34;
      }
      if (this.weatherPoints && this.weatherPointsMat) {
        this.weatherPoints.visible = !isRainy;
        if (this.weatherMood === 'snow') {
          this.weatherPointsMat.color.setHex(0xe8f0fa);
          this.weatherPointsMat.opacity = 0.78;
          this.weatherPointsMat.size = 1.65;
        } else if (this.weatherMood === 'bloodmoon') {
          this.weatherPointsMat.color.setHex(0xe85642);
          this.weatherPointsMat.opacity = 0.74;
          this.weatherPointsMat.size = 2.0;
        } else if (this.weatherMood === 'heavyfog') {
          this.weatherPointsMat.color.setHex(0xc8d0dc);
          this.weatherPointsMat.opacity = 0.36;
          this.weatherPointsMat.size = 3.6;
        } else if (this.weatherMood === 'dusk') {
          this.weatherPointsMat.color.setHex(0xf2c98a);
          this.weatherPointsMat.opacity = 0.42;
          this.weatherPointsMat.size = 1.8;
        } else {
          this.weatherPointsMat.color.setHex(0xd6e0ec);
          this.weatherPointsMat.opacity = 0.34;
          this.weatherPointsMat.size = 1.5;
        }
      }
    }

    _buildDioramaTerrain() {
      // Higher-resolution 128x84 terrain mesh to sculpt crisp alpine ridges & carved river canyons
      const segX = 128;
      const segZ = 84;
      const geo = new THREE.PlaneGeometry(WORLD_W, WORLD_D, segX, segZ);
      geo.rotateX(-Math.PI / 2);

      const pos = geo.attributes.position;
      const heights = new Float32Array(pos.count);
      for (let i = 0; i < pos.count; i++) {
        const wx = pos.getX(i);
        const wz = pos.getZ(i);
        const mx = (wx / WORLD_W + 0.5) * 1600;
        const my = (wz / WORLD_D + 0.5) * 1050;
        const h = sampleElevation(mx, my);
        heights[i] = h;
        pos.setY(i, h);
      }
      geo.computeVertexNormals();

      // Slope-aware painterly gothic terrain vertex colors (rocky slate cliffs, mossy valleys, alpine frost!)
      const normals = geo.attributes.normal;
      const colors = new Float32Array(pos.count * 3);
      const colValley = new THREE.Color(0xcfc4aa);  // warm aged meadow parchment
      const colLowMoss = new THREE.Color(0x9ca488); // subtle mossy valley floor
      const colCliff = new THREE.Color(0x50535c);   // dramatic dark-slate cliff rock (Pillarstone & gorges)
      const colHigh = new THREE.Color(0x969aa4);    // cold alpine rock
      const colSnow = new THREE.Color(0xd2d7e0);    // frosted high peaks
      const tmpCol = new THREE.Color();

      for (let i = 0; i < pos.count; i++) {
        const h = heights[i];
        const ny = normals.getY(i); // 1.0 = flat, < 0.85 = steep cliff
        const slope = Math.max(0, Math.min(1, (0.96 - ny) / 0.24));

        // Base elevation tint: mossy valley -> warm highland -> cold alpine -> frosted peaks
        if (h < 2.2) {
          tmpCol.copy(colLowMoss).lerp(colValley, Math.min(1, h / 2.2));
        } else if (h < 8.5) {
          tmpCol.copy(colValley).lerp(colHigh, (h - 2.2) / 6.3);
        } else {
          tmpCol.copy(colHigh).lerp(colSnow, Math.min(1, (h - 8.5) / 6.5));
        }

        // Blend dark weathered slate rock onto steep cliff faces (especially Pillarstone of Ravenloft!)
        if (slope > 0.04) {
          tmpCol.lerp(colCliff, Math.min(0.88, slope * 1.15));
        }

        colors[i * 3] = tmpCol.r;
        colors[i * 3 + 1] = tmpCol.g;
        colors[i * 3 + 2] = tmpCol.b;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      // Base parchment canvas + live composite canvas (so we can draw the flat Indiana Jones dashed red trail!)
      this.baseMapCanvas = createBaseMapCanvas(this.data);
      this.liveMapCanvas = document.createElement('canvas');
      this.liveMapCanvas.width = 1600;
      this.liveMapCanvas.height = 1050;
      this.liveMapCtx = this.liveMapCanvas.getContext('2d');
      this.liveMapCtx.drawImage(this.baseMapCanvas, 0, 0);

      this.liveMapTex = new THREE.CanvasTexture(this.liveMapCanvas);
      this.liveMapTex.anisotropy = 8;

      const paperBump = createPaperBumpTexture();
      const terrainMat = new THREE.MeshStandardMaterial({
        map: this.liveMapTex,
        vertexColors: true,
        bumpMap: paperBump,
        bumpScale: 0.34,
        roughness: 0.92,
        metalness: 0.02
      });

      this.terrainMesh = new THREE.Mesh(geo, terrainMat);
      this.terrainMesh.receiveShadow = true;
      this.terrainMesh.castShadow = true;
      this.scene.add(this.terrainMesh);

      // Prepare reusable 1600x1050 moody twilight-mist texture (cool slate-grey mist, NEVER bright white snow!)
      this.fogCloudCanvas = document.createElement('canvas');
      this.fogCloudCanvas.width = 1600;
      this.fogCloudCanvas.height = 1050;
      const fctx = this.fogCloudCanvas.getContext('2d');
      fctx.fillStyle = '#7e8694';
      fctx.fillRect(0, 0, 1600, 1050);
      let fSeed = 5153;
      const fRand = () => { fSeed = (fSeed * 16807) % 2147483647; return (fSeed - 1) / 2147483646; };
      for (let i = 0; i < 240; i++) {
        const cx = fRand() * 1600;
        const cy = fRand() * 1050;
        const rad = 60 + fRand() * 165;
        const g = fctx.createRadialGradient(cx, cy, 8, cx, cy, rad);
        const tint = i % 3 === 0
          ? 'rgba(156, 166, 180, 0.34)'
          : i % 3 === 1
            ? 'rgba(104, 114, 130, 0.34)'
            : 'rgba(64, 72, 88, 0.32)';
        g.addColorStop(0, tint);
        g.addColorStop(1, 'rgba(110, 118, 132, 0)');
        fctx.fillStyle = g;
        fctx.beginPath();
        fctx.arc(cx, cy, rad, 0, Math.PI * 2);
        fctx.fill();
      }
      this.fogCompositeCanvas = document.createElement('canvas');
      this.fogCompositeCanvas.width = 1600;
      this.fogCompositeCanvas.height = 1050;
      this.fogCompositeCtx = this.fogCompositeCanvas.getContext('2d');

      // Dark carved walnut diorama table frame underneath
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(WORLD_W + 5, 7.5, WORLD_D + 5),
        new THREE.MeshStandardMaterial({ color: 0x1c140f, roughness: 0.86, metalness: 0.08 })
      );
      plinth.position.y = -3.75;
      this.scene.add(plinth);

      const brassMat = new THREE.MeshStandardMaterial({ color: 0x8f6f3b, roughness: 0.38, metalness: 0.68 });
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(WORLD_W + 5.5, 0.55, WORLD_D + 5.5),
        brassMat
      );
      trim.position.y = -0.35;
      this.scene.add(trim);

      // Tarnished brass corner brackets on all 4 corners of the museum diorama plinth
      const hw = (WORLD_W + 5.2) / 2;
      const hd = (WORLD_D + 5.2) / 2;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const capX = new THREE.Mesh(new THREE.BoxGeometry(9.5, 7.8, 0.65), brassMat);
          capX.position.set(sx * (hw - 4.4), -3.75, sz * hd);
          const capZ = new THREE.Mesh(new THREE.BoxGeometry(0.65, 7.8, 9.5), brassMat);
          capZ.position.set(sx * hw, -3.75, sz * (hd - 4.4));
          this.scene.add(capX, capZ);
        }
      }

      // Engraved brass "VALLEY OF BAROVIA" nameplate mounted on the front bevel of the plinth
      const plateCanvas = document.createElement('canvas');
      plateCanvas.width = 512;
      plateCanvas.height = 96;
      const pctx = plateCanvas.getContext('2d');
      const pgrad = pctx.createLinearGradient(0, 0, 512, 96);
      pgrad.addColorStop(0, '#785a2d');
      pgrad.addColorStop(0.5, '#b8914c');
      pgrad.addColorStop(1, '#6e5227');
      pctx.fillStyle = pgrad;
      pctx.fillRect(0, 0, 512, 96);
      pctx.strokeStyle = '#33230f';
      pctx.lineWidth = 6;
      pctx.strokeRect(5, 5, 502, 86);
      pctx.fillStyle = '#1f1509';
      pctx.textAlign = 'center';
      pctx.font = '700 34px Cinzel, Georgia, serif';
      pctx.fillText('VALLEY OF BAROVIA', 256, 60);
      // Corner rivets
      for (const [rx, ry] of [[20, 20], [492, 20], [20, 76], [492, 76]]) {
        pctx.beginPath(); pctx.arc(rx, ry, 5, 0, Math.PI * 2); pctx.fill();
      }
      const plateTex = new THREE.CanvasTexture(plateCanvas);
      const nameplate = new THREE.Mesh(
        new THREE.BoxGeometry(34, 4.6, 0.7),
        new THREE.MeshStandardMaterial({ map: plateTex, metalness: 0.65, roughness: 0.36 })
      );
      nameplate.position.set(0, -3.6, hd + 0.2);
      this.scene.add(nameplate);

      // Exact shoreline-matched reflective water surface for ALL lakes & rivers (conforms 100% to terrain + Fog of War!)
      this.baseWaterCanvas = document.createElement('canvas');
      this.baseWaterCanvas.width = 1600;
      this.baseWaterCanvas.height = 1050;
      const bwCtx = this.baseWaterCanvas.getContext('2d');
      bwCtx.lineCap = 'round';
      bwCtx.lineJoin = 'round';
      for (const r of this.data.RIVERS) {
        const p = new Path2D(r.d);
        bwCtx.strokeStyle = 'rgba(72, 118, 144, 0.72)';
        bwCtx.lineWidth = 5.2;
        bwCtx.stroke(p);
        bwCtx.strokeStyle = 'rgba(116, 168, 194, 0.90)';
        bwCtx.lineWidth = 2.4;
        bwCtx.stroke(p);
      }
      for (const lake of this.data.LAKES) {
        const p = new Path2D(lake.d);
        bwCtx.fillStyle = 'rgba(88, 138, 166, 0.86)';
        bwCtx.fill(p);
      }

      this.liveWaterCanvas = document.createElement('canvas');
      this.liveWaterCanvas.width = 1600;
      this.liveWaterCanvas.height = 1050;
      this.liveWaterCtx = this.liveWaterCanvas.getContext('2d');
      this.liveWaterCtx.drawImage(this.baseWaterCanvas, 0, 0);

      this.liveWaterTex = new THREE.CanvasTexture(this.liveWaterCanvas);
      this.liveWaterTex.anisotropy = 8;

      this.waterUniforms = { uTime: { value: 0 } };
      this.waterMat = new THREE.MeshStandardMaterial({
        map: this.liveWaterTex,
        color: 0x9ec4dc,
        emissive: 0x0b1e2c,
        emissiveIntensity: 0.24,
        roughness: 0.12,
        metalness: 0.62,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2
      });
      this.waterMat.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = this.waterUniforms.uTime;
        shader.fragmentShader = 'uniform float uTime;\n' + shader.fragmentShader;
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
          {
            vec2 wuv = vUv * vec2(125.0, 82.0);
            float w1 = sin(wuv.x * 1.6 + uTime * 1.25 + cos(wuv.y * 1.35 - uTime * 0.85));
            float w2 = cos(wuv.y * 2.1 - uTime * 1.05 + sin(wuv.x * 1.85 + uTime * 0.65));
            float w3 = sin((wuv.x + wuv.y) * 2.8 - uTime * 1.6) * 0.5;
            normal = normalize(normal + vec3((w1 + w3) * 0.055, (w2 - w3) * 0.055, 0.0));
          }`
        );
      };

      this.waterMesh = new THREE.Mesh(geo, this.waterMat);
      this.waterMesh.position.y = 0.04;
      this.waterMesh.receiveShadow = true;
      this.scene.add(this.waterMesh);
    }

    // Composite parchment base + Indiana Jones dashed red trail + seamless terrain-baked Fog of War!
    // (Zero 3D fog-plane clipping seams on mountains, cliffs, or forests!)
    _paintMapAndFog(trailPoints, revealZones, storyEvents, isDmMode, dmFogOpacity, rumoredLocationIds) {
      const ctx = this.liveMapCtx;
      ctx.clearRect(0, 0, 1600, 1050);
      ctx.drawImage(this.baseMapCanvas, 0, 0);

      // 1. Crisp flat Indiana Jones dashed crimson ink line
      if (trailPoints && trailPoints.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        trailPoints.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
        ctx.setLineDash([13, 9]);
        ctx.strokeStyle = 'rgba(42, 12, 10, 0.45)';
        ctx.lineWidth = 5.4;
        ctx.stroke();

        ctx.strokeStyle = '#9c1c17';
        ctx.lineWidth = 3.4;
        ctx.stroke();

        ctx.setLineDash([]);
        ctx.fillStyle = '#851612';
        const first = trailPoints[0];
        const last = trailPoints[trailPoints.length - 1];
        ctx.beginPath(); ctx.arc(first[0], first[1], 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(last[0], last[1], 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // 2. Seamless Terrain-Baked Lighter Moonlit Fog of War (soft feathered cutouts!)
      const fctx = this.fogCompositeCtx;
      fctx.globalCompositeOperation = 'source-over';
      fctx.clearRect(0, 0, 1600, 1050);
      fctx.drawImage(this.fogCloudCanvas, 0, 0);

      // Punch buttery-smooth feathered clearings using destination-out
      fctx.globalCompositeOperation = 'destination-out';
      const punch = (mx, my, rx, ry, rotDeg = 0) => {
        fctx.save();
        fctx.translate(mx, my);
        if (rotDeg) fctx.rotate((rotDeg * Math.PI) / 180);
        fctx.scale(1, ry / rx);
        const g = fctx.createRadialGradient(0, 0, rx * 0.46, 0, 0, rx);
        g.addColorStop(0, 'rgba(0, 0, 0, 1)');
        g.addColorStop(0.7, 'rgba(0, 0, 0, 0.9)');
        g.addColorStop(1, 'rgba(0, 0, 0, 0)');
        fctx.fillStyle = g;
        fctx.beginPath();
        fctx.arc(0, 0, rx, 0, Math.PI * 2);
        fctx.fill();
        fctx.restore();
      };

      for (const z of revealZones || []) {
        punch(z.x, z.y, z.rx * 1.24, z.ry * 1.24, z.rot || 0);
      }
      for (const ev of storyEvents || []) {
        punch(ev.x, ev.y, 125, 115, 0);
      }
      if (trailPoints && trailPoints.length > 1) {
        for (let i = 1; i < trailPoints.length; i++) {
          const [ax, ay] = trailPoints[i - 1];
          const [bx, by] = trailPoints[i];
          const segLen = Math.hypot(bx - ax, by - ay);
          const steps = Math.max(2, Math.ceil(segLen / 30));
          for (let s = 0; s <= steps; s++) {
            const t = s / steps;
            punch(ax + (bx - ax) * t, ay + (by - ay) * t, 98, 88, 0);
          }
        }
      }
      // Small localized mist clearing ONLY around each "Directions Given" landmark (no road clearing!)
      if (rumoredLocationIds && rumoredLocationIds.size > 0) {
        for (const loc of this.data.LOCATIONS) {
          if (rumoredLocationIds.has(loc.id)) {
            punch(loc.x, loc.y, 72, 62, 0);
          }
        }
      }

      // Composite feathered mist smoothly onto terrain map
      ctx.save();
      ctx.globalAlpha = isDmMode ? dmFogOpacity : 0.98;
      ctx.drawImage(this.fogCompositeCanvas, 0, 0);
      ctx.restore();

      this.liveMapTex.needsUpdate = true;

      // Mask shoreline-exact water reflections with the exact same feathered Fog of War
      if (this.liveWaterCtx && this.baseWaterCanvas) {
        const wctx = this.liveWaterCtx;
        wctx.globalCompositeOperation = 'source-over';
        wctx.clearRect(0, 0, 1600, 1050);
        wctx.drawImage(this.baseWaterCanvas, 0, 0);
        wctx.save();
        wctx.globalCompositeOperation = 'destination-out';
        wctx.globalAlpha = isDmMode ? dmFogOpacity : 1.0;
        wctx.drawImage(this.fogCompositeCanvas, 0, 0);
        wctx.restore();
        this.liveWaterTex.needsUpdate = true;
      }
    }

    // Dense, realistic ~1,550-tree GPU-instanced gothic spruce forest (Svalich Woods!)
    _buildDenseGothicForests() {
      const treeSpots = [];
      let seed = 4217;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };

      const clusters = [
        { cx: 1325, cy: 360, rx: 145, ry: 165, n: 320 }, // Great Eastern Svalich Woods
        { cx: 1365, cy: 630, rx: 105, ry: 75, n: 130 },  // SE Woods
        { cx: 255, cy: 275, rx: 135, ry: 90, n: 240 },   // Baratok Woods
        { cx: 520, cy: 290, rx: 105, ry: 68, n: 150 },   // North-Central Woods
        { cx: 830, cy: 555, rx: 115, ry: 78, n: 195 },   // Old Svalich Woods
        { cx: 185, cy: 545, rx: 82, ry: 78, n: 115 },    // Western Krezk Woods
        { cx: 255, cy: 805, rx: 125, ry: 72, n: 180 },   // Whispering Woods
        { cx: 645, cy: 740, rx: 98, ry: 65, n: 110 },    // Berez Marshes
        { cx: 1195, cy: 745, rx: 105, ry: 75, n: 140 }   // SE Foothills
      ];

      // Keep clear of main settlement centers so trees don't grow inside buildings
      const locs = this.data.LOCATIONS;
      for (const c of clusters) {
        for (let i = 0; i < c.n; i++) {
          const a = rand() * Math.PI * 2;
          const r = Math.sqrt(rand());
          const mx = c.cx + Math.cos(a) * c.rx * r;
          const my = c.cy + Math.sin(a) * c.ry * r;
          const h = sampleElevation(mx, my);
          if (h < 0.72 || h > 10.5) continue;

          let tooClose = false;
          for (const l of locs) {
            if (Math.hypot(mx - l.x, my - l.y) < 34) { tooClose = true; break; }
          }
          if (tooClose) continue;
          treeSpots.push({ mx, my, h, s: 0.78 + rand() * 0.72 });
        }
      }

      // 4 GPU-instanced parts: trunk + 3 natural layered gothic spruce tiers (super crisp, tiny RAM!)
      const trunkGeo = new THREE.CylinderGeometry(0.11, 0.17, 1.0, 5);
      trunkGeo.translate(0, 0.5, 0);
      const tier1Geo = new THREE.ConeGeometry(0.86, 1.55, 7);
      tier1Geo.translate(0, 1.35, 0);
      const tier2Geo = new THREE.ConeGeometry(0.66, 1.45, 7);
      tier2Geo.translate(0, 2.2, 0);
      const tier3Geo = new THREE.ConeGeometry(0.42, 1.25, 7);
      tier3Geo.translate(0, 3.0, 0);

      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x2b1f16, roughness: 0.95 });
      // Neutral light base colors so per-instance spruce tints render richly without darkening to black
      const mat1 = new THREE.MeshStandardMaterial({ color: 0xb8c2b8, roughness: 0.94 });
      const mat2 = new THREE.MeshStandardMaterial({ color: 0xd0dad0, roughness: 0.92 });
      const mat3 = new THREE.MeshStandardMaterial({ color: 0xe6f0e6, roughness: 0.9 });

      const n = treeSpots.length;
      const instTrunk = new THREE.InstancedMesh(trunkGeo, trunkMat, n);
      const inst1 = new THREE.InstancedMesh(tier1Geo, mat1, n);
      const inst2 = new THREE.InstancedMesh(tier2Geo, mat2, n);
      const inst3 = new THREE.InstancedMesh(tier3Geo, mat3, n);
      inst1.castShadow = true;
      inst2.castShadow = true;

      const dummy = new THREE.Object3D();
      const tintColor = new THREE.Color();
      const palette = [0x1b2b1d, 0x223624, 0x17241a, 0x2a3b26, 0x1f2e24];
      treeSpots.forEach((t, idx) => {
        const w = mapToWorld(t.mx, t.my);
        const rot = (idx * 1.73) % (Math.PI * 2);
        dummy.position.set(w.x, t.h - 0.15, w.z);
        dummy.scale.set(t.s, t.s, t.s);
        dummy.rotation.set((idx % 3 - 1) * 0.03, rot, ((idx + 1) % 3 - 1) * 0.03);
        dummy.updateMatrix();
        instTrunk.setMatrixAt(idx, dummy.matrix);
        inst1.setMatrixAt(idx, dummy.matrix);
        dummy.rotation.y = rot + 0.5;
        dummy.updateMatrix();
        inst2.setMatrixAt(idx, dummy.matrix);
        dummy.rotation.y = rot + 1.05;
        dummy.updateMatrix();
        inst3.setMatrixAt(idx, dummy.matrix);

        tintColor.setHex(palette[idx % palette.length]);
        inst1.setColorAt(idx, tintColor);
        inst2.setColorAt(idx, tintColor);
        inst3.setColorAt(idx, tintColor);
      });
      instTrunk.instanceMatrix.needsUpdate = true;
      inst1.instanceMatrix.needsUpdate = true;
      inst2.instanceMatrix.needsUpdate = true;
      inst3.instanceMatrix.needsUpdate = true;
      if (inst1.instanceColor) inst1.instanceColor.needsUpdate = true;
      if (inst2.instanceColor) inst2.instanceColor.needsUpdate = true;
      if (inst3.instanceColor) inst3.instanceColor.needsUpdate = true;
      this.treeSpots = treeSpots;
      this.treeInstMeshes = { inst1, inst2, inst3, palette };
      this.scene.add(instTrunk, inst1, inst2, inst3);
    }

    // Tint shrouded trees into dark ghostly twilight-pine silhouettes (NOT snow-white!)
    _updateShroudedForests(revealZones, storyEvents, trailPoints, isDmMode) {
      if (!this.treeInstMeshes) return;
      const { inst1, inst2, inst3, palette } = this.treeInstMeshes;
      const col = new THREE.Color();
      const mistSilCol = new THREE.Color(0x3a474b);

      for (let i = 0; i < this.treeSpots.length; i++) {
        const t = this.treeSpots[i];
        let revealed = isDmMode || this.isPointRevealed(t.mx, t.my, revealZones, 1.24);
        if (!revealed && storyEvents) {
          for (const ev of storyEvents) {
            if (Math.hypot(t.mx - ev.x, t.my - ev.y) < 120) { revealed = true; break; }
          }
        }
        if (!revealed && trailPoints && trailPoints.length > 1) {
          for (let k = 1; k < trailPoints.length; k++) {
            if (distToSegment(t.mx, t.my, trailPoints[k - 1][0], trailPoints[k - 1][1], trailPoints[k][0], trailPoints[k][1]) < 96) {
              revealed = true;
              break;
            }
          }
        }
        if (revealed) {
          col.setHex(palette[i % palette.length]);
        } else {
          // Soft misty silhouette blending into unexplored valley fog!
          col.copy(mistSilCol);
        }
        inst1.setColorAt(i, col);
        inst2.setColorAt(i, col);
        inst3.setColorAt(i, col);
      }
      if (inst1.instanceColor) inst1.instanceColor.needsUpdate = true;
      if (inst2.instanceColor) inst2.instanceColor.needsUpdate = true;
      if (inst3.instanceColor) inst3.instanceColor.needsUpdate = true;
    }

    _buildMistLayer() {
      // Soft, wispy atmospheric 3D cloud sprites hovering gently over unexplored lands (NO hard cutting plane!)
      const mistTextures = createMistCloudTextures();
      this.mistGroup = new THREE.Group();
      this.scene.add(this.mistGroup);

      const cols = 12;
      const rows = 8;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const mx = 70 + (c / (cols - 1)) * 1460 + ((r % 2) * 34 - 17);
          const my = 70 + (r / (rows - 1)) * 910;
          const w = mapToWorld(mx, my);
          const elev = sampleElevation(mx, my);
          const texIdx = (r * 3 + c) % mistTextures.length;

          const matLow = new THREE.SpriteMaterial({
            map: mistTextures[texIdx],
            transparent: true,
            opacity: 0.46,
            depthWrite: false,
            color: 0xbcc6d4
          });
          const spLow = new THREE.Sprite(matLow);
          const scaleLow = 40 + ((r * 7 + c * 13) % 4) * 3.0;
          spLow.scale.set(scaleLow, scaleLow * 0.38, 1);
          spLow.position.set(w.x, elev + 4.2 + ((c + r) % 2) * 0.5, w.z);
          this.mistGroup.add(spLow);

          this.mistPuffs.push({
            sprite: spLow,
            mx, my,
            baseX: w.x,
            baseY: spLow.position.y,
            baseZ: w.z,
            baseScaleX: scaleLow,
            baseScaleY: scaleLow * 0.38,
            phase: (r * 1.3 + c * 0.9) % 6.28,
            driftSpeed: 0.42,
            driftAmp: 5.5,
            maxOpacity: 0.46,
            targetOpacity: 0.46
          });

          if ((r + c) % 2 === 0) {
            const matHigh = new THREE.SpriteMaterial({
              map: mistTextures[(texIdx + 1) % mistTextures.length],
              transparent: true,
              opacity: 0.28,
              depthWrite: false,
              color: 0xa6b4c8
            });
            const spHigh = new THREE.Sprite(matHigh);
            const scaleHigh = scaleLow * 1.22;
            spHigh.scale.set(scaleHigh, scaleHigh * 0.34, 1);
            spHigh.position.set(w.x + 3.0, elev + 6.6, w.z - 1.5);
            this.mistGroup.add(spHigh);

            this.mistPuffs.push({
              sprite: spHigh,
              mx, my,
              baseX: spHigh.position.x,
              baseY: spHigh.position.y,
              baseZ: spHigh.position.z,
              baseScaleX: scaleHigh,
              baseScaleY: scaleHigh * 0.34,
              phase: (r * 2.1 + c * 1.7) % 6.28,
              driftSpeed: 0.65,
              driftAmp: 7.5,
              maxOpacity: 0.28,
              targetOpacity: 0.28
            });
          }
        }
      }
    }

    _applyMoonPhaseLighting() {
      if (this.weatherMood !== 'moonlit') return;
      const ill = Math.max(0, Math.min(1, Number(this.moonIllumination ?? 0.75)));
      if (this.keyLight) this.keyLight.intensity = 0.86 + ill * 0.66;
      if (this.rimLight) this.rimLight.intensity = 0.48 + ill * 0.44;
      if (this.hemiLight) this.hemiLight.intensity = 0.32 + ill * 0.20;
      if (this.moonSpot) this.moonSpot.intensity = 0.18 + ill * 0.72;
      if (this.waterMat) this.waterMat.emissiveIntensity = 0.12 + ill * 0.22;
    }

    _buildLivingAtmosphere() {
      this.livingGroup = new THREE.Group();
      this.scene.add(this.livingGroup);

      // 1. Circling Gothic Ravens (subtle slow-orbiting silhouettes above Ravenloft, Bonegrinder & Vallaki)
      const ravenMat = new THREE.MeshBasicMaterial({ color: 0x0b0d12, side: THREE.DoubleSide });
      const bodyGeo = new THREE.ConeGeometry(0.16, 0.84, 4);
      bodyGeo.rotateX(Math.PI / 2);
      const wingGeo = new THREE.PlaneGeometry(0.95, 0.34);
      wingGeo.translate(0.475, 0, 0);

      const locById = new Map((this.data.LOCATIONS || []).map((l) => [l.id, l]));
      const flockSpecs = [
        { locId: 'castle-ravenloft', count: 5, minR: 4.5, maxR: 8.2, alt: 8.8 },
        { locId: 'old-bonegrinder', count: 2, minR: 3.2, maxR: 4.8, alt: 5.6 },
        { locId: 'vallaki', count: 2, minR: 4.4, maxR: 6.2, alt: 6.0 }
      ];

      for (const spec of flockSpecs) {
        const loc = locById.get(spec.locId);
        if (!loc) continue;
        const center = mapToWorld(loc.x, loc.y);
        const baseH = sampleElevation(loc.x, loc.y);
        const flockGroup = new THREE.Group();
        this.livingGroup.add(flockGroup);
        const birds = [];

        for (let i = 0; i < spec.count; i++) {
          const bird = new THREE.Group();
          const body = new THREE.Mesh(bodyGeo, ravenMat);
          const wingL = new THREE.Mesh(wingGeo, ravenMat);
          const wingR = new THREE.Mesh(wingGeo, ravenMat);
          wingR.scale.x = -1;
          wingL.rotation.x = Math.PI / 2;
          wingR.rotation.x = Math.PI / 2;
          bird.add(body, wingL, wingR);
          flockGroup.add(bird);

          const frac = spec.count > 1 ? i / (spec.count - 1) : 0.5;
          birds.push({
            group: bird,
            wingL,
            wingR,
            cx: center.x,
            cz: center.z,
            baseY: baseH + spec.alt + (i % 3) * 0.9,
            radius: spec.minR + frac * (spec.maxR - spec.minR),
            ecc: 0.78 + (i % 2) * 0.16,
            speed: (0.28 + (i % 3) * 0.055) * (i % 2 === 0 ? 1 : -1),
            phase: (i / spec.count) * Math.PI * 2 + loc.x * 0.01,
            flapPhase: i * 1.9
          });
        }
        this.ravenFlocks.push({ group: flockGroup, locId: spec.locId, mx: loc.x, my: loc.y, birds });
      }

      // 2. Soft Radial Smoke / Waterfall Spray Texture (shared 64x64 canvas, tiny RAM!)
      const sc = document.createElement('canvas');
      sc.width = 64;
      sc.height = 64;
      const sctx = sc.getContext('2d');
      const sg = sctx.createRadialGradient(32, 32, 3, 32, 32, 30);
      sg.addColorStop(0, 'rgba(242, 246, 252, 0.92)');
      sg.addColorStop(0.45, 'rgba(204, 214, 228, 0.56)');
      sg.addColorStop(0.8, 'rgba(164, 176, 194, 0.20)');
      sg.addColorStop(1, 'rgba(140, 150, 165, 0)');
      sctx.fillStyle = sg;
      sctx.fillRect(0, 0, 64, 64);
      const wispTex = new THREE.CanvasTexture(sc);

      // Clearly legible, haunting Chimney & Campfire Smoke Wisps anchored to exact landmark coordinates
      const smokeEmitters = [
        { locId: 'village-of-barovia', count: 6, color: 0xc8d2de, maxOp: 0.56, rise: 6.2, scale: 2.6, offY: 1.5, spread: 1.1 },
        { locId: 'tser-pool', count: 6, color: 0xe6d2bc, maxOp: 0.64, rise: 6.6, scale: 2.8, offY: 0.9, spread: 0.5 },
        { locId: 'vallaki-vistani', count: 6, color: 0xe6d2bc, maxOp: 0.62, rise: 6.4, scale: 2.6, offY: 0.9, spread: 0.5 },
        { locId: 'old-bonegrinder', count: 5, color: 0xbcc6d4, maxOp: 0.54, rise: 6.0, scale: 2.4, offY: 2.6, spread: 0.35 },
        { locId: 'vallaki', count: 6, color: 0xcbd4e0, maxOp: 0.56, rise: 6.4, scale: 2.7, offY: 1.8, spread: 1.3 },
        { locId: 'krezk', count: 5, color: 0xc8d2de, maxOp: 0.52, rise: 5.8, scale: 2.5, offY: 1.7, spread: 1.0 }
      ];

      for (const em of smokeEmitters) {
        const loc = locById.get(em.locId);
        if (!loc) continue;
        const w = mapToWorld(loc.x, loc.y);
        const h = sampleElevation(loc.x, loc.y);
        for (let i = 0; i < em.count; i++) {
          const mat = new THREE.SpriteMaterial({
            map: wispTex,
            color: em.color,
            transparent: true,
            opacity: 0,
            depthWrite: false
          });
          const sp = new THREE.Sprite(mat);
          this.livingGroup.add(sp);
          this.smokePuffs.push({
            sprite: sp,
            locId: em.locId,
            mx: loc.x,
            my: loc.y,
            baseX: w.x + ((i % 3) - 1) * em.spread,
            baseY: h + em.offY,
            baseZ: w.z + (((i + 1) % 3) - 1) * (em.spread * 0.8),
            phase: i / em.count,
            speed: 0.14 + (i % 2) * 0.025,
            rise: em.rise,
            baseScale: em.scale,
            maxOp: em.maxOp,
            active: false
          });
        }
      }

      // 3. Tser Falls Waterfall Spray & Gorge Mist Plume (where River Ivlis plunges from Tser Falls into Tser Pool)
      const fallsPts = [
        { mx: 1068, my: 534 },
        { mx: 1088, my: 552 }
      ];
      for (let k = 0; k < fallsPts.length; k++) {
        const fp = fallsPts[k];
        const w = mapToWorld(fp.mx, fp.my);
        const h = sampleElevation(fp.mx, fp.my);
        for (let i = 0; i < 5; i++) {
          const mat = new THREE.SpriteMaterial({
            map: wispTex,
            color: 0xdcecf8,
            transparent: true,
            opacity: 0,
            depthWrite: false
          });
          const sp = new THREE.Sprite(mat);
          this.livingGroup.add(sp);
          this.waterfallPuffs.push({
            sprite: sp,
            mx: fp.mx,
            my: fp.my,
            baseX: w.x + (i - 2) * 0.55,
            baseY: h + 0.5,
            baseZ: w.z + (k - 0.5) * 0.65,
            phase: (i * 0.2 + k * 0.11) % 1,
            speed: 0.21 + (i % 2) * 0.04,
            rise: 4.2,
            baseScale: 3.6,
            maxOp: 0.62,
            active: false
          });
        }
      }
    }

    _buildBokehDust() {
      // 1. Soft particle system for Snow, Blood Moon Embers, Heavy Fog & Moonlight Motes (320 particles)
      const count = 320;
      const positions = new Float32Array(count * 3);
      this.particleSeeds = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * (WORLD_W + 10);
        positions[i * 3 + 1] = 2 + Math.random() * 48;
        positions[i * 3 + 2] = (Math.random() - 0.5) * (WORLD_D + 10);
        this.particleSeeds[i] = Math.random() * Math.PI * 2;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      this.weatherPointsMat = new THREE.PointsMaterial({
        size: 1.5,
        map: createBokehTexture(),
        color: 0xd6e0ec,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      this.weatherPoints = new THREE.Points(geo, this.weatherPointsMat);
      this.scene.add(this.weatherPoints);

      // 2. Real 3D Slanted Rain-Streak LineSegments (440 crisp falling rain streaks for Rain & Storm!)
      const rainCount = 440;
      const rainPos = new Float32Array(rainCount * 6);
      this.rainData = [];
      for (let i = 0; i < rainCount; i++) {
        const x = (Math.random() - 0.5) * (WORLD_W + 10);
        const y = 2 + Math.random() * 52;
        const z = (Math.random() - 0.5) * (WORLD_D + 10);
        const spd = 48 + Math.random() * 24;
        const len = 2.6 + Math.random() * 1.6;
        this.rainData.push({ x, y, z, spd, len });
        rainPos[i * 6] = x;
        rainPos[i * 6 + 1] = y;
        rainPos[i * 6 + 2] = z;
        rainPos[i * 6 + 3] = x - 0.55;
        rainPos[i * 6 + 4] = y - len;
        rainPos[i * 6 + 5] = z;
      }
      const rainGeo = new THREE.BufferGeometry();
      rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
      this.rainMat = new THREE.LineBasicMaterial({
        color: 0xbcd2ea,
        transparent: true,
        opacity: 0.38,
        depthWrite: false
      });
      this.rainLines = new THREE.LineSegments(rainGeo, this.rainMat);
      this.rainLines.visible = false;
      this.scene.add(this.rainLines);
    }

    _bindControls() {
      const el = this.renderer.domElement;
      el.style.touchAction = 'none';
      el.addEventListener('contextmenu', (e) => e.preventDefault());

      el.addEventListener('wheel', (e) => {
        e.preventDefault();
        const factor = e.deltaY > 0 ? 1.12 : 1 / 1.12;
        this.goalDistance = Math.max(22, Math.min(198, this.goalDistance * factor));
      }, { passive: false });

      // Multi-touch pointer tracking (supports 1-finger pan/tap + 2-finger pinch-zoom & twist-spin!)
      const activePointers = new Map();
      let prevPinchDist = 0;
      let prevPinchAngle = 0;
      let prevMid = { x: 0, y: 0 };

      const getTwoPointerMetrics = () => {
        const pts = Array.from(activePointers.values());
        const a = pts[0];
        const b = pts[1];
        return {
          dist: Math.hypot(b.x - a.x, b.y - a.y),
          angle: Math.atan2(b.y - a.y, b.x - a.x),
          midX: (a.x + b.x) / 2,
          midY: (a.y + b.y) / 2
        };
      };

      el.addEventListener('pointerdown', (e) => {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        try { el.setPointerCapture(e.pointerId); } catch (_) {}

        if (activePointers.size === 2) {
          // Enter 2-finger pinch-zoom + twist-spin gesture
          this.isPanning = false;
          this.isSpinning = false;
          this.hasDragged = true;
          const m = getTwoPointerMetrics();
          prevPinchDist = m.dist;
          prevPinchAngle = m.angle;
          prevMid = { x: m.midX, y: m.midY };
          return;
        }

        if (activePointers.size === 1) {
          this.pointerStart = { x: e.clientX, y: e.clientY };
          this.hasDragged = false;
          if (e.button === 2 || (e.button === 0 && e.shiftKey)) {
            this.isSpinning = true;
          } else if (e.button === 0 || e.pointerType === 'touch') {
            this.isPanning = true;
          }
        }
      });

      el.addEventListener('pointermove', (e) => {
        if (activePointers.has(e.pointerId)) {
          activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }

        // 2-Finger Multi-Touch: Pinch to zoom + Twist to spin + 2-finger pan!
        if (activePointers.size === 2) {
          const m = getTwoPointerMetrics();
          if (prevPinchDist > 8 && m.dist > 8) {
            const scaleRatio = prevPinchDist / m.dist;
            this.goalDistance = Math.max(22, Math.min(198, this.goalDistance * scaleRatio));
          }
          let dAngle = m.angle - prevPinchAngle;
          if (dAngle > Math.PI) dAngle -= Math.PI * 2;
          if (dAngle < -Math.PI) dAngle += Math.PI * 2;
          this.goalAzimuth -= dAngle;

          // Subtle 2-finger midpoint pan
          const mdx = m.midX - prevMid.x;
          const mdy = m.midY - prevMid.y;
          const panSpeed = this.distance * 0.00145;
          const sinA = Math.sin(this.azimuth);
          const cosA = Math.cos(this.azimuth);
          this.goalTarget.x = Math.max(-114, Math.min(114, this.goalTarget.x - (mdx * cosA + mdy * sinA) * panSpeed));
          this.goalTarget.z = Math.max(-74, Math.min(74, this.goalTarget.z - (-mdx * sinA + mdy * cosA) * panSpeed));

          prevPinchDist = m.dist;
          prevPinchAngle = m.angle;
          prevMid = { x: m.midX, y: m.midY };
          return;
        }

        const dx = e.clientX - this.pointerStart.x;
        const dy = e.clientY - this.pointerStart.y;

        if (this.isSpinning) {
          if (Math.hypot(dx, dy) > 3) this.hasDragged = true;
          this.goalAzimuth -= dx * 0.0065;
          this.pointerStart = { x: e.clientX, y: e.clientY };
          return;
        }

        if (this.isPanning) {
          if (Math.hypot(dx, dy) > 5) this.hasDragged = true;
          const panSpeed = this.distance * 0.00145;
          const sinA = Math.sin(this.azimuth);
          const cosA = Math.cos(this.azimuth);
          this.goalTarget.x -= (dx * cosA + dy * sinA) * panSpeed;
          this.goalTarget.z -= (-dx * sinA + dy * cosA) * panSpeed;
          this.goalTarget.x = Math.max(-114, Math.min(114, this.goalTarget.x));
          this.goalTarget.z = Math.max(-74, Math.min(74, this.goalTarget.z));
          this.pointerStart = { x: e.clientX, y: e.clientY };
          return;
        }

        if (e.pointerType !== 'touch') {
          this._handleHover(e.clientX, e.clientY);
        }
      });

      const endPointer = (e) => {
        const wasSingleTap = activePointers.size === 1 && !this.hasDragged;
        activePointers.delete(e.pointerId);
        try { el.releasePointerCapture(e.pointerId); } catch (_) {}

        if (activePointers.size === 1) {
          // Transition smoothly back to 1-finger pan if user lifts 1 of 2 fingers
          const remaining = Array.from(activePointers.values())[0];
          this.pointerStart = { x: remaining.x, y: remaining.y };
          this.isPanning = true;
          this.isSpinning = false;
          return;
        }

        this.isPanning = false;
        this.isSpinning = false;

        if (wasSingleTap && (e.button === 0 || e.pointerType === 'touch')) {
          this._handleClick(e.clientX, e.clientY);
        }
      };

      el.addEventListener('pointerup', endPointer);
      el.addEventListener('pointercancel', endPointer);
    }

    _raycastInteractive(clientX, clientY) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);

      // When using a map placement tool (pin, ruler, dm-reveal), raycast terrain directly!
      if (this.activeTool !== 'pan') {
        const tHits = this.raycaster.intersectObject(this.terrainMesh, false);
        if (tHits.length > 0) {
          const p = tHits[0].point;
          const mx = Math.round((p.x / WORLD_W + 0.5) * 1600);
          const my = Math.round((p.z / WORLD_D + 0.5) * 1050);
          return { kind: 'terrain', mapPt: { x: mx, y: my } };
        }
        return null;
      }

      const pinHits = this.raycaster.intersectObjects(this.pinsGroup.children, true);
      if (pinHits.length > 0) {
        let obj = pinHits[0].object;
        while (obj && !obj.userData.customPin) obj = obj.parent;
        if (obj && obj.userData.customPin) return { kind: 'pin', item: obj.userData.customPin };
      }

      const storyHits = this.raycaster.intersectObjects(this.storiesGroup.children, true);
      if (storyHits.length > 0) {
        let obj = storyHits[0].object;
        while (obj && !obj.userData.storyEvent) obj = obj.parent;
        if (obj && obj.userData.storyEvent) return { kind: 'story', item: obj.userData.storyEvent };
      }

      const rumoredHits = this.raycaster.intersectObjects(this.rumoredGroup.children, true);
      if (rumoredHits.length > 0) {
        let obj = rumoredHits[0].object;
        while (obj && !obj.userData.rumoredLocation) obj = obj.parent;
        if (obj && obj.userData.rumoredLocation) return { kind: 'rumored', item: obj.userData.rumoredLocation };
      }

      const locHits = this.raycaster.intersectObjects(this.locationsGroup.children, true);
      if (locHits.length > 0) {
        let obj = locHits[0].object;
        while (obj && !obj.userData.location) obj = obj.parent;
        if (obj && obj.userData.location) return { kind: 'location', item: obj.userData.location };
      }

      return null;
    }

    _handleHover(clientX, clientY) {
      const canvas = this.renderer.domElement;
      if (this.activeTool !== 'pan') {
        canvas.style.cursor = 'crosshair';
        if (this.hoveredEventId) {
          this.hoveredEventId = null;
          if (this.callbacks.onHoverStoryEvent) this.callbacks.onHoverStoryEvent(null);
        }
        return;
      }

      const hit = this._raycastInteractive(clientX, clientY);
      if (hit && hit.kind === 'story') {
        canvas.style.cursor = 'pointer';
        this.hoveredEventId = hit.item.id;
        if (this.callbacks.onHoverStoryEvent) {
          this.callbacks.onHoverStoryEvent(hit.item, clientX, clientY);
        }
      } else if (hit && (hit.kind === 'location' || hit.kind === 'pin' || hit.kind === 'rumored')) {
        canvas.style.cursor = 'pointer';
        if (this.hoveredEventId) {
          this.hoveredEventId = null;
          if (this.callbacks.onHoverStoryEvent) this.callbacks.onHoverStoryEvent(null);
        }
      } else {
        canvas.style.cursor = 'grab';
        if (this.hoveredEventId) {
          this.hoveredEventId = null;
          if (this.callbacks.onHoverStoryEvent) this.callbacks.onHoverStoryEvent(null);
        }
      }
    }

    _handleClick(clientX, clientY) {
      const hit = this._raycastInteractive(clientX, clientY);
      if (!hit) return;

      if (hit.kind === 'terrain' && hit.mapPt) {
        if (this.activeTool === 'pin' && this.callbacks.onMapClickForPin) {
          this.callbacks.onMapClickForPin(hit.mapPt);
        } else if (this.activeTool === 'dm-reveal' && this.callbacks.onMapClickForReveal) {
          this.callbacks.onMapClickForReveal(hit.mapPt);
        } else if (this.activeTool === 'ruler') {
          this.addRulerPoint(hit.mapPt);
        }
        return;
      }

      if (hit.kind === 'pin') {
        this.focusOnMapPoint(hit.item.x, hit.item.y, 44);
        if (this.callbacks.onSelectPin) this.callbacks.onSelectPin(hit.item.id);
      } else if (hit.kind === 'story') {
        this.focusOnMapPoint(hit.item.x, hit.item.y, 44);
        if (this.callbacks.onSelectStoryEvent) this.callbacks.onSelectStoryEvent(hit.item.id);
      } else if (hit.kind === 'rumored') {
        this.focusOnMapPoint(hit.item.x, hit.item.y, 52);
        if (this.callbacks.onSelectRumored) this.callbacks.onSelectRumored(hit.item.id);
      } else if (hit.kind === 'location') {
        this.focusOnMapPoint(hit.item.x, hit.item.y, 48);
        if (this.callbacks.onSelectLocation) this.callbacks.onSelectLocation(hit.item.id);
      }
    }

    setTool(tool) {
      this.activeTool = tool || 'pan';
      this.renderer.domElement.style.cursor = this.activeTool === 'pan' ? 'grab' : 'crosshair';
      if (this.activeTool !== 'ruler') this.clearRuler();
    }

    addRulerPoint(mapPt) {
      this.rulerPoints.push(mapPt);
      this._renderRuler();
    }

    clearRuler() {
      this.rulerPoints = [];
      disposeGroupChildren(this.rulerGroup);
      if (this.callbacks.onRulerUpdate) this.callbacks.onRulerUpdate(null);
    }

    _renderRuler() {
      disposeGroupChildren(this.rulerGroup);
      if (this.rulerPoints.length === 0) return;

      let totalPx = 0;
      const pts3D = [];
      const brassMat = new THREE.MeshStandardMaterial({ color: 0xe6b85c, metalness: 0.65, roughness: 0.3 });

      this.rulerPoints.forEach((pt, idx) => {
        const w = mapToWorld(pt.x, pt.y);
        const h = sampleElevation(pt.x, pt.y) + 0.7;
        pts3D.push(new THREE.Vector3(w.x, h, w.z));
        const node = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 10), brassMat);
        node.position.set(w.x, h, w.z);
        this.rulerGroup.add(node);
        if (idx > 0) {
          const prev = this.rulerPoints[idx - 1];
          totalPx += Math.hypot(pt.x - prev.x, pt.y - prev.y);
        }
      });

      if (pts3D.length > 1) {
        const curve = new THREE.CatmullRomCurve3(pts3D);
        const tube = new THREE.Mesh(
          new THREE.TubeGeometry(curve, Math.max(16, pts3D.length * 10), 0.24, 6, false),
          new THREE.MeshBasicMaterial({ color: 0xf2c96b })
        );
        this.rulerGroup.add(tube);
      }

      const miles = totalPx * this.data.MILES_PER_PX;
      if (this.callbacks.onRulerUpdate) {
        this.callbacks.onRulerUpdate({
          points: this.rulerPoints.length,
          miles,
          hoursNormal: miles / 3,
          hoursFast: miles / 4,
          hoursSlow: miles / 2,
          encounterChecks: Math.max(0, Math.floor((miles / 3) * 2)) // ~1 Reloaded check per 30m road travel
        });
      }
    }

    zoomBy(factor) {
      this.goalDistance = Math.max(22, Math.min(198, this.goalDistance / factor));
    }

    rotateBy(deltaDeg) {
      this.goalAzimuth += (deltaDeg * Math.PI) / 180;
    }

    resetView() {
      this.goalTarget.set(16, 2, 0);
      this.goalDistance = 142;
      this.goalAzimuth = 0;
    }

    focusOnMapPoint(mx, my, targetDist = 52) {
      const w = mapToWorld(mx, my);
      const h = sampleElevation(mx, my);
      this.goalTarget.set(w.x, h + 1.2, w.z);
      this.goalDistance = Math.min(this.goalDistance, targetDist);
    }

    isPointRevealed(mx, my, revealZones, paddingScale = 1.0) {
      for (const z of revealZones) {
        const rad = -(z.rot || 0) * Math.PI / 180;
        const dx = mx - z.x;
        const dy = my - z.y;
        const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
        const ly = dx * Math.sin(rad) + dy * Math.cos(rad);
        const rx = z.rx * paddingScale;
        const ry = z.ry * paddingScale;
        if ((lx * lx) / (rx * rx) + (ly * ly) / (ry * ry) <= 1.05) {
          return true;
        }
      }
      return false;
    }

    renderState(viewState) {
      const {
        isDmMode,
        dmFogOpacity,
        weatherMood,
        moonIllumination,
        revealZones,
        unlockedLocationIds,
        rumoredLocationIds,
        trailPoints,
        storyEvents,
        pins
      } = viewState;

      if (typeof moonIllumination === 'number') {
        this.moonIllumination = moonIllumination;
      }
      if (weatherMood && weatherMood !== this.weatherMood) {
        this.setWeatherMood(weatherMood);
      } else {
        this._applyMoonPhaseLighting();
      }

      // 1. Paint crisp Indiana Jones dashed red line + seamless terrain-baked Fog of War!
      this._paintMapAndFog(trailPoints, revealZones, storyEvents, isDmMode, dmFogOpacity, rumoredLocationIds);

      // 2. Softly tint shrouded forests into misty silhouettes
      this._updateShroudedForests(revealZones, storyEvents, trailPoints, isDmMode);

      // 2b. Sync living gothic atmosphere visibility with Fog of War (ravens, chimney smoke, Tser Falls mist)
      const isSiteVisible = (locId, mx, my) => {
        if (isDmMode) return true;
        if (locId && unlockedLocationIds && unlockedLocationIds.has(locId)) return true;
        if (locId && rumoredLocationIds && rumoredLocationIds.has(locId)) return true;
        return this.isPointRevealed(mx, my, revealZones, 1.24);
      };
      for (const fl of this.ravenFlocks) {
        fl.group.visible = isSiteVisible(fl.locId, fl.mx, fl.my);
      }
      for (const sp of this.smokePuffs) {
        sp.active = isSiteVisible(sp.locId, sp.mx, sp.my);
        if (!sp.active) sp.sprite.visible = false;
      }
      for (const wp of this.waterfallPuffs) {
        wp.active = isDmMode || this.isPointRevealed(wp.mx, wp.my, revealZones, 1.28);
        if (!wp.active) wp.sprite.visible = false;
      }

      // 3. Update wispy atmospheric 3D frontier mist sprites
      const dmFactor = isDmMode ? dmFogOpacity * 0.72 : 1.0;
      for (const puff of this.mistPuffs) {
        let cleared = this.isPointRevealed(puff.mx, puff.my, revealZones, 1.38);
        if (!cleared && storyEvents) {
          for (const ev of storyEvents) {
            if (Math.hypot(puff.mx - ev.x, puff.my - ev.y) < 130) {
              cleared = true;
              break;
            }
          }
        }
        if (!cleared && rumoredLocationIds && rumoredLocationIds.size > 0) {
          for (const loc of this.data.LOCATIONS) {
            if (rumoredLocationIds.has(loc.id) && Math.hypot(puff.mx - loc.x, puff.my - loc.y) < 85) {
              cleared = true;
              break;
            }
          }
        }
        if (!cleared && trailPoints && trailPoints.length > 1) {
          for (let i = 1; i < trailPoints.length; i++) {
            const d = distToSegment(puff.mx, puff.my, trailPoints[i - 1][0], trailPoints[i - 1][1], trailPoints[i][0], trailPoints[i][1]);
            if (d < 105) {
              cleared = true;
              break;
            }
          }
        }
        puff.targetOpacity = cleared ? 0.0 : (puff.maxOpacity || 0.36) * dmFactor;
      }

      // 3. Rebuild Realistic PBR 3D Gothic Landmarks (preserve shared PBR materials!)
      disposeGroupChildren(this.locationsGroup, true);
      this.locationEntries = [];
      this.animatedUpdaters = [];
      for (const loc of this.data.LOCATIONS) {
        const isUnlocked = unlockedLocationIds.has(loc.id);
        if (!isUnlocked && !isDmMode) continue;

        const mesh = window.GothicAssets
          ? window.GothicAssets.buildLandmarkModel(loc)
          : buildLandmarkDiorama(loc);
        const w = mapToWorld(loc.x, loc.y);
        const h = sampleElevation(loc.x, loc.y);
        mesh.position.set(w.x, h - 0.08, w.z);
        if (!isUnlocked && isDmMode) mesh.scale.setScalar(0.85);
        mesh.userData.location = loc;
        this.locationsGroup.add(mesh);
        this.locationEntries.push({ loc, pos: new THREE.Vector3(w.x, h + 3.6, w.z), isUnlocked });

        // Warm hearthlight / lantern glow pool under major settlements & Castle Ravenloft (pops against cool moonlight!)
        if (loc.type === 'town' || loc.type === 'village' || loc.type === 'camp' || loc.type === 'castle') {
          const glowCol = loc.type === 'castle' ? 0xb52b24 : 0xffaa4c;
          const glowRad = loc.type === 'town' ? 4.2 : 3.2;
          const halo = new THREE.Mesh(
            new THREE.CircleGeometry(glowRad, 20),
            new THREE.MeshBasicMaterial({
              color: glowCol,
              transparent: true,
              opacity: loc.type === 'castle' ? 0.22 : 0.24,
              blending: THREE.AdditiveBlending,
              depthWrite: false
            })
          );
          halo.rotation.x = -Math.PI / 2;
          halo.position.y = 0.22;
          mesh.add(halo);
        }

        // Animate attached windmill sails directly on Old Bonegrinder tower
        if (mesh.userData.windmillHub) {
          const hub = mesh.userData.windmillHub;
          this.animatedUpdaters.push((t) => { hub.rotation.z = -t * 0.95; });
        }
      }

      // 3b. Rebuild 3D "Directions Given" (Rumored / Unvisited) Landmarks!
      //     Shows the actual 3D gothic landmark model in a localized mist pocket (without clearing the road/path!)
      disposeGroupChildren(this.rumoredGroup, true);
      this.rumoredEntries = [];
      const glowRingMat = new THREE.MeshBasicMaterial({
        color: 0xe6be70,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.55
      });
      for (const loc of this.data.LOCATIONS) {
        if (unlockedLocationIds.has(loc.id)) continue; // Already visited -> full landmark in locationsGroup!
        if (!rumoredLocationIds || !rumoredLocationIds.has(loc.id)) continue;

        const rg = window.GothicAssets
          ? window.GothicAssets.buildLandmarkModel(loc)
          : buildLandmarkDiorama(loc);
        const ring = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.7, 28), glowRingMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.22;
        rg.add(ring);

        const w = mapToWorld(loc.x, loc.y);
        const h = sampleElevation(loc.x, loc.y);
        rg.position.set(w.x, h - 0.08, w.z);
        rg.userData.rumoredLocation = loc;
        this.rumoredGroup.add(rg);
        this.rumoredEntries.push({ loc, pos: new THREE.Vector3(w.x, h + 3.8, w.z) });

        if (rg.userData.windmillHub) {
          const hub = rg.userData.windmillHub;
          this.animatedUpdaters.push((t) => { hub.rotation.z = -t * 0.95; });
        }
      }

      // 4. Rebuild Lifelike Animated Story Vignettes
      disposeGroupChildren(this.storiesGroup);
      this.storyEntries = [];
      for (const evt of storyEvents || []) {
        const built = buildStoryDiorama(evt);
        const w = mapToWorld(evt.x, evt.y);
        const h = sampleElevation(evt.x, evt.y);
        built.group.position.set(w.x, h, w.z);
        built.group.userData.storyEvent = evt;
        this.storiesGroup.add(built.group);
        this.animatedUpdaters.push(built.update);
        this.storyEntries.push({ evt, pos: new THREE.Vector3(w.x, h + 4.0, w.z) });
      }

      // 5. Rebuild 3D Custom Cartographer Wax-Seal Map Pins
      disposeGroupChildren(this.pinsGroup);
      this.pinEntries = [];
      const PIN_COLORS = {
        clue: 0x8b5fbf,
        danger: 0xb52b24,
        camp: 0x4b7d48,
        rumor: 0xc28a3c,
        note: 0x4b7899
      };
      for (const pin of pins || []) {
        const pg = new THREE.Group();
        const needle = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.03, 2.2, 6),
          new THREE.MeshStandardMaterial({ color: 0xb8964e, metalness: 0.78, roughness: 0.3 })
        );
        needle.position.y = 1.1;
        const head = new THREE.Mesh(
          new THREE.SphereGeometry(0.52, 12, 12),
          new THREE.MeshStandardMaterial({ color: PIN_COLORS[pin.category] || 0xb52b24, roughness: 0.42 })
        );
        head.position.y = 2.35;
        head.castShadow = true;
        pg.add(needle, head);
        const w = mapToWorld(pin.x, pin.y);
        const h = sampleElevation(pin.x, pin.y);
        pg.position.set(w.x, h, w.z);
        pg.userData.customPin = pin;
        this.pinsGroup.add(pg);
        this.pinEntries.push({ pin, pos: new THREE.Vector3(w.x, h + 3.4, w.z) });
      }
    }

    getProjectedLabels() {
      const w = this.renderer.domElement.clientWidth;
      const h = this.renderer.domElement.clientHeight;
      const out = [];
      const proj = (vec) => {
        const v = vec.clone().project(this.camera);
        if (v.z > 1) return null;
        return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h };
      };

      for (const entry of this.storyEntries) {
        const p = proj(entry.pos);
        if (p) out.push({ kind: 'story', id: entry.evt.id, title: entry.evt.title, x: p.x, y: p.y });
      }
      for (const entry of this.pinEntries) {
        const p = proj(entry.pos);
        if (p) out.push({ kind: 'pin', id: entry.pin.id, title: `📍 ${entry.pin.title}`, x: p.x, y: p.y });
      }
      for (const entry of this.rumoredEntries) {
        const p = proj(entry.pos);
        if (p) out.push({ kind: 'rumored', id: entry.loc.id, title: `🧭 ${entry.loc.name}`, x: p.x, y: p.y });
      }
      if (this.distance < 138) {
        for (const entry of this.locationEntries) {
          const p = proj(entry.pos);
          if (p) out.push({ kind: 'location', id: entry.loc.id, title: entry.loc.name, x: p.x, y: p.y, isUnlocked: entry.isUnlocked });
        }
      }
      return out;
    }

    _startLoop() {
      const clock = new THREE.Clock();
      const tick = () => {
        requestAnimationFrame(tick);
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.elapsedTime;

        const lerp = 1 - Math.exp(-8 * dt);
        this.target.lerp(this.goalTarget, lerp);
        this.distance += (this.goalDistance - this.distance) * lerp;
        this.azimuth += (this.goalAzimuth - this.azimuth) * lerp;

        const zoomNorm = Math.max(0, Math.min(1, (this.distance - 22) / 172));
        this.polar = 1.18 - zoomNorm * 0.66;

        const sinP = Math.sin(this.polar);
        const cosP = Math.cos(this.polar);
        this.camera.position.set(
          this.target.x + this.distance * sinP * Math.sin(this.azimuth),
          this.target.y + this.distance * cosP,
          this.target.z + this.distance * sinP * Math.cos(this.azimuth)
        );
        this.camera.lookAt(this.target);

        for (const puff of this.mistPuffs) {
          const curOp = puff.sprite.material.opacity;
          const breath = 0.84 + Math.sin(t * 0.65 + puff.phase) * 0.16;
          const goalOp = puff.targetOpacity * breath;
          const nextOp = curOp + (goalOp - curOp) * (1 - Math.exp(-4.5 * dt));
          puff.sprite.material.opacity = nextOp;
          puff.sprite.visible = nextOp > 0.015;
          if (puff.sprite.visible) {
            const spd = puff.driftSpeed || 0.42;
            const amp = puff.driftAmp || 5.5;
            puff.sprite.position.x = puff.baseX + Math.sin(t * spd + puff.phase) * amp;
            puff.sprite.position.z = (puff.baseZ || puff.sprite.position.z) + Math.cos(t * (spd * 0.7) + puff.phase) * (amp * 0.35);
            puff.sprite.position.y = puff.baseY + Math.cos(t * (spd * 0.9) + puff.phase) * 0.55;
            if (puff.baseScaleX) {
              const sPulse = 1 + Math.sin(t * 0.5 + puff.phase) * 0.09;
              puff.sprite.scale.set(puff.baseScaleX * sPulse, puff.baseScaleY * sPulse, 1);
            }
          }
        }

        // Animate shimmering moonlit lake & river water ripples
        if (this.waterUniforms) {
          this.waterUniforms.uTime.value = t;
        }

        // Animate subtle circling gothic ravens (slow orbit + gentle wingbeats & glides)
        for (const fl of this.ravenFlocks) {
          if (!fl.group.visible) continue;
          for (const b of fl.birds) {
            const ang = t * b.speed + b.phase;
            const nx = b.cx + Math.cos(ang) * b.radius;
            const nz = b.cz + Math.sin(ang) * (b.radius * b.ecc);
            const ny = b.baseY + Math.sin(t * 0.75 + b.phase) * 0.45;
            const vx = -Math.sin(ang) * b.speed * b.radius;
            const vz = Math.cos(ang) * b.speed * (b.radius * b.ecc);
            b.group.position.set(nx, ny, nz);
            b.group.rotation.y = Math.atan2(vx, vz);
            b.group.rotation.z = b.speed > 0 ? 0.22 : -0.22; // gentle bank into orbit
            // Alternate slow flaps with calm glides
            const glideGate = Math.max(0, Math.sin(t * 0.9 + b.flapPhase));
            const flap = Math.sin(t * 7.8 + b.flapPhase) * 0.58 * glideGate + 0.14;
            b.wingL.rotation.z = flap;
            b.wingR.rotation.z = -flap;
          }
        }

        // Animate gentle chimney/campfire smoke wisps
        for (const sp of this.smokePuffs) {
          if (!sp.active) continue;
          sp.sprite.visible = true;
          const life = (t * sp.speed + sp.phase) % 1;
          const fade = Math.sin(life * Math.PI);
          sp.sprite.material.opacity = sp.maxOp * fade;
          const s = sp.baseScale * (0.55 + life * 1.45);
          sp.sprite.scale.set(s, s * 0.9, 1);
          sp.sprite.position.set(
            sp.baseX + life * 1.85 + Math.sin(t * 0.9 + sp.phase * 6.28) * 0.28,
            sp.baseY + life * sp.rise,
            sp.baseZ + Math.cos(t * 0.7 + sp.phase * 6.28) * 0.22
          );
        }

        // Animate Tser Falls waterfall spray & gorge mist
        for (const wp of this.waterfallPuffs) {
          if (!wp.active) continue;
          wp.sprite.visible = true;
          const life = (t * wp.speed + wp.phase) % 1;
          const fade = Math.sin(life * Math.PI);
          wp.sprite.material.opacity = wp.maxOp * fade;
          const s = wp.baseScale * (0.65 + life * 1.15);
          wp.sprite.scale.set(s, s * 0.62, 1);
          wp.sprite.position.set(
            wp.baseX + Math.sin(t * 1.1 + wp.phase * 6.28) * 0.35 + life * 0.75,
            wp.baseY + life * wp.rise,
            wp.baseZ + life * 0.45
          );
        }

        // Gently flicker off-frame study tallow candlelights
        if (this.studyCandleL && this.studyCandleR) {
          this.studyCandleL.intensity = 0.8 + Math.sin(t * 7.4) * 0.09 + Math.cos(t * 14.3) * 0.05;
          this.studyCandleR.intensity = 0.68 + Math.cos(t * 6.8) * 0.08 + Math.sin(t * 12.1) * 0.04;
        }

        // Animate real 3D diagonal rain streaks (Rain & Storm modes)
        if (this.rainLines && this.rainLines.visible && this.rainData) {
          const isStorm = this.weatherMood === 'storm';
          const windX = isStorm ? -18 : -6.5;
          const speedMult = isStorm ? 1.35 : 0.85;
          const slant = isStorm ? 1.15 : 0.42;
          const rArr = this.rainLines.geometry.attributes.position.array;
          const hw = WORLD_W * 0.52;
          const hd = WORLD_D * 0.52;
          for (let i = 0; i < this.rainData.length; i++) {
            const drop = this.rainData[i];
            drop.x += windX * dt;
            drop.y -= drop.spd * speedMult * dt;
            if (drop.y < 1) {
              drop.y = 48 + Math.random() * 8;
              drop.x = (Math.random() - 0.5) * (WORLD_W + 10);
              drop.z = (Math.random() - 0.5) * (WORLD_D + 10);
            }
            if (drop.x < -hw) drop.x = hw;
            const idx = i * 6;
            rArr[idx] = drop.x;
            rArr[idx + 1] = drop.y;
            rArr[idx + 2] = drop.z;
            rArr[idx + 3] = drop.x - slant;
            rArr[idx + 4] = drop.y - drop.len * (isStorm ? 1.3 : 0.95);
            rArr[idx + 5] = drop.z;
          }
          this.rainLines.geometry.attributes.position.needsUpdate = true;
        }

        // Animate fluttering Snow, rising Blood Moon Embers, Heavy Fog wisps & Moonlight Motes
        if (this.weatherPoints && this.weatherPoints.visible) {
          const posArr = this.weatherPoints.geometry.attributes.position.array;
          const isSnow = this.weatherMood === 'snow';
          const isBlood = this.weatherMood === 'bloodmoon';
          const isFog = this.weatherMood === 'heavyfog';
          const hw = WORLD_W * 0.52;
          const hd = WORLD_D * 0.52;
          for (let i = 0, pIdx = 0; i < posArr.length; i += 3, pIdx++) {
            const seed = this.particleSeeds ? this.particleSeeds[pIdx] : pIdx;
            if (isSnow) {
              posArr[i] += Math.sin(t * 1.4 + seed) * 3.8 * dt - 2.2 * dt;
              posArr[i + 1] -= (5.2 + (seed % 2.4)) * dt;
              posArr[i + 2] += Math.cos(t * 1.1 + seed) * 2.2 * dt;
            } else if (isBlood) {
              posArr[i] += Math.sin(t * 1.6 + seed) * 2.4 * dt;
              posArr[i + 1] += (3.8 + (seed % 2.0)) * dt;
              posArr[i + 2] += Math.cos(t * 1.2 + seed) * 1.8 * dt;
            } else if (isFog) {
              posArr[i] += 2.6 * dt;
              posArr[i + 1] += Math.sin(t * 0.6 + seed) * 0.6 * dt;
            } else {
              posArr[i] += Math.sin(t * 0.4 + seed) * 1.2 * dt;
              posArr[i + 1] -= 1.6 * dt;
            }
            if (posArr[i + 1] < 1) posArr[i + 1] = 48;
            if (posArr[i + 1] > 50) posArr[i + 1] = 2;
            if (posArr[i] < -hw) posArr[i] = hw;
            if (posArr[i] > hw) posArr[i] = -hw;
            if (posArr[i + 2] < -hd) posArr[i + 2] = hd;
            if (posArr[i + 2] > hd) posArr[i + 2] = -hd;
          }
          this.weatherPoints.geometry.attributes.position.needsUpdate = true;
        }

        // Realistic double-strike lightning flash in Thunderstorm mood (triggers synced rolling thunder!)
        if (this.weatherMood === 'storm') {
          this.lightningTimer -= dt;
          if (this.lightningTimer <= 0) {
            this.lightningFlash = 4.2;
            this.lightningSubFlash = 0.22; // Second bright strike 220ms later!
            this.lightningTimer = 4.2 + Math.random() * 6.0;
            if (this.callbacks.onLightningFlash) this.callbacks.onLightningFlash();
          }
          if (this.lightningSubFlash > 0) {
            this.lightningSubFlash -= dt;
            if (this.lightningSubFlash <= 0) this.lightningFlash = 3.4;
          }
          if (this.lightningFlash > 0) {
            this.lightningLight.intensity = this.lightningFlash;
            this.lightningFlash = Math.max(0, this.lightningFlash - dt * 18);
          } else {
            this.lightningLight.intensity = 0;
          }
        }

        for (const fn of this.animatedUpdaters) fn(t);

        this.renderer.render(this.scene, this.camera);

        if (this.callbacks.onFrame) {
          this.callbacks.onFrame({
            distance: this.distance,
            azimuthDeg: (this.azimuth * 180) / Math.PI,
            zoomCloseFactor: 1 - zoomNorm
          });
        }
      };
      requestAnimationFrame(tick);
    }
  }

  return { DioramaEngine };
})();
