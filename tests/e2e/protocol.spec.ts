import { test, expect, type APIRequestContext } from '@playwright/test';
import { request as httpRequest } from 'node:http';
import {
  HEARTBEAT_REQUEST,
  generateToken,
  type RoomSnapshot,
  type ServerMessage,
} from '../../shared/protocol';

const base = process.env.TIMEFOLD_BASE_URL ?? 'http://127.0.0.1:8788';

test('audit: native creation limiter rejects a local flood before room allocation', async ({
  request,
}) => {
  // Local-only, invalid bodies: exercise the actual binding without creating rooms.
  // The production edge supplies this header; browsers cannot choose their IP key.
  const statuses: number[] = [];
  for (let i = 0; i < 31; i++) {
    const response = await request.post('/api/rooms', {
      headers: { 'CF-Connecting-IP': '198.51.100.27' },
      data: { name: 'Invalid', token: 'bad' },
    });
    statuses.push(response.status());
  }
  expect(statuses.slice(0, 30)).toEqual(Array(30).fill(401));
  expect(statuses[30]).toBe(429);
});

test('audit: stalled join uploads cannot hold up authenticated room actions', async ({
  request,
}) => {
  const a = await create(request);
  const client = await connect(a.code, a.token);
  const slow = httpRequest(`${base}/api/rooms/${a.code}/join`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  slow.on('error', () => {});
  try {
    await expect.poll(() => client.state()?.game?.stage).toBe('lobby');
    slow.write('{');
    await new Promise((resolve) => setTimeout(resolve, 200));
    client.send({
      type: 'action',
      sequence: 1,
      runId: client.state()!.game!.runId,
      action: { kind: 'ready', value: true },
    });
    await expect.poll(() => client.state()?.game?.ready.length, { timeout: 2000 }).toBe(1);
  } finally {
    slow.destroy();
    client.socket.close();
  }
});

test('audit: oversized and binary frames are bounded on real WebSockets', async ({ request }) => {
  const a = await create(request);
  for (const payload of ['x'.repeat(1025), new Uint8Array(1025)]) {
    const client = await connect(a.code, a.token);
    try {
      await expect.poll(() => client.state()?.game?.stage).toBe('lobby');
      for (let i = 0; i < 16; i++) client.socket.send(payload);
      await expect.poll(() => client.closeCode()).toBe(4003);
    } finally {
      client.socket.close();
    }
  }
});
async function create(request: APIRequestContext) {
  const token = generateToken();
  const response = await request.post('/api/rooms', { data: { name: 'Ada', token } });
  expect(response.status()).toBe(201);
  return { ...((await response.json()) as { code: string; playerId: string }), token };
}
async function join(request: APIRequestContext, code: string, name: string) {
  const token = generateToken();
  const response = await request.post(`/api/rooms/${code}/join`, { data: { name, token } });
  expect(response.ok()).toBe(true);
  return { ...((await response.json()) as { playerId: string }), token };
}
async function connect(code: string, token?: string) {
  const socket = new WebSocket(`${base.replace('http', 'ws')}/api/rooms/${code}/socket`);
  const messages: ServerMessage[] = [];
  let closeCode: number | undefined;
  socket.onmessage = (event) => messages.push(JSON.parse(String(event.data)) as ServerMessage);
  socket.onclose = (event) => {
    closeCode = event.code;
  };
  await new Promise<void>((resolve, reject) => {
    socket.onopen = () => resolve();
    socket.onerror = () => reject(new Error('WebSocket failed'));
  });
  if (token) socket.send(JSON.stringify({ type: 'auth', token }));
  return {
    socket,
    messages,
    send: (message: unknown) => socket.send(JSON.stringify(message)),
    // Auto-pongs may overtake application handlers. Noncanonical JSON deliberately
    // reaches the compatibility handler when a test needs a processing barrier.
    barrier: () => socket.send('{ "type": "ping" }'),
    state: () =>
      messages.filter((message) => message.type === 'state').at(-1)?.room as
        RoomSnapshot | undefined,
    closeCode: () => closeCode,
  };
}

test('runtime heartbeats preserve presence; silence pauses once and reconnect needs resume', async ({
  request,
}) => {
  test.setTimeout(90_000);
  const a = await create(request);
  const b = await join(request, a.code, 'Lin');
  const first = await connect(a.code, a.token);
  const second = await connect(a.code, b.token);
  let replacement: Awaited<ReturnType<typeof connect>> | undefined;
  const heartbeat = setInterval(() => first.socket.send(HEARTBEAT_REQUEST), 15_000);
  try {
    await expect.poll(() => first.state()?.players.filter((p) => p.connected).length).toBe(2);
    const runId = first.state()!.game!.runId;
    for (const client of [first, second])
      client.send({ type: 'action', runId, sequence: 1, action: { kind: 'ready', value: true } });
    await expect.poll(() => first.state()?.game?.ready.length).toBe(2);
    first.send({ type: 'action', runId, sequence: 2, action: { kind: 'start' } });
    await expect.poll(() => second.state()?.game?.stage).toBe('power');
    const revision = first.state()!.revision;
    await expect
      .poll(() => first.messages.some((m) => m.type === 'pong'), { timeout: 20_000 })
      .toBe(true);
    expect(first.state()!.revision).toBe(revision);
    await expect.poll(() => second.closeCode(), { timeout: 50_000 }).toBe(4000);
    await expect.poll(() => first.state()?.game?.paused).toBe(true);
    expect(first.state()!.players.filter((p) => p.connected)).toHaveLength(1);
    expect(first.state()!.game!.remainingMs).toBeGreaterThan(420_000);
    expect(first.state()!.game!.expired).toBe(false);
    replacement = await connect(a.code, b.token);
    await expect.poll(() => first.state()?.players.filter((p) => p.connected).length).toBe(2);
    expect(first.state()!.game!.paused).toBe(true);
    first.send({ type: 'action', runId, sequence: 3, action: { kind: 'resume' } });
    await expect.poll(() => replacement?.state()?.game?.running).toBe(true);
    expect(replacement.state()!.game!.paused).toBe(false);
  } finally {
    clearInterval(heartbeat);
    first.socket.close();
    second.socket.close();
    replacement?.socket.close();
  }
});

test('automatic pongs cannot extend the unauthenticated ten-second deadline', async ({
  request,
}) => {
  const a = await create(request);
  const client = await connect(a.code);
  const heartbeat = setInterval(() => client.socket.send(HEARTBEAT_REQUEST), 2000);
  try {
    await expect.poll(() => client.messages.some((m) => m.type === 'pong')).toBe(true);
    await expect.poll(() => client.closeCode(), { timeout: 15_000 }).toBe(4000);
    expect(client.messages.some((m) => m.type === 'state')).toBe(false);
  } finally {
    clearInterval(heartbeat);
    client.socket.close();
  }
});

test('real WebSockets deduplicate replayed actions and serialize concurrent signals', async ({
  request,
}) => {
  const a = await create(request);
  const b = await join(request, a.code, 'Lin');
  const first = await connect(a.code, a.token);
  const second = await connect(a.code, b.token);
  try {
    await expect
      .poll(() => first.state()?.players.filter((player) => player.connected).length)
      .toBe(2);
    first.send({ type: 'signal', sequence: 1, count: 999 });
    first.send({ type: 'signal', sequence: 1 });
    second.send({ type: 'signal', sequence: 1 });
    await expect.poll(() => second.state()?.signal.count).toBe(2);
    await expect.poll(() => first.state()?.signal.count).toBe(2);
    first.send({ type: 'signal', sequence: 1 });
    first.barrier();
    await expect.poll(() => first.messages.at(-1)?.type).toBe('pong');
    expect(first.state()?.signal.count).toBe(2);
    expect(JSON.stringify(second.messages)).not.toContain(a.token);
    expect(JSON.stringify(first.state())).not.toContain('tokenHash');
    first.send({ type: 'signal', sequence: 50 });
    await expect.poll(() => first.messages.at(-1)?.type).toBe('error');
    expect(first.state()?.signal.count).toBe(2);
  } finally {
    first.socket.close();
    second.socket.close();
  }
});

test('unauthenticated and forged sessions receive no room snapshot', async ({ request }) => {
  const room = await create(request);
  const client = await connect(room.code);
  try {
    client.send({ type: 'signal', sequence: 1 });
    await expect.poll(() => client.closeCode()).toBe(4003);
    expect(client.messages.some((message) => message.type === 'state')).toBe(false);
  } finally {
    client.socket.close();
  }
  const forged = await connect(room.code, generateToken());
  try {
    await expect.poll(() => forged.closeCode()).toBe(4003);
    expect(forged.messages.some((message) => message.type === 'state')).toBe(false);
  } finally {
    forged.socket.close();
  }
});

test('reconnecting replaces the old socket without adding a player', async ({ request }) => {
  const room = await create(request);
  const first = await connect(room.code, room.token);
  await expect.poll(() => first.state()?.players.length).toBe(1);
  const replacement = await connect(room.code, room.token);
  try {
    await expect.poll(() => first.closeCode()).toBe(4001);
    await expect.poll(() => replacement.state()?.players[0]?.connected).toBe(true);
    expect(replacement.state()?.players).toHaveLength(1);
    expect(replacement.state()?.players[0]?.id).toBe(room.playerId);
  } finally {
    first.socket.close();
    replacement.socket.close();
  }
});

test('concurrent joins cannot overfill the room and repeated joins are idempotent', async ({
  request,
}) => {
  const room = await create(request);
  const token = generateToken();
  const repeated = await Promise.all(
    Array.from({ length: 3 }, () =>
      request.post(`/api/rooms/${room.code}/join`, { data: { name: 'Lin', token } }),
    ),
  );
  const identities = await Promise.all(
    repeated.map(async (response) => {
      expect(response.status()).toBe(200);
      return (await response.json()).playerId as string;
    }),
  );
  expect(new Set(identities).size).toBe(1);
  const raced = await Promise.all(
    ['Sam', 'Pat', 'Alex'].map((name) =>
      request.post(`/api/rooms/${room.code}/join`, { data: { name, token: generateToken() } }),
    ),
  );
  expect(raced.map((response) => response.status()).sort()).toEqual([200, 409, 409]);
});

test('HTTP validation rejects cross-origin mutations, malformed bodies and unsupported routes', async ({
  request,
}) => {
  const crossOrigin = await request.post('/api/rooms', {
    headers: { Origin: 'https://unrelated.example' },
    data: { name: 'Ada', token: generateToken() },
  });
  expect(crossOrigin.status()).toBe(403);
  const malformed = await request.post('/api/rooms', {
    headers: { 'Content-Type': 'application/json' },
    data: '{',
  });
  expect(malformed.status()).toBe(400);
  const huge = await request.post('/api/rooms', {
    data: { name: 'a'.repeat(3000), token: generateToken() },
  });
  expect(huge.status()).toBe(413);
  const invalidToken = await request.post('/api/rooms', {
    data: { name: 'Ada', token: 'not-secret-enough' },
  });
  expect(invalidToken.status()).toBe(401);
  expect((await request.get('/api/unknown')).status()).toBe(404);
  const room = await create(request);
  expect((await request.get(`/api/rooms/${room.code}/socket`)).status()).toBe(426);
  expect((await request.get(`/api/rooms/${room.code}/join`)).status()).toBe(405);
});

test('real game protocol keeps clues private and serializes simultaneous permitted and forged actions', async ({
  request,
}) => {
  const a = await create(request),
    b = await join(request, a.code, 'Lin'),
    c = await join(request, a.code, 'Sam');
  const clients = await Promise.all([a, b, c].map((x) => connect(a.code, x.token)));
  try {
    await expect.poll(() => clients[0].state()?.players.filter((p) => p.connected).length).toBe(3);
    const runId = clients[0].state()!.game!.runId;
    for (const client of clients)
      client.send({ type: 'action', runId, sequence: 1, action: { kind: 'ready', value: true } });
    await expect.poll(() => clients[0].state()?.game?.ready.length).toBe(3);
    clients[0].send({ type: 'action', runId, sequence: 2, action: { kind: 'start' } });
    await expect.poll(() => clients[2].state()?.game?.stage).toBe('power');
    expect(clients[0].state()?.game?.clues).toEqual({});
    expect(clients[2].state()?.game?.clues).toEqual({ coil: 'WAVE', intact: 'UPPER' });
    expect(clients[1].state()?.game?.clues.routing?.WAVE).toBe('C');
    clients[0].send({ type: 'action', runId, sequence: 3, action: { kind: 'feed', value: 'C' } });
    clients[2].send({ type: 'action', runId, sequence: 2, action: { kind: 'feed', value: 'A' } });
    clients[1].send({
      type: 'action',
      runId,
      sequence: 2,
      action: { kind: 'bridge', value: 'UPPER' },
    });
    await expect.poll(() => clients[0].state()?.game?.stage).toBe('wall');
    expect(clients[0].state()?.game?.feed).toBe('C');
    await expect
      .poll(() =>
        clients[2].messages.some(
          (m) =>
            m.type === 'error' &&
            ['Only 1986 can use this control.', 'This station is not available now.'].includes(
              m.message,
            ),
        ),
      )
      .toBe(true);
    // Across independent sockets either rejection is valid. A ping on that same
    // socket is a processing barrier; rejection must not consume sequence 2.
    clients[2].barrier();
    await expect.poll(() => clients[2].messages.at(-1)?.type).toBe('pong');
    expect(clients[2].messages.filter((m) => m.type === 'state').at(-1)?.acknowledgedSequence).toBe(
      1,
    );
    expect(clients[2].state()?.game?.feed).toBe('C');
    expect(clients[2].state()?.game?.bridge).toBe('UPPER');
    clients[2].send({
      type: 'action',
      runId,
      sequence: 2,
      action: { kind: 'chat', text: 'Still here.' },
    });
    await expect
      .poll(
        () => clients[2].messages.filter((m) => m.type === 'state').at(-1)?.acknowledgedSequence,
      )
      .toBe(2);
    clients[0].send({ type: 'action', runId, sequence: 3, action: { kind: 'feed', value: 'A' } });
    clients[0].barrier();
    await expect.poll(() => clients[0].messages.at(-1)?.type).toBe('pong');
    expect(clients[0].state()?.game?.feed).toBe('C');
    for (const client of clients) {
      const payload = JSON.stringify(client.messages);
      // The solution is a string value. A countdown such as 479249 ms (or a
      // random UUID containing those digits) is not a leaked sequence.
      expect(payload).not.toContain('"4792"');
      expect(payload).not.toContain('tokenHash');
      expect(payload).not.toContain('"config"');
    }
  } finally {
    for (const c of clients) c.socket.close();
  }
});

for (const order of ['feed-first', 'bridge-first'] as const)
  for (const rejectAt of ['power', 'wall'] as const)
    test('authoritative ' + order + ' with forged action at ' + rejectAt, async ({ request }) => {
      const a = await create(request),
        b = await join(request, a.code, 'Lin'),
        c = await join(request, a.code, 'Sam');
      const clients = await Promise.all([a, b, c].map((p) => connect(a.code, p.token)));
      try {
        await expect
          .poll(() => clients[0].state()?.players.filter((p) => p.connected).length)
          .toBe(3);
        const runId = clients[0].state()!.game!.runId;
        for (const client of clients)
          client.send({
            type: 'action',
            runId,
            sequence: 1,
            action: { kind: 'ready', value: true },
          });
        await expect.poll(() => clients[0].state()?.game?.ready.length).toBe(3);
        clients[0].send({ type: 'action', runId, sequence: 2, action: { kind: 'start' } });
        await expect.poll(() => clients[2].state()?.game?.stage).toBe('power');
        async function reject() {
          const before = clients[2].state()!;
          clients[2].send({
            type: 'action',
            runId,
            sequence: 2,
            action: { kind: 'feed', value: 'A' },
          });
          await expect
            .poll(() => clients[2].messages.filter((m) => m.type === 'error').at(-1)?.message)
            .toBe(
              rejectAt === 'power'
                ? 'Only 1986 can use this control.'
                : 'This station is not available now.',
            );
          clients[2].barrier();
          await expect.poll(() => clients[2].messages.at(-1)?.type).toBe('pong');
          expect(clients[2].state()).toEqual(before);
          expect(
            clients[2].messages.filter((m) => m.type === 'state').at(-1)?.acknowledgedSequence,
          ).toBe(1);
        }
        if (rejectAt === 'power') await reject();
        const first = order === 'feed-first' ? 0 : 1;
        const send = (i: number) =>
          clients[i].send({
            type: 'action',
            runId,
            sequence: i === 0 ? 3 : 2,
            action: i === 0 ? { kind: 'feed', value: 'C' } : { kind: 'bridge', value: 'UPPER' },
          });
        send(first);
        await expect
          .poll(() => clients[2].state()?.game?.[first === 0 ? 'feed' : 'bridge'])
          .toBe(first === 0 ? 'C' : 'UPPER');
        expect(clients[2].state()?.game?.stage).toBe('power');
        send(1 - first);
        await expect.poll(() => clients[2].state()?.game?.stage).toBe('wall');
        expect(clients[2].state()?.game?.feed).toBe('C');
        expect(clients[2].state()?.game?.bridge).toBe('UPPER');
        if (rejectAt === 'wall') await reject();
        clients[2].send({
          type: 'action',
          runId,
          sequence: 2,
          action: { kind: 'chat', text: 'Sequence remains usable.' },
        });
        await expect
          .poll(
            () =>
              clients[2].messages.filter((m) => m.type === 'state').at(-1)?.acknowledgedSequence,
          )
          .toBe(2);
      } finally {
        for (const client of clients) client.socket.close();
      }
    });
