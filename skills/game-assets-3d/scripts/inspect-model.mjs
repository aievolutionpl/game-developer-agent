#!/usr/bin/env node
/**
 * Checks a GLB or glTF model before it enters the game. Needs Node 22+, nothing to install.
 *
 *   node inspect-model.mjs model.glb [--kind prop|hero|environment] [--height 1.8]
 *
 * --height is the real height in metres you expect. Exit code 1 means something needs fixing.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';

// Starting points for one model in a browser or a mid range computer. Adjust them to your game.
export const BUDGETS = {
  prop: { triangles: 15_000, drawCalls: 8, texture: 2048, memoryMb: 48 },
  hero: { triangles: 80_000, drawCalls: 12, texture: 4096, memoryMb: 200 },
  environment: { triangles: 150_000, drawCalls: 40, texture: 2048, memoryMb: 300 },
};

export function imageSize(b) {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') {
    const k = b.toString('latin1', 12, 16);
    if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (k === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (k === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i + 9 < b.length;) {
      if (b[i] !== 0xff) { i += 1; continue; }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      if (m === 0xff || (m >= 0xd0 && m <= 0xd9)) { i += m === 0xff ? 1 : 2; continue; }
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return null;
}

async function open(file) {
  const raw = await readFile(file);
  if (raw.length < 12 || raw.readUInt32LE(0) !== 0x46546c67) return { doc: JSON.parse(raw.toString('utf8')), bin: null };
  let doc = null, bin = null;
  for (let at = 12; at + 8 <= raw.length;) {
    const size = raw.readUInt32LE(at), kind = raw.readUInt32LE(at + 4), body = raw.subarray(at + 8, at + 8 + size);
    if (kind === 0x4e4f534a) doc = JSON.parse(body.toString('utf8'));
    if (kind === 0x004e4942) bin = body;
    at += 8 + size;
  }
  if (!doc) throw new Error('The GLB has no scene description');
  return { doc, bin };
}

const multiply = (a, b) => { const o = Array(16).fill(0); for (let c = 0; c < 4; c += 1) for (let r = 0; r < 4; r += 1) for (let k = 0; k < 4; k += 1) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const matrix = (n) => {
  if (n.matrix) return n.matrix;
  const [x, y, z, w] = n.rotation ?? [0, 0, 0, 1], [a, b, c] = n.scale ?? [1, 1, 1], [p, q, s] = n.translation ?? [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * a, 2 * (x * y + z * w) * a, 2 * (x * z - y * w) * a, 0, 2 * (x * y - z * w) * b, (1 - 2 * (x * x + z * z)) * b, 2 * (y * z + x * w) * b, 0,
    2 * (x * z + y * w) * c, 2 * (y * z - x * w) * c, (1 - 2 * (x * x + y * y)) * c, 0, p, q, s, 1];
};

export async function inspect(file, { kind = 'prop', height } = {}) {
  const budget = BUDGETS[kind];
  if (!budget) throw new Error(`Kind must be one of ${Object.keys(BUDGETS).join(', ')}`);
  const { doc, bin } = await open(file), list = (k) => doc[k] ?? [];
  const fix = [], look = [], used = new Set(), names = new Set();
  const low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
  let triangles = 0, drawCalls = 0, mirrored = 0;
  const visit = (i, parent) => {
    const n = list('nodes')[i], m = multiply(parent, matrix(n));
    if (n.mesh !== undefined) {
      const det = m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5]);
      if (det < 0) mirrored += 1;
      for (const p of list('meshes')[n.mesh].primitives) {
        drawCalls += 1;
        const pos = list('accessors')[p.attributes.POSITION], count = p.indices === undefined ? pos.count : list('accessors')[p.indices].count;
        triangles += (p.mode ?? 4) === 4 ? count / 3 : (p.mode === 5 || p.mode === 6) ? count - 2 : 0;
        const mat = p.material === undefined ? null : list('materials')[p.material];
        if (p.material !== undefined) used.add(p.material);
        if (p.attributes.NORMAL === undefined) fix.push(`Mesh ${list('meshes')[n.mesh].name ?? n.mesh} has no normals, so light will look faceted.`);
        if (mat && JSON.stringify(mat).includes('Texture') && p.attributes.TEXCOORD_0 === undefined) fix.push(`Mesh ${list('meshes')[n.mesh].name ?? n.mesh} has textures but no UV map.`);
        if (pos.min && pos.max) for (let c = 0; c < 8; c += 1) {
          const v = [0, 1, 2].map((a) => ((c >> a) & 1 ? pos.max[a] : pos.min[a]));
          for (let a = 0; a < 3; a += 1) { const w = m[a] * v[0] + m[4 + a] * v[1] + m[8 + a] * v[2] + m[12 + a]; low[a] = Math.min(low[a], w); high[a] = Math.max(high[a], w); }
        }
      }
    }
    for (const c of n.children ?? []) visit(c, m);
  };
  const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  for (const root of list('scenes')[doc.scene ?? 0]?.nodes ?? []) visit(root, identity);
  if (!drawCalls) fix.push('There is nothing to draw in the default scene.');

  const images = [];
  for (const [i, img] of list('images').entries()) {
    let data = null;
    try {
      if (img.bufferView !== undefined) { const v = list('bufferViews')[img.bufferView]; data = bin.subarray(v.byteOffset ?? 0, (v.byteOffset ?? 0) + v.byteLength); }
      else if (img.uri?.startsWith('data:')) data = Buffer.from(img.uri.split(',')[1], 'base64');
      else data = await readFile(path.join(path.dirname(file), decodeURIComponent(img.uri)));
    } catch { fix.push(`Texture ${img.uri ?? i} is missing.`); }
    images.push({ name: img.name ?? img.uri ?? `image ${i}`, size: data && imageSize(data) });
  }
  // An uncompressed RGBA texture with mipmaps takes about 5.33 bytes per pixel on the graphics card.
  const memoryMb = images.reduce((n, i) => n + (i.size ? (i.size[0] * i.size[1] * 5.33) / 1048576 : 0), 0);
  for (const i of images) if (i.size && Math.max(...i.size) > budget.texture) fix.push(`Texture ${i.name} is ${i.size.join(' x ')}. The limit for a ${kind} is ${budget.texture}.`);

  for (const id of used) {
    const m = list('materials')[id], p = m.pbrMetallicRoughness ?? {};
    names.add(m.name ?? `material ${id}`);
    if (!p.baseColorTexture) look.push(`Material ${m.name ?? id} is one flat colour.`);
    if (!p.metallicRoughnessTexture) look.push(`Material ${m.name ?? id} has the same gloss everywhere. Real surfaces vary.`);
    if (!m.normalTexture) look.push(`Material ${m.name ?? id} has no normal map, so close up it will look like plastic.`);
    if (p.metallicRoughnessTexture === undefined && (p.metallicFactor ?? 1) > 0.05 && (p.metallicFactor ?? 1) < 0.95) look.push(`Material ${m.name ?? id} is half metal. Use 0 or 1.`);
  }
  if (list('meshes').some((m) => m.primitives.some((p) => p.material === undefined))) fix.push('Some surfaces have no material.');

  const size = high.map((h, a) => +(h - low[a]).toFixed(3));
  if (height && drawCalls) { const r = size[1] / height; if (r < 0.9 || r > 1.1) fix.push(`Height is ${size[1]} m, you expected ${height} m. Multiply the scale by ${(1 / r).toFixed(3)}.`); }
  else if (drawCalls && (Math.max(...size) > 200 || Math.max(...size) < 0.01)) fix.push(`Size is ${size.join(' x ')} m. The file probably uses centimetres or millimetres.`);
  if (drawCalls && Math.abs(low[1]) > Math.max(0.02, size[1] * 0.05)) look.push(`The lowest point is at ${low[1].toFixed(2)} m instead of 0, so the model may float or sink.`);
  if (mirrored) look.push(`${mirrored} parts use a negative scale, which flips normals in some engines.`);
  if (triangles > budget.triangles) fix.push(`${Math.round(triangles)} triangles. The limit for a ${kind} is ${budget.triangles}.`);
  if (drawCalls > budget.drawCalls) fix.push(`${drawCalls} draw calls. The limit for a ${kind} is ${budget.drawCalls}. Share materials or join meshes.`);
  if (memoryMb > budget.memoryMb) fix.push(`Textures need about ${memoryMb.toFixed(0)} MB on the graphics card. The limit for a ${kind} is ${budget.memoryMb} MB.`);
  const needs = doc.extensionsRequired ?? [];
  if (needs.length) look.push(`The game must support ${needs.join(', ')}.`);
  return { file, kind, triangles: Math.round(triangles), drawCalls, materials: [...names], images, memoryMb: +memoryMb.toFixed(1), sizeM: size, clips: list('animations').map((a, i) => a.name ?? `clip ${i}`), fix: [...new Set(fix)], look: [...new Set(look)] };
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const [file, ...rest] = process.argv.slice(2), o = {};
  for (let i = 0; i < rest.length; i += 2) o[rest[i].replace(/^--/, '')] = rest[i + 1];
  if (!file) { console.error('Usage: node inspect-model.mjs model.glb [--kind prop|hero|environment] [--height 1.8]'); process.exit(2); }
  try {
    const r = await inspect(file, { kind: o.kind, height: Number(o.height) || undefined });
    console.log(`${r.fix.length ? 'FIX' : 'OK'}  ${path.basename(file)}  ${r.triangles} triangles, ${r.drawCalls} draw calls, ${r.sizeM.join(' x ')} m, textures ${r.memoryMb} MB on the graphics card${r.clips.length ? `, clips ${r.clips.join(', ')}` : ''}`);
    for (const f of r.fix) console.log(`- fix: ${f}`);
    for (const l of r.look) console.log(`- look: ${l}`);
    process.exitCode = r.fix.length ? 1 : 0;
  } catch (error) { console.error(`Cannot read the model. ${error.message}`); process.exitCode = 2; }
}
