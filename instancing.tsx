import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

export interface InstanceItem {
  position: [number, number, number];
  scale: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
}

interface InstancedItemsProps {
  items: InstanceItem[];
  material: THREE.Material;
  shape?: 'box' | 'foliage' | 'rock' | 'cylinder';
}

/**
 * Единый InstancedMesh для большого количества одинаковых элементов:
 * реек, стоек, ступеней, крон деревьев, камней и кустов.
 */
export function InstancedItems({
  items,
  material,
  shape = 'box',
}: InstancedItemsProps) {
  const ref = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    let hasColors = false;

    items.forEach((item, index) => {
      dummy.position.set(...item.position);
      dummy.scale.set(...item.scale);
      if (item.rotation) dummy.rotation.set(...item.rotation);
      else dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      if (item.color) {
        mesh.setColorAt(index, color.set(item.color));
        hasColors = true;
      }
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (hasColors && mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);

  return (
    <instancedMesh
      key={`${shape}-${items.length}`}
      ref={ref}
      args={[undefined, undefined, items.length]}
      material={material}
      frustumCulled
    >
      {shape === 'box' && <boxGeometry args={[1, 1, 1]} />}
      {shape === 'foliage' && <icosahedronGeometry args={[0.5, 1]} />}
      {shape === 'rock' && <dodecahedronGeometry args={[0.5, 0]} />}
      {shape === 'cylinder' && <cylinderGeometry args={[0.5, 0.62, 1, 7]} />}
    </instancedMesh>
  );
}
