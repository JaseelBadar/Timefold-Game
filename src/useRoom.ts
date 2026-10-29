import type { GameAction } from '../shared/game-types';
import { useEffect, useRef, useState } from 'react';
import {
  CODE_PATTERN,
  HEARTBEAT_INTERVAL_MS,
  HEARTBEAT_REQUEST,
  HEARTBEAT_TIMEOUT_MS,
  TOKEN_PATTERN,
  generateToken,
  normalizeName,
  type RoomSnapshot,
  type ServerMessage,
  type Session,
} from '../shared/protocol';

const SESSION_KEY = 'timefold.session.v1';
const PENDING_KEY = 'timefold.pending.v2';
type PendingAction =
  | { type: 'signal'; sequence: number }
  | { type: 'action'; sequence: number; runId: string; action: GameAction };
type Connection = 'connecting' | 'online' | 'reconnecting' | 'ended';
function readSession(): Session | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null') as Session | null;
    return value &&
      CODE_PATTERN.test(value.code) &&
      TOKEN_PATTERN.test(value.token) &&
      typeof value.playerId === 'string' &&
      typeof value.name === 'string'
      ? value
      : null;
  } catch {
    return null;
  }
}
function readPending(playerId: string): PendingAction | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(PENDING_KEY) ?? 'null');
    return value?.playerId === playerId && Number.isSafeInteger(value.message?.sequence)
      ? value.message
      : null;
  } catch {
    return null;
  }
}

export function useRoom() {
  const [session, setSession] = useState<Session | null>(readSession);
  const [room, setRoom] = useState<RoomSnapshot | null>(null);
  const [connection, setConnection] = useState<Connection>('connecting');
  const [error, setError] = useState('');
  const [errorKind, setErrorKind] = useState<GameAction['kind'] | null>(null);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState(false);
  const [coolingDown, setCoolingDown] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);
  const pendingRef = useRef<PendingAction | null>(null);
  const ackRef = useRef(0);

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    let terminal = false;
    let attempt = 0;
    let timer: ReturnType<typeof setTimeout>;
    let heartbeat: ReturnType<typeof setInterval>;
    let cooldown: ReturnType<typeof setTimeout>;
    let socket: WebSocket;
    let receivedAt = Date.now();
    pendingRef.current = readPending(session.playerId);
    setPending(pendingRef.current !== null);
    function clearPending() {
      pendingRef.current = null;
      setPending(false);
      sessionStorage.removeItem(PENDING_KEY);
    }
    function connect() {
      if (cancelled) return;
      setConnection(attempt ? 'reconnecting' : 'connecting');
      const url = new URL(`/api/rooms/${session!.code}/socket`, location.href);
      url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
      socket = new WebSocket(url);
      socketRef.current = socket;
      receivedAt = Date.now();
      let firstSnapshot = true;
      socket.onopen = () => {
        if (cancelled) {
          socket.close();
          return;
        }
        socket.send(JSON.stringify({ type: 'auth', token: session!.token }));
      };
      heartbeat = setInterval(() => {
        if (Date.now() - receivedAt > HEARTBEAT_TIMEOUT_MS) {
          socket.close(4000, 'Heartbeat missed.');
          return;
        }
        if (socket.readyState === WebSocket.OPEN) socket.send(HEARTBEAT_REQUEST);
      }, HEARTBEAT_INTERVAL_MS);
      socket.onmessage = (event) => {
        if (cancelled) return;
        receivedAt = Date.now();
        let message: ServerMessage;
        try {
          message = JSON.parse(event.data) as ServerMessage;
        } catch {
          return;
        }
        if (message.type === 'state') {
          attempt = 0;
          setConnection('online');
          if (firstSnapshot) {
            // Authentication succeeded: a previous outage is no longer an error.
            setError('');
            setErrorKind(null);
          }
          setRoom((previous) =>
            !previous || message.room.revision >= previous.revision ? message.room : previous,
          );
          if (firstSnapshot || message.acknowledgedSequence > ackRef.current) {
            setCoolingDown(true);
            clearTimeout(cooldown);
            cooldown = setTimeout(() => setCoolingDown(false), 350);
          }
          ackRef.current = message.acknowledgedSequence;
          if (pendingRef.current !== null && pendingRef.current.sequence <= ackRef.current)
            clearPending();
          else if (firstSnapshot && pendingRef.current !== null)
            socket.send(JSON.stringify(pendingRef.current));
          firstSnapshot = false;
        } else if (message.type === 'error') {
          setError(message.message);
          setErrorKind(
            pendingRef.current?.type === 'action' ? pendingRef.current.action.kind : null,
          );
          clearPending();
          if (message.fatal) {
            terminal = true;
            setErrorKind(null);
            setConnection('ended');
          }
        }
      };
      socket.onclose = (event) => {
        clearInterval(heartbeat);
        if (cancelled) return;
        if (event.code === 4001) {
          terminal = true;
          setError('This session was opened in another tab. Return home to join as a new player.');
          setErrorKind(null);
        }
        if (event.code === 4003) terminal = true;
        if (terminal) {
          setConnection('ended');
          return;
        }
        setConnection('reconnecting');
        attempt++;
        // HTTP handshake failures do not expose a body to WebSocket clients.
        // Stop after bounded retries; retain the session so a reload can retry later.
        if (attempt >= 8) {
          setConnection('ended');
          setErrorKind(null);
          setError(
            'Cannot reach this room. It may have expired, or your connection is unavailable.',
          );
          return;
        }
        timer = setTimeout(connect, Math.min(500 * 2 ** (attempt - 1), 8000) + Math.random() * 250);
      };
      socket.onerror = () => {
        /* onclose drives retries. */
      };
    }
    setRoom(null);
    setError('');
    setErrorKind(null);
    const offline = () => {
      if (cancelled || terminal) return;
      setConnection('reconnecting');
      socket?.close(4000, 'Device went offline.');
    };
    const wake = () => {
      if (cancelled || terminal || document.hidden) return;
      if (socket?.readyState === WebSocket.CLOSED) {
        clearTimeout(timer);
        attempt = 0;
        connect();
      } else if (socket?.readyState === WebSocket.OPEN) {
        if (Date.now() - receivedAt > HEARTBEAT_TIMEOUT_MS)
          socket.close(4000, 'Connection needs refreshing.');
        else socket.send(HEARTBEAT_REQUEST);
      }
    };
    window.addEventListener('offline', offline);
    window.addEventListener('online', wake);
    document.addEventListener('visibilitychange', wake);
    connect();
    return () => {
      cancelled = true;
      clearTimeout(timer);
      clearInterval(heartbeat);
      clearTimeout(cooldown);
      window.removeEventListener('offline', offline);
      window.removeEventListener('online', wake);
      document.removeEventListener('visibilitychange', wake);
      socket?.close();
      socketRef.current = null;
    };
    // A session change creates a new transport. Snapshots never recreate sockets.
  }, [session]);

  async function enter(nameInput: string, codeInput?: string) {
    setBusy(true);
    setError('');
    setErrorKind(null);
    try {
      const name = normalizeName(nameInput);
      const code = codeInput?.replace(/\s/g, '').toUpperCase();
      if (code !== undefined && !CODE_PATTERN.test(code))
        throw new Error('Enter an eight-character room code.');
      const token = generateToken();
      // Detect blocked storage before reserving a server seat.
      sessionStorage.setItem('timefold.storage-check', '1');
      sessionStorage.removeItem('timefold.storage-check');
      const response = await fetch(code ? `/api/rooms/${code}/join` : '/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, token }),
        signal: AbortSignal.timeout(12_000),
      });
      const data = (await response.json()) as {
        code: string;
        playerId: string;
        name: string;
        error?: string;
      };
      if (!response.ok) throw new Error(data.error ?? 'Unable to enter the room.');
      const next = { code: data.code, playerId: data.playerId, name: data.name, token };
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
      sessionStorage.removeItem(PENDING_KEY);
      setSession(next);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Connection failed. Try again.');
    } finally {
      setBusy(false);
    }
  }
  function transmit(action?: GameAction) {
    if (
      connection !== 'online' ||
      coolingDown ||
      pendingRef.current !== null ||
      socketRef.current?.readyState !== WebSocket.OPEN
    )
      return;
    setError('');
    setErrorKind(null);
    const sequence = ackRef.current + 1;
    const message: PendingAction =
      action && room?.game
        ? { type: 'action', sequence, runId: room.game.runId, action }
        : { type: 'signal', sequence };
    try {
      sessionStorage.setItem(PENDING_KEY, JSON.stringify({ playerId: session!.playerId, message }));
    } catch {
      setError('Browser storage is unavailable. Reload before sending another signal.');
      setErrorKind(action?.kind ?? null);
      return;
    }
    pendingRef.current = message;
    setPending(true);
    socketRef.current.send(JSON.stringify(message));
  }
  function leave() {
    if (socketRef.current?.readyState === WebSocket.OPEN && connection === 'online')
      socketRef.current.send(JSON.stringify({ type: 'leave' }));
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(PENDING_KEY);
    setSession(null);
    setRoom(null);
    setError('');
    setErrorKind(null);
    setPending(false);
  }
  return {
    session,
    room,
    connection,
    error,
    errorKind,
    busy,
    pending,
    pendingKind: pendingRef.current?.type === 'action' ? pendingRef.current.action.kind : null,
    coolingDown,
    enter,
    signal: () => transmit(),
    act: (action: GameAction) => transmit(action),
    leave,
  };
}
