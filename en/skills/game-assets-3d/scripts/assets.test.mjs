import { test, beforeEach, afterEach } from 'node:test';
import { deepEqual, equal, match, ok, rejects } from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { deflateRawSync } from 'node:zlib';
import { get, search, unzip } from './assets.mjs';
import { imageSize, inspect } from './inspect-model.mjs';

const real = globalThis.fetch;
let dir, routes;
const md5 = (b) => createHash('md5').update(b).digest('hex');
beforeEach(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'assets-'));
  routes = {};
  // No test touches the network. Unknown addresses answer 404.
  globalThis.fetch = async (url) => {
    const body = routes[String(url).split('?')[0]];
    return body === undefined ? new Response('', { status: 404 }) : new Response(Buffer.isBuffer(body) ? body : JSON.stringify(body));
  };
});
afterEach(async () => { globalThis.fetch = real; await rm(dir, { recursive: true, force: true }); });

function zip(entries) {
  const parts = [], central = [];
  let at = 0;
  for (const [name, data] of entries) {
    const packed = deflateRawSync(data), n = Buffer.from(name), local = Buffer.alloc(30), c = Buffer.alloc(46);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(8, 8); local.writeUInt16LE(n.length, 26);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(8, 10); c.writeUInt32LE(packed.length, 20); c.writeUInt32LE(data.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(at, 42);
    parts.push(local, n, packed); central.push(c, n); at += 30 + n.length + packed.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 10); end.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, ...central, end]);
}
const model = (id, include, main = Buffer.from('{}')) => {
  routes[`https://api.polyhaven.com/info/${id}`] = { type: 2, name: id, authors: { Ada: 'All' }, dimensions: [1000, 2000, 500], polycount: 12 };
  routes[`https://api.polyhaven.com/files/${id}`] = { gltf: { '1k': { gltf: { url: `https://dl.polyhaven.org/${id}.gltf`, size: main.length, md5: md5(main), include } }, '4k': { gltf: { url: 'https://dl.polyhaven.org/big', size: 1, include: {} } } } };
  routes[`https://dl.polyhaven.org/${id}.gltf`] = main;
};

test('unzip restores packed files and refuses other data', () => {
  const [a, b] = unzip(zip([['a.txt', Buffer.from('hello')], ['b/c.txt', Buffer.from('x'.repeat(5000))]]));
  equal(a.data.toString(), 'hello');
  deepEqual([b.name, b.data.length], ['b/c.txt', 5000]);
  let message = '';
  try { unzip(Buffer.alloc(100)); } catch (e) { message = e.message; }
  match(message, /Not a zip/);
});

test('search puts a name match before a more popular description match', async () => {
  routes['https://api.polyhaven.com/assets'] = { shed: { name: 'Shed', tags: ['barrel'], download_count: 9999 }, Barrel_01: { name: 'Barrel 01', tags: [], download_count: 5 }, tree: { name: 'Tree', tags: [] } };
  deepEqual((await search('barrel', { type: 'model' })).map((a) => a.id), ['polyhaven:Barrel_01', 'polyhaven:shed']);
});

test('get saves files, the source list and credits', async () => {
  const tex = Buffer.from('picture');
  model('box', { 'textures/a.jpg': { url: 'https://dl.polyhaven.org/a.jpg', size: 7, md5: md5(tex) } });
  routes['https://dl.polyhaven.org/a.jpg'] = tex;
  const r = await get('polyhaven:box', { res: '2k', out: dir });
  equal(await readFile(path.join(r.path, 'textures/a.jpg'), 'utf8'), 'picture');
  const [entry] = JSON.parse(await readFile(path.join(dir, 'assets.json'), 'utf8'));
  deepEqual([entry.id, entry.author, entry.licence, entry.sizeM], ['polyhaven:box', 'Ada', 'CC0 1.0', [1, 2, 0.5]]);
  match(await readFile(path.join(dir, 'CREDITS.md'), 'utf8'), /\| box \| Ada \| CC0 1\.0 \|/);
});

test('a model whose file disagrees with the library gets a scale', async () => {
  const doc = (k) => Buffer.from(JSON.stringify(gltf({ nodes: [{ mesh: 0, scale: [k, k, k] }] })));
  model('huge', {}, doc(20)); model('right', {}, doc(2)); // the library says the longest side is 2 m
  equal((await get('polyhaven:huge', { out: dir })).scale, 0.1);
  equal((await get('polyhaven:right', { out: dir })).scale, undefined);
});

test('two downloads at once are both recorded', async () => {
  model('one', {}); model('two', {});
  await Promise.all([get('polyhaven:one', { out: dir }), get('polyhaven:two', { out: dir })]);
  equal(JSON.parse(await readFile(path.join(dir, 'assets.json'), 'utf8')).length, 2);
});

test('a file name cannot leave the folder and nothing half finished stays', async () => {
  model('bad', { '../../evil.txt': { url: 'https://dl.polyhaven.org/bad.gltf', size: 2 } });
  await rejects(get('polyhaven:bad', { out: dir }), /Refused file name/);
  ok(!existsSync(path.join(dir, 'models/bad')) && !existsSync(path.join(dir, 'models/bad.part')) && !existsSync(path.join(dir, 'assets.json')));
});

test('damaged, oversized, unknown and foreign downloads are refused', async () => {
  model('torn', {}); routes['https://dl.polyhaven.org/torn.gltf'] = Buffer.from('other');
  await rejects(get('polyhaven:torn', { out: dir }), /arrived damaged/);
  model('big', { 'x.bin': { url: 'https://dl.polyhaven.org/x', size: 900 * 1048576 } });
  await rejects(get('polyhaven:big', { out: dir }), /the limit is 60 MB/);
  model('far', { 'x.bin': { url: 'https://example.com/x', size: 1 } });
  await rejects(get('polyhaven:far', { out: dir }), /Refused address/);
  await rejects(get('polyhaven:../x', { out: dir }), /Use library:Name/);
});

test('an unreadable source list is reported, not replaced', async () => {
  model('one', {});
  await writeFile(path.join(dir, 'assets.json'), 'broken');
  await rejects(get('polyhaven:one', { out: dir }), /cannot be read/);
  equal(await readFile(path.join(dir, 'assets.json'), 'utf8'), 'broken');
});

const png = (w, h) => { const b = Buffer.alloc(33); b.writeUInt32BE(0x89504e47, 0); b.writeUInt32BE(w, 16); b.writeUInt32BE(h, 20); return b; };
const gltf = (extra = {}) => ({
  scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, scale: [2, 2, 2] }],
  meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 0, TEXCOORD_0: 0 }, indices: 1, material: 0 }] }],
  accessors: [{ count: 8, min: [-0.5, 0, -0.5], max: [0.5, 1, 0.5] }, { count: 36 }],
  materials: [{ name: 'paint', pbrMetallicRoughness: { baseColorTexture: { index: 0 }, metallicRoughnessTexture: { index: 0 } }, normalTexture: { index: 0 } }],
  images: [{ uri: `data:image/png;base64,${png(1024, 1024).toString('base64')}` }], ...extra,
});
const write = async (doc) => { const f = path.join(dir, 'm.gltf'); await writeFile(f, JSON.stringify(doc)); return f; };

test('inspect counts triangles, applies parent scale and accepts a good model', async () => {
  const r = await inspect(await write(gltf()), { height: 2 });
  deepEqual([r.triangles, r.drawCalls, r.sizeM, r.memoryMb, r.fix, r.look], [12, 1, [2, 2, 2], 5.3, [], []]);
});

test('inspect finds wrong scale, missing textures, flat materials and mirrored parts', async () => {
  const doc = gltf({ nodes: [{ mesh: 0, scale: [-200, 200, 200] }], images: [{ uri: 'gone.png' }], materials: [{ name: 'plain', pbrMetallicRoughness: { metallicFactor: 0.5 } }] });
  const r = await inspect(await write(doc), { height: 2 });
  match(r.fix.join(), /gone\.png is missing/);
  match(r.fix.join(), /Multiply the scale by 0\.010/);
  match(r.look.join(), /flat colour.*same gloss.*no normal map.*half metal.*negative scale/);
});

test('image sizes are read from PNG and JPEG headers', () => {
  deepEqual(imageSize(png(640, 480)), [640, 480]);
  deepEqual(imageSize(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc0, 0, 17, 8, 1, 0, 2, 0, 3, 0, 0, 0])), [512, 256]);
  equal(imageSize(Buffer.from('nothing here at all')), null);
});
