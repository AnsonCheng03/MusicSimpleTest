import * as THREE from 'three';

export function makeSkyTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 8;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  const gradient = context.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, '#172238');
  gradient.addColorStop(0.48, '#334762');
  gradient.addColorStop(1, '#60795f');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 8, 512);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function makeHill(width, color, y, amplitude, phase) {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, -6);
  shape.lineTo(-width / 2, y);
  const steps = 18;
  for (let index = 0; index <= steps; index += 1) {
    const x = -width / 2 + width * index / steps;
    const top = y + Math.sin(index * 0.58 + phase) * amplitude + Math.sin(index * 0.19 + phase) * amplitude * 0.55;
    shape.lineTo(x, top);
  }
  shape.lineTo(width / 2, -6);
  shape.closePath();
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshStandardMaterial({ color, roughness: 1 }));
  mesh.position.z = -4;
  return mesh;
}

export function makeTree(x, y, scale, hue) {
  const group = new THREE.Group();
  group.position.set(x, y, -2.4);
  group.scale.setScalar(scale);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.22, 1.1, 7), new THREE.MeshStandardMaterial({ color: '#533f3a', roughness: 1 }));
  trunk.position.y = 0.36;
  group.add(trunk);
  const colors = hue ? ['#315751', '#3a665a', '#477263'] : ['#304b48', '#3c6159', '#547566'];
  const heights = [1.35, 1.15, 0.95];
  heights.forEach((height, index) => {
    const foliage = new THREE.Mesh(new THREE.ConeGeometry(0.95 - index * 0.15, height, 7), new THREE.MeshStandardMaterial({ color: colors[index], roughness: 1 }));
    foliage.position.y = 0.82 + index * 0.58;
    group.add(foliage);
  });
  return group;
}

export function createHero() {
  const group = new THREE.Group();
  const robe = new THREE.Mesh(new THREE.SphereGeometry(0.5, 18, 14), new THREE.MeshStandardMaterial({ color: '#5d8a70', roughness: 0.82 }));
  robe.scale.set(0.87, 0.94, 0.66);
  robe.position.y = 0.42;
  group.add(robe);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.56, 20, 16), new THREE.MeshStandardMaterial({ color: '#edb899', roughness: 0.88 }));
  head.position.y = 1.23;
  group.add(head);
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 10), new THREE.MeshStandardMaterial({ color: '#d7856f', roughness: 0.9 }));
    ear.position.set(side * 0.49, 1.42, -0.01);
    ear.scale.set(0.62, 1.25, 0.48);
    group.add(ear);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 8), new THREE.MeshStandardMaterial({ color: '#f2c4ac', roughness: 1 }));
    inner.position.set(side * 0.5, 1.43, 0.095);
    group.add(inner);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshStandardMaterial({ color: '#34433e', roughness: 0.4 }));
    eye.position.set(side * 0.19, 1.28, 0.49);
    group.add(eye);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshStandardMaterial({ color: '#e88475', transparent: true, opacity: 0.6 }));
    cheek.position.set(side * 0.35, 1.09, 0.44);
    cheek.scale.set(1.25, 0.55, 0.4);
    group.add(cheek);
    const arm = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshStandardMaterial({ color: '#e9b397', roughness: 0.9 }));
    arm.position.set(side * 0.42, 0.62, 0.13);
    arm.scale.set(0.8, 1.15, 0.8);
    group.add(arm);
  }
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.57, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: '#4e6655', roughness: 0.94 }));
  cap.position.y = 1.43;
  cap.scale.set(1.02, 0.78, 0.87);
  group.add(cap);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.075, 8, 24), new THREE.MeshStandardMaterial({ color: '#d9785f', roughness: 0.9 }));
  scarf.rotation.x = Math.PI / 2;
  scarf.position.set(0, 0.83, 0.03);
  group.add(scarf);
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.4, 0.07), new THREE.MeshStandardMaterial({ color: '#d9785f', roughness: 0.88 }));
  scarfTail.position.set(0.2, 0.56, 0.3);
  scarfTail.rotation.z = -0.28;
  group.add(scarfTail);
  const mouthCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.09, 1.06, 0.495), new THREE.Vector3(0, 1.015, 0.52), new THREE.Vector3(0.09, 1.06, 0.495),
  ]);
  const mouth = new THREE.Mesh(new THREE.TubeGeometry(mouthCurve, 8, 0.017, 5, false), new THREE.MeshStandardMaterial({ color: '#4b3d3a' }));
  group.add(mouth);
  return group;
}

export function createSlime() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.72, 18, 14), new THREE.MeshStandardMaterial({ color: '#a894df', roughness: 0.72, metalness: 0.02 }));
  body.scale.set(1.08, 0.84, 0.85);
  body.position.y = 0.61;
  group.add(body);
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 9), new THREE.MeshStandardMaterial({ color: '#bca8ee', roughness: 0.75 }));
    ear.position.set(side * 0.48, 1.05, 0.02);
    ear.scale.set(0.65, 1.25, 0.7);
    ear.rotation.z = side * -0.38;
    group.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshStandardMaterial({ color: '#453a6e', roughness: 0.38 }));
    eye.position.set(side * 0.22, 0.71, 0.57);
    group.add(eye);
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshStandardMaterial({ color: '#efa086', transparent: true, opacity: 0.65 }));
    cheek.position.set(side * 0.42, 0.5, 0.49);
    cheek.scale.set(1.1, 0.5, 0.4);
    group.add(cheek);
  }
  const mouthCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.1, 0.47, 0.59), new THREE.Vector3(0, 0.43, 0.62), new THREE.Vector3(0.1, 0.47, 0.59),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(mouthCurve, 8, 0.018, 5, false), new THREE.MeshStandardMaterial({ color: '#4c3b75' })));
  return group;
}

export function createSpark(color) {
  const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.095, 0), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.42, roughness: 0.42, transparent: true, depthWrite: false }));
  mesh.visible = false;
  return mesh;
}

export function createAttackProjectile() {
  const group = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.2, 1),
    new THREE.MeshStandardMaterial({ color: '#ffe28a', emissive: '#ffe28a', emissiveIntensity: 2.2, roughness: 0.25 }),
  );
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.27, 0.035, 6, 18),
    new THREE.MeshBasicMaterial({ color: '#fff3d3', transparent: true, opacity: 0.95 }),
  );
  const trail = Array.from({ length: 4 }, (_, index) => new THREE.Mesh(
    new THREE.SphereGeometry(0.09 - index * 0.012, 8, 6),
    new THREE.MeshBasicMaterial({ color: '#ffe28a', transparent: true, opacity: 0.8 - index * 0.14, depthWrite: false }),
  ));
  group.add(core, ring, ...trail);
  group.visible = false;
  return { group, core, ring, trail };
}
