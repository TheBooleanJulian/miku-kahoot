// Community question packs, stored in R2 next to the built-in quiz (see docs/plans/2026-12-05-community-question-packs.md).
//
//   packs/<id>.json             the whole pack (rounds in the questions.json shape) + status + edit_hash
//   index/public/<id>           marker per listed pack, summary in customMetadata (no shared index file to race on)
//   index/pending/<id>          marker per pack waiting for review
//   packs-media/<id>/<file>     uploaded images, served at /media/packs/<id>/<file>
//
// Anyone can create a pack; the edit token returned on creation is the only key to change it (we keep its SHA-256).
// The id is the play code: anyone who has it can host the pack, but only public packs are listed.

export const DEFAULT_PACK = 'miku19';
export const LIMITS = {
  title: 80, description: 300, author: 40, rounds: 10, questionsPerRound: 50, question: 300, option: 120,
  explanation: 300, minTime: 5, maxTime: 120, packBytes: 200 * 1024, imageBytes: 2 * 1024 * 1024
};
export const PACK_IMAGE_EXT = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif' };
const ID_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'; // no 0/o/1/l/i: codes get read aloud at parties
const STATUSES = ['private', 'pending', 'public', 'rejected'];

export const isPackId = (id) => typeof id === 'string' && /^[a-z0-9]{8}$/.test(id);

function randomString(alphabet, n) {
  const bytes = crypto.getRandomValues(new Uint8Array(n));
  return [...bytes].map((b) => alphabet[b % alphabet.length]).join('');
}
export const newPackId = () => randomString(ID_ALPHABET, 8);
export function newToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export async function sha256(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// ── validation ───────────────────────────────────────────────────────────────────────────────────────────────
class Invalid extends Error {}
const fail = (msg) => { throw new Invalid(msg); };

function text(value, max, label, { required = false } = {}) {
  const s = value === undefined || value === null ? '' : String(value).trim();
  if (required && !s) fail(`${label} is required`);
  if (s.length > max) fail(`${label} is longer than ${max} characters`);
  return s;
}
const safeId = (s) => [...String(s ?? '')].filter((c) => /[A-Za-z0-9_-]/.test(c)).join('').slice(0, 40);

// Returns a clean pack body (title, description, author, rounds) or throws Invalid with a message for the editor.
export function cleanPack(body, packId) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) fail('body must be a JSON object');
  if (JSON.stringify(body).length > LIMITS.packBytes) fail('pack is too large');
  const out = {
    title: text(body.title, LIMITS.title, 'Title', { required: true }),
    description: text(body.description, LIMITS.description, 'Description'),
    author: text(body.author, LIMITS.author, 'Author'),
    rounds: []
  };
  if (!Array.isArray(body.rounds) || !body.rounds.length) fail('add at least one round');
  if (body.rounds.length > LIMITS.rounds) fail(`at most ${LIMITS.rounds} rounds`);
  const seen = new Set();
  body.rounds.forEach((r, ri) => {
    const where = `Round ${ri + 1}`;
    if (!r || typeof r !== 'object') fail(`${where} is not valid`);
    const type = r.type === 'image' ? 'image' : r.type === 'text' || r.type === undefined ? 'text' : fail(`${where}: type must be text or image`);
    if (!Array.isArray(r.questions) || !r.questions.length) fail(`${where} has no questions`);
    if (r.questions.length > LIMITS.questionsPerRound) fail(`${where} has more than ${LIMITS.questionsPerRound} questions`);
    const round = { id: `r${ri + 1}`, title: text(r.title, LIMITS.title, `${where} title`) || where, type, questions: [] };
    r.questions.forEach((q, qi) => {
      const at = `${where}, question ${qi + 1}`;
      if (!q || typeof q !== 'object') fail(`${at} is not valid`);
      let id = safeId(q.id);
      if (!id || seen.has(id)) id = `r${ri + 1}q${qi + 1}`;
      while (seen.has(id)) id += 'x';
      seen.add(id);
      if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 4) fail(`${at} needs 2 to 4 options`);
      const options = q.options.map((o, oi) => text(o, LIMITS.option, `${at}, option ${oi + 1}`, { required: true }));
      const picks = [].concat(q.correct).map(Number);
      if (!picks.length || picks.some((c) => !Number.isInteger(c) || c < 0 || c >= options.length)) fail(`${at}: mark the correct answer`);
      const unique = [...new Set(picks)].sort((a, b) => a - b);
      const time = Number(q.time_limit ?? 20);
      if (!Number.isInteger(time) || time < LIMITS.minTime || time > LIMITS.maxTime) fail(`${at}: time limit must be ${LIMITS.minTime}–${LIMITS.maxTime} seconds`);
      let media = null;
      if (q.media) {
        // Only this pack's own uploads: no hot-linked or tracking images from other sites.
        if (type !== 'image' || typeof q.media !== 'string' || !new RegExp(`^/media/packs/${packId}/[A-Za-z0-9_-]+\\.(jpe?g|png|webp|gif)$`).test(q.media)) fail(`${at}: image must be uploaded here`);
        media = q.media;
      }
      round.questions.push({
        id,
        question: text(q.question, LIMITS.question, `${at}`, { required: true }),
        options,
        correct: Array.isArray(q.correct) ? unique : unique[0],
        time_limit: time,
        explanation: text(q.explanation, LIMITS.explanation, `${at} explanation`),
        media
      });
    });
    out.rounds.push(round);
  });
  return out;
}

// ── storage ──────────────────────────────────────────────────────────────────────────────────────────────────
const packKey = (id) => `packs/${id}.json`;

export async function getPack(env, id) {
  if (!isPackId(id)) return null;
  const obj = await env.MEDIA.get(packKey(id));
  return obj ? obj.json() : null;
}

async function putPack(env, pack) {
  await env.MEDIA.put(packKey(pack.id), JSON.stringify(pack), { httpMetadata: { contentType: 'application/json' } });
  await syncMarkers(env, pack);
}

function summary(pack) {
  return {
    id: pack.id, title: pack.title, description: pack.description, author: pack.author, status: pack.status,
    updated: pack.updated, rounds: pack.rounds.length, questions: pack.rounds.reduce((n, r) => n + r.questions.length, 0)
  };
}

// R2 custom metadata values are strings.
const metadata = (pack) => Object.fromEntries(Object.entries(summary(pack)).map(([k, v]) => [k, String(v ?? '')]));

async function syncMarkers(env, pack) {
  for (const status of ['public', 'pending']) {
    const key = `index/${status}/${pack.id}`;
    if (pack.status === status) await env.MEDIA.put(key, '', { customMetadata: metadata(pack) });
    else await env.MEDIA.delete(key);
  }
}

export async function listPacks(env, status) {
  const out = [];
  let cursor;
  do {
    const page = await env.MEDIA.list({ prefix: `index/${status}/`, cursor, include: ['customMetadata'] });
    for (const o of page.objects) {
      const m = o.customMetadata || {};
      out.push({ ...m, rounds: Number(m.rounds || 0), questions: Number(m.questions || 0) });
    }
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return out.sort((a, b) => String(b.updated).localeCompare(String(a.updated)));
}

export async function createPack(env, body) {
  let id;
  for (let i = 0; i < 5 && !id; i++) {
    const candidate = newPackId();
    if (!(await env.MEDIA.get(packKey(candidate)))) id = candidate;
  }
  if (!id) throw new Error('could not allocate a pack id');
  const clean = cleanPack(body, id);
  const token = newToken();
  const now = new Date().toISOString();
  const pack = { id, ...clean, status: 'private', review_note: '', created: now, updated: now, edit_hash: await sha256(token) };
  await putPack(env, pack);
  return { pack, token };
}

export async function canEdit(pack, token) {
  if (!pack || !token) return false;
  const hash = await sha256(String(token));
  let diff = hash.length ^ pack.edit_hash.length;
  for (let i = 0; i < hash.length; i++) diff |= hash.charCodeAt(i) ^ (pack.edit_hash.charCodeAt(i) || 0);
  return diff === 0;
}

export async function updatePack(env, pack, body) {
  const clean = cleanPack(body, pack.id);
  const next = { ...pack, ...clean, updated: new Date().toISOString() };
  if (pack.status === 'public') next.status = 'pending'; // edits are reviewed again before they go public
  await putPack(env, next);
  await pruneMedia(env, next);
  return next;
}

export async function setStatus(env, pack, status, note = '') {
  if (!STATUSES.includes(status)) throw new Invalid('unknown status');
  const next = { ...pack, status, review_note: String(note || '').slice(0, 300) };
  await putPack(env, next);
  return next;
}

export async function deletePack(env, pack) {
  await env.MEDIA.delete(packKey(pack.id));
  await env.MEDIA.delete(`index/public/${pack.id}`);
  await env.MEDIA.delete(`index/pending/${pack.id}`);
  for (const key of await mediaKeys(env, pack.id)) await env.MEDIA.delete(key);
}

async function mediaKeys(env, id) {
  const keys = [];
  let cursor;
  do {
    const page = await env.MEDIA.list({ prefix: `packs-media/${id}/`, cursor });
    keys.push(...page.objects.map((o) => o.key));
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return keys;
}

async function pruneMedia(env, pack) {
  const used = new Set(pack.rounds.flatMap((r) => r.questions.map((q) => q.media).filter(Boolean)).map((m) => m.slice(1)));
  for (const key of await mediaKeys(env, pack.id)) if (!used.has(key.replace(/^packs-media\//, 'media/packs/'))) await env.MEDIA.delete(key);
}

export async function uploadPackImage(env, pack, file, questionId) {
  if (!file || typeof file === 'string') throw new Invalid('no file');
  const name0 = file.name || '';
  const ext = name0.includes('.') ? name0.slice(name0.lastIndexOf('.')).toLowerCase() : '';
  if (!PACK_IMAGE_EXT[ext]) throw new Invalid(`images only (jpg, png, webp, gif), not ${ext || 'this file'}`);
  if (file.size > LIMITS.imageBytes) throw new Invalid('image too large (max 2 MB)');
  const name = `${safeId(questionId) || 'q'}-${randomString(ID_ALPHABET, 4)}${ext}`; // fresh name: no stale caches
  await env.MEDIA.put(`packs-media/${pack.id}/${name}`, file.stream(), { httpMetadata: { contentType: PACK_IMAGE_EXT[ext] } });
  return `/media/packs/${pack.id}/${name}`;
}

// What a host sees before playing: no answers.
export function roundsSummary(quiz) {
  return (quiz.rounds || []).map((r) => ({ id: r.id, title: r.title, type: r.type, count: r.questions.length }));
}

export const ownerView = (pack) => {
  const { edit_hash, ...rest } = pack; // eslint-disable-line no-unused-vars
  return rest;
};
export { summary, Invalid };
