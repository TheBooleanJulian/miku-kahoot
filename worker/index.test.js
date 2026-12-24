// node --test   The Room Durable Object (driven with fake sockets) and the HTTP routes, against main.py's behaviour.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker, { Room, pointsFor, correctIndices, normalizeAnswer, isAdmin } from './index.js';

const QUIZ = {
  rounds: [
    { id: 'r1', title: 'Round 1', type: 'text', questions: [
      { question: 'Q1', options: ['a', 'b', 'c', 'd'], correct: 1, time_limit: 20 },
      { question: 'Q2', options: ['a', 'b', 'c', 'd'], correct: [0, 2], time_limit: 10, explanation: 'two' }
    ] }
  ]
};

class FakeWs {
  constructor() { this.sent = []; this.listeners = {}; this.closed = false; }
  send(s) { this.sent.push(JSON.parse(s)); }
  close() { this.closed = true; }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  emit(type, data) { for (const fn of this.listeners[type] || []) fn({ data: JSON.stringify(data) }); }
  last(type) { return [...this.sent].reverse().find((m) => m.type === type); }
}

const r2 = (objects = {}, meta = {}) => ({
  objects,
  meta,
  async get(k) { return k in objects ? { json: async () => JSON.parse(objects[k]), body: objects[k], writeHttpMetadata() {}, httpEtag: '"e"' } : null; },
  async put(k, v, opts = {}) { objects[k] = typeof v === 'string' ? v : '<stream>'; meta[k] = opts.customMetadata; },
  async delete(k) { delete objects[k]; delete meta[k]; },
  async list({ prefix = '' } = {}) {
    return { objects: Object.keys(objects).filter((k) => k.startsWith(prefix)).map((key) => ({ key, customMetadata: meta[key] })), truncated: false };
  }
});

async function room(clock = { t: 1000 }) {
  const r = new Room({}, { MEDIA: r2({ 'questions.json': JSON.stringify(QUIZ) }) });
  r.now = () => clock.t;
  const host = new FakeWs();
  await r.attachHost(host, '123456');
  return { r, host, clock };
}
const flush = () => new Promise((res) => setImmediate(res));

function addPlayer(r, name) {
  const ws = new FakeWs();
  r.attachPlayer(ws);
  ws.emit('message', { name, emoji: '🎤' });
  return ws;
}

test('scoring matches main.py: speed-scaled, floor, streak bonus from the third correct answer', () => {
  assert.equal(pointsFor(0, 20, 1), 1000);
  assert.equal(pointsFor(10, 20, 1), 550);
  assert.equal(pointsFor(25, 20, 1), 100);
  assert.equal(pointsFor(10, 20, 3), 605);
  assert.deepEqual(correctIndices({ correct: [2, 0] }), [0, 2]);
  assert.deepEqual(normalizeAnswer(null), []);
});

test('host gets a PIN; players join, are listed for the host, and get unique ids', async () => {
  const { r, host } = await room();
  assert.equal(host.sent[0].type, 'room_created');
  assert.equal(host.sent[0].pin, '123456');
  assert.deepEqual(host.sent[0].rounds, [{ id: 'r1', title: 'Round 1', type: 'text', count: 2 }]);
  const p = addPlayer(r, '  Miku  ');
  assert.equal(p.last('joined').name, 'Miku');
  assert.match(p.last('joined').player_id, /^Miku-\d{4}$/);
  assert.equal(host.last('players_update').count, 1);
});

test('a full question: answers, answer counts, reveal with per-player results', async () => {
  const { r, host, clock } = await room();
  const a = addPlayer(r, 'A');
  const b = addPlayer(r, 'B');
  host.emit('message', { action: 'start_round', round_index: 0 });
  await flush();
  assert.equal(a.last('round_intro').question_count, 2);
  host.emit('message', { action: 'next_question' });
  await flush();
  const q = a.last('question');
  assert.equal(q.question, 'Q1');
  assert.equal(q.multi, false);
  assert.equal('correct' in q, false); // never leak the answer
  assert.ok(a.last('timer'));

  clock.t += 10;
  a.emit('message', { action: 'answer', option: 1 });
  a.emit('message', { action: 'answer', option: 2 }); // second answer ignored
  b.emit('message', { action: 'answer', option: 3 });
  assert.deepEqual(host.last('answer_count'), { type: 'answer_count', answered: 2, total: 2 });

  host.emit('message', { action: 'reveal' });
  await flush();
  const reveal = host.last('reveal');
  assert.deepEqual(reveal.correct, [1]);
  assert.deepEqual(reveal.counts, [0, 1, 0, 1]);
  assert.equal(reveal.board[0].name, 'A');
  assert.deepEqual(a.last('your_result'), { type: 'your_result', correct: true, correct_option: [1], score: 550, points_added: 550, streak: 1, options: ['a', 'b', 'c', 'd'], explanation: '' });
  assert.equal(b.last('your_result').correct, false);
  r.stopTimer();
});

test('multi-answer questions need the exact set; finishing the round sends a leaderboard', async () => {
  const { r, host } = await room();
  const a = addPlayer(r, 'A');
  host.emit('message', { action: 'start_round', round_index: 0 });
  await flush();
  host.emit('message', { action: 'next_question' });
  await flush();
  host.emit('message', { action: 'next_question' });
  await flush();
  assert.equal(a.last('question').multi, true);
  a.emit('message', { action: 'answer', option: [2, 0] });
  host.emit('message', { action: 'reveal' });
  await flush();
  assert.equal(a.last('your_result').correct, true);
  host.emit('message', { action: 'next_question' });
  await flush();
  assert.deepEqual(a.last('leaderboard').round_done, true);
  host.emit('message', { action: 'end_game' });
  await flush();
  assert.equal(a.last('final').board.length, 1);
});

test('the timer reveals by itself when time runs out', async () => {
  const { r, host, clock } = await room();
  addPlayer(r, 'A');
  host.emit('message', { action: 'start_round', round_index: 0 });
  await flush();
  host.emit('message', { action: 'next_question' });
  await flush();
  clock.t += 25;
  await new Promise((res) => setTimeout(res, 300));
  assert.equal(r.state, 'reveal');
  assert.ok(host.last('reveal'));
  assert.equal(host.last('timer').remaining, 0);
});

test('kick removes a player; host leaving tells players and closes the room', async () => {
  const { r, host } = await room();
  const a = addPlayer(r, 'A');
  const b = addPlayer(r, 'B');
  host.emit('message', { action: 'kick', player_id: a.last('joined').player_id });
  await flush();
  assert.ok(a.last('kicked'));
  assert.equal(host.last('players_update').count, 1);
  host.emit('close');
  assert.ok(b.last('host_left'));
  assert.equal(r.host, null);
  const late = new FakeWs();
  r.attachPlayer(late);
  assert.deepEqual(late.sent[0], { type: 'error', message: 'Room not found' });
  assert.equal(late.closed, true);
});

// ── HTTP ──
const basic = (u, p) => ({ Authorization: 'Basic ' + btoa(`${u}:${p}`) });
const ENV = () => ({
  ADMIN_PASSWORD: 'pw',
  MEDIA: r2(),
  ASSETS: { fetch: async (req) => new Response(`file:${new URL(req.url).pathname}`) }
});
const call = (env, path, init = {}) => worker.fetch(new Request('https://k.example' + path, init), env);

test('pages are served by route only, with no-cache headers; raw .html paths 404', async () => {
  const env = ENV();
  const res = await call(env, '/play');
  assert.equal(await res.text(), 'file:/player.html');
  assert.match(res.headers.get('Cache-Control'), /no-store/);
  assert.equal((await call(env, '/admin.html')).status, 404);
  assert.equal(await (await call(env, '/shell/tbj-shell.js')).text(), 'file:/shell/tbj-shell.js');
  assert.equal((await call(env, '/shell/other.js')).status, 404);
});

test('admin needs Basic Auth, and is disabled without ADMIN_PASSWORD', async () => {
  const env = ENV();
  const res = await call(env, '/admin');
  assert.equal(res.status, 401);
  assert.match(res.headers.get('WWW-Authenticate'), /Basic/);
  assert.equal((await call(env, '/admin', { headers: basic('admin', 'wrong') })).status, 401);
  assert.equal(await (await call(env, '/admin', { headers: basic('admin', 'pw') })).text(), 'file:/admin.html');
  assert.equal(isAdmin(new Request('https://k', { headers: basic('admin', 'xymiku39') }), {}), false);
});

test('rounds come from the bundled quiz until an admin saves one to R2', async () => {
  const env = ENV();
  const bundled = await (await call(env, '/api/rounds')).json();
  assert.ok(bundled.length >= 1);
  const save = await call(env, '/api/questions', { method: 'POST', headers: basic('admin', 'pw'), body: JSON.stringify(QUIZ) });
  assert.deepEqual(await save.json(), { ok: true, rounds: 1 });
  assert.deepEqual(await (await call(env, '/api/rounds')).json(), [{ id: 'r1', title: 'Round 1', type: 'text', count: 2 }]);
  const bad = await call(env, '/api/questions', { method: 'POST', headers: basic('admin', 'pw'), body: '{"x":1}' });
  assert.deepEqual(await bad.json(), { error: 'missing "rounds" list' });
});

test('media upload checks type and stores under media/<kind>/<sanitised id><ext>', async () => {
  const env = ENV();
  const fd = new FormData();
  fd.append('file', new File(['x'], 'pic.PNG', { type: 'image/png' }));
  const ok = await call(env, '/api/media?question_id=q1/../evil', { method: 'POST', headers: basic('admin', 'pw'), body: fd });
  assert.deepEqual(await ok.json(), { ok: true, media: '/media/images/q1evil.png' });
  assert.ok('media/images/q1evil.png' in env.MEDIA.objects);
  const fd2 = new FormData();
  fd2.append('file', new File(['x'], 'run.exe'));
  assert.deepEqual(await (await call(env, '/api/media', { method: 'POST', headers: basic('admin', 'pw'), body: fd2 })).json(), { error: 'unsupported file type: .exe' });
  assert.equal((await call(env, '/media/images/q1evil.png')).status, 200);
  assert.equal((await call(env, '/media/images/missing.png')).status, 404);
});

// ── community packs ──
const PACK = {
  title: 'Office Party', description: 'Q4 social', author: 'Sam',
  rounds: [{ title: 'Warm-up', type: 'text', questions: [
    { id: 'a', question: 'Capital of France?', options: ['Paris', 'Rome'], correct: 0, time_limit: 15 },
    { id: 'b', question: 'Pick the evens', options: ['1', '2', '3', '4'], correct: [3, 1] }
  ] }]
};
const jsonReq = (method, body, headers = {}) => ({ method, headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
async function makePack(env, body = PACK) {
  const res = await call(env, '/api/packs', jsonReq('POST', body));
  assert.equal(res.status, 201);
  return res.json();
}

test('anyone can create a pack: it gets a code and an edit token, and only the token hash is stored', async () => {
  const env = ENV();
  const { pack, token } = await makePack(env);
  assert.match(pack.id, /^[a-z0-9]{8}$/);
  assert.equal(pack.status, 'private');
  assert.equal('edit_hash' in pack, false);
  const stored = JSON.parse(env.MEDIA.objects[`packs/${pack.id}.json`]);
  assert.equal(stored.edit_hash.length, 64);
  assert.equal(JSON.stringify(stored).includes(token), false);
  assert.deepEqual(stored.rounds[0].questions[1].correct, [1, 3]);
  assert.equal(stored.rounds[0].questions[1].time_limit, 20);
  // private packs are playable by code but not listed
  assert.deepEqual(await (await call(env, '/api/packs')).json(), []);
  const rounds = await (await call(env, `/api/packs/${pack.id}/rounds`)).json();
  assert.equal(rounds.title, 'Office Party');
  assert.deepEqual(rounds.rounds, [{ id: 'r1', title: 'Warm-up', type: 'text', count: 2 }]);
  assert.equal(JSON.stringify(rounds).includes('correct'), false); // no answers before the game
});

test('pack validation rejects bad input with a message for the editor', async () => {
  const env = ENV();
  const bad = async (body) => (await (await call(env, '/api/packs', jsonReq('POST', body))).json()).error;
  assert.match(await bad({ rounds: PACK.rounds }), /Title is required/);
  assert.match(await bad({ title: 'x', rounds: [] }), /at least one round/);
  assert.match(await bad({ title: 'x', rounds: [{ questions: [{ question: 'q', options: ['a'], correct: 0 }] }] }), /2 to 4 options/);
  assert.match(await bad({ title: 'x', rounds: [{ questions: [{ question: 'q', options: ['a', 'b'], correct: 5 }] }] }), /correct answer/);
  assert.match(await bad({ title: 'x', rounds: [{ type: 'audio', questions: [] }] }), /text or image/);
  assert.match(await bad({ title: 'x', rounds: [{ type: 'image', questions: [{ question: 'q', options: ['a', 'b'], correct: 0, media: 'https://evil.example/pixel.gif' }] }] }), /uploaded here/);
  assert.equal(Object.keys(env.MEDIA.objects).length, 0);
});

test('editing needs the token; editing a public pack sends it back for review', async () => {
  const env = ENV();
  const { pack, token } = await makePack(env);
  const url = `/api/packs/${pack.id}`;
  assert.equal((await call(env, url)).status, 403);
  assert.equal((await call(env, url, jsonReq('PUT', PACK, { 'X-Edit-Token': 'nope' }))).status, 403);
  assert.equal((await (await call(env, url, { headers: { 'X-Edit-Token': token } })).json()).title, 'Office Party');

  // submit → pending (admin queue) → approve → public list
  const sub = await (await call(env, `${url}/submit`, { method: 'POST', headers: { 'X-Edit-Token': token } })).json();
  assert.equal(sub.pack.status, 'pending');
  assert.equal((await call(env, `/api/admin/packs/${pack.id}/approve`, { method: 'POST' })).status, 401);
  const queue = await (await call(env, '/api/admin/packs', { headers: basic('admin', 'pw') })).json();
  assert.deepEqual(queue.pending.map((p) => p.id), [pack.id]);
  await call(env, `/api/admin/packs/${pack.id}/approve`, { method: 'POST', headers: basic('admin', 'pw') });
  const listed = await (await call(env, '/api/packs')).json();
  assert.equal(listed[0].id, pack.id);
  assert.equal(listed[0].questions, 2);

  const edited = await (await call(env, url, jsonReq('PUT', { ...PACK, title: 'Edited' }, { 'X-Edit-Token': token }))).json();
  assert.equal(edited.pack.status, 'pending');
  assert.deepEqual(await (await call(env, '/api/packs')).json(), []);

  await call(env, `/api/admin/packs/${pack.id}/reject`, { method: 'POST', headers: basic('admin', 'pw'), body: '{"note":"spam"}' });
  const after = await (await call(env, url, { headers: { 'X-Edit-Token': token } })).json();
  assert.equal(after.status, 'rejected');
  assert.equal(after.review_note, 'spam');
});

test('pack images: images only, 2 MB cap, served with nosniff, unused ones pruned on save, all removed on delete', async () => {
  const env = ENV();
  const { pack, token } = await makePack(env);
  const upload = async (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return (await call(env, `/api/packs/${pack.id}/media?question_id=a`, { method: 'POST', headers: { 'X-Edit-Token': token }, body: fd })).json();
  };
  assert.match((await upload(new File(['x'], 'clip.mp3'))).error, /images only/);
  assert.match((await upload(new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'big.png'))).error, /too large/);
  const ok = await upload(new File(['x'], 'pic.png'));
  assert.match(ok.media, new RegExp(`^/media/packs/${pack.id}/a-[a-z0-9]{4}\\.png$`));
  const res = await call(env, ok.media);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
  const stray = await upload(new File(['y'], 'other.png'));

  const withImage = { ...PACK, rounds: [{ title: 'Pics', type: 'image', questions: [{ id: 'a', question: 'Who?', options: ['x', 'y'], correct: 0, media: ok.media }] }] };
  const saved = await call(env, `/api/packs/${pack.id}`, jsonReq('PUT', withImage, { 'X-Edit-Token': token }));
  assert.equal(saved.status, 200);
  assert.equal((await call(env, ok.media)).status, 200);
  assert.equal((await call(env, stray.media)).status, 404); // pruned

  await call(env, `/api/packs/${pack.id}`, { method: 'DELETE', headers: { 'X-Edit-Token': token } });
  assert.deepEqual(Object.keys(env.MEDIA.objects), []);
});

test('the rate limit binding blocks pack creation when exceeded', async () => {
  const env = { ...ENV(), WRITE_LIMIT: { limit: async () => ({ success: false }) } };
  const res = await call(env, '/api/packs', jsonReq('POST', PACK));
  assert.equal(res.status, 429);
});

test('a host can switch the room to a pack: players get its title, and the game uses its questions', async () => {
  const env = ENV();
  const { pack } = await makePack(env);
  const r = new Room({}, env);
  const host = new FakeWs();
  await r.attachHost(host, '654321');
  const a = addPlayer(r, 'A');
  assert.equal(a.last('joined').title, 'MIKU-19 Birthday Quiz');

  host.emit('message', { action: 'select_pack', pack_id: 'zzzzzzzz' });
  await flush();
  assert.equal(host.last('pack_error').message, 'No quiz with that code');

  host.emit('message', { action: 'select_pack', pack_id: pack.id.toUpperCase() });
  await flush();
  assert.equal(host.last('pack_selected').title, 'Office Party');
  assert.equal(a.last('quiz_info').title, 'Office Party');
  host.emit('message', { action: 'start_round', round_index: 0 });
  await flush();
  host.emit('message', { action: 'next_question' });
  await flush();
  assert.equal(a.last('question').question, 'Capital of France?');
  host.emit('message', { action: 'select_pack', pack_id: 'miku19' }); // ignored mid-question
  await flush();
  assert.equal(r.packId, pack.id);
  host.emit('message', { action: 'reveal' });
  await flush();
  host.emit('message', { action: 'select_pack', pack_id: 'miku19' });
  await flush();
  assert.equal(host.last('pack_selected').pack_id, 'miku19');
});
