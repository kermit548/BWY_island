/**
 * 清大福青社「在福青社可以學什麼？」3D 園區漫步 NPC 模組
 * (island-npc.js)
 *
 * 配置 15 位隨機移動的校園同學 + 5 位具備高辨識度的講師
 */

window.__initBwyNpcModule = function (THREE) {
  'use strict';

  class BwyParkNpcSystem {
    constructor(engine) {
      this.engine = engine;
      this.dynamicRoot = engine.dynamicRoot;
      this.npcWalkers = [];
      this.npcGeoPool = null;
      this.npcMatPool = null;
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

      const shirtPalette = [
        0xe06a5f, 0xf2b857, 0x56a3a6, 0x7cb518,
        0x6c8dfa, 0xd972ff, 0xf78c6b, 0x3b8ea5,
        0xec4899, 0x14b8a6, 0xa855f7, 0xf59e0b
      ];
      const coatPalette = [
        0x152844,
        0x6a1b29,
        0x283618,
        0x3c1642,
        0x1f3a3d
      ];
      const hairPalette = [0x231b16, 0x3d281d, 0x1a1a1a, 0x4d3423];

      this.npcMatPool = {
        skin: new THREE.MeshStandardMaterial({ color: 0xf4ccb0, roughness: 0.74 }),
        pantsStudent: new THREE.MeshStandardMaterial({ color: 0x303c52, roughness: 0.85 }),
        pantsInstructor: new THREE.MeshStandardMaterial({ color: 0x1c212b, roughness: 0.85 }),
        glasses: new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.25, metalness: 0.65 }),
        folder: new THREE.MeshStandardMaterial({ color: 0xf6c945, roughness: 0.55 }),
        shadow: new THREE.MeshBasicMaterial({ color: 0x0b1710, transparent: true, opacity: 0.24, depthWrite: false }),
        shirts: shirtPalette.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.74 })),
        coats: coatPalette.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.74 })),
        hairs: hairPalette.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.74 }))
      };
    }

    createCampusAvatar(isInstructor, colorIndex) {
      this.initNpcPools();
      const G = this.npcGeoPool;
      const M = this.npcMatPool;

      const root = new THREE.Group();
      root.scale.setScalar(isInstructor ? 1.12 : 0.96);

      const shadow = new THREE.Mesh(G.shadow, M.shadow);
      shadow.position.y = 0.015;
      root.add(shadow);

      const body = new THREE.Group();
      root.add(body);

      const pantsMat = isInstructor ? M.pantsInstructor : M.pantsStudent;
      const legL = new THREE.Mesh(G.leg, pantsMat);
      legL.position.set(-0.075, 0.42, 0);
      legL.userData.noBake = true;
      const legR = new THREE.Mesh(G.leg, pantsMat);
      legR.position.set(0.075, 0.42, 0);
      legR.userData.noBake = true;
      body.add(legL, legR);

      const topMat = isInstructor
        ? M.coats[colorIndex % M.coats.length]
        : M.shirts[colorIndex % M.shirts.length];
      const torso = new THREE.Mesh(isInstructor ? G.torsoInstructor : G.torsoStudent, topMat);
      torso.position.y = isInstructor ? 0.63 : 0.65;
      body.add(torso);

      const armL = new THREE.Mesh(G.arm, topMat);
      armL.position.set(-0.205, 0.84, 0);
      armL.userData.noBake = true;
      const armR = new THREE.Mesh(G.arm, topMat);
      armR.position.set(0.205, 0.84, 0);
      armR.userData.noBake = true;
      body.add(armL, armR);

      const head = new THREE.Mesh(G.head, M.skin);
      head.position.y = 1.02;
      body.add(head);

      const hair = new THREE.Mesh(G.hairCap, M.hairs[colorIndex % M.hairs.length]);
      hair.position.y = 1.03;
      hair.rotation.x = -0.14;
      body.add(hair);

      if (isInstructor) {
        const glasses = new THREE.Mesh(G.glassesBridge, M.glasses);
        glasses.position.set(0, 1.02, 0.125);
        body.add(glasses);

        const folder = new THREE.Mesh(G.folder, M.folder);
        folder.position.set(0.05, -0.28, 0.06);
        folder.rotation.x = 0.25;
        armR.add(folder);
      }

      if (typeof window.bakeSubGroup === 'function') {
        window.bakeSubGroup(body);
      }

      return { root, body, legL, legR, armL, armR, isInstructor };
    }

    build() {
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

      const spawnWalker = (pts, isInstructor, idx) => {
        const avatar = this.createCampusAvatar(isInstructor, idx);
        const waypoints = pts.map((p) => new THREE.Vector3(p[0], 0, p[1]));
        const startIdx = idx % waypoints.length;
        const nextIdx = (startIdx + 1) % waypoints.length;
        const p0 = waypoints[startIdx];
        const y0 = this.getIslandSurfaceY(p0.x, p0.z);
        avatar.root.position.set(p0.x, y0, p0.z);
        this.dynamicRoot.add(avatar.root);

        this.npcWalkers.push({
          avatar,
          isInstructor,
          waypoints,
          currIdx: startIdx,
          nextIdx,
          progress: (idx * 0.27) % 0.85,
          speed: isInstructor ? 1.05 + (idx % 3) * 0.1 : 1.28 + (idx % 5) * 0.12,
          phase: idx * 1.47,
          pauseTimer: 0,
          currentAngle: 0
        });
      };

      studentCircuits.forEach((circuit, i) => spawnWalker(circuit, false, i));
      instructorCircuits.forEach((circuit, i) => spawnWalker(circuit, true, i));

      window.__DYNAMIC_NPC_SYSTEM__ = {
        getStats: () => ({
          totalNPCs: this.npcWalkers.length,
          students: this.npcWalkers.filter((w) => !w.isInstructor).length,
          instructors: this.npcWalkers.filter((w) => w.isInstructor).length
        }),
        walkers: this.npcWalkers
      };
    }

    update(dt, reducedMotion = false) {
      if (reducedMotion || !this.npcWalkers.length) return;
      const stepDt = Math.min(dt, 0.1);

      for (let i = 0; i < this.npcWalkers.length; i++) {
        const w = this.npcWalkers[i];
        const { avatar, waypoints } = w;

        if (w.pauseTimer > 0) {
          w.pauseTimer -= stepDt;
          w.phase += stepDt * 2.2;
          avatar.legL.rotation.x *= 0.84;
          avatar.legR.rotation.x *= 0.84;
          avatar.armL.rotation.x *= 0.84;
          avatar.armR.rotation.x = w.isInstructor ? -0.35 : avatar.armR.rotation.x * 0.84;
          avatar.body.position.y = Math.sin(w.phase) * 0.01;
          continue;
        }

        const pA = waypoints[w.currIdx];
        const pB = waypoints[w.nextIdx];
        const dx = pB.x - pA.x;
        const dz = pB.z - pA.z;
        const segDist = Math.max(0.05, Math.hypot(dx, dz));

        w.progress += (w.speed * stepDt) / segDist;
        if (w.progress >= 1) {
          w.currIdx = w.nextIdx;
          w.nextIdx = (w.nextIdx + 1) % waypoints.length;
          w.progress = 0;
          if ((w.currIdx + i) % 3 === 0) {
            w.pauseTimer = 0.45 + (i % 4) * 0.22;
          }
        }

        const curA = waypoints[w.currIdx];
        const curB = waypoints[w.nextIdx];
        const x = curA.x + (curB.x - curA.x) * w.progress;
        const z = curA.z + (curB.z - curA.z) * w.progress;
        const y = this.getIslandSurfaceY(x, z);
        avatar.root.position.set(x, y, z);

        const targetAngle = Math.atan2(curB.x - curA.x, curB.z - curA.z);
        let diff = targetAngle - w.currentAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        w.currentAngle += diff * Math.min(1, stepDt * 9);
        avatar.root.rotation.y = w.currentAngle;

        w.phase += stepDt * w.speed * 5.8;
        const swing = Math.sin(w.phase) * 0.52;
        avatar.legL.rotation.x = swing;
        avatar.legR.rotation.x = -swing;
        avatar.armL.rotation.x = -swing * 0.72;
        avatar.armR.rotation.x = w.isInstructor ? -0.36 + swing * 0.14 : swing * 0.72;
        avatar.body.position.y = Math.abs(Math.cos(w.phase)) * 0.032;
      }
    }
  }

  window.BwyParkNpcSystem = BwyParkNpcSystem;
};
