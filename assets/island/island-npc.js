window.__initBwyNpcModule = function (THREE) {
  'use strict';

  class BwyParkNpcSystem {
    constructor(engine) {
      this.engine = engine;
      this.dynamicRoot = engine.dynamicRoot;
      this.npcWalkers = [];
      this.npcGeoPool = null;
      this.npcMatPool = null;
      this.instancedMeshes = null;
      this._mRoot = new THREE.Matrix4();
      this._mBody = new THREE.Matrix4();
      this._mPart = new THREE.Matrix4();
      this._mArmR = new THREE.Matrix4();
      this._mTmp = new THREE.Matrix4();
      this._mTrans = new THREE.Matrix4();
      this._mRotX = new THREE.Matrix4();
      this._vPos = new THREE.Vector3();
      this._vScale = new THREE.Vector3();
      this._qRot = new THREE.Quaternion();
      this._yAxis = new THREE.Vector3(0, 1, 0);
      this._color = new THREE.Color();

      this._mShadowLocal = new THREE.Matrix4().makeTranslation(0, 0.015, 0);
      this._mTorsoStudentLocal = new THREE.Matrix4().makeTranslation(0, 0.65, 0);
      this._mTorsoInstructorLocal = new THREE.Matrix4().makeTranslation(0, 0.63, 0);
      this._mHeadLocal = new THREE.Matrix4().makeTranslation(0, 1.02, 0);
      this._mHairLocal = new THREE.Matrix4()
        .makeTranslation(0, 1.03, 0)
        .multiply(new THREE.Matrix4().makeRotationX(-0.14));
      this._mGlassesLocal = new THREE.Matrix4().makeTranslation(0, 1.02, 0.125);
      this._mFolderLocal = new THREE.Matrix4()
        .makeTranslation(0.05, -0.28, 0.06)
        .multiply(new THREE.Matrix4().makeRotationX(0.25));
    }

    getIslandSurfaceY(x, z) {
      const r = Math.hypot(x, z);
      if (r < 7.25) return 0.225;
      const zones = this.engine.zonesData || [];
      for (let i = 0; i < zones.length; i++) {
        const zp = zones[i].position;
        if (zp && zp.z < 20.5 && Math.hypot(x - zp.x, z - zp.z) < 4.65) {
          return 0.245;
        }
      }
      return 0.13;
    }

    initNpcPools() {
      if (this.npcGeoPool) return;
      const legGeo = new THREE.CylinderGeometry(0.06, 0.055, 0.42, 8);
      legGeo.translate(0, -0.21, 0);
      const armGeo = new THREE.CylinderGeometry(0.048, 0.044, 0.36, 8);
      armGeo.translate(0, -0.18, 0);
      const shadowGeo = new THREE.CircleGeometry(0.28, 16);
      shadowGeo.rotateX(-Math.PI / 2);

      this.npcGeoPool = {
        leg: legGeo,
        arm: armGeo,
        torsoStudent: new THREE.CylinderGeometry(0.14, 0.165, 0.46, 12),
        torsoInstructor: new THREE.CylinderGeometry(0.155, 0.215, 0.54, 12),
        head: new THREE.SphereGeometry(0.135, 12, 10),
        hairCap: new THREE.SphereGeometry(0.142, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
        glassesBridge: new THREE.BoxGeometry(0.18, 0.03, 0.04),
        folder: new THREE.BoxGeometry(0.04, 0.22, 0.17),
        shadow: shadowGeo
      };

      this.npcPalettes = {
        shirt: [
          0xe06a5f, 0xf2b857, 0x56a3a6, 0x7cb518,
          0x6c8dfa, 0xd972ff, 0xf78c6b, 0x3b8ea5,
          0xec4899, 0x14b8a6, 0xa855f7, 0xf59e0b
        ],
        coat: [
          0x152844,
          0x6a1b29,
          0x283618,
          0x3c1642,
          0x1f3a3d
        ],
        hair: [0x231b16, 0x3d281d, 0x1a1a1a, 0x4d3423],
        pantsStudent: 0x303c52,
        pantsInstructor: 0x1c212b
      };

      this.npcMatPool = {
        limbBase: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }),
        topBase: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.74 }),
        hairBase: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.74 }),
        skin: new THREE.MeshStandardMaterial({ color: 0xf4ccb0, roughness: 0.74 }),
        glasses: new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.25, metalness: 0.65 }),
        folder: new THREE.MeshStandardMaterial({ color: 0xf6c945, roughness: 0.55 }),
        shadow: new THREE.MeshBasicMaterial({
          color: 0x0b1710,
          transparent: true,
          opacity: 0.24,
          depthWrite: false,
          depthTest: true,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1
        })
      };
    }

    _makeInstanced(geo, mat, count, renderOrder = 0) {
      const mesh = new THREE.InstancedMesh(geo, mat, count);
      mesh.frustumCulled = false;
      mesh.userData.noBake = true;
      if (renderOrder) mesh.renderOrder = renderOrder;
      return mesh;
    }

    _setLimbMatrix(target, lx, ly, rotX) {
      this._mTrans.makeTranslation(lx, ly, 0);
      this._mRotX.makeRotationX(rotX);
      this._mTmp.multiplyMatrices(this._mTrans, this._mRotX);
      target.multiplyMatrices(this._mBody, this._mTmp);
    }

    _updateWalkerMatrices(w) {
      const m = this.instancedMeshes;
      const idx = w.index;
      const rIdx = w.roleIndex;
      const s = w.scale;

      this._vPos.set(w.x, w.y, w.z);
      this._qRot.setFromAxisAngle(this._yAxis, w.currentAngle);
      this._vScale.set(s, s, s);
      this._mRoot.compose(this._vPos, this._qRot, this._vScale);

      this._mPart.multiplyMatrices(this._mRoot, this._mShadowLocal);
      m.shadow.setMatrixAt(idx, this._mPart);

      this._mTrans.makeTranslation(0, w.bobY, 0);
      this._mBody.multiplyMatrices(this._mRoot, this._mTrans);

      if (w.isInstructor) {
        this._mPart.multiplyMatrices(this._mBody, this._mTorsoInstructorLocal);
        m.torsoInstructor.setMatrixAt(rIdx, this._mPart);
        this._mPart.multiplyMatrices(this._mBody, this._mGlassesLocal);
        m.glasses.setMatrixAt(rIdx, this._mPart);
      } else {
        this._mPart.multiplyMatrices(this._mBody, this._mTorsoStudentLocal);
        m.torsoStudent.setMatrixAt(rIdx, this._mPart);
      }

      this._mPart.multiplyMatrices(this._mBody, this._mHeadLocal);
      m.head.setMatrixAt(idx, this._mPart);

      this._mPart.multiplyMatrices(this._mBody, this._mHairLocal);
      m.hair.setMatrixAt(idx, this._mPart);

      this._setLimbMatrix(this._mPart, -0.075, 0.42, w.legLRotX);
      m.legL.setMatrixAt(idx, this._mPart);

      this._setLimbMatrix(this._mPart, 0.075, 0.42, w.legRRotX);
      m.legR.setMatrixAt(idx, this._mPart);

      this._setLimbMatrix(this._mPart, -0.205, 0.84, w.armLRotX);
      m.armL.setMatrixAt(idx, this._mPart);

      this._setLimbMatrix(this._mArmR, 0.205, 0.84, w.armRRotX);
      m.armR.setMatrixAt(idx, this._mArmR);

      if (w.isInstructor) {
        this._mPart.multiplyMatrices(this._mArmR, this._mFolderLocal);
        m.folder.setMatrixAt(rIdx, this._mPart);
      }
    }

    _syncAllInstances() {
      if (!this.instancedMeshes) return;
      for (let i = 0; i < this.npcWalkers.length; i++) {
        this._updateWalkerMatrices(this.npcWalkers[i]);
      }
      const list = this.instancedList;
      for (let i = 0; i < list.length; i++) {
        list[i].instanceMatrix.needsUpdate = true;
      }
    }

    build() {
      this.initNpcPools();
      const G = this.npcGeoPool;
      const M = this.npcMatPool;
      const P = this.npcPalettes;

      const studentCircuits = [
        [[0.0, 4.4], [3.6, 3.4], [4.6, 0.0], [3.2, -3.5], [0.0, -4.6], [-3.5, -3.2], [-4.6, 0.2], [-3.2, 3.6]],
        [[4.8, 1.4], [2.4, 4.7], [-2.1, 4.8], [-4.9, 1.6], [-4.2, -2.8], [-0.8, -5.0], [3.4, -3.8]],
        [[-2.4, 3.2], [2.5, 3.2], [3.8, -0.6], [1.6, -3.8], [-2.2, -3.6], [-3.9, -0.4]],
        [[1.5, -4.4], [-3.2, -3.4], [-4.8, 0.8], [-2.0, 4.4], [2.8, 4.1], [4.7, -0.5]],
        [[0.0, 8.6], [6.2, 6.2], [8.8, 0.0], [6.2, -6.2], [0.0, -8.6], [-6.2, -6.2], [-8.8, 0.0], [-6.2, 6.2]],
        [[8.2, 3.5], [3.5, 8.2], [-3.5, 8.2], [-8.2, 3.5], [-8.2, -3.5], [-3.5, -8.2], [3.5, -8.2], [8.2, -3.5]],
        [[-6.8, 6.0], [0.0, 9.4], [6.8, 6.0], [9.4, -1.0], [5.8, -7.4], [-5.8, -7.4], [-9.4, -1.0]],
        [[5.4, 7.6], [9.2, 2.2], [7.8, -5.2], [1.4, -9.2], [-6.6, -6.6], [-9.2, 1.2], [-4.6, 8.0]],
        [[-1.8, 9.2], [-7.8, 5.2], [-9.0, -2.6], [-4.2, -8.4], [4.2, -8.4], [9.0, -2.6], [7.8, 5.2]],
        [[0.0, 13.4], [9.8, 9.2], [13.6, -0.8], [8.8, -10.8], [0.0, -13.4], [-8.8, -10.8], [-13.6, -0.8], [-9.8, 9.2]],
        [[10.6, 8.2], [14.0, -1.2], [9.4, -11.2], [-1.2, -13.8], [-9.6, -11.0], [-14.0, -1.0], [-10.4, 8.2], [0.0, 13.8]],
        [[-1.8, 14.4], [3.2, 14.2], [9.6, 9.4], [4.2, 6.2], [-4.2, 6.2], [-9.6, 9.4]],
        [[10.8, 7.2], [13.8, -1.0], [8.6, -6.5], [5.2, 3.8]],
        [[8.2, -11.2], [0.0, -13.8], [-8.2, -11.2], [-4.4, -6.4], [4.4, -6.4]],
        [[-13.6, -1.2], [-10.4, 7.8], [-5.5, 4.8], [-6.2, -4.6]]
      ];

      const instructorCircuits = [
        [[0.0, 5.2], [0.0, 13.8], [5.8, 12.2], [10.8, 8.4], [5.2, 4.5]],
        [[10.6, 7.8], [13.8, -1.0], [9.2, -11.2], [4.8, -5.8], [6.2, 2.5]],
        [[8.4, -11.2], [0.0, -13.8], [-8.4, -11.2], [-4.2, -5.6], [4.2, -5.6]],
        [[-8.8, -11.0], [-13.8, -1.0], [-10.6, 7.8], [-5.8, 2.4], [-4.8, -5.6]],
        [[-10.4, 8.2], [-4.8, 12.6], [0.0, 13.8], [0.0, 5.6], [-5.2, 4.4]]
      ];

      const studentCount = studentCircuits.length;
      const instructorCount = instructorCircuits.length;
      const totalCount = studentCount + instructorCount;

      this.instancedMeshes = {
        shadow: this._makeInstanced(G.shadow, M.shadow, totalCount, 1),
        legL: this._makeInstanced(G.leg, M.limbBase, totalCount),
        legR: this._makeInstanced(G.leg, M.limbBase, totalCount),
        armL: this._makeInstanced(G.arm, M.topBase, totalCount),
        armR: this._makeInstanced(G.arm, M.topBase, totalCount),
        head: this._makeInstanced(G.head, M.skin, totalCount),
        hair: this._makeInstanced(G.hairCap, M.hairBase, totalCount),
        torsoStudent: this._makeInstanced(G.torsoStudent, M.topBase, studentCount),
        torsoInstructor: this._makeInstanced(G.torsoInstructor, M.topBase, instructorCount),
        glasses: this._makeInstanced(G.glassesBridge, M.glasses, instructorCount),
        folder: this._makeInstanced(G.folder, M.folder, instructorCount)
      };

      this.instancedList = Object.values(this.instancedMeshes);
      this.dynamicRoot.add(...this.instancedList);

      const m = this.instancedMeshes;
      const spawnWalker = (pts, isInstructor, roleIdx, globalIdx) => {
        const waypoints = pts.map((p) => new THREE.Vector3(p[0], 0, p[1]));
        const startIdx = roleIdx % waypoints.length;
        const nextIdx = (startIdx + 1) % waypoints.length;
        const p0 = waypoints[startIdx];
        const p1 = waypoints[nextIdx];
        const progress = (roleIdx * 0.27) % 0.85;
        const x = p0.x + (p1.x - p0.x) * progress;
        const z = p0.z + (p1.z - p0.z) * progress;
        const y = this.getIslandSurfaceY(x, z);
        const angle = Math.atan2(p1.x - p0.x, p1.z - p0.z);

        const pantsHex = isInstructor ? P.pantsInstructor : P.pantsStudent;
        const topHex = isInstructor
          ? P.coat[roleIdx % P.coat.length]
          : P.shirt[roleIdx % P.shirt.length];
        const hairHex = P.hair[roleIdx % P.hair.length];

        this._color.setHex(pantsHex);
        m.legL.setColorAt(globalIdx, this._color);
        m.legR.setColorAt(globalIdx, this._color);

        this._color.setHex(topHex);
        m.armL.setColorAt(globalIdx, this._color);
        m.armR.setColorAt(globalIdx, this._color);
        if (isInstructor) {
          m.torsoInstructor.setColorAt(roleIdx, this._color);
        } else {
          m.torsoStudent.setColorAt(roleIdx, this._color);
        }

        this._color.setHex(hairHex);
        m.hair.setColorAt(globalIdx, this._color);

        this.npcWalkers.push({
          index: globalIdx,
          roleIndex: roleIdx,
          isInstructor,
          scale: isInstructor ? 1.12 : 0.96,
          waypoints,
          currIdx: startIdx,
          nextIdx,
          progress,
          speed: isInstructor ? 1.05 + (roleIdx % 3) * 0.1 : 1.28 + (roleIdx % 5) * 0.12,
          phase: roleIdx * 1.47,
          pauseTimer: 0,
          currentAngle: angle,
          x,
          y,
          z,
          bobY: 0,
          legLRotX: 0,
          legRRotX: 0,
          armLRotX: 0,
          armRRotX: isInstructor ? -0.35 : 0
        });
      };

      studentCircuits.forEach((circuit, i) => spawnWalker(circuit, false, i, i));
      instructorCircuits.forEach((circuit, i) => spawnWalker(circuit, true, i, studentCount + i));

      [m.legL, m.legR, m.armL, m.armR, m.hair, m.torsoStudent, m.torsoInstructor].forEach((mesh) => {
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      });

      this._syncAllInstances();

      window.__DYNAMIC_NPC_SYSTEM__ = {
        getStats: () => ({
          totalNPCs: this.npcWalkers.length,
          students: this.npcWalkers.filter((w) => !w.isInstructor).length,
          instructors: this.npcWalkers.filter((w) => w.isInstructor).length,
          meshCount: this.instancedList.length
        }),
        walkers: this.npcWalkers
      };
    }

    update(dt, reducedMotion = false) {
      if (reducedMotion || !this.npcWalkers.length) return;
      const stepDt = Math.min(dt, 0.1);

      for (let i = 0; i < this.npcWalkers.length; i++) {
        const w = this.npcWalkers[i];
        const waypoints = w.waypoints;

        if (w.pauseTimer > 0) {
          w.pauseTimer -= stepDt;
          w.phase += stepDt * 2.2;
          w.legLRotX *= 0.84;
          w.legRRotX *= 0.84;
          w.armLRotX *= 0.84;
          w.armRRotX = w.isInstructor ? -0.35 : w.armRRotX * 0.84;
          w.bobY = Math.sin(w.phase) * 0.01;
          this._updateWalkerMatrices(w);
          continue;
        }

        const pA = waypoints[w.currIdx];
        const pB = waypoints[w.nextIdx];
        const segDist = Math.max(0.05, Math.hypot(pB.x - pA.x, pB.z - pA.z));

        w.progress += (w.speed * stepDt) / segDist;
        if (w.progress >= 1) {
          w.currIdx = w.nextIdx;
          w.nextIdx = (w.nextIdx + 1) % waypoints.length;
          w.progress = 0;
          if ((w.currIdx + w.roleIndex) % 3 === 0) {
            w.pauseTimer = 0.45 + (w.roleIndex % 4) * 0.22;
          }
        }

        const curA = waypoints[w.currIdx];
        const curB = waypoints[w.nextIdx];
        w.x = curA.x + (curB.x - curA.x) * w.progress;
        w.z = curA.z + (curB.z - curA.z) * w.progress;
        w.y = this.getIslandSurfaceY(w.x, w.z);

        const targetAngle = Math.atan2(curB.x - curA.x, curB.z - curA.z);
        let diff = targetAngle - w.currentAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        w.currentAngle += diff * Math.min(1, stepDt * 9);

        w.phase += stepDt * w.speed * 5.8;
        const swing = Math.sin(w.phase) * 0.52;
        w.legLRotX = swing;
        w.legRRotX = -swing;
        w.armLRotX = -swing * 0.72;
        w.armRRotX = w.isInstructor ? -0.36 + swing * 0.14 : swing * 0.72;
        w.bobY = Math.abs(Math.cos(w.phase)) * 0.032;

        this._updateWalkerMatrices(w);
      }

      const list = this.instancedList;
      for (let i = 0; i < list.length; i++) {
        list[i].instanceMatrix.needsUpdate = true;
      }
    }
  }

  window.BwyParkNpcSystem = BwyParkNpcSystem;
};
