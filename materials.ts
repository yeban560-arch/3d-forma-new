import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { TIME_OF_DAY_PRESETS } from '@/config/company';
import type { ProjectConfig, TimeOfDay } from '@/types';
import { getFrameInfo, getFacadeInfo } from '@/utils/pricing';
import { getTexture } from './textures';

export interface VillaMaterials {
  cladding: THREE.MeshStandardMaterial;
  concreteLight: THREE.MeshStandardMaterial;
  concreteDark: THREE.MeshStandardMaterial;
  soffitWood: THREE.MeshStandardMaterial;
  deckWood: THREE.MeshStandardMaterial;
  louverWood: THREE.MeshStandardMaterial;
  frame: THREE.MeshStandardMaterial;
  door: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  railGlass: THREE.MeshStandardMaterial;
  metalDark: THREE.MeshStandardMaterial;
  railCap: THREE.MeshStandardMaterial;
  interiorWall: THREE.MeshStandardMaterial;
  interiorFloor: THREE.MeshStandardMaterial;
  fabric: THREE.MeshStandardMaterial;
  fabricDark: THREE.MeshStandardMaterial;
  curtain: THREE.MeshStandardMaterial;
  tileDark: THREE.MeshStandardMaterial;
  paver: THREE.MeshStandardMaterial;
  coping: THREE.MeshStandardMaterial;
  water: THREE.MeshStandardMaterial;
  lawn: THREE.MeshStandardMaterial;
  earth: THREE.MeshStandardMaterial;
  trunk: THREE.MeshStandardMaterial;
  foliage: THREE.MeshStandardMaterial;
  rock: THREE.MeshStandardMaterial;
  emissiveStrip: THREE.MeshStandardMaterial;
  poolGlow: THREE.MeshStandardMaterial;
  interiorGlow: THREE.MeshStandardMaterial;
  glowGround: THREE.MeshBasicMaterial;
  shadow: THREE.MeshBasicMaterial;
  whitePlaster: THREE.MeshStandardMaterial;
  roofGravel: THREE.MeshStandardMaterial;
  solarPanel: THREE.MeshStandardMaterial;
  solarFrame: THREE.MeshStandardMaterial;
  terracottaMat: THREE.MeshStandardMaterial;
  emeraldMat: THREE.MeshStandardMaterial;
  cobaltMat: THREE.MeshStandardMaterial;
  steam: THREE.MeshBasicMaterial;
}

export function useVillaMaterials(config: ProjectConfig, timeOfDay: TimeOfDay): VillaMaterials {
  const invalidate = useThree((s) => s.invalidate);
  const targetFacadeColor = useRef(new THREE.Color());
  const targetLouverColor = useRef(new THREE.Color());

  const materials = useMemo<VillaMaterials>(() => {
    const woodMap = getTexture('wood');
    const deckMap = getTexture('deck');
    const concreteMap = getTexture('concrete');
    const stoneMap = getTexture('stone');
    const paverMap = getTexture('pavers');
    const waterBump = getTexture('water');
    const shadowMap = getTexture('shadow');
    const glowMap = getTexture('glow');

    return {
      cladding: new THREE.MeshStandardMaterial({
        color: '#b88d5e',
        map: woodMap,
        bumpMap: woodMap,
        bumpScale: 0.012,
        roughness: 0.7,
        metalness: 0.02,
      }),
      concreteLight: new THREE.MeshStandardMaterial({
        color: '#e5e1d8',
        map: concreteMap,
        bumpMap: concreteMap,
        bumpScale: 0.006,
        roughness: 0.88,
      }),
      concreteDark: new THREE.MeshStandardMaterial({
        color: '#575a57',
        map: concreteMap,
        roughness: 0.9,
      }),
      soffitWood: new THREE.MeshStandardMaterial({
        color: '#ad8459',
        map: woodMap,
        roughness: 0.72,
      }),
      deckWood: new THREE.MeshStandardMaterial({
        color: '#b99268',
        map: deckMap,
        bumpMap: deckMap,
        bumpScale: 0.018,
        roughness: 0.74,
      }),
      louverWood: new THREE.MeshStandardMaterial({
        color: '#8c6546',
        map: woodMap,
        roughness: 0.68,
      }),
      frame: new THREE.MeshStandardMaterial({
        color: '#1c1e1d',
        roughness: 0.38,
        metalness: 0.65,
      }),
      door: new THREE.MeshStandardMaterial({
        color: '#4c3426',
        map: woodMap,
        roughness: 0.56,
      }),
      glass: new THREE.MeshStandardMaterial({
        color: '#8eb0b6',
        roughness: 0.08,
        metalness: 0.28,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      railGlass: new THREE.MeshStandardMaterial({
        color: '#c2dadc',
        roughness: 0.12,
        metalness: 0.12,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      metalDark: new THREE.MeshStandardMaterial({
        color: '#292b2a',
        roughness: 0.48,
        metalness: 0.55,
      }),
      railCap: new THREE.MeshStandardMaterial({
        color: '#3a3c3a',
        roughness: 0.36,
        metalness: 0.7,
      }),
      interiorWall: new THREE.MeshStandardMaterial({
        color: '#e5ded2',
        roughness: 0.92,
      }),
      interiorFloor: new THREE.MeshStandardMaterial({
        color: '#a98660',
        map: deckMap,
        roughness: 0.78,
      }),
      fabric: new THREE.MeshStandardMaterial({
        color: '#d9d1c4',
        roughness: 0.96,
      }),
      fabricDark: new THREE.MeshStandardMaterial({
        color: '#6e7363',
        roughness: 0.95,
      }),
      curtain: new THREE.MeshStandardMaterial({
        color: '#cfc5b6',
        roughness: 0.95,
      }),
      tileDark: new THREE.MeshStandardMaterial({
        color: '#3c6f78',
        roughness: 0.42,
        metalness: 0.05,
      }),
      paver: new THREE.MeshStandardMaterial({
        color: '#ded9cf',
        map: paverMap,
        roughness: 0.88,
      }),
      coping: new THREE.MeshStandardMaterial({
        color: '#ddd3c2',
        map: stoneMap,
        roughness: 0.84,
      }),
      water: new THREE.MeshStandardMaterial({
        color: '#4f8e98',
        roughness: 0.14,
        metalness: 0.32,
        transparent: true,
        opacity: 0.78,
        bumpMap: waterBump,
        bumpScale: 0.04,
      }),
      lawn: new THREE.MeshStandardMaterial({
        color: '#75ab57',
        map: concreteMap,
        bumpMap: concreteMap,
        bumpScale: 0.006,
        roughness: 0.98,
      }),
      earth: new THREE.MeshStandardMaterial({
        color: '#575448',
        roughness: 1,
      }),
      trunk: new THREE.MeshStandardMaterial({
        color: '#5d5042',
        roughness: 0.95,
      }),
      foliage: new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.95,
      }),
      rock: new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.92,
      }),
      emissiveStrip: new THREE.MeshStandardMaterial({
        color: '#ffe1ad',
        emissive: new THREE.Color('#ffbd63'),
        emissiveIntensity: 1,
        roughness: 0.4,
      }),
      poolGlow: new THREE.MeshStandardMaterial({
        color: '#a9edf5',
        emissive: new THREE.Color('#59d3e8'),
        emissiveIntensity: 0.3,
        roughness: 0.5,
      }),
      interiorGlow: new THREE.MeshStandardMaterial({
        color: '#ffe6bd',
        emissive: new THREE.Color('#ffc678'),
        emissiveIntensity: 0.2,
        roughness: 0.8,
      }),
      glowGround: new THREE.MeshBasicMaterial({
        color: '#ffca7d',
        map: glowMap,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
      shadow: new THREE.MeshBasicMaterial({
        color: '#101110',
        map: shadowMap,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
      whitePlaster: new THREE.MeshStandardMaterial({
        color: '#f0ede7',
        roughness: 0.92,
      }),
      roofGravel: new THREE.MeshStandardMaterial({
        color: '#a5a095',
        map: concreteMap,
        roughness: 0.96,
      }),
      solarPanel: new THREE.MeshStandardMaterial({
        color: '#ffffff',
        map: getTexture('solar'),
        roughness: 0.24,
        metalness: 0.38,
      }),
      solarFrame: new THREE.MeshStandardMaterial({
        color: '#dde5ee',
        roughness: 0.3,
        metalness: 0.8,
      }),
      terracottaMat: new THREE.MeshStandardMaterial({
        color: '#e85a36',
        roughness: 0.72,
      }),
      emeraldMat: new THREE.MeshStandardMaterial({
        color: '#1f9168',
        roughness: 0.78,
      }),
      cobaltMat: new THREE.MeshStandardMaterial({
        color: '#2f62e8',
        roughness: 0.65,
      }),
      steam: new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      }),
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((mat) => mat.dispose());
    };
  }, [materials]);

  const facadeInfo = getFacadeInfo(config.facade);
  const frameInfo = getFrameInfo(config.frameColor);
  const timePreset = TIME_OF_DAY_PRESETS.find((t) => t.id === timeOfDay) ?? TIME_OF_DAY_PRESETS[1];

  useEffect(() => {
    const m = materials;
    const isWood = facadeInfo.kind === 'wood';

    if (isWood) {
      m.cladding.map = getTexture('wood');
      m.cladding.bumpMap = getTexture('wood');
      m.cladding.bumpScale = 0.012;
    } else if (facadeInfo.kind === 'stone') {
      m.cladding.map = getTexture('stone');
      m.cladding.bumpMap = getTexture('stone');
      m.cladding.bumpScale = 0.016;
    } else {
      m.cladding.map = getTexture('concrete');
      m.cladding.bumpMap = getTexture('concrete');
      m.cladding.bumpScale = 0.008;
    }
    m.cladding.roughness = facadeInfo.roughness;
    m.cladding.needsUpdate = true;
    targetFacadeColor.current.set(facadeInfo.color);

    const louverColor = isWood
      ? facadeInfo.id === 'walnut'
        ? '#6a4732'
        : '#9d734b'
      : '#85634c';
    targetLouverColor.current.set(louverColor);

    m.frame.color.set(frameInfo.color);
    m.frame.metalness = config.frameColor === 'white' ? 0.2 : 0.65;
    m.frame.roughness = config.frameColor === 'white' ? 0.45 : 0.34;

    m.emissiveStrip.emissiveIntensity = config.lighting ? timePreset.lightGlow : 0;
    m.emissiveStrip.color.set(config.lighting ? '#ffe2b0' : '#b5ad9e');
    m.interiorGlow.emissiveIntensity = 0.25 + timePreset.windowGlow * 0.95;

    m.water.color.set(timePreset.waterColor);
    if (timeOfDay === 'night') {
      m.water.emissive.set(config.lighting ? '#2ea8c4' : '#163c49');
      m.water.emissiveIntensity = config.lighting ? 0.42 : 0.12;
    } else if (timeOfDay === 'sunset') {
      m.water.emissive.set('#276c7b');
      m.water.emissiveIntensity = config.lighting ? 0.14 : 0.03;
    } else {
      m.water.emissive.set('#000000');
      m.water.emissiveIntensity = 0;
    }
    m.poolGlow.emissiveIntensity =
      config.lighting && timeOfDay !== 'day' && timeOfDay !== 'morning' ? (timeOfDay === 'night' ? 2.8 : 1.3) : 0.08;
    m.poolGlow.color.set(config.lighting ? '#baf4ff' : '#5a8790');
    m.glass.color.set(timeOfDay === 'night' ? '#5d7684' : timeOfDay === 'sunset' ? '#b39887' : '#8eb0b6');
    m.glass.opacity = timeOfDay === 'night' ? 0.17 : 0.27;
    m.glowGround.opacity = config.lighting ? Math.min(0.78, timePreset.lightGlow * 0.16) : 0;

    invalidate();
  }, [materials, facadeInfo, frameInfo, config.frameColor, config.lighting, timeOfDay, timePreset, invalidate]);

  useFrame((_, delta) => {
    const c = materials.cladding.color;
    const lc = materials.louverWood.color;
    const tc = targetFacadeColor.current;
    const tl = targetLouverColor.current;
    const diffFacade = Math.abs(c.r - tc.r) + Math.abs(c.g - tc.g) + Math.abs(c.b - tc.b);
    const diffLouver = Math.abs(lc.r - tl.r) + Math.abs(lc.g - tl.g) + Math.abs(lc.b - tl.b);
    if (diffFacade > 0.0015 || diffLouver > 0.0015) {
      const step = Math.min(1, delta * 9);
      c.lerp(tc, step);
      lc.lerp(tl, step);
      invalidate();
    } else {
      c.copy(tc);
      lc.copy(tl);
    }
  });

  return materials;
}
