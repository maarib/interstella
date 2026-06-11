// bodies.js — Mesh management for simulation bodies.
// Phase 1: individual SphereGeometry meshes.
// Phase 2 note: switch to InstancedMesh when body count exceeds ~50.

import * as THREE from 'three';

const sphereCache = new Map();

function getSphereMesh(radius) {
  // Reuse geometry for same radius to save GPU memory
  const key = radius.toFixed(4);
  if (!sphereCache.has(key)) {
    sphereCache.set(key, new THREE.SphereGeometry(radius, 32, 24));
  }
  return sphereCache.get(key);
}

export class BodyRenderer {
  constructor(scene) {
    this.scene   = scene;
    this.meshMap = new Map(); // uid → THREE.Mesh
  }

  add(body) {
    const geo  = getSphereMesh(body.radius);
    const mat  = new THREE.MeshStandardMaterial({
      color:             body.color,
      emissive:          body.emissive,
      emissiveIntensity: body.emissiveIntensity,
      roughness:         body.emissiveIntensity > 0 ? 1.0 : 0.75,
      metalness:         0.0,
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(body.position);
    mesh.userData.bodyUid = body.uid;
    this.scene.add(mesh);
    this.meshMap.set(body.uid, mesh);
    return mesh;
  }

  remove(uid) {
    const mesh = this.meshMap.get(uid);
    if (mesh) {
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
      this.meshMap.delete(uid);
    }
  }

  update(bodies) {
    for (const body of bodies) {
      const mesh = this.meshMap.get(body.uid);
      if (mesh) mesh.position.copy(body.position);
    }
  }

  clear() {
    for (const uid of this.meshMap.keys()) this.remove(uid);
  }

  // Returns the body uid for a raycaster hit, or null.
  hitTest(raycaster) {
    const meshes = [...this.meshMap.values()];
    const hits   = raycaster.intersectObjects(meshes, false);
    if (!hits.length) return null;
    return hits[0].object.userData.bodyUid ?? null;
  }
}
