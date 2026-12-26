import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

/**
 * Экструзия выпуклого многоугольника вдоль оси X или Z.
 * Для axis='x' точки задаются как [z, y], для axis='z' — как [x, y].
 * Нормали каждой треугольной грани автоматически направляются наружу.
 */
export function usePrismGeometry(
  points: Array<[number, number]>,
  axisMin: number,
  axisMax: number,
  axis: 'x' | 'z',
): THREE.BufferGeometry {
  const key = `${axis}-${axisMin}-${axisMax}-${points.flat().join(',')}`;

  const geometry = useMemo(() => {
    const to3D = (p: [number, number], a: number): number[] =>
      axis === 'x' ? [a, p[1], p[0]] : [p[0], p[1], a];

    let centerU = 0;
    let centerV = 0;
    for (const p of points) {
      centerU += p[0];
      centerV += p[1];
    }
    centerU /= points.length;
    centerV /= points.length;
    const center = new THREE.Vector3(...to3D([centerU, centerV], (axisMin + axisMax) / 2));

    const positions: number[] = [];
    const uvs: number[] = [];

    const pushTriangle = (rawA: number[], rawB: number[], rawC: number[]) => {
      const va = new THREE.Vector3(rawA[0], rawA[1], rawA[2]);
      const vb = new THREE.Vector3(rawB[0], rawB[1], rawB[2]);
      const vc = new THREE.Vector3(rawC[0], rawC[1], rawC[2]);
      const normal = new THREE.Vector3()
        .subVectors(vb, va)
        .cross(new THREE.Vector3().subVectors(vc, va));
      const centroid = new THREE.Vector3().add(va).add(vb).add(vc).divideScalar(3).sub(center);
      const ordered = normal.dot(centroid) < 0 ? [va, vc, vb] : [va, vb, vc];
      for (const v of ordered) {
        positions.push(v.x, v.y, v.z);
        uvs.push(v.z * 0.25 + v.x * 0.12, v.y * 0.25);
      }
    };

    for (let i = 1; i < points.length - 1; i += 1) {
      pushTriangle(
        to3D(points[0], axisMin),
        to3D(points[i], axisMin),
        to3D(points[i + 1], axisMin),
      );
      pushTriangle(
        to3D(points[0], axisMax),
        to3D(points[i], axisMax),
        to3D(points[i + 1], axisMax),
      );
    }

    for (let i = 0; i < points.length; i += 1) {
      const p1 = points[i];
      const p2 = points[(i + 1) % points.length];
      const a = to3D(p1, axisMin);
      const b = to3D(p1, axisMax);
      const c = to3D(p2, axisMax);
      const d = to3D(p2, axisMin);
      pushTriangle(a, b, c);
      pushTriangle(a, c, d);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return geo;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  return geometry;
}

/** Выпуклый многоугольник стекла в плоскости X = const для фронтонов. */
export function useGableGlassGeometry(x: number, pointsZY: Array<[number, number]>): THREE.BufferGeometry {
  const key = `${x}-${pointsZY.flat().join(',')}`;
  const geometry = useMemo(() => {
    const positions: number[] = [];
    for (let i = 1; i < pointsZY.length - 1; i += 1) {
      const p1 = pointsZY[0];
      const p2 = pointsZY[i];
      const p3 = pointsZY[i + 1];
      positions.push(x, p1[1], p1[0], x, p2[1], p2[0], x, p3[1], p3[0]);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    return geo;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}
