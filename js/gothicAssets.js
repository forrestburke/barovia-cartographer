// ============================================================================
// Barovia High-Fidelity Gothic Assets — 512px Procedural PBR Materials &
// Detailed Multi-Part Architectural 3D Models (incl. Stone Arch Bridges)
// ============================================================================

window.GothicAssets = (() => {
  let cachedMaterials = null;

  function makeCanvasTex(size, drawFn, repeatX = 1, repeatY = 1) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    drawFn(ctx, size);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 8;
    return tex;
  }

  // Shared 512x512 Procedural PBR Materials (built once, reused across every model!)
  function getMaterials() {
    if (cachedMaterials) return cachedMaterials;

    // 1. High-Detail Weathered Gothic Ashlar Masonry (512x512 Albedo + Bump)
    const drawMasonry = (ctx, s, baseHex, mortarHex, isBump, seedInit) => {
      ctx.fillStyle = isBump ? '#2e2e2e' : mortarHex;
      ctx.fillRect(0, 0, s, s);
      const rows = 12;
      const rh = s / rows;
      let seed = seedInit;
      const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
      const base = new THREE.Color(baseHex);

      for (let r = 0; r < rows; r++) {
        const cols = 5 + (r % 2);
        const cw = s / cols;
        const offset = (r % 2) * (cw * 0.48);
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + offset;
          const y = r * rh;
          const shade = (rand() - 0.5) * 32;
          if (isBump) {
            const lum = Math.round(188 + shade * 0.8);
            ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
          } else {
            const R = Math.min(255, Math.max(0, Math.round(base.r * 255 + shade)));
            const G = Math.min(255, Math.max(0, Math.round(base.g * 255 + shade)));
            const B = Math.min(255, Math.max(0, Math.round(base.b * 255 + shade)));
            ctx.fillStyle = `rgb(${R},${G},${B})`;
          }
          ctx.fillRect(x + 2.5, y + 2.5, cw - 5, rh - 5);
          // Beveled upper highlight & lower shadow edge on each stone block
          ctx.fillStyle = isBump ? 'rgba(255,255,255,0.22)' : 'rgba(255,250,240,0.09)';
          ctx.fillRect(x + 2.5, y + 2.5, cw - 5, 3);
          ctx.fillStyle = isBump ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.16)';
          ctx.fillRect(x + 2.5, y + rh - 5.5, cw - 5, 3);
        }
      }
      // Micro stone pitting & lichen weathering
      for (let i = 0; i < 1600; i++) {
        const px = rand() * s;
        const py = rand() * s;
        ctx.fillStyle = isBump
          ? (rand() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)')
          : (rand() > 0.82 ? 'rgba(34, 48, 30, 0.16)' : 'rgba(18, 14, 12, 0.08)');
        ctx.fillRect(px, py, 1.5 + rand() * 3.5, 1.5 + rand() * 3.5);
      }
    };

    const stoneAlbedo = makeCanvasTex(512, (ctx, s) => drawMasonry(ctx, s, '#8b8378', '#3c3832', false, 1041), 1.5, 1.5);
    const stoneBump = makeCanvasTex(512, (ctx, s) => drawMasonry(ctx, s, '#8b8378', '#3c3832', true, 1041), 1.5, 1.5);

    const castleAlbedo = makeCanvasTex(512, (ctx, s) => drawMasonry(ctx, s, '#3b3942', '#17161c', false, 2089), 2, 2);
    const castleBump = makeCanvasTex(512, (ctx, s) => drawMasonry(ctx, s, '#3b3942', '#17161c', true, 2089), 2, 2);

    // 2. High-Detail Half-Timbered Medieval Tudor Plaster + Leaded Mullioned Windows (512x512)
    const tudorAlbedo = makeCanvasTex(512, (ctx, s) => {
      ctx.fillStyle = '#c4b7a0';
      ctx.fillRect(0, 0, s, s);
      // Aged lime plaster texture & damp streaks
      for (let i = 0; i < 1800; i++) {
        ctx.fillStyle = i % 5 === 0 ? 'rgba(255,250,238,0.06)' : 'rgba(66, 52, 36, 0.055)';
        ctx.fillRect(Math.random() * s, Math.random() * s, 3 + Math.random() * 5, 3 + Math.random() * 5);
      }
      // Heavy carved oak framing beams
      ctx.fillStyle = '#2a1c12';
      ctx.fillRect(0, 0, s, 26);
      ctx.fillRect(0, s - 28, s, 28);
      ctx.fillRect(0, s * 0.48, s, 22);
      ctx.fillRect(0, 0, 26, s);
      ctx.fillRect(s - 26, 0, 26, s);
      ctx.fillRect(s * 0.48, 0, 22, s);
      // Diagonal oak timber braces
      ctx.strokeStyle = '#2a1c12';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(22, s * 0.5); ctx.lineTo(s * 0.48, 20);
      ctx.moveTo(s - 22, s * 0.5); ctx.lineTo(s * 0.52, 20);
      ctx.stroke();

      // Mullioned medieval windows recessed in upper panels
      for (const wx of [s * 0.16, s * 0.62]) {
        const wy = s * 0.6;
        const ww = s * 0.22;
        const wh = s * 0.24;
        ctx.fillStyle = '#1f150e';
        ctx.fillRect(wx - 5, wy - 5, ww + 10, wh + 10);
        // Warm candlelit leaded glass panes
        const wg = ctx.createRadialGradient(wx + ww / 2, wy + wh / 2, 4, wx + ww / 2, wy + wh / 2, ww * 0.7);
        wg.addColorStop(0, '#ffd485');
        wg.addColorStop(0.65, '#c9863a');
        wg.addColorStop(1, '#5c3618');
        ctx.fillStyle = wg;
        ctx.fillRect(wx, wy, ww, wh);
        // Leaded muntin grid
        ctx.strokeStyle = '#1f150e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
        ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2);
        ctx.stroke();
      }
    }, 1, 1);

    const tudorBump = makeCanvasTex(512, (ctx, s) => {
      ctx.fillStyle = '#888888';
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = '#ececec';
      ctx.fillRect(0, 0, s, 26);
      ctx.fillRect(0, s - 28, s, 28);
      ctx.fillRect(0, s * 0.48, s, 22);
      ctx.fillRect(0, 0, 26, s);
      ctx.fillRect(s - 26, 0, 26, s);
      ctx.fillRect(s * 0.48, 0, 22, s);
      ctx.strokeStyle = '#ececec';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.moveTo(22, s * 0.5); ctx.lineTo(s * 0.48, 20);
      ctx.moveTo(s - 22, s * 0.5); ctx.lineTo(s * 0.52, 20);
      ctx.stroke();
    }, 1, 1);

    // 3. High-Detail Scalloped Slate & Terracotta Roof Shingles (512x512)
    const drawShingles = (ctx, s, hex1, hex2, isBump) => {
      ctx.fillStyle = isBump ? '#383838' : hex2;
      ctx.fillRect(0, 0, s, s);
      const rows = 14;
      const cols = 10;
      const rh = s / rows;
      const cw = s / cols;
      for (let r = 0; r < rows; r++) {
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + (r % 2) * (cw * 0.5);
          const y = r * rh;
          ctx.fillStyle = isBump ? ((r + c) % 2 ? '#dcdcdc' : '#c0c0c0') : ((r + c) % 2 ? hex1 : hex2);
          ctx.beginPath();
          ctx.moveTo(x + 2, y);
          ctx.lineTo(x + cw - 2, y);
          ctx.lineTo(x + cw - 2, y + rh * 0.72);
          ctx.quadraticCurveTo(x + cw / 2, y + rh * 1.08, x + 2, y + rh * 0.72);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = isBump ? '#181818' : 'rgba(8,8,12,0.6)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    };
    const slateAlbedo = makeCanvasTex(512, (ctx, s) => drawShingles(ctx, s, '#313742', '#252a33', false), 2, 2);
    const slateBump = makeCanvasTex(512, (ctx, s) => drawShingles(ctx, s, '#313742', '#252a33', true), 2, 2);
    const tileAlbedo = makeCanvasTex(512, (ctx, s) => drawShingles(ctx, s, '#632e29', '#4a211d', false), 2, 2);

    // 4. Rough-Hewn Dark Oak Timber & Grain (512x512)
    const woodAlbedo = makeCanvasTex(512, (ctx, s) => {
      ctx.fillStyle = '#38271b';
      ctx.fillRect(0, 0, s, s);
      for (let x = 0; x < s; x += 24) {
        ctx.fillStyle = x % 48 === 0 ? '#422e20' : '#312116';
        ctx.fillRect(x, 0, 22, s);
        ctx.strokeStyle = 'rgba(14, 9, 6, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x + 23, 0); ctx.lineTo(x + 23, s); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(20, 13, 8, 0.25)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 240; i++) {
        const gx = Math.random() * s;
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx + (Math.random() - 0.5) * 6, s); ctx.stroke();
      }
    }, 1.5, 1.5);

    cachedMaterials = {
      stone: new THREE.MeshStandardMaterial({ map: stoneAlbedo, bumpMap: stoneBump, bumpScale: 0.2, roughness: 0.88 }),
      castle: new THREE.MeshStandardMaterial({ map: castleAlbedo, bumpMap: castleBump, bumpScale: 0.24, roughness: 0.84 }),
      tudor: new THREE.MeshStandardMaterial({ map: tudorAlbedo, bumpMap: tudorBump, bumpScale: 0.16, roughness: 0.86 }),
      slate: new THREE.MeshStandardMaterial({ map: slateAlbedo, bumpMap: slateBump, bumpScale: 0.18, roughness: 0.78 }),
      tile: new THREE.MeshStandardMaterial({ map: tileAlbedo, bumpMap: slateBump, bumpScale: 0.18, roughness: 0.82 }),
      wood: new THREE.MeshStandardMaterial({ map: woodAlbedo, roughness: 0.9 }),
      iron: new THREE.MeshStandardMaterial({ color: 0x1c1d22, metalness: 0.78, roughness: 0.38 }),
      brass: new THREE.MeshStandardMaterial({ color: 0xc29a4f, metalness: 0.8, roughness: 0.28 }),
      canvas: new THREE.MeshStandardMaterial({ color: 0xd0c3a6, roughness: 0.92 }),
      tentRed: new THREE.MeshStandardMaterial({ color: 0x6e2320, roughness: 0.88 }),
      warmGlass: new THREE.MeshBasicMaterial({ color: 0xffc266 }),
      crimsonGlass: new THREE.MeshBasicMaterial({ color: 0xb8241e })
    };
    return cachedMaterials;
  }

  // Helper: realistic extruded gabled prism roof with ridge beam
  function createGableRoof(width, height, length, mat, ridgeMat) {
    const g = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, 0);
    shape.lineTo(0, height);
    shape.lineTo(width / 2, 0);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
    geo.translate(0, 0, -length / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);

    if (ridgeMat) {
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, length + 0.14), ridgeMat);
      ridge.position.y = height + 0.02;
      g.add(ridge);
    }
    return g;
  }

  // Helper: high-fidelity two-story jettied medieval townhouse with stone base, dormer & chimney pot
  function createMedievalHouse(w, h, d, roofMat) {
    const M = getMaterials();
    const g = new THREE.Group();

    // Dressed stone ground foundation
    const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, h * 0.34, d + 0.06), M.stone);
    base.position.y = h * 0.17;
    base.castShadow = true;
    base.receiveShadow = true;

    // Slightly overhanging jettied half-timbered upper story (classic medieval silhouette!)
    const upper = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h * 0.72, d + 0.14), M.tudor);
    upper.position.y = h * 0.34 + h * 0.36;
    upper.castShadow = true;
    upper.receiveShadow = true;

    // Steep gabled shingled roof with ridge beam
    const roof = createGableRoof(w + 0.34, h * 0.85, d + 0.3, roofMat, M.wood);
    roof.position.y = h * 1.05;

    // Side dormer gable window
    const dormer = new THREE.Mesh(new THREE.BoxGeometry(w * 0.32, h * 0.32, d * 0.35), M.tudor);
    dormer.position.set(w * 0.25, h * 1.32, 0);
    const dRoof = createGableRoof(d * 0.4, h * 0.24, w * 0.38, roofMat);
    dRoof.rotation.y = Math.PI / 2;
    dRoof.position.set(w * 0.25, h * 1.48, 0);

    // Stone chimney + clay chimney pot
    const chim = new THREE.Mesh(new THREE.BoxGeometry(w * 0.22, h * 0.92, w * 0.22), M.stone);
    chim.position.set(-w * 0.28, h * 1.4, -d * 0.24);
    chim.castShadow = true;
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.18, 6), M.tile);
    pot.position.set(-w * 0.28, h * 1.92, -d * 0.24);

    // Timber front door
    const door = new THREE.Mesh(new THREE.BoxGeometry(w * 0.22, h * 0.3, 0.06), M.wood);
    door.position.set(0, h * 0.15, d / 2 + 0.04);

    g.add(base, upper, roof, dormer, dRoof, chim, pot, door);
    return g;
  }

  // Helper: crenellated merlons around a square tower or curtain wall
  function addCrenellations(parent, w, d, yTop, mat) {
    const mw = 0.22;
    const mh = 0.28;
    const step = 0.44;
    for (let x = -w / 2 + mw / 2; x <= w / 2 - mw / 2 + 0.01; x += step) {
      const m1 = new THREE.Mesh(new THREE.BoxGeometry(mw, mh, 0.16), mat);
      m1.position.set(x, yTop + mh / 2, d / 2 - 0.08);
      const m2 = m1.clone();
      m2.position.z = -d / 2 + 0.08;
      parent.add(m1, m2);
    }
    for (let z = -d / 2 + step; z <= d / 2 - step + 0.01; z += step) {
      const m3 = new THREE.Mesh(new THREE.BoxGeometry(0.16, mh, mw), mat);
      m3.position.set(w / 2 - 0.08, yTop + mh / 2, z);
      const m4 = m3.clone();
      m4.position.x = -w / 2 + 0.08;
      parent.add(m3, m4);
    }
  }

  // ==========================================================================
  // High-Detail 3D Gothic Stone Arch Bridge (Real Arched Underside Cutout!)
  // ==========================================================================
  function createStoneArchBridge(spanLength = 5.4, deckWidth = 1.65, archHeight = 1.45, rotY = 0) {
    const M = getMaterials();
    const g = new THREE.Group();

    // Extruded masonry bridge body with true semi-circular arched span underneath
    const halfL = spanLength / 2;
    const archR = spanLength * 0.31;
    const shape = new THREE.Shape();
    shape.moveTo(-halfL, -0.6);
    shape.lineTo(-halfL, archHeight * 0.72);
    shape.quadraticCurveTo(0, archHeight * 1.18, halfL, archHeight * 0.72);
    shape.lineTo(halfL, -0.6);
    shape.lineTo(archR, -0.6);
    shape.absarc(0, -0.05, archR, 0, Math.PI, false);
    shape.lineTo(-halfL, -0.6);

    const bodyGeo = new THREE.ExtrudeGeometry(shape, {
      depth: deckWidth,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 2
    });
    bodyGeo.translate(0, 0, -deckWidth / 2);
    const bodyMesh = new THREE.Mesh(bodyGeo, M.stone);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    g.add(bodyMesh);

    // Side stone parapet walls + carved gothic bollards along both sides of the bridge deck
    const railSteps = 6;
    for (const side of [-1, 1]) {
      const zPos = side * (deckWidth / 2 - 0.11);
      for (let i = 0; i <= railSteps; i++) {
        const t = i / railSteps;
        const x = -halfL + t * spanLength;
        // Parabolic deck height curve
        const deckY = archHeight * 0.72 + Math.sin(t * Math.PI) * (archHeight * 0.24);
        const pier = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.54, 0.24), M.stone);
        pier.position.set(x, deckY + 0.22, zPos);
        pier.castShadow = true;
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.09, 0.3), M.castle);
        cap.position.set(x, deckY + 0.5, zPos);
        g.add(pier, cap);

        if (i < railSteps) {
          const nt = (i + 1) / railSteps;
          const nx = -halfL + nt * spanLength;
          const ny = archHeight * 0.72 + Math.sin(nt * Math.PI) * (archHeight * 0.24);
          const segLen = Math.hypot(nx - x, ny - deckY);
          const rail = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.28, 0.16), M.stone);
          rail.position.set((x + nx) / 2, (deckY + ny) / 2 + 0.18, zPos);
          rail.rotation.z = Math.atan2(ny - deckY, nx - x);
          g.add(rail);
        }
      }
    }

    // Center dark-stone keystone marker on each side of the arch
    for (const side of [-1, 1]) {
      const key = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.12), M.castle);
      key.position.set(0, archHeight * 0.92, side * (deckWidth / 2 + 0.04));
      g.add(key);
    }

    g.rotation.y = rotY;
    return g;
  }

  // Build high-fidelity gothic landmark model by location type
  function buildLandmarkModel(loc) {
    const M = getMaterials();
    const group = new THREE.Group();

    switch (loc.type) {
      case 'bridge': {
        // ==================== TSER FALLS HIGH GORGE STONE ARCH BRIDGE ====================
        const bridge = createStoneArchBridge(6.2, 1.8, 1.75, 0.58);
        group.add(bridge);
        break;
      }

      case 'crossroads': {
        // ==================== RIVER IVLIS / RAVEN RIVER STONE BRIDGE & SIGNPOST ====================
        if (loc.id === 'ivlis-crossroads') {
          const bridge = createStoneArchBridge(4.8, 1.55, 1.2, -0.22);
          bridge.position.set(1.8, -0.1, 0.2);
          group.add(bridge);
        }
        // Weathered timber crossroads signpost with directional planks
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.3, 7), M.wood);
        post.position.y = 1.1;
        post.castShadow = true;
        const arm1 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.06), M.wood);
        arm1.position.set(0.38, 1.95, 0);
        arm1.rotation.y = 0.25;
        const arm2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.06), M.wood);
        arm2.position.set(-0.35, 1.72, 0.08);
        arm2.rotation.y = -0.55;
        group.add(post, arm1, arm2);
        break;
      }

      case 'castle': {
        // ==================== CASTLE RAVENLOFT (HIGH-FIDELITY CITADEL) ====================
        // Outer bailey curtain walls + crenellated parapet walkway
        const bailey = new THREE.Mesh(new THREE.BoxGeometry(5.0, 1.55, 3.9), M.castle);
        bailey.position.y = 0.72;
        bailey.castShadow = true;
        bailey.receiveShadow = true;
        group.add(bailey);
        addCrenellations(group, 5.0, 3.9, 1.5, M.castle);

        // Fortified twin gatehouse towers + drawbridge arch
        for (const gx of [-1.15, 1.15]) {
          const gt = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.54, 2.8, 12), M.castle);
          gt.position.set(gx, 1.35, 1.9);
          gt.castShadow = true;
          const mach = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.5, 0.35, 12), M.castle);
          mach.position.set(gx, 2.75, 1.9);
          const gc = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.35, 12), M.slate);
          gc.position.set(gx, 3.55, 1.9);
          const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.6, 5), M.iron);
          fin.position.set(gx, 4.35, 1.9);
          group.add(gt, mach, gc, fin);
        }
        const gateArch = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.15, 0.45), M.iron);
        gateArch.position.set(0, 0.58, 1.92);
        group.add(gateArch);

        // Central Gothic Cathedral Keep + Steep Gabled Slate Roof + Iron Ridge Cresting
        const keep = new THREE.Mesh(new THREE.BoxGeometry(2.75, 4.6, 2.25), M.castle);
        keep.position.set(0, 2.25, -0.2);
        keep.castShadow = true;
        const keepRoof = createGableRoof(2.92, 1.65, 2.42, M.slate, M.iron);
        keepRoof.position.set(0, 4.55, -0.2);
        group.add(keep, keepRoof);

        // Arched flying buttresses along both keep flanks
        for (const bx of [-1.58, 1.58]) {
          for (const bz of [-0.85, -0.15, 0.55]) {
            const pier = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.4, 0.28), M.castle);
            pier.position.set(bx, 1.65, bz);
            pier.castShadow = true;
            const strut = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.2), M.castle);
            strut.position.set(bx * 0.88, 3.15, bz);
            strut.rotation.z = bx > 0 ? 0.45 : -0.45;
            group.add(pier, strut);
          }
        }

        // Tall asymmetric needle spires with overhanging machicolations & iron finials
        const spires = [
          [-1.85, 3.5, -1.45, 0.5, 4.2],
          [1.85, 3.3, -1.45, 0.46, 3.8],
          [0.0, 5.5, -0.35, 0.62, 5.5],
          [-2.25, 2.2, 1.6, 0.4, 2.7],
          [2.25, 2.2, 1.6, 0.4, 2.7]
        ];
        spires.forEach(([sx, sy, sz, rad, h]) => {
          const tw = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.86, rad, h, 12), M.castle);
          tw.position.set(sx, sy - h * 0.34, sz);
          tw.castShadow = true;
          const mach = new THREE.Mesh(new THREE.CylinderGeometry(rad * 1.12, rad * 0.9, 0.36, 12), M.castle);
          mach.position.set(sx, sy + h * 0.12, sz);
          const cone = new THREE.Mesh(new THREE.ConeGeometry(rad * 1.2, h * 0.82, 12), M.slate);
          cone.position.set(sx, sy + h * 0.54, sz);
          cone.castShadow = true;
          const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 0.85, 5), M.iron);
          finial.position.set(sx, sy + h * 1.02, sz);
          group.add(tw, mach, cone, finial);
        });

        // Gothic Rose Window + Recessed Crimson Lancet Windows
        const roseFrame = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.06, 8, 16), M.iron);
        roseFrame.position.set(0, 3.75, 0.95);
        const roseGlass = new THREE.Mesh(new THREE.CircleGeometry(0.33, 16), M.crimsonGlass);
        roseGlass.position.set(0, 3.75, 0.94);
        group.add(roseFrame, roseGlass);
        for (const wx of [-0.62, 0, 0.62]) {
          const win = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.06), M.crimsonGlass);
          win.position.set(wx, 2.65, 0.95);
          group.add(win);
        }
        break;
      }

      case 'town': {
        // ==================== VALLAKI / KREZK (HIGH-FIDELITY WALLED TOWN) ====================
        const radius = 2.95;
        const stakes = 42;
        for (let i = 0; i < stakes; i++) {
          const a = (i / stakes) * Math.PI * 2;
          if (Math.abs(Math.sin(a)) < 0.16) continue;
          const log = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 1.15, 6), M.wood);
          log.position.set(Math.cos(a) * radius, 0.5, Math.sin(a) * radius);
          log.castShadow = true;
          group.add(log);
        }
        // Horizontal palisade cross-beam ring
        const crossRing = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.07, 6, 36), M.wood);
        crossRing.rotation.x = Math.PI / 2;
        crossRing.position.y = 0.78;
        group.add(crossRing);

        // Timber watchtowers with pitched shingled roofs
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + 0.55;
          const wt = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.8, 0.62), M.wood);
          wt.position.set(Math.cos(a) * radius, 0.85, Math.sin(a) * radius);
          wt.castShadow = true;
          const wRoof = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.75, 4), M.slate);
          wRoof.position.set(Math.cos(a) * radius, 2.1, Math.sin(a) * radius);
          wRoof.rotation.y = Math.PI / 4;
          group.add(wt, wRoof);
        }

        // Grand Cruciform Stone Church (St. Andral's) with Belfry, Spire & Brass Cross
        const nave = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.25, 1.95), M.stone);
        nave.position.set(-0.8, 0.58, -0.45);
        nave.castShadow = true;
        const naveRoof = createGableRoof(1.28, 0.82, 2.05, M.slate, M.iron);
        naveRoof.position.set(-0.8, 1.2, -0.45);
        const transept = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.15, 0.75), M.stone);
        transept.position.set(-0.8, 0.52, -0.45);
        const belfry = new THREE.Mesh(new THREE.BoxGeometry(0.74, 2.45, 0.74), M.stone);
        belfry.position.set(-0.8, 1.18, -1.25);
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.85, 8), M.slate);
        spire.position.set(-0.8, 3.3, -1.25);
        const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.05), M.brass);
        crossV.position.set(-0.8, 4.35, -1.25);
        const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.05), M.brass);
        crossH.position.set(-0.8, 4.44, -1.25);
        group.add(nave, naveRoof, transept, belfry, spire, crossV, crossH);

        // Clustered 2-story jettied medieval townhouses
        [
          [1.05, -0.8, 1.05, 1.05, 0.88, 0.18, M.tile],
          [1.2, 0.6, 0.98, 0.94, 0.82, -0.35, M.slate],
          [-0.95, 1.15, 0.95, 0.88, 0.78, 0.55, M.tile],
          [0.15, 1.35, 0.88, 0.82, 0.72, -0.1, M.slate]
        ].forEach(([x, z, w, h, d, rot, rm]) => {
          const hm = createMedievalHouse(w, h, d, rm);
          hm.position.set(x, -0.06, z);
          hm.rotation.y = rot;
          group.add(hm);
        });
        break;
      }

      case 'village': {
        // ==================== VILLAGE OF BAROVIA ====================
        // Burgomaster's 2-story gabled manor with front portico
        const manor = createMedievalHouse(1.55, 1.35, 1.12, M.slate);
        manor.position.set(0.92, -0.06, -0.35);
        manor.rotation.y = 0.22;
        group.add(manor);

        // Church of the Morninglord
        const ch = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.15, 1.65), M.stone);
        ch.position.set(-1.0, 0.52, -0.68);
        ch.castShadow = true;
        const chRoof = createGableRoof(1.14, 0.78, 1.75, M.slate, M.iron);
        chRoof.position.set(-1.0, 1.1, -0.68);
        const bell = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.0, 0.6), M.stone);
        bell.position.set(-1.0, 0.96, -1.32);
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.5, 8), M.slate);
        sp.position.set(-1.0, 2.68, -1.32);
        group.add(ch, chRoof, bell, sp);

        const h1 = createMedievalHouse(1.1, 0.96, 0.86, M.tile);
        h1.position.set(0.18, -0.06, 1.05);
        h1.rotation.y = -0.35;
        const h2 = createMedievalHouse(0.9, 0.82, 0.76, M.slate);
        h2.position.set(-1.1, -0.06, 0.82);
        h2.rotation.y = 0.55;
        group.add(h1, h2);
        break;
      }

      case 'windmill': {
        // ==================== OLD BONEGRINDER (HIGH-FIDELITY STONE MILL) ====================
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.24, 3.4, 8), M.stone);
        tower.position.y = 1.6;
        tower.castShadow = true;
        // Mid-tower wooden balcony gallery ring
        const gallery = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.26, 0.14, 8), M.wood);
        gallery.position.y = 1.85;
        const cap = new THREE.Mesh(new THREE.ConeGeometry(1.04, 1.25, 8), M.slate);
        cap.position.y = 3.9;
        const door = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.78, 0.16), M.wood);
        door.position.set(0, 0.38, 1.18);
        const chim = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.2, 0.28), M.stone);
        chim.position.set(0.82, 2.5, -0.52);
        group.add(tower, gallery, cap, door, chim);

        // Attached axle & 4 high-detail wooden latticed windmill sails
        const hub = new THREE.Group();
        hub.position.set(0, 3.05, 0.98);
        const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.5, 10), M.wood);
        axle.rotation.x = Math.PI / 2;
        hub.add(axle);

        for (let i = 0; i < 4; i++) {
          const arm = new THREE.Group();
          arm.rotation.z = (i * Math.PI) / 2;
          const spar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.95, 0.06), M.wood);
          spar.position.y = 1.0;
          const sail = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.45, 0.03), M.canvas);
          sail.position.set(0.18, 1.16, 0.02);
          arm.add(spar, sail);
          // Wooden lattice cross-ribs across each sail
          for (let ry = 0.55; ry <= 1.8; ry += 0.32) {
            const rib = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.05), M.wood);
            rib.position.set(0.18, ry, 0.03);
            arm.add(rib);
          }
          hub.add(arm);
        }
        group.add(hub);
        group.userData.windmillHub = hub;
        break;
      }

      case 'camp': {
        // ==================== TSER POOL VISTANI CAMP ====================
        for (const [wx, wz, rot] of [[-1.15, 0.5, 0.45], [1.05, 0.7, -0.6]]) {
          const wg = new THREE.Group();
          const box = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.46, 0.82), M.wood);
          box.position.y = 0.46;
          box.castShadow = true;
          const top = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 1.38, 12, 1, false, 0, Math.PI), M.canvas);
          top.rotation.z = Math.PI / 2;
          top.position.y = 0.68;
          // Hanging brass wagon lantern
          const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), M.warmGlass);
          lantern.position.set(0.72, 0.72, 0);
          wg.add(box, top, lantern);
          for (const [lx, lz] of [[-0.45, 0.44], [0.45, 0.44], [-0.45, -0.44], [0.45, -0.44]]) {
            const wh = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 12), M.wood);
            wh.position.set(lx, 0.24, lz);
            const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.09, 6), M.iron);
            hub.rotation.x = Math.PI / 2;
            hub.position.set(lx, 0.24, lz);
            wg.add(wh, hub);
          }
          wg.position.set(wx, 0, wz);
          wg.rotation.y = rot;
          group.add(wg);
        }
        // Madam Eva's grand crimson silk pavilion
        const pav = new THREE.Mesh(new THREE.ConeGeometry(1.28, 1.85, 10), M.tentRed);
        pav.position.set(0.15, 0.88, -0.72);
        pav.castShadow = true;
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 8), M.brass);
        finial.position.set(0.15, 1.86, -0.72);
        group.add(pav, finial);
        break;
      }

      case 'gate': {
        // ==================== OLD SVALICH GATES (PERPENDICULAR TO OLD SVALICH ROAD) ====================
        const gateWrap = new THREE.Group();
        gateWrap.rotation.y = Math.PI / 2;
        for (const gx of [-1.35, 1.35]) {
          const ped = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.95), M.stone);
          ped.position.set(gx, 0.25, 0);
          const pil = new THREE.Mesh(new THREE.BoxGeometry(0.64, 3.0, 0.64), M.stone);
          pil.position.set(gx, 1.9, 0);
          pil.castShadow = true;
          const cap = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.26, 0.84), M.castle);
          cap.position.set(gx, 3.45, 0);
          // Cloaked headless sentinel statue silhouette atop each pillar
          const robe = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.98, 8), M.stone);
          robe.position.set(gx, 4.05, 0);
          const shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.28), M.stone);
          shoulders.position.set(gx, 4.42, 0);
          gateWrap.add(ped, pil, cap, robe, shoulders);
        }
        // Curved wrought-iron arch overhead
        const arch = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.06, 8, 20, Math.PI), M.iron);
        arch.position.set(0, 2.75, 0);
        gateWrap.add(arch);

        // Two slightly ajar wrought-iron gate leaves with spear-tipped bars
        for (const side of [-1, 1]) {
          const leaf = new THREE.Group();
          leaf.position.set(side * 1.05, 0, 0);
          leaf.rotation.y = side * 0.42; // Swung partially open so travelers walk through!
          const topR = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.08), M.iron);
          topR.position.set(-side * 0.48, 2.55, 0);
          const botR = topR.clone();
          botR.position.y = 0.45;
          leaf.add(topR, botR);
          for (let i = 0; i < 4; i++) {
            const bx = -side * (0.15 + i * 0.24);
            const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.5, 6), M.iron);
            bar.position.set(bx, 1.45, 0);
            const spear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 4), M.iron);
            spear.position.set(bx, 2.75, 0);
            leaf.add(bar, spear);
          }
          gateWrap.add(leaf);
        }
        group.add(gateWrap);
        break;
      }

      case 'tower': {
        const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.98, 4.2, 14), M.stone);
        tw.position.y = 2.0;
        tw.castShadow = true;
        const mach = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 0.86, 0.48, 14), M.castle);
        mach.position.y = 4.2;
        const door = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.72, 0.14), M.wood);
        door.position.set(0, 0.36, 0.96);
        group.add(tw, mach, door);
        break;
      }

      case 'abbey':
      case 'fortress':
      case 'temple': {
        const mat = loc.type === 'temple' ? M.castle : M.stone;
        const main = new THREE.Mesh(new THREE.BoxGeometry(2.9, 2.0, 1.9), mat);
        main.position.y = 0.95;
        main.castShadow = true;
        const roof = createGableRoof(3.05, 1.25, 2.05, M.slate, M.iron);
        roof.position.y = 1.95;
        const towerGroup = new THREE.Group();
        towerGroup.position.set(-1.18, 0, -0.25);
        const tower = new THREE.Mesh(new THREE.BoxGeometry(1.12, 3.3, 1.12), mat);
        tower.position.y = 1.6;
        tower.castShadow = true;
        towerGroup.add(tower);
        addCrenellations(towerGroup, 1.12, 1.12, 3.25, mat);
        group.add(main, roof, towerGroup);

        if (loc.type === 'temple') {
          // Carved obsidian portico pillars on the Amber Temple facade
          for (const px of [-0.95, -0.32, 0.32, 0.95]) {
            const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.9, 8), M.castle);
            col.position.set(px, 0.95, 1.08);
            group.add(col);
          }
        }
        break;
      }

      case 'monolith': {
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2;
          const st = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.9 + (i % 2) * 0.7, 0.26), M.castle);
          st.position.set(Math.cos(a) * 1.45, 0.9, Math.sin(a) * 1.45);
          st.rotation.y = -a;
          st.rotation.z = (i % 2 === 0 ? 0.09 : -0.07);
          st.castShadow = true;
          group.add(st);
        }
        break;
      }

      default: {
        const house = createMedievalHouse(1.3, 1.1, 0.98, M.slate);
        house.position.y = -0.06;
        house.rotation.y = 0.25;
        group.add(house);
        break;
      }
    }

    return group;
  }

  return {
    getMaterials,
    buildLandmarkModel
  };
})();
