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
    vec3 goldColor1 = vec3(1.0, 0.84, 0.0);   // Gold terang
    vec3 goldColor2 = vec3(0.8, 0.52, 0.0);   // Gold gelap
    vec3 goldColor3 = vec3(1.0, 0.95, 0.4);   // Gold highlight
    
    // Warna cahaya emas - ini yang bikin efek warm lighting
    vec3 goldLightColor = vec3(1.0, 0.85, 0.3);  // Warm golden light
    vec3 goldShadowColor = vec3(0.6, 0.4, 0.1);  // Warm golden shadow
    
    // Diffuse lighting dengan toon style
    float NdotL = dot(normal, lightDir);
    float diffuse = max(0.0, NdotL);
    
    // Toon shading steps dengan warna cahaya emas
    float toonDiffuse = smoothstep(0.1, 0.3, diffuse);
    toonDiffuse += smoothstep(0.4, 0.6, diffuse) * 0.5;
    toonDiffuse += smoothstep(0.7, 0.9, diffuse) * 0.3;
    toonDiffuse = clamp(toonDiffuse, 0.2, 1.0);
    
    // Lighting color berdasarkan intensity - dari shadow emas ke highlight emas
    vec3 lightColor = mix(goldShadowColor, goldLightColor, toonDiffuse);
    
    // Specular dengan warna emas yang lebih terang
    float NdotH = max(0.0, dot(normal, halfDir));
    float specular = pow(NdotH, 32.0);
    float toonSpecular = step(0.8, specular) * 0.9;
    vec3 specularColor = goldColor3 * toonSpecular;
    
    // Fresnel effect dengan warna emas
    float fresnel = pow(1.0 - max(0.0, dot(normal, viewDir)), 2.0);
    vec3 fresnelColor = goldColor3 * fresnel * 0.4;
    
    // Ambil texture untuk tulisan Rp
    vec4 texColor = texture2D(uTexture, vUv);
    
    // Base gold color dengan lighting yang sudah berwarna emas
    vec3 baseGold = mix(goldColor2, goldColor1, toonDiffuse);
    vec3 litGold = baseGold * lightColor;
    
    // Overlay texture (tulisan Rp) dengan blend yang lebih soft
    vec3 finalColor = litGold;
    if (texColor.a > 0.1) {
      // Blend tulisan dengan warna yang lebih dark gold, bukan hitam
      vec3 textColor = goldColor2 * 0.3; // Dark gold untuk tulisan
      finalColor = mix(finalColor, textColor, texColor.a * 0.8);
    }
    
    // Tambah specular dan fresnel
    finalColor += specularColor;
    finalColor += fresnelColor;
    
    // Rim lighting dengan warna emas yang warm
    float rimLight = fresnel * (1.0 - toonDiffuse) * 0.5;
    finalColor += goldColor3 * rimLight;
    
    // Subtle animated shimmer untuk efek cartoon
    float shimmer = sin(uTime * 2.0 + vUv.x * 8.0 + vUv.y * 6.0) * 0.02;
    finalColor += goldColor3 * shimmer;
    
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

// Setup material dengan uniforms yang disederhanakan untuk cartoon style
scene.traverse((child) => {
  if (child instanceof THREE.Mesh) {
    const material = new THREE.ShaderMaterial({
      vertexShader: toonVertexShader,
      fragmentShader: toonFragmentShader,
      uniforms: {
        uTexture: { value: null }, // Set ini ke texture dengan tulisan Rp
        uLightDirection: { value: new THREE.Vector3(0.5, 1.0, 0.5) }, // Softer lighting
        uBaseColor: { value: new THREE.Vector3(1.0, 0.85, 0.1) }, // Bright gold
        uTime: { value: 0.0 }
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

// Optional: Simple animation untuk cartoon effect
function animateShader() {
  scene.traverse((child) => {
    if (child instanceof THREE.Mesh && child.material.uniforms) {
      child.material.uniforms.uTime.value = performance.now() * 0.001;
      
      // Static light direction untuk consistent cartoon look
      child.material.uniforms.uLightDirection.value.set(0.5, 1.0, 0.5);
    }
  });
}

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
    vec3 goldColor1 = vec3(1.0, 0.84, 0.0);   // Gold terang
    vec3 goldColor2 = vec3(0.8, 0.52, 0.0);   // Gold gelap
    vec3 goldColor3 = vec3(1.0, 0.95, 0.4);   // Gold highlight
    
    // Warna cahaya emas - ini yang bikin efek warm lighting
    vec3 goldLightColor = vec3(1.0, 0.85, 0.3);  // Warm golden light
    vec3 goldShadowColor = vec3(0.6, 0.4, 0.1);  // Warm golden shadow
    
    // Diffuse lighting dengan toon style
    float NdotL = dot(normal, lightDir);
    float diffuse = max(0.0, NdotL);
    
    // Toon shading steps dengan warna cahaya emas
    float toonDiffuse = smoothstep(0.1, 0.3, diffuse);
    toonDiffuse += smoothstep(0.4, 0.6, diffuse) * 0.5;
    toonDiffuse += smoothstep(0.7, 0.9, diffuse) * 0.3;
    toonDiffuse = clamp(toonDiffuse, 0.2, 1.0);
    
    // Lighting color berdasarkan intensity - dari shadow emas ke highlight emas
    vec3 lightColor = mix(goldShadowColor, goldLightColor, toonDiffuse);
    
    // Specular dengan warna emas yang lebih terang
    float NdotH = max(0.0, dot(normal, halfDir));
    float specular = pow(NdotH, 32.0);
    float toonSpecular = step(0.8, specular) * 0.9;
    vec3 specularColor = goldColor3 * toonSpecular;
    
    // Fresnel effect dengan warna emas
    float fresnel = pow(1.0 - max(0.0, dot(normal, viewDir)), 2.0);
    vec3 fresnelColor = goldColor3 * fresnel * 0.4;
    
    // Ambil texture untuk tulisan Rp
    vec4 texColor = texture2D(uTexture, vUv);
    
    // Base gold color dengan lighting yang sudah berwarna emas
    vec3 baseGold = mix(goldColor2, goldColor1, toonDiffuse);
    vec3 litGold = baseGold * lightColor;
    
    // Overlay texture (tulisan Rp) dengan blend yang lebih soft
    vec3 finalColor = litGold;
    if (texColor.a > 0.1) {
      // Blend tulisan dengan warna yang lebih dark gold, bukan hitam
      vec3 textColor = goldColor2 * 0.3; // Dark gold untuk tulisan
      finalColor = mix(finalColor, textColor, texColor.a * 0.8);
    }
    
    // Tambah specular dan fresnel
    finalColor += specularColor;
    finalColor += fresnelColor;
    
    // Rim lighting dengan warna emas yang warm
    float rimLight = fresnel * (1.0 - toonDiffuse) * 0.5;
    finalColor += goldColor3 * rimLight;
    
    // Subtle animated shimmer untuk efek cartoon
    float shimmer = sin(uTime * 2.0 + vUv.x * 8.0 + vUv.y * 6.0) * 0.02;
    finalColor += goldColor3 * shimmer;
    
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
        uBaseColor: { value: new THREE.Vector3(1.0, 0.84, 0.0) }, // Gold base
        uTime: { value: 0.0 },
        uMetallic: { value: 0.9 },
        uRoughness: { value: 0.1 }
      },
      side: THREE.DoubleSide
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

// Optional: Animate material uniforms untuk efek tambahan
function animateShader() {
  scene.traverse((child) => {
    if (child instanceof THREE.Mesh && child.material.uniforms) {
      child.material.uniforms.uTime.value = performance.now() * 0.001;
      
      // Animate light direction untuk dynamic lighting
      const time = performance.now() * 0.0005;
      child.material.uniforms.uLightDirection.value.set(
        Math.sin(time) * 2.0,
        2.0,
        Math.cos(time) * 2.0
      );
    }
  });
}