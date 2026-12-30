#!/usr/bin/env node
/**
 * Finds and downloads free CC0 models, textures and skies from Poly Haven and ambientCG.
 * Needs Node 22+. No account, no key, nothing to install.
 *
 *   node assets.mjs search "rusty barrel" [--type model|texture|hdri] [--limit 8] [--preview folder]
 *   node assets.mjs get polyhaven:Barrel_01 [--res 1k|2k|4k] [--out assets] [--max-mb 60]
 *   node assets.mjs get ambientcg:Metal064 --res 1k
 *
 * Every download is recorded in assets.json and CREDITS.md inside the output folder.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { inflateRawSync } from 'node:zlib';
import { inspect } from './inspect-model.mjs';

const AGENT = 'game-developer-agent/2.1 (https://github.com/aievolutionpl/game-developer-agent; asset search for game projects)';
const HOSTS = ['api.polyhaven.com', 'dl.polyhaven.org', 'cdn.polyhaven.com', 'ambientcg.com'];
const TYPES = { model: 'models', texture: 'textures', hdri: 'hdris' };
const MB = 1024 * 1024;

async function request(url, { trusted = true } = {}) {
  const at = new URL(url);
  if (at.protocol !== 'https:' || (trusted && !HOSTS.includes(at.hostname))) throw new Error(`Refused address ${url}`);
  for (let attempt = 1; ; attempt += 1) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': AGENT }, signal: AbortSignal.timeout(120_000) });
      if (r.ok) return r;
      if (r.status < 500 || attempt === 3) throw Object.assign(new Error(`${r.status} for ${url}`), { final: true });
    } catch (error) { if (error.final || attempt === 3) throw error; }
    await new Promise((done) => setTimeout(done, 800 * attempt));
  }
}
const json = async (url) => (await request(url)).json();

/** Keeps every written file inside the chosen folder. */
function inside(root, name) {
  const full = path.resolve(root, name), base = path.resolve(root);
  if (!full.startsWith(base + path.sep)) throw new Error(`Refused file name ${name}`);
  return full;
}

// ---------------------------------------------------------------- search

const words = (s) => String(s).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);

async function searchPolyHaven(query, type) {
  const all = await json(`https://api.polyhaven.com/assets?type=${TYPES[type]}`), want = words(query);
  return Object.entries(all).map(([id, a]) => {
    const name = words(`${id} ${a.name}`), rest = words([...(a.tags ?? []), ...(a.categories ?? []), a.description ?? ''].join(' '));
    const hits = want.map((w) => (name.some((n) => n.startsWith(w)) ? 3 : rest.some((n) => n.startsWith(w)) ? 1 : 0));
    return { id: `polyhaven:${id}`, name: a.name, type, score: hits.includes(0) ? hits.reduce((x, y) => x + y, 0) / 4 : hits.reduce((x, y) => x + y, 0),
      downloads: a.download_count ?? 0, triangles: a.polycount, sizeM: a.dimensions?.map((v) => +(v / 1000).toFixed(2)), thumb: a.thumbnail_url, page: `https://polyhaven.com/a/${id}` };
  }).filter((a) => a.score > 0);
}

async function searchAmbient(query, type) {
  if (type === 'model') return [];
  const kind = type === 'hdri' ? 'HDRI' : 'Material';
  const d = await json(`https://ambientcg.com/api/v2/full_json?type=${kind}&q=${encodeURIComponent(words(query).join(','))}&limit=20&sort=Popular&include=tagData,imageData`);
  return (d.foundAssets ?? []).map((a) => ({ id: `ambientcg:${a.assetId}`, name: a.displayName ?? a.assetId, type,
    score: words(query).filter((w) => a.tags?.some((t) => t.startsWith(w))).length * 2, downloads: a.downloadCount ?? 0,
    thumb: a.previewImage?.['512-JPG-FFFFFF'] ?? a.previewImage?.['256-JPG-FFFFFF'], page: `https://ambientcg.com/view?id=${a.assetId}` })).filter((a) => a.score > 0);
}

export async function search(query, { type, limit = 8 } = {}) {
  if (type && !TYPES[type]) throw new Error('Type must be model, texture or hdri');
  const jobs = (type ? [type] : Object.keys(TYPES)).flatMap((t) => [searchPolyHaven(query, t), searchAmbient(query, t)]);
  const done = await Promise.allSettled(jobs);
  if (done.every((d) => d.status === 'rejected')) throw new Error(`No library answered. ${done[0].reason.message}`);
  return done.flatMap((d) => d.value ?? []).sort((a, b) => b.score - a.score || b.downloads - a.downloads).slice(0, limit);
}

// ---------------------------------------------------------------- download

/** Reads a zip archive from memory. Only plain and deflated entries, which is what ambientCG uses. */
export function unzip(buffer) {
  let end = buffer.length - 22;
  while (end >= 0 && buffer.readUInt32LE(end) !== 0x06054b50) end -= 1;
  if (end < 0) throw new Error('Not a zip archive');
  const files = [];
  let at = buffer.readUInt32LE(end + 16);
  for (let i = 0; i < buffer.readUInt16LE(end + 10); i += 1) {
    if (buffer.readUInt32LE(at) !== 0x02014b50) throw new Error('Damaged zip archive');
    const method = buffer.readUInt16LE(at + 10), packed = buffer.readUInt32LE(at + 20), size = buffer.readUInt32LE(at + 24);
    const n = buffer.readUInt16LE(at + 28), local = buffer.readUInt32LE(at + 42), name = buffer.toString('utf8', at + 46, at + 46 + n);
    const from = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28), raw = buffer.subarray(from, from + packed);
    if (!name.endsWith('/')) {
      if (method !== 0 && method !== 8) throw new Error(`Unsupported compression in ${name}`);
      files.push({ name, data: method ? inflateRawSync(raw, { maxOutputLength: Math.max(size, 1) }) : Buffer.from(raw) });
    }
    at += 46 + n + buffer.readUInt16LE(at + 30) + buffer.readUInt16LE(at + 32);
  }
  return files;
}

// One naming scheme for both libraries, so loading code never changes.
const MAPS = [['color', /(^|_)(diff|diffuse|color|col|basecolor|albedo)(_|\.|$)/i], ['normal', /(nor_gl|normalgl)/i], ['roughness', /rough/i],
  ['metalness', /metal(ness|lic)?(_|\.|$)/i], ['ao', /(^|_)(ao|ambientocclusion)(_|\.|$)/i], ['height', /(disp|height)/i], ['arm', /(^|_)arm(_|\.|$)/i], ['opacity', /(opacity|alpha|mask)/i], ['emission', /emission/i]];
const mapName = (file) => MAPS.find(([, r]) => r.test(file))?.[0];

/** Closest available resolution that is not above the requested one, else the smallest. */
const pick = (levels, want) => { const have = Object.keys(levels).filter((k) => /^\d+k$/i.test(k)).sort((a, b) => parseInt(a, 10) - parseInt(b, 10)); return have.filter((k) => parseInt(k, 10) <= parseInt(want, 10)).at(-1) ?? have[0]; };

async function planPolyHaven(id, res) {
  const [info, files] = await Promise.all([json(`https://api.polyhaven.com/info/${id}`), json(`https://api.polyhaven.com/files/${id}`)]);
  const type = ['hdri', 'texture', 'model'][info.type], list = [];
  if (type === 'model') {
    if (!files.gltf) throw new Error(`${id} has no glTF version`);
    const level = pick(files.gltf, res), main = files.gltf[level].gltf;
    list.push({ name: `${id}.gltf`, ...main }, ...Object.entries(main.include ?? {}).map(([name, f]) => ({ name, ...f })));
  } else if (type === 'hdri') {
    const f = files.hdri[pick(files.hdri, res)].hdr;
    list.push({ name: `${id}.hdr`, ...f });
  } else {
    for (const [key, levels] of Object.entries(files)) {
      const map = mapName(key === 'Diffuse' ? 'diffuse' : key);
      const f = map && map !== 'arm' && levels[pick(levels, res)]?.jpg;
      if (f && !list.some((l) => l.name === `${map}.jpg`)) list.push({ name: `${map}.jpg`, ...f });
    }
  }
  return { type, list, info: { name: info.name, author: Object.keys(info.authors ?? {}).join(', '), page: `https://polyhaven.com/a/${id}`, library: 'Poly Haven',
    sizeM: info.dimensions?.map((v) => +(v / 1000).toFixed(3)), triangles: info.polycount } };
}

async function planAmbient(id, res) {
  const d = await json(`https://ambientcg.com/api/v2/full_json?id=${encodeURIComponent(id)}&include=downloadData,dimensionsData`), a = d.foundAssets?.find((x) => x.assetId === id);
  if (!a) throw new Error(`ambientCG has no ${id}`);
  const type = a.dataType === 'HDRI' ? 'hdri' : 'texture';
  const zips = Object.values(a.downloadFolders ?? {}).flatMap((f) => Object.values(f.downloadFiletypeCategories ?? {})).flatMap((c) => c.downloads ?? []);
  const levels = Object.fromEntries(zips.filter((z) => (type === 'hdri' ? /^\d+K/i : /^\d+K-JPG$/i).test(z.attribute)).map((z) => [z.attribute.match(/^\d+K/i)[0].toLowerCase(), z]));
  const z = levels[pick(levels, res)];
  if (!z) throw new Error(`${id} has no version this tool can unpack`);
  return { type, list: [{ name: z.fileName, url: z.fullDownloadPath ?? z.downloadLink, size: z.size, zip: true }],
    info: { name: a.displayName ?? id, author: 'ambientCG', page: `https://ambientcg.com/view?id=${id}`, library: 'ambientCG', sizeM: a.dimensionX ? [a.dimensionX / 100, a.dimensionY / 100] : undefined } };
}

export async function get(ref, { res = '1k', out = 'assets', maxMb = 60 } = {}) {
  const [library, id] = ref.split(':');
  if (!/^[\w-]+$/.test(id ?? '') || !/^\d+k$/i.test(res)) throw new Error('Use library:Name, for example polyhaven:Barrel_01, and a resolution such as 1k');
  const plan = await ({ polyhaven: planPolyHaven, ambientcg: planAmbient }[library] ?? (() => { throw new Error(`Unknown library ${library}`); }))(id, res);
  const total = plan.list.reduce((n, f) => n + (f.size ?? 0), 0);
  if (total > maxMb * MB) throw new Error(`${ref} at ${res} needs ${(total / MB).toFixed(1)} MB, the limit is ${maxMb} MB. Choose a lower --res or raise --max-mb.`);
  const folder = path.join(out, TYPES[plan.type], id), work = `${folder}.part`;
  await rm(work, { recursive: true, force: true });
  await mkdir(work, { recursive: true });
  const written = [];
  const save = async (name, data) => { const file = inside(work, name); await mkdir(path.dirname(file), { recursive: true }); await writeFile(file, data); written.push(name); };
  try {
    for (const f of plan.list) {
      const data = Buffer.from(await (await request(f.url)).arrayBuffer());
      if (f.md5 && createHash('md5').update(data).digest('hex') !== f.md5) throw new Error(`${f.name} arrived damaged. Try again.`);
      if (!f.zip) { await save(f.name, data); continue; }
      for (const e of unzip(data)) {
        const map = mapName(e.name.replace(id, '')), ext = path.extname(e.name).toLowerCase();
        if (plan.type === 'hdri' ? ['.hdr', '.exr'].includes(ext) : map && ['.jpg', '.png'].includes(ext)) await save(plan.type === 'hdri' ? `${id}${ext}` : `${map}${ext}`, e.data);
      }
    }
    if (!written.length) throw new Error(`${ref} contained no usable files`);
    if (plan.type === 'model' && plan.info.sizeM) {
      // Some files are ten times larger than the library says. Measure instead of trusting either.
      const { sizeM } = await inspect(path.join(work, `${id}.gltf`)), ratio = Math.max(...plan.info.sizeM) / Math.max(...sizeM);
      if (Number.isFinite(ratio) && ratio > 0 && Math.abs(ratio - 1) > 0.1) plan.info.scale = +ratio.toPrecision(3);
    }
    // Replace the finished folder in one move, so a failed download never leaves half an asset.
    await rm(folder, { recursive: true, force: true });
    await rename(work, folder);
  } catch (error) { await rm(work, { recursive: true, force: true }); throw error; }
  const entry = { id: ref, type: plan.type, ...plan.info, licence: 'CC0 1.0', res, folder: path.relative(out, folder).replaceAll('\\', '/'), files: written, megabytes: +(total / MB).toFixed(2), added: new Date().toISOString().slice(0, 10) };
  await record(out, entry);
  return { ...entry, path: folder };
}

/** Several downloads may finish together, so only one of them edits the list at a time. */
async function record(out, entry) {
  const lock = path.join(out, '.assets.lock');
  for (let i = 0; ; i += 1) {
    try { await mkdir(lock); break; } catch (error) {
      if (error.code !== 'EEXIST' && error.code !== 'EPERM') throw error;
      if (i === 100) throw new Error(`${lock} is still there. If no download is running, delete that folder.`);
      await new Promise((done) => setTimeout(done, 100));
    }
  }
  try { await write(out, entry); } finally { await rm(lock, { recursive: true, force: true }); }
}

async function write(out, entry) {
  const file = path.join(out, 'assets.json');
  let list = [];
  try { list = JSON.parse(await readFile(file, 'utf8')); } catch (error) { if (error.code !== 'ENOENT') throw new Error(`${file} cannot be read. Fix or move it first.`); }
  list = [...list.filter((a) => a.id !== entry.id), entry].sort((a, b) => a.id.localeCompare(b.id));
  await writeFile(file, `${JSON.stringify(list, null, 2)}\n`);
  await writeFile(path.join(out, 'CREDITS.md'), `# Assets\n\n| Asset | Author | Licence | Source |\n|---|---|---|---|\n${list.map((a) => `| ${a.name} | ${a.author} | ${a.licence} | [${a.library ?? 'link'}](${a.page}) |`).join('\n')}\n\nCC0 needs no credit. The authors gave their work away, so naming them is a fair thank you.\n`);
}

// ---------------------------------------------------------------- command line

async function main(argv) {
  const [command, subject, ...rest] = argv, o = {};
  for (let i = 0; i < rest.length; i += 2) o[rest[i].replace(/^--/, '')] = rest[i + 1];
  if (command === 'search' && subject) {
    const found = await search(subject, { type: o.type, limit: Number(o.limit ?? 8) });
    if (!found.length) { console.log('Nothing found. Use one or two plain English words, for example "crate" or "brick wall".'); return; }
    for (const a of found) console.log(`${a.id}  ${a.type}  ${a.name}${a.triangles ? `  ${a.triangles} triangles` : ''}${a.sizeM ? `  ${a.sizeM.join(' x ')} m` : ''}  ${a.page}`);
    if (o.preview) {
      await mkdir(o.preview, { recursive: true });
      await Promise.all(found.filter((a) => a.thumb).map(async (a) => {
        const r = await request(a.thumb, { trusted: false }), ext = (r.headers.get('content-type') ?? '').includes('png') ? 'png' : (r.headers.get('content-type') ?? '').includes('webp') ? 'webp' : 'jpg';
        await writeFile(path.join(o.preview, `${a.id.replace(':', '-')}.${ext}`), Buffer.from(await r.arrayBuffer()));
      }));
      console.log(`Pictures: ${path.resolve(o.preview)}`);
    }
    console.log('Source: Poly Haven and ambientCG. All CC0.');
  } else if (command === 'get' && subject) {
    const a = await get(subject, { res: o.res, out: o.out, maxMb: Number(o['max-mb'] ?? 60) });
    console.log(`Saved ${a.name} by ${a.author} (${a.licence}, ${a.megabytes} MB) in ${a.path}\n  ${a.files.join('\n  ')}`);
    if (a.sizeM) console.log(`Real size: ${a.sizeM.join(' x ')} m`);
    if (a.scale) console.log(`WRONG SCALE in the file. Load it with scale ${a.scale}. This is saved in assets.json.`);
  } else { console.error('Usage: node assets.mjs search "words" [--type model|texture|hdri] [--preview folder]\n       node assets.mjs get library:Name [--res 1k] [--out assets] [--max-mb 60]'); process.exitCode = 2; }
}
if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) main(process.argv.slice(2)).catch((error) => { console.error(error.message); process.exitCode = 1; });
