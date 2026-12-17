/**
 * 清大福青社「你在福青社都學什麼？」3D 溫暖玩具風主題遊樂園
 * Stage 4: Three.js 溫暖玩具模型 3D 場景引擎 (island-world.js)
 *
 * 工程亮點：
 * 1. 中央主地標：100% 復刻 2026 第 59 屆大專營「福青希望熱氣球」（五色方格拼布球體 + 藤編籃 + 5 位紅黃營服揮手夥伴 + 3 顆伴飛小氣球）
 * 2. 八大主題遊樂園區微縮建築：西式蔬食快餐館、中式團圓飯館、陽光淨灘海灣、綠意微縮植物園、情緒氣象觀測屋、感恩卡傳郵局、天空之旅露天音樂台、生命領航摩天輪
 * 3. 環島遊園小火車 + 12 處可點擊微縮彩蛋
 * 4. bakeStaticGroup() 依材質批次合併靜態 BufferGeometry，Draw Call 縮減率 > 80%
 * 5. 支援 prefers-reduced-motion 與 visibilitychange 省電休眠
 */

window.registerBwy3DClasses = function (THREE, OrbitControls, BufferGeometryUtils) {
function bakeGroupVertexColor(group, opts = {}) {
  const localSpace = Boolean(opts.localSpace);
  const updateMetrics = Boolean(opts.updateMetrics);
  group.updateWorldMatrix(true, true);

  let invRoot = null;
  const tmpMat = new THREE.Matrix4();
  if (localSpace) {
    invRoot = new THREE.Matrix4().copy(group.matrixWorld).invert();
  }

  const buckets = new Map();
  const toRemove = [];
  let beforeCount = 0;

  function visit(node) {
    if (node !== group && node.userData && (node.userData.noBake || node.userData.interactive || node.userData.baked)) {
      return;
    }
    if (node.isMesh && !Array.isArray(node.material) && node.geometry && node.material && !node.material.map) {
      beforeCount++;
      const mat = node.material;
      const roughness = mat.roughness !== undefined ? mat.roughness : 0.72;
      const metalness = mat.metalness !== undefined ? mat.metalness : 0.06;
      const emissiveHex = mat.emissive ? mat.emissive.getHex() : 0;
      const emissiveIntensity = mat.emissiveIntensity || 0;
      const flatShading = Boolean(mat.flatShading);
      const transparent = Boolean(mat.transparent);
      const opacity = mat.opacity !== undefined ? mat.opacity : 1;
      const castShadow = Boolean(node.castShadow);
      const receiveShadow = Boolean(node.receiveShadow);
      const side = mat.side !== undefined ? mat.side : THREE.FrontSide;
      const key = `${roughness}_${metalness}_${emissiveHex}_${emissiveIntensity}_${flatShading}_${transparent}_${opacity}_${castShadow}_${receiveShadow}_${side}`;

      if (!buckets.has(key)) {
        buckets.set(key, {
          roughness,
          metalness,
          emissiveHex,
          emissiveIntensity,
          flatShading,
          transparent,
          opacity,
          castShadow,
          receiveShadow,
          side,
          geos: []
        });
      }
      const bucket = buckets.get(key);

      let g = node.geometry.clone();
      if (g.index) {
        const nonIdx = g.toNonIndexed();
        g.dispose();
        g = nonIdx;
      }

      const applyMat = localSpace ? tmpMat.multiplyMatrices(invRoot, node.matrixWorld) : node.matrixWorld;
      g.applyMatrix4(applyMat);

      const pos = g.getAttribute('position');
      if (!pos) {
        g.dispose();
        return;
      }
      if (!g.getAttribute('normal')) g.computeVertexNormals();
      const norm = g.getAttribute('normal');

      if (applyMat.determinant() < 0) {
        const pArr = pos.array;
        const nArr = norm.array;
        for (let i = 0; i < pos.count; i += 3) {
          const i1 = (i + 1) * 3;
          const i2 = (i + 2) * 3;
          for (let k = 0; k < 3; k++) {
            const tp = pArr[i1 + k];
            pArr[i1 + k] = pArr[i2 + k];
            pArr[i2 + k] = tp;
            const tn = nArr[i1 + k];
            nArr[i1 + k] = nArr[i2 + k];
            nArr[i2 + k] = tn;
          }
        }
        g.computeVertexNormals();
      }

      const vCount = pos.count;
      const colors = new Float32Array(vCount * 3);
      const r = mat.color ? mat.color.r : 1;
      const gr = mat.color ? mat.color.g : 1;
      const b = mat.color ? mat.color.b : 1;
      for (let i = 0; i < vCount; i++) {
        const i3 = i * 3;
        colors[i3] = r;
        colors[i3 + 1] = gr;
        colors[i3 + 2] = b;
      }

      const cleanGeo = new THREE.BufferGeometry();
      cleanGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos.array), 3));
      cleanGeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(g.getAttribute('normal').array), 3));
      cleanGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      g.dispose();

      bucket.geos.push(cleanGeo);
      toRemove.push(node);
    }

    const children = node.children;
    if (children && children.length > 0) {
      for (let i = 0; i < children.length; i++) {
        visit(children[i]);
      }
    }
  }

  visit(group);

  toRemove.forEach((m) => {
    if (m.parent) m.parent.remove(m);
  });

  let afterCount = 0;
  buckets.forEach((bucket) => {
    if (!bucket.geos.length) return;
    const merged = BufferGeometryUtils.mergeGeometries(bucket.geos, false);
    for (let i = 0; i < bucket.geos.length; i++) {
      bucket.geos[i].dispose();
    }
    if (!merged) return;

    const mergedMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: bucket.roughness,
      metalness: bucket.metalness,
      emissive: new THREE.Color(bucket.emissiveHex),
      emissiveIntensity: bucket.emissiveIntensity,
      flatShading: bucket.flatShading,
      transparent: bucket.transparent,
      opacity: bucket.opacity,
      side: bucket.side
    });
    const mesh = new THREE.Mesh(merged, mergedMat);
    mesh.castShadow = bucket.castShadow;
    mesh.receiveShadow = bucket.receiveShadow;
    if (!localSpace) mesh.matrixAutoUpdate = false;
    mesh.userData.baked = true;
    group.add(mesh);
    afterCount++;
  });

  const reductionPct = beforeCount > 0 ? Math.round(((beforeCount - afterCount) / beforeCount) * 1000) / 10 : 0;
  const stats = { beforeCount, afterCount, reductionPct };
  if (updateMetrics && typeof window !== 'undefined') {
    window.__ISLAND_BAKE_STATS__ = stats;
  }
  return stats;
}

function bakeStaticGroup(rootGroup) {
  return bakeGroupVertexColor(rootGroup, { localSpace: false, updateMetrics: true });
}

function bakeSubGroup(targetGroup) {
  return bakeGroupVertexColor(targetGroup, { localSpace: true, updateMetrics: false });
}

class BwyIsland3DEngine {
  /**
   * @param {Object} opts
   * @param {HTMLCanvasElement} opts.canvas
   * @param {HTMLElement} opts.labelsLayer
   * @param {Object} opts.hubData
   * @param {Array} opts.zonesData
   * @param {Array} opts.treasuresData
   * @param {Function} opts.onSelectTarget (targetId, type) => void
   * @param {Function} opts.onCollectTreasure (treasureId) => void
   */
  constructor(opts) {
    this.canvas = opts.canvas;
    this.labelsLayer = opts.labelsLayer;
    this.hubData = opts.hubData;
    this.zonesData = opts.zonesData;
    this.treasuresData = opts.treasuresData;
    this.onSelectTarget = opts.onSelectTarget || (() => {});
    this.onCollectTreasure = opts.onCollectTreasure || (() => {});
    this.onBuildComplete = opts.onBuildComplete || (() => {});
    this._pendingCollectedTreasures = new Set();
    this._bakeTotals = { beforeCount: 0, afterCount: 0, reductionPct: 0 };
    if (typeof window !== 'undefined') {
      window.__ISLAND_READY__ = false;
    }

    this.materials = new Map();
    this.interactiveHitboxes = [];
    this.treasureMeshes = new Map();
    this.labelElements = new Map();
    this.nightLights = [];
    this.animated = {
      mainBalloon: null,
      miniBalloons: [],
      ferrisWheel: null,
      weatherVane: null,
      trainGroup: null,
      trainAngle: 0,
      followTrain: false,
      yachts: [],
      miniSkyIsland: null
    };

    this.timeMode = 'night';
    this.clock = new THREE.Clock();
    this.cameraFlight = null;
    this.pointerDownPos = { x: 0, y: 0 };
    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
    this._labelTempV = new THREE.Vector3();
    this._tmpTrainCamPos = new THREE.Vector3();
    this._tmpTrainLookAt = new THREE.Vector3();
    this._labelsDirty = true;
    this._lastCamSig = '';
    this._canvasRect = null;
    this._pointerMoveRaf = 0;
    this._pendingPointerClient = null;

    this.reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.prefersReducedMotion = this.reducedMotionQuery.matches;
    this.reducedMotionQuery.addEventListener('change', (e) => {
      this.prefersReducedMotion = e.matches;
    });

    this.initScene();
    this.carnival = typeof window.BwyCarnivalUpgrade === 'function' ? new window.BwyCarnivalUpgrade(this) : null;
    this.npcs = typeof window.BwyParkNpcSystem === 'function' ? new window.BwyParkNpcSystem(this) : null;
    this.zonesBuilder = typeof window.BwyZoneDioramaBuilder === 'function' ? new window.BwyZoneDioramaBuilder(this) : null;
    this.buildBaseParkIsland();
    this.buildBwyHotAirBalloonHub();
    this._accumulateBake(bakeStaticGroup(this.staticRoot));
    this.buildDomLabels();
    this.setTimeOfDay(this.timeMode);
    this.bindEvents();
    this.startLoop();

    this._scheduleBuildStep(() => {
      if (this.zonesBuilder) {
        this.zonesBuilder.buildZonesBatch(this.zonesData.slice(0, 5));
        this._accumulateBake(bakeStaticGroup(this.staticRoot));
      }
      this._scheduleBuildStep(() => {
        if (this.zonesBuilder) {
          this.zonesBuilder.buildZonesBatch(this.zonesData.slice(5, 9));
          this._accumulateBake(bakeStaticGroup(this.staticRoot));
        }
        this._scheduleBuildStep(() => {
          if (this.zonesBuilder) {
            this.zonesBuilder.buildZonesBatch(this.zonesData.slice(9));
          }
          this.buildThemeParkTrain();
          this.buildTreasureMarkers();
          this._accumulateBake(bakeStaticGroup(this.staticRoot));
          this._scheduleBuildStep(() => {
            if (this.carnival) this.carnival.buildAll();
            if (this.npcs) this.npcs.build();
            this._accumulateBake(bakeStaticGroup(this.staticRoot));
            this.setTimeOfDay(this.timeMode);
            this._pendingCollectedTreasures.forEach((tid) => {
              const hitbox = this.treasureMeshes.get(tid);
              if (hitbox) hitbox.userData.collected = true;
            });
            if (typeof window !== 'undefined') {
              window.__ISLAND_READY__ = true;
            }
            this.onBuildComplete();
          });
        });
      });
    });
  }

  _scheduleBuildStep(fn) {
    requestAnimationFrame(() => setTimeout(fn, 0));
  }

  _accumulateBake(stats) {
    if (!stats) return;
    this._bakeTotals.beforeCount += stats.beforeCount || 0;
    this._bakeTotals.afterCount += stats.afterCount || 0;
    const before = this._bakeTotals.beforeCount;
    const after = this._bakeTotals.afterCount;
    this._bakeTotals.reductionPct = before > 0 ? Math.round(((before - after) / before) * 1000) / 10 : 0;
    this.bakeStats = { ...this._bakeTotals };
    if (typeof window !== 'undefined') {
      window.__ISLAND_BAKE_STATS__ = this.bakeStats;
      window.__ISLAND_METRICS__ = this.bakeStats;
    }
  }

  /**
   * 取得或快取溫暖玩具風材質（共用 Material UUID 以最大化 bakeStaticGroup 合併效率）
   */
  mat(hex, opts = {}) {
    const roughness = opts.roughness ?? 0.72;
    const metalness = opts.metalness ?? 0.06;
    const emissive = opts.emissive ?? 0x000000;
    const emissiveIntensity = opts.emissiveIntensity ?? 0;
    const transparent = opts.transparent ?? false;
    const opacity = opts.opacity ?? 1.0;
    const flatShading = opts.flatShading ?? false;
    const key = `${hex}_${roughness}_${metalness}_${emissive}_${emissiveIntensity}_${transparent}_${opacity}_${flatShading}`;
    if (!this.materials.has(key)) {
      this.materials.set(
        key,
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(hex),
          roughness,
          metalness,
          emissive: new THREE.Color(emissive),
          emissiveIntensity,
          transparent,
          opacity,
          flatShading
        })
      );
    }
    return this.materials.get(key);
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#133a5c');
    this.scene.fog = new THREE.FogExp2('#133a5c', 0.0095);

    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.5, 320);
    this.camera.position.set(0, 21.5, 47);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    const isMobileDevice =
      window.innerWidth <= 768 ||
      (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileDevice ? 1.5 : 2));
    this.renderer.setSize(w, h, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.46;
    this.controls.minPolarAngle = Math.PI * 0.1;
    this.controls.minDistance = 9;
    this.controls.maxDistance = 68;
    this.controls.target.set(0, 5.4, -1);

    // 溫暖玩具風三點式打光
    this.hemiLight = new THREE.HemisphereLight('#fff9eb', '#d9a773', 1.05);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#fff2d6', 1.65);
    this.sunLight.position.set(28, 42, 24);
    this.sunLight.castShadow = true;
    const shadowSize = isMobileDevice ? 1024 : 2048;
    this.sunLight.shadow.mapSize.set(shadowSize, shadowSize);
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 110;
    const d = 34;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    this.fillLight = new THREE.DirectionalLight('#9ad1f5', 0.45);
    this.fillLight.position.set(-24, 18, -20);
    this.scene.add(this.fillLight);

    const centralBurnerLight = new THREE.PointLight('#ffb347', 6.5, 28, 1.4);
    centralBurnerLight.position.set(0, 5.2, 2.2);
    this.scene.add(centralBurnerLight);
    this.nightLights.push(centralBurnerLight);

    this.staticRoot = new THREE.Group();
    this.dynamicRoot = new THREE.Group();
    this.scene.add(this.staticRoot);
    this.scene.add(this.dynamicRoot);
  }

  /**
   * 建構主題遊樂園主島嶼基座、環狀步道、小火車鐵軌與周邊玩具樹木
   */
  buildBaseParkIsland() {
    // 1. 無邊際深海平面 + 環島淺灘海灣（增強水面倒影反光，映照煙火與彩燈）
    this.deepSeaMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#09182e'),
      roughness: 0.16,
      metalness: 0.44
    });
    const deepSeaGeo = new THREE.CylinderGeometry(280, 280, 1.2, 48);
    const deepSeaMesh = new THREE.Mesh(deepSeaGeo, this.deepSeaMat);
    deepSeaMesh.position.y = -1.7;
    deepSeaMesh.receiveShadow = true;
    this.dynamicRoot.add(deepSeaMesh);

    const seaGeo = new THREE.CylinderGeometry(33.5, 36.5, 1.35, 48);
    const seaMesh = new THREE.Mesh(seaGeo, this.mat('#2b7fa3', { roughness: 0.14, metalness: 0.48 }));
    seaMesh.position.y = -1.48;
    seaMesh.receiveShadow = true;
    this.staticRoot.add(seaMesh);

    // 2. 溫暖大地岩層底座（解法 B：調降高彩度為大地質感陶褐）
    const rockGeo = new THREE.CylinderGeometry(26.5, 23.5, 2.2, 36);
    const rockMesh = new THREE.Mesh(rockGeo, this.mat('#c78d5c', { roughness: 0.78 }));
    rockMesh.position.y = -1.1;
    rockMesh.receiveShadow = true;
    this.staticRoot.add(rockMesh);

    // 3. 鼠尾草綠草坪主島面（解法 B：降彩度、提升夜間霓虹與黃銅反光對比）
    const lawnGeo = new THREE.CylinderGeometry(25.8, 26.4, 0.9, 36);
    const lawnMesh = new THREE.Mesh(lawnGeo, this.mat('#6da851', { roughness: 0.78 }));
    lawnMesh.position.y = -0.35;
    lawnMesh.receiveShadow = true;
    this.staticRoot.add(lawnMesh);

    // 4. 中央暖砂石磚圓形主廣場
    const plazaGeo = new THREE.CylinderGeometry(7.2, 7.5, 0.22, 32);
    const plazaMesh = new THREE.Mesh(plazaGeo, this.mat('#f2e5cc', { roughness: 0.76 }));
    plazaMesh.position.y = 0.11;
    plazaMesh.receiveShadow = true;
    this.staticRoot.add(plazaMesh);

    const innerRingGeo = new THREE.RingGeometry(5.6, 6.2, 32);
    innerRingGeo.rotateX(-Math.PI / 2);
    const innerRing = new THREE.Mesh(innerRingGeo, this.mat('#e26345'));
    innerRing.position.y = 0.23;
    this.staticRoot.add(innerRing);

    // 5. 連接 8 大園區的鵝卵石放射步道
    this.zonesData.forEach((zone) => {
      const dx = zone.position.x;
      const dz = zone.position.z;
      const dist = Math.hypot(dx, dz);
      const angle = Math.atan2(dx, dz);
      const steps = 7;
      for (let i = 2; i < steps; i++) {
        const t = i / steps;
        const stone = new THREE.Mesh(
          new THREE.CylinderGeometry(0.95, 1.05, 0.12, 12),
          this.mat(i % 2 === 0 ? '#ede0c7' : '#e2d0b0')
        );
        stone.position.set(dx * t, 0.08, dz * t);
        stone.rotation.y = angle;
        stone.receiveShadow = true;
        this.staticRoot.add(stone);
      }

      // 每個園區專屬底座圓盤
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(4.6, 4.9, 0.25, 24),
        this.mat('#efe2c8', { roughness: 0.76 })
      );
      pad.position.set(dx, 0.12, dz);
      pad.receiveShadow = true;
      this.staticRoot.add(pad);

      const trim = new THREE.Mesh(
        new THREE.CylinderGeometry(4.75, 4.95, 0.12, 24),
        this.mat(zone.color)
      );
      trim.position.set(dx, 0.06, dz);
      this.staticRoot.add(trim);
    });

    // 6. 環島遊園小火車枕木與鐵軌 (半徑 11.2)
    const railRadius = 11.2;
    const sleeperCount = 56;
    for (let i = 0; i < sleeperCount; i++) {
      const a = (i / sleeperCount) * Math.PI * 2;
      const sleeper = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.08, 0.24),
        this.mat('#8c5a32')
      );
      sleeper.position.set(Math.cos(a) * railRadius, 0.1, Math.sin(a) * railRadius);
      sleeper.rotation.y = -a;
      this.staticRoot.add(sleeper);
    }

    // 7. 園區外圍幾何切面低多邊形（Faceted Low-Poly）樹群
    const treeAngles = [0.22, 0.58, 1.05, 1.38, 1.85, 2.25, 2.68, 3.45, 3.88, 4.35, 4.95, 5.42, 5.95];
    treeAngles.forEach((a, idx) => {
      const r = idx % 2 === 0 ? 22.8 : 9.0;
      const tx = Math.cos(a) * r;
      const tz = Math.sin(a) * r;
      this.addToyTree(tx, tz, 0.85 + (idx % 3) * 0.2, idx % 2 === 0 ? '#4d8c40' : '#639e4c');
    });
  }

  addToyTree(x, z, scale = 1, crownColor = '#4d8c40') {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2 * scale, 0.3 * scale, 1.22 * scale, 7),
      this.mat('#8c5c34', { flatShading: true, roughness: 0.82 })
    );
    trunk.position.set(x, 0.6 * scale, z);
    trunk.castShadow = true;
    this.staticRoot.add(trunk);

    const c1 = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.94 * scale, 1),
      this.mat(crownColor, { flatShading: true, roughness: 0.78 })
    );
    c1.position.set(x, 1.65 * scale, z);
    c1.rotation.set(0.24, x * 0.35, -0.18);
    c1.castShadow = true;
    this.staticRoot.add(c1);

    const c2 = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.66 * scale, 1),
      this.mat('#7cb35b', { flatShading: true, roughness: 0.78 })
    );
    c2.position.set(x + 0.32 * scale, 2.24 * scale, z - 0.2 * scale);
    c2.rotation.set(-0.32, z * 0.4, 0.22);
    c2.castShadow = true;
    this.staticRoot.add(c2);

    const c3 = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.54 * scale, 1),
      this.mat('#589445', { flatShading: true, roughness: 0.78 })
    );
    c3.position.set(x - 0.34 * scale, 2.02 * scale, z + 0.24 * scale);
    c3.rotation.set(0.18, (x + z) * 0.25, -0.28);
    c3.castShadow = true;
    this.staticRoot.add(c3);
  }

  /**
   * 核心地標：2026 第 59 屆大專營「福青希望熱氣球主廣場」
   * 復刻上傳圖片：珊瑚紅、暖黃、天青藍、嫩草綠、米白五色方格球體 + 藤編籃 + 5 位紅黃營服揮手夥伴 + 3 顆伴飛小氣球
   */
  buildBwyHotAirBalloonHub() {
    // 1. 地面迎賓拱門與廣場時刻表
    const archGroup = new THREE.Group();
    archGroup.position.set(0, 0, 5.8);
    const leftPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 2.8, 12), this.mat('#e26345'));
    leftPillar.position.set(-1.9, 1.4, 0);
    leftPillar.castShadow = true;
    const rightPillar = leftPillar.clone();
    rightPillar.position.set(1.9, 1.4, 0);
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.65, 0.45), this.mat('#f5c73b'));
    topBeam.position.set(0, 2.9, 0);
    topBeam.castShadow = true;
    archGroup.add(leftPillar, rightPillar, topBeam);
    this.staticRoot.add(archGroup);

    // 1B. 蒙民偉樓 315 福青社窩迎賓歡迎立牌（彩蛋 #02 本體）
    const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.35, 8), this.mat('#8b5a2b'));
    signPost.position.set(2.8, 0.68, 5.2);
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.12), this.mat('#fff6e5'));
    signBoard.position.set(2.8, 1.28, 5.2);
    signBoard.rotation.y = -0.25;
    const signHeader = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.18, 0.14), this.mat('#e26345'));
    signHeader.position.set(2.8, 1.54, 5.2);
    signHeader.rotation.y = -0.25;
    this.staticRoot.add(signPost, signBoard, signHeader);
    this.registerTreasureHitbox('egg-02', [1.4, 1.8, 1.1], new THREE.Vector3(2.8, 0.95, 5.2), this.dynamicRoot, true);

    // 2. 浮空福青希望主熱氣球 (動態呼吸升降群組，抬高基準確保下沉不觸地)
    const balloonGroup = new THREE.Group();
    balloonGroup.position.set(0, 7.6, 0);

    // 五色方格拼布球體 (Patchwork Envelope)
    const palette = ['#e26345', '#f5c73b', '#5aa4d6', '#95cd4f', '#f8f0d8'];
    const rows = 6;
    const cols = 12;
    const radius = 3.85;

    for (let r = 0; r < rows; r++) {
      const phiStart = (r / rows) * (Math.PI * 0.82);
      const phiLength = (Math.PI * 0.82) / rows;
      for (let c = 0; c < cols; c++) {
        const thetaStart = (c / cols) * Math.PI * 2;
        const thetaLength = (Math.PI * 2) / cols;
        const colorHex = palette[(r * 2 + c) % palette.length];

        const patchGeo = new THREE.SphereGeometry(
          radius,
          4,
          4,
          thetaStart,
          thetaLength,
          phiStart,
          phiLength
        );
        // 水滴型拉伸：上半部飽滿、下半部向吊籃收攏
        const pos = patchGeo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const py = pos.getY(i);
          if (py < 0) {
            const factor = 1 - Math.abs(py / radius) * 0.28;
            pos.setX(i, pos.getX(i) * factor);
            pos.setZ(i, pos.getZ(i) * factor);
            pos.setY(i, py * 1.18);
          } else {
            pos.setY(i, py * 1.06);
          }
        }
        patchGeo.computeVertexNormals();

        const patchMesh = new THREE.Mesh(patchGeo, this.mat(colorHex, { roughness: 0.65 }));
        patchMesh.castShadow = true;
        balloonGroup.add(patchMesh);
      }
    }

    // 氣球底部米白收口環与支撐纜繩
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.14, 10, 24),
      this.mat('#f8f0d8')
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.y = -3.45;
    balloonGroup.add(collar);

    const ropeOffsets = [
      [-1.1, -1.1],
      [1.1, -1.1],
      [-1.1, 1.1],
      [1.1, 1.1]
    ];
    ropeOffsets.forEach(([rx, rz]) => {
      const rope = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 2.1, 8),
        this.mat('#f8f0d8')
      );
      rope.position.set(rx * 0.85, -4.35, rz * 0.85);
      rope.rotation.z = rx * 0.14;
      rope.rotation.x = -rz * 0.14;
      balloonGroup.add(rope);
    });

    // 熱氣球燃燒器溫暖火焰燈
    const flameMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 12, 10),
      this.mat('#ffae33', { emissive: '#ff7700', emissiveIntensity: 1.5 })
    );
    flameMesh.position.y = -3.6;
    balloonGroup.add(flameMesh);

    // 藤編竹籃 (Wicker Basket)
    const basketGroup = new THREE.Group();
    basketGroup.position.y = -5.45;

    const basketBody = new THREE.Mesh(
      new THREE.CylinderGeometry(1.55, 1.32, 1.35, 16),
      this.mat('#d49b4b', { roughness: 0.82 })
    );
    basketBody.castShadow = true;
    basketGroup.add(basketBody);

    const basketRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.14, 10, 24),
      this.mat('#a87028', { roughness: 0.85 })
    );
    basketRim.rotation.x = Math.PI / 2;
    basketRim.position.y = 0.68;
    basketGroup.add(basketRim);

    // 吊籃內 5 位揮手福青夥伴（重現參考圖構圖：紅黃營服、胸前名牌、眼鏡、相機、比愛心與揮手）
    const youthConfigs = [
      { x: -0.82, y: 0.85, z: 0.45, shirt: '#f5dc6b', hair: '#d4a36a', waveLeft: true, hasCamera: true },
      { x: -0.32, y: 1.02, z: 0.15, shirt: '#c83e3b', hair: '#b8623e', waveLeft: true, waveRight: true },
      { x: 0.25, y: 1.15, z: -0.25, shirt: '#f5dc6b', hair: '#6b4936', waveRight: true },
      { x: 0.32, y: 0.82, z: 0.58, shirt: '#f5dc6b', hair: '#7d4e3d', heartPose: true },
      { x: 0.88, y: 0.96, z: 0.35, shirt: '#c83e3b', hair: '#2e2927', waveRight: true, glasses: true }
    ];

    youthConfigs.forEach((cfg) => {
      const fig = this.createToyYouthFigure(cfg);
      fig.position.set(cfg.x, cfg.y, cfg.z);
      basketGroup.add(fig);
    });

    balloonGroup.add(basketGroup);
    this.dynamicRoot.add(balloonGroup);
    bakeSubGroup(balloonGroup);
    this.animated.mainBalloon = balloonGroup;

    // 註冊主熱氣球點擊 Hitbox
    this.registerHitbox(this.hubData.id, 'hub', new THREE.Vector3(0, 6.6, 0), 5.2, 10.5);

    // 3. 伴飛迷你熱氣球（左 1 黃白格、右 2 紫白與綠白）
    const miniSpecs = [
      { x: -6.2, y: 10.0, z: 2.2, c1: '#f5c73b', c2: '#fffdf7', phase: 0 },
      { x: 6.4, y: 9.6, z: -2.0, c1: '#8b73b4', c2: '#fffdf7', phase: 1.8 },
      { x: 7.8, y: 11.2, z: -0.4, c1: '#82c356', c2: '#fffdf7', phase: 3.4 }
    ];

    miniSpecs.forEach((spec, idx) => {
      const mini = this.createMiniBalloon(spec.c1, spec.c2);
      mini.position.set(spec.x, spec.y, spec.z);
      mini.userData.baseY = spec.y;
      mini.userData.phase = spec.phase;
      this.dynamicRoot.add(mini);
      if (idx === 0) {
        this.registerTreasureHitbox('egg-01', 1.5, new THREE.Vector3(0, 0, 0), mini, false);
      }
      bakeSubGroup(mini);
      this.animated.miniBalloons.push(mini);
    });
  }

  /**
   * 建立吊籃內的玩具風福青夥伴
   */
  createToyYouthFigure(cfg) {
    const g = new THREE.Group();

    // 營服上身
    const torso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.26, 0.58, 10),
      this.mat(cfg.shirt)
    );
    torso.position.y = 0.2;
    g.add(torso);

    // 胸前白色名牌吊帶
    const badge = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.18, 0.04),
      this.mat('#ffffff')
    );
    badge.position.set(0, 0.18, 0.23);
    g.add(badge);

    // 頭部與頭髮
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 12, 10),
      this.mat('#ffe3c8')
    );
    head.position.y = 0.68;
    g.add(head);

    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.255, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
      this.mat(cfg.hair)
    );
    hair.position.y = 0.71;
    hair.rotation.x = -0.18;
    g.add(hair);

    // 圓框眼鏡（右方紅衫夥伴）
    if (cfg.glasses) {
      const glassMat = this.mat('#2a2522');
      const leftLens = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 6, 12), glassMat);
      leftLens.position.set(-0.08, 0.68, 0.22);
      const rightLens = leftLens.clone();
      rightLens.position.x = 0.08;
      g.add(leftLens, rightLens);
    }

    // 相機背帶（左方黃衫夥伴）
    if (cfg.hasCamera) {
      const cam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.12), this.mat('#2d2926'));
      cam.position.set(-0.12, 0.06, 0.26);
      g.add(cam);
    }

    // 揮舞手臂
    const armGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.45, 8);
    const skinMat = this.mat('#ffe3c8');
    if (cfg.waveLeft) {
      const leftArm = new THREE.Mesh(armGeo, skinMat);
      leftArm.position.set(-0.32, 0.55, 0.1);
      leftArm.rotation.z = 0.65;
      g.add(leftArm);
    }
    if (cfg.waveRight) {
      const rightArm = new THREE.Mesh(armGeo, skinMat);
      rightArm.position.set(0.32, 0.58, 0.1);
      rightArm.rotation.z = -0.68;
      g.add(rightArm);
    }
    if (cfg.heartPose) {
      const heart = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), this.mat('#f59e0b'));
      heart.position.set(0, 0.34, 0.28);
      g.add(heart);
    }

    return g;
  }

  /**
   * 建立伴飛迷你熱氣球
   */
  createMiniBalloon(colorA, colorB) {
    const g = new THREE.Group();
    const cols = 8;
    for (let c = 0; c < cols; c++) {
      const slice = new THREE.Mesh(
        new THREE.SphereGeometry(0.72, 4, 8, (c / cols) * Math.PI * 2, (Math.PI * 2) / cols),
        this.mat(c % 2 === 0 ? colorA : colorB)
      );
      slice.scale.set(1, 1.18, 1);
      g.add(slice);
    }
    const basket = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.3, 0.38),
      this.mat('#d49b4b')
    );
    basket.position.y = -1.15;
    g.add(basket);
    return g;
  }

  /**
   * 建構環繞中央廣場的「福青希望遊園小火車」
   */
  buildThemeParkTrain() {
    const train = new THREE.Group();

    // 蒸汽火車頭
    const locoBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 0.85), this.mat('#e26345'));
    locoBase.position.y = 0.42;
    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.9, 12), this.mat('#3b2a1e'));
    boiler.rotation.z = Math.PI / 2;
    boiler.position.set(0.2, 0.78, 0);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 0.8), this.mat('#f5c73b'));
    cab.position.set(-0.38, 0.85, 0);
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.45, 8), this.mat('#e26345'));
    chimney.position.set(0.45, 1.18, 0);
    train.add(locoBase, boiler, cab, chimney);

    // 後方兩節彩色車廂
    const car1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.62, 0.78), this.mat('#5aa4d6'));
    car1.position.set(-1.45, 0.52, 0);
    const car2 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.62, 0.78), this.mat('#95cd4f'));
    car2.position.set(-2.75, 0.52, 0);
    train.add(car1, car2);

    this.dynamicRoot.add(train);
    bakeSubGroup(train);
    this.animated.trainGroup = train;
  }

  /**
   * 建構 12 處可點擊尋寶微縮彩蛋信物
   */
  /**
   * 將隱藏彩蛋直接綁定於 3D 場景真實建築與道具本體（零額外飄浮遮擋物）
   */
  registerTreasureHitbox(treasureId, sizeOrRadius, localPos, parentGroup = this.dynamicRoot, isBox = false) {
    const geo = isBox
      ? new THREE.BoxGeometry(sizeOrRadius[0], sizeOrRadius[1], sizeOrRadius[2])
      : new THREE.SphereGeometry(sizeOrRadius, 10, 8);
    const mat = new THREE.MeshBasicMaterial({ visible: false });
    const hitbox = new THREE.Mesh(geo, mat);
    hitbox.position.copy(localPos);
    hitbox.userData = {
      interactive: true,
      type: 'treasure',
      targetId: treasureId
    };
    parentGroup.add(hitbox);
    this.interactiveHitboxes.push(hitbox);
    this.treasureMeshes.set(treasureId, hitbox);
    return hitbox;
  }

  /**
   * 彩蛋已全數自然融入既有物件本體，此處保留空鉤子以維持建構流程相容
   */
  buildTreasureMarkers() {}

  /**
   * 標記彩蛋為已收集的視覺狀態（維持本體造型清爽，不加蓋遮擋物）
   */
  markTreasureCollectedVisual(treasureId, collected = true) {
    if (!collected) return;
    this._pendingCollectedTreasures.add(treasureId);
    const hitbox = this.treasureMeshes.get(treasureId);
    if (hitbox) {
      hitbox.userData.collected = true;
    }
  }

  /**
   * 註冊園區或主廣場的透明點擊碰撞盒 (Hitbox)
   */
  registerHitbox(targetId, type, center, radius, height) {
    const geo = new THREE.CylinderGeometry(radius, radius, height, 12);
    const mat = new THREE.MeshBasicMaterial({ visible: false });
    const hitbox = new THREE.Mesh(geo, mat);
    hitbox.position.copy(center);
    hitbox.userData = { interactive: true, type, targetId };
    this.dynamicRoot.add(hitbox);
    this.interactiveHitboxes.push(hitbox);
  }

  /**
   * 建立 3D 空間投影 DOM 標籤 (使用合成器 translate3d 整數像素定位)
   */
  buildDomLabels() {
    if (!this.labelsLayer) return;
    this.labelsLayer.textContent = '';
    this.labelElements.clear();

    const allTargets = [
      {
        id: this.hubData.id,
        code: 'HUB',
        label: this.hubData.shortName,
        color: this.hubData.color,
        anchor: new THREE.Vector3(0, 12.2, 0)
      },
      ...this.zonesData.map((z) => ({
        id: z.id,
        code: z.code,
        label: z.shortName,
        color: z.color,
        anchor: new THREE.Vector3(
          z.position.x,
          z.id === 'zone-sky-veggie-portal' ? 6.8 : 4.8,
          z.position.z
        )
      }))
    ];

    allTargets.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'zone-label-pin';
      btn.dataset.targetId = item.id;
      btn.style.setProperty('--pin-color', item.color);
      btn.title = `${item.code} ${item.label}`;

      const pillSpan = document.createElement('span');
      pillSpan.className = 'zone-label-pill';

      const textSpan = document.createElement('span');
      textSpan.textContent = item.label;

      pillSpan.append(textSpan);
      btn.append(pillSpan);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.onSelectTarget(item.id, item.id === this.hubData.id ? 'hub' : 'zone');
      });

      this.labelsLayer.appendChild(btn);
      this.labelElements.set(item.id, { el: btn, pill: pillSpan, anchor: item.anchor, width: 0, height: 0, visible: true });
    });
    this._labelsDirty = true;
  }

  /**
   * 每幀同步 3D 標籤至螢幕座標 (確保先呼叫 camera.updateMatrixWorld() 並使用整數像素 translate3d)
   */
  updateDomLabels() {
    this.camera.updateMatrixWorld();
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (w <= 0 || h <= 0) return;

    const cp = this.camera.position;
    const cq = this.camera.quaternion;
    const camSig = `${cp.x.toFixed(4)}_${cp.y.toFixed(4)}_${cp.z.toFixed(4)}_${cq.x.toFixed(4)}_${cq.y.toFixed(4)}_${cq.z.toFixed(4)}_${cq.w.toFixed(4)}_${w}_${h}`;
    if (!this._labelsDirty && camSig === this._lastCamSig) return;
    this._lastCamSig = camSig;
    this._labelsDirty = false;

    if (this._lastLabelViewportW !== w) {
      this._lastLabelViewportW = w;
      this.labelElements.forEach((entry) => {
        entry.width = 0;
        entry.height = 0;
      });
    }

    const tempV = this._labelTempV;
    const camPos = this.camera.position;
    const candidates = [];

    this.labelElements.forEach((entry, id) => {
      const { el, anchor } = entry;
      tempV.copy(anchor);
      tempV.project(this.camera);

      if (tempV.z > 1) {
        if (entry.visible) {
          el.style.display = 'none';
          entry.visible = false;
        }
        return;
      }

      const x = Math.round((tempV.x * 0.5 + 0.5) * w);
      const y = Math.round((-tempV.y * 0.5 + 0.5) * h);

      if (x < -80 || x > w + 80 || y < -50 || y > h + 50) {
        if (entry.visible) {
          el.style.display = 'none';
          entry.visible = false;
        }
        return;
      }

      if (!entry.visible) {
        el.style.display = 'inline-flex';
        entry.visible = true;
      }

      candidates.push({
        id,
        entry,
        el,
        x,
        y,
        dist: anchor.distanceTo(camPos),
        isActive: el.classList.contains('is-active'),
        isFeatured: el.classList.contains('is-featured'),
        isDimmed: el.classList.contains('is-dimmed')
      });
    });

    if (candidates.length === 0) return;

    // 單批讀取未快取寬高之 DOM 尺寸，避免寫入與讀取交替造成排版重算
    let minDist = Infinity;
    let maxDist = -Infinity;
    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      if (c.entry.width === 0) {
        c.entry.width = (c.entry.pill || c.el).offsetWidth || 104;
        c.entry.height = (c.entry.pill || c.el).offsetHeight || 30;
      }
      if (c.dist < minDist) minDist = c.dist;
      if (c.dist > maxDist) maxDist = c.dist;
    }

    const distSpan = Math.max(8, maxDist - minDist);
    candidates.sort((a, b) => {
      if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
      if (a.isDimmed !== b.isDimmed) return a.isDimmed ? 1 : -1;
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      return a.dist - b.dist;
    });

    const placedBoxes = [];
    const gap = 6;
    const minY = w <= 960 ? 52 : 44;
    const maxY = Math.max(minY + 40, h - 26);

    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      const depthRatio = THREE.MathUtils.clamp((c.dist - minDist) / distSpan, 0, 1);
      let scale = 1.0 - depthRatio * 0.24;
      if (c.isActive) scale = Math.max(scale, 1.0);

      const boxW = c.entry.width * scale;
      const boxH = c.entry.height * scale;
      const halfW = boxW * 0.5;
      const halfH = boxH * 0.5;

      const baseX = THREE.MathUtils.clamp(c.x, 8 + halfW, Math.max(8 + halfW, w - 8 - halfW));
      const baseY = THREE.MathUtils.clamp(c.y, minY + halfH, Math.max(minY + halfH, maxY - halfH));

      let placedX = baseX;
      let placedY = baseY;
      const stepY = boxH + gap;
      const offsets = [
        [0, 0],
        [0, -stepY],
        [0, stepY],
        [0, -stepY * 2],
        [0, stepY * 2],
        [-22, -stepY],
        [22, -stepY],
        [-22, stepY],
        [22, stepY],
        [0, -stepY * 3],
        [0, stepY * 3]
      ];

      for (let j = 0; j < offsets.length; j++) {
        const tryX = THREE.MathUtils.clamp(baseX + offsets[j][0], 8 + halfW, Math.max(8 + halfW, w - 8 - halfW));
        const tryY = THREE.MathUtils.clamp(baseY + offsets[j][1], minY + halfH, Math.max(minY + halfH, maxY - halfH));
        let overlaps = false;
        for (let k = 0; k < placedBoxes.length; k++) {
          const b = placedBoxes[k];
          if (
            Math.abs(tryX - b.x) * 2 < boxW + b.w + gap &&
            Math.abs(tryY - b.y) * 2 < boxH + b.h + gap
          ) {
            overlaps = true;
            break;
          }
        }
        if (!overlaps) {
          placedX = tryX;
          placedY = tryY;
          break;
        }
      }

      placedBoxes.push({ x: placedX, y: placedY, w: boxW, h: boxH });
      const zIndex = c.isActive ? 28 : Math.max(8, 25 - i);
      c.el.style.zIndex = String(zIndex);
      c.el.style.transform = `translate3d(${Math.round(placedX)}px, ${Math.round(placedY)}px, 0) translate(-50%, -50%)`;
      if (c.entry.pill) {
        c.entry.pill.style.transform = `scale(${scale.toFixed(3)})`;
      }
    }
  }

  /**
   * 根據篩選結果高亮或淡化標籤
   * @param {Set<string>} visibleIds
   * @param {string} activeId
   * @param {string} featuredId
   */
  syncLabelStates(visibleIds, activeId, featuredId) {
    this.labelElements.forEach((entry, id) => {
      const { el } = entry;
      const isVisible = id === this.hubData.id || visibleIds.has(id);
      el.style.opacity = '';
      el.classList.toggle('is-dimmed', !isVisible);
      el.classList.toggle('is-active', id === activeId);
      el.classList.toggle('is-featured', id === featuredId);
    });
    this._labelsDirty = true;
  }

  /**
   * 平滑飛行相機至指定園區或主地標
   */
  flyToTarget(targetObj) {
    if (!targetObj) return;
    this.animated.followTrain = false;

    const endPos = new THREE.Vector3(
      targetObj.cameraOffset.x,
      targetObj.cameraOffset.y,
      targetObj.cameraOffset.z
    );
    const endLook = new THREE.Vector3(
      targetObj.lookAtOffset.x,
      targetObj.lookAtOffset.y,
      targetObj.lookAtOffset.z
    );

    if (this.prefersReducedMotion) {
      this.camera.position.copy(endPos);
      this.controls.target.copy(endLook);
      this.controls.update();
      return;
    }

    this.cameraFlight = {
      startPos: this.camera.position.clone(),
      endPos,
      startLook: this.controls.target.clone(),
      endLook,
      elapsed: 0,
      duration: 0.95
    };
  }

  /**
   * 重置回全島鳥瞰視角
   */
  resetOverview() {
    this.animated.followTrain = false;
    this.flyToTarget({
      cameraOffset: { x: 0, y: 21.5, z: 47 },
      lookAtOffset: { x: 0, y: 5.4, z: -1 }
    });
  }

  /**
   * 切換四時段光影（晨曦 dawn / 暖陽 day / 黃昏 dusk / 星光 night）
   */
  setTimeOfDay(mode) {
    this.timeMode = mode;
    const presets = {
      dawn: {
        bg: '#1c466d',
        fog: '#1c466d',
        deepSea: '#173d60',
        hemiSky: '#ffe4e1',
        hemiGround: '#d4a373',
        hemiInt: 0.95,
        sunColor: '#ffb482',
        sunInt: 1.35,
        sunPos: [32, 22, 18],
        nightGlow: 1.6
      },
      day: {
        bg: '#133a5c',
        fog: '#133a5c',
        deepSea: '#133a5c',
        hemiSky: '#fff9eb',
        hemiGround: '#d9a773',
        hemiInt: 1.08,
        sunColor: '#fff2d6',
        sunInt: 1.65,
        sunPos: [28, 42, 24],
        nightGlow: 0.8
      },
      dusk: {
        bg: '#1c3252',
        fog: '#1c3252',
        deepSea: '#182b47',
        hemiSky: '#ffd1a9',
        hemiGround: '#8c583a',
        hemiInt: 0.9,
        sunColor: '#ff7f50',
        sunInt: 1.25,
        sunPos: [-30, 18, 22],
        nightGlow: 4.2
      },
      night: {
        bg: '#081326',
        fog: '#081326',
        deepSea: '#09182e',
        hemiSky: '#5878c8',
        hemiGround: '#1a2335',
        hemiInt: 0.78,
        sunColor: '#93c5fd',
        sunInt: 0.66,
        sunPos: [-20, 35, -18],
        nightGlow: 6.5
      }
    };

    const p = presets[mode] || presets.night;
    this.scene.background.set(p.bg);
    this.scene.fog.color.set(p.fog);
    if (this.deepSeaMat && p.deepSea) {
      this.deepSeaMat.color.set(p.deepSea);
    }
    this.hemiLight.color.set(p.hemiSky);
    this.hemiLight.groundColor.set(p.hemiGround);
    this.hemiLight.intensity = p.hemiInt;
    this.sunLight.color.set(p.sunColor);
    this.sunLight.intensity = p.sunInt;
    this.sunLight.position.set(...p.sunPos);

    this.nightLights.forEach((l) => {
      l.intensity = p.nightGlow;
    });
    if (this.carnival) {
      this.carnival.setTimeOfDay(mode);
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => this.handleResize());

    // 分頁不可見時暫停時鐘避免大 dt 暴衝
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.clock.stop();
      } else {
        this.clock.start();
        this.clock.getDelta();
      }
    });

    this._canvasRect = this.canvas.getBoundingClientRect();

    this.canvas.addEventListener('pointerdown', (e) => {
      this._canvasRect = this.canvas.getBoundingClientRect();
      this.pointerDownPos.x = e.clientX;
      this.pointerDownPos.y = e.clientY;
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      this._pendingPointerClient = { x: e.clientX, y: e.clientY };
      if (this._pointerMoveRaf) return;
      this._pointerMoveRaf = requestAnimationFrame(() => {
        this._pointerMoveRaf = 0;
        const pt = this._pendingPointerClient;
        const rect = this._canvasRect || this.canvas.getBoundingClientRect();
        if (!pt || rect.width <= 0 || rect.height <= 0) return;
        this.pointerNDC.x = ((pt.x - rect.left) / rect.width) * 2 - 1;
        this.pointerNDC.y = -((pt.y - rect.top) / rect.height) * 2 + 1;
        this.raycaster.setFromCamera(this.pointerNDC, this.camera);
        const hits = this.raycaster.intersectObjects(this.interactiveHitboxes, false);
        this.canvas.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
      });
    });

    this.canvas.addEventListener('pointerup', (e) => {
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (dist > 6) return; // 拖曳旋轉不觸發點擊

      const rect = this._canvasRect || this.canvas.getBoundingClientRect();
      this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.pointerNDC, this.camera);
      const hits = this.raycaster.intersectObjects(this.interactiveHitboxes, false);
      if (hits.length > 0) {
        // 彩蛋點擊優先判定，避免被所屬園區大碰撞盒攔截
        const treasureHit = hits.find((h) => h.object.userData && h.object.userData.type === 'treasure');
        const hit = (treasureHit || hits[0]).object;
        const { type, targetId } = hit.userData;
        if (type === 'treasure') {
          this.onCollectTreasure(targetId);
        } else {
          this.onSelectTarget(targetId, type);
        }
      }
    });
  }

  handleResize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    const isMobileDevice =
      window.innerWidth <= 768 ||
      (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileDevice ? 1.5 : 2));
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this._canvasRect = this.canvas.getBoundingClientRect();
    this._labelsDirty = true;
  }

  startLoop() {
    const tick = () => {
      requestAnimationFrame(tick);
      if (document.hidden) return;

      const dt = Math.min(this.clock.getDelta(), 0.1);
      const elapsed = this.clock.getElapsedTime();

      // 1. 相機平滑飛行插值
      if (this.cameraFlight) {
        this.cameraFlight.elapsed += dt;
        const rawT = Math.min(this.cameraFlight.elapsed / this.cameraFlight.duration, 1);
        const ease = 1 - Math.pow(1 - rawT, 3);
        this.camera.position.lerpVectors(this.cameraFlight.startPos, this.cameraFlight.endPos, ease);
        this.controls.target.lerpVectors(this.cameraFlight.startLook, this.cameraFlight.endLook, ease);
        if (rawT >= 1) this.cameraFlight = null;
      }

      // 2. 動態物件更新（尊重 prefers-reduced-motion）
      if (!this.prefersReducedMotion) {
        if (this.animated.mainBalloon) {
          this.animated.mainBalloon.position.y = 7.6 + Math.sin(elapsed * 1.3) * 0.35;
          this.animated.mainBalloon.rotation.y = Math.sin(elapsed * 0.4) * 0.12;
        }

        this.animated.miniBalloons.forEach((mb) => {
          mb.position.y = mb.userData.baseY + Math.sin(elapsed * 1.6 + mb.userData.phase) * 0.42;
        });

        if (!this.carnival && this.animated.ferrisWheel) {
          this.animated.ferrisWheel.rotation.z = elapsed * 0.32;
        }

        if (this.animated.weatherVane) {
          this.animated.weatherVane.rotation.y = elapsed * 0.85;
        }

        if (this.animated.yachts && this.animated.yachts.length > 0) {
          this.animated.yachts.forEach((yacht) => {
            const p = yacht.userData.phase || 0;
            yacht.position.y = yacht.userData.baseY + Math.sin(elapsed * 2.1 + p) * 0.08;
            yacht.rotation.z = Math.sin(elapsed * 1.7 + p) * 0.06;
            yacht.rotation.x = Math.cos(elapsed * 1.4 + p) * 0.04;
          });
        }

        if (this.animated.miniSkyIsland) {
          this.animated.miniSkyIsland.position.y =
            this.animated.miniSkyIsland.userData.baseY + Math.sin(elapsed * 1.45) * 0.28;
          this.animated.miniSkyIsland.rotation.y = Math.sin(elapsed * 0.35) * 0.14;
        }

        if (this.animated.trainGroup) {
          this.animated.trainAngle += dt * 0.28;
          const r = 11.2;
          const tx = Math.cos(this.animated.trainAngle) * r;
          const tz = Math.sin(this.animated.trainAngle) * r;
          this.animated.trainGroup.position.set(tx, 0.08, tz);
          this.animated.trainGroup.rotation.y = -this.animated.trainAngle - Math.PI / 2;

          if (this.animated.followTrain && !this.cameraFlight) {
            const camAngle = this.animated.trainAngle - 0.48;
            this._tmpTrainCamPos.set(Math.cos(camAngle) * 18.5, 6.8, Math.sin(camAngle) * 18.5);
            this._tmpTrainLookAt.set(tx, 1.4, tz);
            this.camera.position.lerp(this._tmpTrainCamPos, 0.08);
            this.controls.target.lerp(this._tmpTrainLookAt, 0.12);
          }
        }
      }

      if (this.npcs) {
        this.npcs.update(dt, this.prefersReducedMotion);
      }
      if (this.carnival) {
        this.carnival.update(dt, elapsed, this.prefersReducedMotion);
      }

      this.controls.update();
      this.updateDomLabels();
      this.renderer.render(this.scene, this.camera);
    };

    requestAnimationFrame(tick);
  }
}

  window.bakeStaticGroup = bakeStaticGroup;
  window.bakeSubGroup = bakeSubGroup;
  window.BwyIsland3DEngine = BwyIsland3DEngine;
};
