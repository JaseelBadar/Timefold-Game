import { afterEach, expect, it, vi } from 'vitest';
import worker from '../../worker/index';

function env(success = true) {
  const forward = vi.fn(async () => new Response('{}'));
  const limit = vi.fn(async () => ({ success }));
  return {
    forward,
    bindings: {
      ROOM_CREATION_LIMIT: { limit },
      ROOM_ADMISSION_LIMIT: { limit },
      ROOMS: { idFromName: vi.fn(), get: () => ({ fetch: forward }) },
    },
  };
}
afterEach(() => vi.useRealTimers());

it('audit: an unfinished join body never enters the room object', async () => {
  let controller;
  const body = new ReadableStream({
    start(c) {
      controller = c;
    },
  });
  const h = env();
  const response = worker.fetch(
    new Request('https://game.test/api/rooms/ABCDEFGH/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      duplex: 'half',
    }),
    h.bindings,
  );
  await new Promise((resolve) => setTimeout(resolve, 20));
  const forwardedBeforeComplete = h.forward.mock.calls.length;
  controller.enqueue(
    new TextEncoder().encode(JSON.stringify({ name: 'Guest', token: 'a'.repeat(64) })),
  );
  controller.close();
  await response;
  expect(forwardedBeforeComplete).toBe(0);
  expect(h.forward).toHaveBeenCalledOnce();
});

it('audit: an unfinished upload expires without reaching storage', async () => {
  vi.useFakeTimers();
  const h = env();
  const response = worker.fetch(
    new Request('https://game.test/api/rooms/ABCDEFGH/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: new ReadableStream(),
      duplex: 'half',
    }),
    h.bindings,
  );
  await vi.advanceTimersByTimeAsync(5001);
  expect((await response).status).toBe(408);
  expect(h.forward).not.toHaveBeenCalled();
});

it.each(['/api/rooms', '/api/rooms/ABCDEFGH/join', '/api/rooms/ABCDEFGH/socket'])(
  'audit: edge denial for %s does not allocate or call a room',
  async (path) => {
    const h = env(false);
    const response = await worker.fetch(
      new Request(
        `https://game.test${path}`,
        path.endsWith('socket')
          ? {
              headers: { Upgrade: 'websocket' },
            }
          : { method: 'POST' },
      ),
      h.bindings,
    );
    expect(response.status).toBe(429);
    expect(h.forward).not.toHaveBeenCalled();
    expect(h.bindings.ROOMS.idFromName).not.toHaveBeenCalled();
  },
);
