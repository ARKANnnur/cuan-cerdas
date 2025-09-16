<script setup lang="ts">
import { TresCanvas } from '@tresjs/core';
import { OrbitControls } from '@tresjs/cientos';
import { useGLTF } from '@tresjs/cientos';
import { MathUtils, Box3, Vector3, Mesh } from 'three';
import { gsap } from 'gsap';
import { onMounted, ref, shallowRef } from 'vue';
import { SkeletonUtils } from 'three/examples/jsm/Addons.js';
import * as THREE from 'three';

const coin = ref();
const { scene } = await useGLTF('/models/coin.glb', { draco: true });

// Setup model positioning
const box = new Box3().setFromObject(scene);
const center = new Vector3();
box.getCenter(center);

// Geser model ke tengah (biar pivotnya di tengah)
scene.position.sub(center);
scene.updateMatrixWorld(true);

// Target values untuk animasi
const coinTargets = {
  main: {
    position: { x: 3.5, y: 1, z: 0 },
    rotation: { x: MathUtils.degToRad(-15), y: MathUtils.degToRad(100), z: 0 },
    scale: { x: 4.5, y: 4.5, z: 4.5 },
  },
  coin1: {
    position: { x: -2, y: 3, z: 0 },
    rotation: { x: MathUtils.degToRad(-15), y: MathUtils.degToRad(-105), z: 0 },
    scale: { x: 1, y: 1, z: 1 },
  },
  coin2: {
    position: { x: 10, y: 3, z: 0 },
    rotation: { x: MathUtils.degToRad(-15), y: MathUtils.degToRad(100), z: 0 },
    scale: { x: 1, y: 1, z: 1 },
  },
  coin3: {
    position: { x: -2, y: -3, z: -1 },
    rotation: { x: MathUtils.degToRad(-15), y: MathUtils.degToRad(-105), z: 0 },
    scale: { x: 1, y: 1, z: 1 },
  },
  coin4: {
    position: { x: 10, y: -2, z: -2 },
    rotation: { x: MathUtils.degToRad(-15), y: MathUtils.degToRad(100), z: 0 },
    scale: { x: 1, y: 1, z: 1 },
  },
};

// Setup initial state dan collect mesh children
const meshChildren: Mesh[] = [];
// bikin clone coin
const coin1 = shallowRef(SkeletonUtils.clone(scene));
const coin2 = shallowRef(SkeletonUtils.clone(scene));
const coin3 = shallowRef(SkeletonUtils.clone(scene));
const coin4 = shallowRef(SkeletonUtils.clone(scene));

scene.traverse((child) => {
  if (child instanceof Mesh) {
    // Set initial state (semua dari 0)
    child.material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FFD700'), // warna emas
      metalness: 0.8, // full metal
      roughness: 0.3, // sedikit kasar biar gak kayak kaca
      reflectivity: 0.8, // reflektif banget
      clearcoat: 0.2, // efek glossy
      clearcoatRoughness: 0.5, // halus
    });
    child.position.set(0, 0, 0);
    child.rotation.set(0, 0, 0);
    child.scale.set(0, 0, 0);
    child.updateMatrix();

    // Collect untuk animasi
    meshChildren.push(child);
  }
});

// Set initial opacity scene (untuk fade effect)
scene.userData.opacity = 0;

function animateCoin(root: THREE.Object3D, target: any, delayOffset = 0) {
  const meshes: Mesh[] = [];
  root.traverse((child) => {
    if (child instanceof Mesh) {
      child.scale.set(0, 0, 0);
      child.updateMatrix();
      meshes.push(child);

      if (child.material) {
        child.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#FFD700'), // emas
          metalness: 0.9, // masih keliatan logam
          roughness: 0.35, // ada highlight, tapi gak terlalu glossy
          emissive: new THREE.Color('#806600'), // bias cahaya kuning gelap
          emissiveIntensity: 0.2, // biar glow tipis
          flatShading: true, // gaya kartun (tanpa shading halus)
        });

        child.material.transparent = true;
        child.material.opacity = 0;
      }
    }
  });

  meshes.forEach((child, index) => {
    const delay = index * 0.1 + delayOffset;

    gsap.to(child.position, {
      x: target.position.x,
      y: target.position.y,
      z: target.position.z,
      duration: 1.2,
      delay,
      ease: 'power2.out',
    });

    gsap.to(child.rotation, {
      x: target.rotation.x,
      y: target.rotation.y,
      z: target.rotation.z,
      duration: 1.2,
      delay,
      ease: 'power2.out',
    });

    gsap.to(child.scale, {
      x: target.scale.x,
      y: target.scale.y,
      z: target.scale.z,
      duration: 1.5,
      delay,
      ease: 'back.out(1.7)',
    });

    gsap.to(child.material, {
      opacity: 1,
      duration: 1,
      delay,
      ease: 'power2.out',
    });
  });
}

onMounted(() => {
  // Animate each mesh child
  meshChildren.forEach((child, index) => {
    // Stagger animation berdasarkan index
    const delay = index * 0.1;

    // Animate position
    gsap.to(child.position, {
      x: coinTargets.main.position.x,
      y: coinTargets.main.position.y,
      z: coinTargets.main.position.z,
      duration: 1.2,
      delay: delay,
      ease: 'power2.out',
    });

    // Animate rotation
    gsap.to(child.rotation, {
      x: coinTargets.main.rotation.x,
      y: coinTargets.main.rotation.y,
      z: coinTargets.main.rotation.z,
      duration: 1.2,
      delay: delay,
      ease: 'power2.out',
    });

    // Animate scale dengan bounce effect
    gsap.to(child.scale, {
      x: coinTargets.main.scale.x,
      y: coinTargets.main.scale.y,
      z: coinTargets.main.scale.z,
      duration: 1.5,
      delay: delay,
      ease: 'back.out(1.7)',
    });

    // Animate opacity untuk fade-in effect
    if (child.material && 'transparent' in child.material) {
      child.geometry.applyMatrix4(child.matrixWorld);
      // Set initial transparency
      const originalMaterial = child.material;
      child.material = child.material.clone();
      child.material.transparent = true;
      child.material.opacity = 0;

      gsap.to(child.material, {
        opacity: originalMaterial.opacity || 1,
        duration: 1,
        delay: delay,
        ease: 'power2.out',
      });
    }
  });

  animateCoin(coin1.value, coinTargets.coin1, 0.3);
  animateCoin(coin2.value, coinTargets.coin2, 0.6);
  animateCoin(coin3.value, coinTargets.coin3, 0.9);
  animateCoin(coin4.value, coinTargets.coin4, 1.2);

  // Overall scene fade-in
  gsap.to(scene.userData, {
    opacity: 1,
    duration: 0.8,
    ease: 'power2.out',
  });
});
</script>

<template>
  <TresCanvas window-size :gl="{ alpha: true }">
    <TresPerspectiveCamera :position="[0, 0, 15]" :look-at="[0, 0, 0]" />
    <OrbitControls />
    <TresDirectionalLight
      :position="[0, 8, 10]"
      :intensity="3.5"
      :color="0xffffff"
      cast-shadow
    />
    <TresDirectionalLight
      :position="[15, 5, 5]"
      :intensity="0.8"
      :color="0xffe6b3"
      cast-shadow
    />
    <TresDirectionalLight
      :position="[-12, 5, 6]"
      :intensity="0.8"
      :color="0xccddff"
      cast-shadow
    />
    <TresAmbientLight :intensity="0.6" :color="0xffffff" />

    <primitive ref="coin" :object="scene" />

    <primitive :object="coin1" />
    <primitive :object="coin2" />
    <primitive :object="coin3" />
    <primitive :object="coin4" />
  </TresCanvas>
</template>

<style>
canvas {
  background: transparent !important;
}
</style>
