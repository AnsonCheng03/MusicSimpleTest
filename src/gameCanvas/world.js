import * as THREE from 'three';
import { createAttackProjectile, createHero, createSlime, createSpark, makeSkyTexture } from './scene.js';

export function createAdventureWorld() {
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 50);
  camera.position.set(0, 0, 20);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight('#d8e6e9', '#25372e', 2.25));
  const keyLight = new THREE.DirectionalLight('#ffdfaa', 2.6);
  keyLight.position.set(-4, 7, 9);
  scene.add(keyLight);
  const fillLight = new THREE.PointLight('#8cacf2', 17, 18, 2);
  fillLight.position.set(4, 1.7, 5);
  scene.add(fillLight);

  const skyTexture = makeSkyTexture();
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ map: skyTexture, depthWrite: false }));
  sky.position.z = -9;
  scene.add(sky);
  const stars = new THREE.Group();
  for (let index = 0; index < 85; index += 1) {
    const material = new THREE.MeshBasicMaterial({ color: index % 5 === 0 ? '#f5dc9a' : '#e1e9e9', transparent: true, opacity: 0.38 + Math.random() * 0.42 });
    const star = new THREE.Mesh(new THREE.SphereGeometry(Math.random() * 0.018 + 0.012, 5, 5), material);
    star.position.set((Math.random() - 0.5) * 14, Math.random() * 8.8 - 0.05, -7.5);
    stars.add(star);
  }
  scene.add(stars);

  const landscape = new THREE.Group();
  scene.add(landscape);
  const fireflies = new THREE.Group();
  const fireflyMeshes = [];
  for (let index = 0; index < 19; index += 1) {
    const firefly = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: index % 3 === 0 ? '#f5d477' : '#a9dfbf', transparent: true, opacity: 0.72 }));
    firefly.position.set((Math.random() - 0.5) * 11, Math.random() * 4.7 - 2.6, -1.2 + Math.random() * 1.8);
    firefly.userData.phase = Math.random() * Math.PI * 2;
    fireflies.add(firefly);
    fireflyMeshes.push(firefly);
  }
  scene.add(fireflies);

  const hero = createHero();
  hero.scale.setScalar(0.82);
  hero.position.z = 1.1;
  const slime = createSlime();
  slime.scale.setScalar(0.85);
  slime.position.z = 0.9;
  scene.add(hero, slime);
  const heroShadow = new THREE.Mesh(new THREE.CircleGeometry(0.8, 24), new THREE.MeshBasicMaterial({ color: '#111921', transparent: true, opacity: 0.27, depthWrite: false }));
  heroShadow.scale.set(1.4, 0.35, 1);
  heroShadow.position.set(0, -0.93, 0.3);
  const slimeShadow = heroShadow.clone();
  slimeShadow.scale.set(1.15, 0.3, 1);
  slimeShadow.position.y = -0.91;
  scene.add(heroShadow, slimeShadow);

  const burst = new THREE.Group();
  const burstMeshes = [];
  for (let index = 0; index < 22; index += 1) {
    const mesh = createSpark(index % 3 === 0 ? '#ffe28a' : index % 3 === 1 ? '#c1eeb7' : '#f8f0d0');
    mesh.userData.velocity = new THREE.Vector3();
    burst.add(mesh);
    burstMeshes.push(mesh);
  }
  scene.add(burst);
  const attackProjectile = createAttackProjectile();
  scene.add(attackProjectile.group);

  return { scene, camera, skyTexture, sky, landscape, fireflyMeshes, hero, slime, heroShadow, slimeShadow, burstMeshes, attackProjectile };
}
