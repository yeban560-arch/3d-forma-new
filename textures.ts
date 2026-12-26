import * as THREE from 'three';

type TextureKind = 'wood' | 'deck' | 'concrete' | 'stone' | 'grass' | 'pavers' | 'water' | 'shadow' | 'glow' | 'solar';

const cache = new Map<TextureKind, THREE.CanvasTexture>();

function mulberry32(seed: number) {
  return function random() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D недоступен');
  return { canvas, ctx };
}

function drawWoodGrain(ctx: CanvasRenderingContext2D, w: number, h: number, planks: boolean) {
  const random = mulberry32(planks ? 812 : 417);
  ctx.fillStyle = '#dedad3';
  ctx.fillRect(0, 0, w, h);

  const plankCount = planks ? 10 : 8;
  const plankW = w / plankCount;
  for (let p = 0; p < plankCount; p += 1) {
    const tone = Math.round(214 + random() * 34);
    ctx.fillStyle = `rgb(${tone}, ${tone - 3}, ${tone - 8})`;
    ctx.fillRect(p * plankW, 0, plankW, h);

    for (let line = 0; line < 38; line += 1) {
      const x = p * plankW + random() * plankW;
      const shade = Math.round(165 + random() * 65);
      ctx.strokeStyle = `rgba(${shade}, ${shade}, ${shade}, ${0.18 + random() * 0.24})`;
      ctx.lineWidth = 0.6 + random() * 1.3;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      const wobble = (random() - 0.5) * 8;
      ctx.bezierCurveTo(x + wobble, h * 0.33, x - wobble, h * 0.66, x + wobble * 0.5, h);
      ctx.stroke();
    }

    if (planks) {
      ctx.fillStyle = 'rgba(48, 40, 32, 0.62)';
      ctx.fillRect(p * plankW, 0, 2, h);
    }
  }
}

function drawMineral(ctx: CanvasRenderingContext2D, w: number, h: number, stone: boolean) {
  const random = mulberry32(stone ? 2091 : 1103);
  ctx.fillStyle = '#efede8';
  ctx.fillRect(0, 0, w, h);

  const image = ctx.getImageData(0, 0, w, h);
  const data = image.data;
  for (let i = 0; i < data.length; i += 4) {
    const delta = Math.floor((random() - 0.5) * (stone ? 30 : 22));
    const base = Math.min(255, Math.max(175, data[i] + delta));
    data[i] = base;
    data[i + 1] = base;
    data[i + 2] = base - 2;
  }
  ctx.putImageData(image, 0, 0);

  if (stone) {
    for (let y = 0; y < h; y += 32 + Math.floor(random() * 20)) {
      ctx.fillStyle = `rgba(120, 108, 88, ${0.05 + random() * 0.07})`;
      ctx.fillRect(0, y, w, 5 + random() * 10);
    }
  } else {
    // Едва заметные отверстия от опалубки — характерный штрих архитектурного бетона.
    ctx.fillStyle = 'rgba(120, 118, 112, 0.2)';
    for (let x = 32; x < w; x += 128) {
      for (let y = 32; y < h; y += 128) {
        ctx.beginPath();
        ctx.arc(x, y, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function createTexture(kind: TextureKind): THREE.CanvasTexture {
  let texture: THREE.CanvasTexture;

  if (kind === 'wood' || kind === 'deck') {
    const { canvas, ctx } = makeCanvas(512, 512);
    drawWoodGrain(ctx, 512, 512, kind === 'deck');
    texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(kind === 'deck' ? 4 : 1, kind === 'deck' ? 2 : 1);
    texture.colorSpace = THREE.SRGBColorSpace;
  } else if (kind === 'concrete' || kind === 'stone') {
    const { canvas, ctx } = makeCanvas(512, 512);
    drawMineral(ctx, 512, 512, kind === 'stone');
    texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(1, 1);
    texture.colorSpace = THREE.SRGBColorSpace;
  } else if (kind === 'grass') {
    const { canvas, ctx } = makeCanvas(256, 256);
    const random = mulberry32(9017);
    ctx.fillStyle = '#6f7b59';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4200; i += 1) {
      const x = random() * 256;
      const y = random() * 256;
      const greens = ['#687450', '#7c8862', '#5d694a', '#87926d', '#717c58'];
      ctx.strokeStyle = greens[Math.floor(random() * greens.length)];
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (random() - 0.5) * 2, y - 1 - random() * 3);
      ctx.stroke();
    }
    texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(26, 26);
    texture.colorSpace = THREE.SRGBColorSpace;
  } else if (kind === 'pavers') {
    const { canvas, ctx } = makeCanvas(256, 256);
    const random = mulberry32(442);
    ctx.fillStyle = '#b7b2a8';
    ctx.fillRect(0, 0, 256, 256);
    const tile = 64;
    for (let y = 0; y < 256; y += tile) {
      for (let x = 0; x < 256; x += tile) {
        const tone = Math.round(206 + random() * 22);
        ctx.fillStyle = `rgb(${tone}, ${tone - 3}, ${tone - 9})`;
        ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);
      }
    }
    texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(3, 6);
    texture.colorSpace = THREE.SRGBColorSpace;
  } else if (kind === 'water') {
    const { canvas, ctx } = makeCanvas(256, 256);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      for (let x = 0; x < 256; x += 2) {
        const value = Math.round(
          128 +
            34 * Math.sin(x * 0.11 + Math.sin(y * 0.07) * 2.2) +
            26 * Math.cos(y * 0.15 + x * 0.04),
        );
        ctx.fillStyle = `rgb(${value},${value},${value})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
    texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(5, 2);
  } else if (kind === 'solar') {
    const { canvas, ctx } = makeCanvas(256, 256);
    ctx.fillStyle = '#dce6f2';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#19499e';
    ctx.fillRect(8, 8, 240, 240);
    // Ячейки фотомодуля
    const cellW = 240 / 6;
    const cellH = 240 / 4;
    for (let r = 0; r < 4; r += 1) {
      for (let c = 0; c < 6; c += 1) {
        const x = 8 + c * cellW;
        const y = 8 + r * cellH;
        ctx.fillStyle = (r + c) % 2 === 0 ? '#1f58b8' : '#1848a2';
        ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);
      }
    }
    ctx.strokeStyle = 'rgba(225, 238, 255, 0.45)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 18; i += 1) {
      const x = 12 + i * 13.5;
      ctx.beginPath();
      ctx.moveTo(x, 10);
      ctx.lineTo(x, 246);
      ctx.stroke();
    }
    texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
  } else if (kind === 'glow') {
    const { canvas, ctx } = makeCanvas(128, 128);
    const gradient = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    gradient.addColorStop(0.35, 'rgba(255, 244, 220, 0.45)');
    gradient.addColorStop(1, 'rgba(255, 236, 200, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
    texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
  } else {
    const { canvas, ctx } = makeCanvas(128, 128);
    const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(16, 17, 16, 0.58)');
    gradient.addColorStop(0.45, 'rgba(16, 17, 16, 0.28)');
    gradient.addColorStop(1, 'rgba(16, 17, 16, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
    texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
  }

  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export function getTexture(kind: TextureKind): THREE.CanvasTexture {
  const existing = cache.get(kind);
  if (existing) return existing;
  const created = createTexture(kind);
  cache.set(kind, created);
  return created;
}
