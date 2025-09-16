<script setup lang="ts">
import { TresCanvas } from '@tresjs/core';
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

// Responsive
const isMobile = window.innerWidth < 768;
const isTablet = window.innerWidth < 1024;
const lookAt = isMobile ? [0, -2, 0] : isTablet ? [0, -5, 0] : [0, 0, 0];

// Target values untuk animasi
const coinTargets = {
  main: {
    position: isMobile
      ? { x: -1, y: 3, z: 0 }
      : isTablet
      ? { x: 0, y: -1, z: 0 }
      : { x: 3.5, y: 1, z: 0 },
    rotation: { x: MathUtils.degToRad(-15), y: MathUtils.degToRad(100), z: 0 },
    scale: isMobile
      ? { x: 1, y: 1, z: 1 }
      : isTablet
      ? { x: 2, y: 2, z: 2 }
      : { x: 4.5, y: 4.5, z: 4.5 },
  },
  coin1: {
    position: isMobile
      ? { x: -2, y: 4, z: 0 }
      : isTablet
      ? { x: -2, y: 1, z: 0 }
      : { x: -2, y: 3, z: 0 },
    rotation: { x: MathUtils.degToRad(-15), y: MathUtils.degToRad(-105), z: 0 },
    scale: isMobile
      ? { x: 0.3, y: 0.3, z: 0.3 }
      : isTablet
      ? { x: 0.8, y: 0.8, z: 0.8 }
      : { x: 1, y: 1, z: 1 },
  },
  coin2: {
    position: isMobile
      ? { x: 0, y: 3.5, z: 0 }
      : isTablet
      ? { x: 1.5, y: 1, z: 0 }
      : { x: 10, y: 3, z: 0 },
    rotation: { x: MathUtils.degToRad(-15), y: MathUtils.degToRad(100), z: 0 },
    scale: isMobile
      ? { x: 0.3, y: 0.3, z: 0.3 }
      : isTablet
      ? { x: 0.8, y: 0.8, z: 0.8 }
      : { x: 1, y: 1, z: 1 },
  },
  coin3: {
    position: isMobile
      ? { x: -2, y: 2, z: 0 }
      : isTablet
      ? { x: 3, y: -2, z: 0 }
      : { x: -2, y: -3, z: 1 },
    rotation: { x: MathUtils.degToRad(-15), y: MathUtils.degToRad(-105), z: 0 },
    scale: isMobile
      ? { x: 0.3, y: 0.3, z: 0.3 }
      : isTablet
      ? { x: 0.8, y: 0.8, z: 0.8 }
      : { x: 1, y: 1, z: 1 },
  },
  coin4: {
    position: isMobile
      ? { x: 0, y: 2, z: 0 }
      : isTablet
      ? { x: -3.5, y: -2, z: 0 }
      : { x: 10, y: -2, z: -2 },
    rotation: { x: MathUtils.degToRad(-15), y: MathUtils.degToRad(100), z: 0 },
    scale: isMobile
      ? { x: 0.3, y: 0.3, z: 0.3 }
      : isTablet
      ? { x: 0.8, y: 0.8, z: 0.8 }
      : { x: 1, y: 1, z: 1 },
  },
};

// Setup initial state dan collect mesh children
const meshChildren: Mesh[] = [];
// bikin clone coin
const coin1 = shallowRef(SkeletonUtils.clone(scene));
const coin2 = shallowRef(SkeletonUtils.clone(scene));
const coin3 = shallowRef(SkeletonUtils.clone(scene));
const coin4 = shallowRef(SkeletonUtils.clone(scene));

// Vertex Shader
const toonVertexShader = `
  varying vec3 vNormal;
  varying vec2 vUv;
  varying vec3 vViewPosition;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);

    vec4 modelPosition = modelMatrix * vec4(position, 1.0);
    vec4 viewPosition = viewMatrix * modelPosition;
    vViewPosition = -viewPosition.xyz;

    gl_Position = projectionMatrix * viewPosition;
  }
`;

// Fragment Shader
const toonFragmentShader = `
  varying vec3 vNormal;
  varying vec2 vUv;
  varying vec3 vViewPosition;

  uniform sampler2D uTexture;
  uniform vec3 uLightDirection;
  uniform vec3 uBaseColor;
  uniform float uTime;
  uniform float uMetallic;
  uniform float uRoughness;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 lightDir = normalize(uLightDirection);
    vec3 viewDir = normalize(vViewPosition);
    vec3 halfDir = normalize(lightDir + viewDir);

    // Warna emas yang rich
    vec3 goldColor1 = vec3(1.,0.843,0.);   // Gold terang
    vec3 goldColor2 = vec3(0.651,0.486,0.);   // Gold gelap
    vec3 goldColor3 = vec3(1.,0.843,0.);   // Gold highlight

    // Diffuse lighting dengan toon style
    float NdotL = dot(normal, lightDir);
    float diffuse = max(0.0, NdotL);

    // Toon shading steps - lebih smooth untuk emas
    float toonDiffuse = smoothstep(0.1, 0.3, diffuse);
    toonDiffuse += smoothstep(0.4, 0.6, diffuse) * 0.1;
    toonDiffuse += smoothstep(0.7, 0.9, diffuse) * 0.3;
    toonDiffuse = clamp(toonDiffuse, 0.2, 1.0); // Minimal lighting untuk emas

    // Specular untuk kilau emas
    vec2 uv = vUv; // koordinat texture
    vec2 highlightPos = vec2(0.8, 0.8); // kanan atas
    float dist = distance(uv, highlightPos);
    float toonSpecular = step(0.2, 1.0 - dist) * 0.2;


    // Fresnel effect untuk edge highlight
    float fresnel = pow(1.0 - max(0.0, dot(normal, viewDir)), 2.0) * 0.3;

    // Ambil texture untuk tulisan Rp
    vec4 texColor = texture2D(uTexture, vUv);

    // Mix gold colors berdasarkan lighting
    vec3 baseGold = mix(goldColor2, goldColor1, toonDiffuse);
    baseGold = mix(baseGold, goldColor3, fresnel * 0.3);

    // Overlay texture (tulisan Rp) dengan blend mode multiply
    vec3 finalColor = baseGold;
    if (texColor.a > 0.1) {
      // Darken area dengan tulisan untuk contrast
      finalColor = mix(finalColor, finalColor * texColor.rgb * 0.4, texColor.a);
    }

    // Tambah specular highlight
    finalColor += vec3(1.0, 1.0, 0.8) * toonSpecular;

    // Rim lighting untuk cartoon effect
    float rimLight = fresnel * (1.0 - toonDiffuse) * 0.6;
    finalColor += vec3(1.0, 0.9, 0.3) * rimLight;

    // Sedikit variasi warna berdasarkan posisi untuk lebih hidup
    float colorVariation = sin(vUv.x * 10.0) * sin(vUv.y * 10.0) * 0.05;
    finalColor += colorVariation;

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

// Setup material dengan uniforms yang lengkap
scene.traverse((child) => {
  if (child instanceof THREE.Mesh) {
    const material = new THREE.ShaderMaterial({
      vertexShader: toonVertexShader,
      fragmentShader: toonFragmentShader,
      uniforms: {
        uTexture: { value: null }, // Set ini ke texture dengan tulisan Rp
        uLightDirection: { value: new THREE.Vector3(1, 1, 1) },
        uBaseColor: { value: new THREE.Vector3(0.5, 0.84, 0.0) }, // Gold base
        uTime: { value: 0.0 },
        uMetallic: { value: 0.9 },
        uRoughness: { value: 0.1 },
      },
      side: THREE.DoubleSide,
    });

    // Jika ada texture untuk tulisan Rp, load disini
    // const textureLoader = new THREE.TextureLoader();
    // material.uniforms.uTexture.value = textureLoader.load('path/to/rp-texture.png');

    child.material = material;
    child.position.set(0, 0, 0);
    child.rotation.set(0, 0, 0);
    child.scale.set(0, 0, 0);
    child.updateMatrix();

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
        child.material = new THREE.ShaderMaterial({
          vertexShader: toonVertexShader,
          fragmentShader: toonFragmentShader,
          uniforms: {
            uTexture: { value: null }, // Set ini ke texture dengan tulisan Rp
            uLightDirection: { value: new THREE.Vector3(1, 1, 1) },
            uBaseColor: { value: new THREE.Vector3(1.0, 0.84, 0.0) }, // Gold base
            uTime: { value: 0.0 },
            uMetallic: { value: 0.9 },
            uRoughness: { value: 0.1 },
          },
          side: THREE.DoubleSide,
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
  <TresCanvas :gl="{ alpha: true }">
    <TresPerspectiveCamera :position="[0, 0, 15]" :look-at="lookAt" />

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
