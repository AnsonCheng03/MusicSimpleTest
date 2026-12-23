import * as THREE from 'three';

export function createCanvasTexture(canvas) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

export function createUiScene() {
  const uiScene = new THREE.Scene();
  const uiCanvas = document.createElement('canvas');
  const uiContext = uiCanvas.getContext('2d');
  let uiTexture = createCanvasTexture(uiCanvas);
  const blurTarget = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true });
  blurTarget.texture.colorSpace = THREE.SRGBColorSpace;
  blurTarget.texture.generateMipmaps = false;
  const blurMaterial = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: blurTarget.texture }, uTexelSize: { value: new THREE.Vector2(1, 1) } },
    vertexShader: `varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `uniform sampler2D uMap;
      uniform vec2 uTexelSize;
      varying vec2 vUv;
      void main() {
        vec2 stepSize = uTexelSize * 6.0;
        vec4 color = texture2D(uMap, vUv) * 0.20;
        color += texture2D(uMap, vUv + vec2(stepSize.x, 0.0)) * 0.10;
        color += texture2D(uMap, vUv - vec2(stepSize.x, 0.0)) * 0.10;
        color += texture2D(uMap, vUv + vec2(0.0, stepSize.y)) * 0.10;
        color += texture2D(uMap, vUv - vec2(0.0, stepSize.y)) * 0.10;
        color += texture2D(uMap, vUv + stepSize) * 0.10;
        color += texture2D(uMap, vUv - stepSize) * 0.10;
        color += texture2D(uMap, vUv + vec2(stepSize.x, -stepSize.y)) * 0.10;
        color += texture2D(uMap, vUv + vec2(-stepSize.x, stepSize.y)) * 0.10;
        gl_FragColor = color;
      }`,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const blurredBackground = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), blurMaterial);
  blurredBackground.position.z = 9;
  blurredBackground.renderOrder = 10;
  uiScene.add(blurredBackground);

  const transitionCanvas = document.createElement('canvas');
  let transitionTexture = createCanvasTexture(transitionCanvas);
  const transitionLayer = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshBasicMaterial({ map: transitionTexture, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }),
  );
  transitionLayer.position.z = 10.1;
  transitionLayer.renderOrder = 20;
  transitionLayer.visible = false;
  uiScene.add(transitionLayer);

  const overlay = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ map: uiTexture, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
  overlay.position.z = 10;
  overlay.renderOrder = 30;
  uiScene.add(overlay);

  function resizeTextures(width, height, dpr) {
    uiCanvas.width = Math.round(width * dpr);
    uiCanvas.height = Math.round(height * dpr);
    transitionCanvas.width = uiCanvas.width;
    transitionCanvas.height = uiCanvas.height;
    uiTexture.dispose();
    uiTexture = createCanvasTexture(uiCanvas);
    overlay.material.map = uiTexture;
    overlay.material.needsUpdate = true;
    transitionTexture.dispose();
    transitionTexture = createCanvasTexture(transitionCanvas);
    transitionLayer.material.map = transitionTexture;
    transitionLayer.material.needsUpdate = true;
  }

  return {
    uiScene,
    uiCanvas,
    uiContext,
    blurTarget,
    blurMaterial,
    blurredBackground,
    transitionCanvas,
    transitionLayer,
    overlay,
    resizeTextures,
    get uiTexture() { return uiTexture; },
    get transitionTexture() { return transitionTexture; },
  };
}
