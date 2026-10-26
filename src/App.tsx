import { useEffect, useRef, useState, type FormEvent } from 'react';
import { TIMELINES, type Timeline } from '../shared/protocol';
import {
  cellName,
  type GameAction,
  type GameView,
  type PuzzleStage,
  type SymbolName,
} from '../shared/game-types';
import { useRoom } from './useRoom';
import { RoomScene } from './RoomScene';

const eras = { 1986: 'The beginning', 2026: 'The repair', 2066: 'What remains' };
const stages = {
  lobby: 'Gather your people',
  power: 'Wake the room',
  wall: 'Make a window',
  door: 'Read the light',
  exit: 'Leave together',
  won: 'You found each other',
};
const clock = (ms: number) =>
  `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
function remembered(key: string) {
  try {
    return localStorage.getItem(key) === 'true';
  } catch {
    return false;
  }
}
function SymbolIcon({ name }: { name: SymbolName }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className="symbol">
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        {name === 'SUN' ? (
          <>
            <circle cx="20" cy="20" r="7" />
            {Array.from({ length: 8 }, (_, i) => (
              <path key={i} d="M20 3v4" transform={`rotate(${i * 45} 20 20)`} />
            ))}
          </>
        ) : name === 'WAVE' ? (
          <>
            <path d="M4 12q8 -8 16 0t16 0M4 20q8 -8 16 0t16 0M4 28q8 -8 16 0t16 0" />
          </>
        ) : name === 'LEAF' ? (
          <>
            <path d="M8 31Q2 9 32 5Q39 30 8 31ZM7 34L27 12" />
          </>
        ) : (
          <path d="M20 3l5 11 12 1-9 9 2 12-10-6-10 6 2-12-9-9 12-1Z" />
        )}
      </g>
    </svg>
  );
}
function MapClue({
  title,
  cells,
  open,
  onOpen,
  disabled = false,
}: {
  title: string;
  cells: number[];
  open?: number | null;
  onOpen?: (n: number) => void;
  disabled?: boolean;
}) {
  return (
    <section className="map-clue">
      <h3>{title}</h3>
      <div className="wall-grid">
        {Array.from({ length: 9 }, (_, i) =>
          onOpen ? (
            <button
              key={i}
              type="button"
              aria-label={`${cellName(i)}, ${cells.includes(i) ? (open === i ? 'open' : 'removable') : 'fixed cover'}`}
              aria-pressed={open === i}
              disabled={disabled}
              className={`${cells.includes(i) ? 'marked' : ''} ${open === i ? 'selected' : ''}`}
              onClick={() => onOpen(i)}
            >
              <span>
                {Math.floor(i / 3) + 1}.{(i % 3) + 1}
              </span>
              <b>{open === i ? 'OPEN' : cells.includes(i) ? 'LATCH' : 'FIXED'}</b>
            </button>
          ) : (
            <div key={i} className={cells.includes(i) ? 'marked' : ''}>
              <span>
                {Math.floor(i / 3) + 1}.{(i % 3) + 1}
              </span>
              <b>{cells.includes(i) ? 'YES' : 'NO'}</b>
            </div>
          ),
        )}
      </div>
      <p className="map-key">Rows: top to bottom. Columns: left to right.</p>
      <p className="map-list">{cells.map(cellName).join(' / ')}</p>
    </section>
  );
}
function Station({
  view,
  year,
  people,
  act,
  disabled,
}: {
  view: GameView;
  year: Timeline;
  people: number;
  act: (a: GameAction) => void;
  disabled: boolean;
}) {
  const c = view.clues,
    stage = view.stage;
  const [code, setCode] = useState('');
  const [localError, setLocalError] = useState('');
  const middle = people === 2 ? 2066 : 2026;
  const routing = (
    <div className="routing">
      {c.routing &&
        (Object.entries(c.routing) as [SymbolName, string][]).map(([name, feed]) => (
          <div key={name}>
            <SymbolIcon name={name} />
            <span>{name}</span>
            <b>{feed}</b>
          </div>
        ))}
    </div>
  );
  return (
    <div className={`station era-${year}`}>
      <div className="station-top">
        <span className="eyebrow">YOUR VIEW / {year}</span>
        <span className="private-label">Describe this to your team</span>
      </div>
      <h2>{stages[stage]}</h2>
      {stage === 'power' && (
        <>
          <p className="instruction">Restore a continuous light to the future lamp.</p>
          {year === 1986 && (
            <>
              <h3>The original feed</h3>
              <p>Ask the other years which feed will reach the surviving coil.</p>
              <div className="choices feed-choices">
                {(['A', 'B', 'C', 'D'] as const).map((value) => (
                  <button
                    key={value}
                    disabled={disabled}
                    aria-pressed={view.feed === value}
                    onClick={() => act({ kind: 'feed', value })}
                    aria-label={`Connect feed ${value}`}
                  >
                    {value}
                    <small>FEED</small>
                  </button>
                ))}
              </div>
            </>
          )}
          {c.routing && (
            <>
              <h3>{people === 2 ? '2026 maintenance copy' : 'The routing chart'}</h3>
              <p>Ask 2066 which coil survived. Tell 1986 the matching feed.</p>
              {routing}
            </>
          )}
          {c.coil && (
            <div className="discovery">
              <span>THE SURVIVING LAMP</span>
              <p>
                <SymbolIcon name={c.coil} />
                <strong>{c.coil}</strong>
              </p>
              <p>
                Intact conduit: <b>{c.intact}</b>
              </p>
              <small>Share both facts with the other years.</small>
            </div>
          )}
          {year === middle && (
            <>
              <h3>{people === 2 ? 'The inherited bridge' : 'The conduit bridge'}</h3>
              <div className="choices">
                {(['UPPER', 'LOWER'] as const).map((value) => (
                  <button
                    key={value}
                    aria-pressed={view.bridge === value}
                    disabled={disabled}
                    onClick={() => act({ kind: 'bridge', value })}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      )}
      {stage === 'wall' && (
        <>
          <p className="instruction">
            Find the one cover that is removable, clear behind it, and backed by a working detector.
          </p>
          {c.removable && (
            <MapClue
              title="Removable covers"
              cells={c.removable}
              open={view.shutter}
              disabled={disabled}
              onOpen={(value) => {
                if (c.removable!.includes(value)) {
                  setLocalError('');
                  act({ kind: 'shutter', value });
                } else setLocalError('This cover is fixed. Use a cover marked LATCH.');
              }}
            />
          )}
          {c.passages && (
            <MapClue
              title={people === 2 ? 'Maintenance copy: clear passages' : 'Clear passages'}
              cells={c.passages}
            />
          )}
          {c.detectors && <MapClue title="Working detectors" cells={c.detectors} />}
          {c.inscription && (
            <div className="discovery">
              <span>ON THE BACK OF THE COVER</span>
              <p>
                “Point the lens toward the <strong>{c.inscription}</strong>.”
              </p>
              <small>This inscription has worn away in later years. Pass it on.</small>
            </div>
          )}
          {year === 1986 && view.shutter !== null && !c.inscription && (
            <p className="notice">Blank cover. Compare the other maps and try another.</p>
          )}
          {year === middle && (
            <>
              <h3>Aim the lens</h3>
              <p>
                {view.aperture
                  ? '1986 can read the direction on the back of the open cover.'
                  : 'First, find a clear opening through the wall.'}
              </p>
              <div className="choices">
                {(['WINDOW', 'DOOR'] as const).map((value) => (
                  <button
                    key={value}
                    aria-pressed={view.lens === value}
                    disabled={disabled || !view.aperture}
                    onClick={() => act({ kind: 'lens', value })}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      )}
      {stage === 'door' && (
        <>
          <p className="instruction">
            Find the first symbol. Follow the frame. Translate the four symbols.
          </p>
          {c.first && (
            <div className="discovery">
              <span>ORIGINAL FACTORY CARD</span>
              <p>
                First symbol: <b>{c.first}</b>
              </p>
              <div className="routing">
                {(Object.entries(c.key!) as [SymbolName, string][]).map(([name, digit]) => (
                  <div key={name}>
                    <SymbolIcon name={name} />
                    <span>{name}</span>
                    <b>{digit}</b>
                  </div>
                ))}
              </div>
            </div>
          )}
          {c.moves && (
            <section>
              <h3>The lens frame</h3>
              <p>
                Start at the factory card’s FIRST symbol. Read that pane, then move to the other
                pane in each named axis:
              </p>
              <ol className="movement-list">
                {c.moves.map((axis, i) => (
                  <li key={i}>
                    Same <b>{axis.toLowerCase()}</b>
                    <small>{axis === 'COLUMN' ? 'Up or down' : 'Left or right'}</small>
                  </li>
                ))}
              </ol>
              <p>Read each pane you reach. No diagonal moves.</p>
            </section>
          )}
          {c.projection && (
            <>
              <h3>The illuminated projection</h3>
              <div className="projection">
                {c.projection.map((symbol, i) => (
                  <div key={symbol}>
                    <small>{['Top left', 'Top right', 'Bottom left', 'Bottom right'][i]}</small>
                    <SymbolIcon name={symbol} />
                    <b>{symbol}</b>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!/^[0-9]{4}$/.test(code)) {
                    setLocalError('Enter exactly four digits.');
                    return;
                  }
                  setLocalError('');
                  act({ kind: 'code', value: code });
                }}
              >
                <label htmlFor="door-code">Four-digit sequence</label>
                <div className="code-form">
                  <input
                    id="door-code"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={4}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    disabled={disabled}
                  />
                  <button className="primary" disabled={disabled}>
                    Test sequence
                  </button>
                </div>
              </form>
            </>
          )}
        </>
      )}
      {localError && (
        <p className="error" role="alert">
          {localError}
        </p>
      )}
      <details className="notes">
        <summary>Your field notes</summary>
        <p>Changes to objects travel forward. Clues can travel in any direction.</p>
        {c.routing && routing}
        {c.coil && (
          <p>
            Surviving coil: {c.coil}. Intact conduit: {c.intact}.
          </p>
        )}
        {c.removable && <p>Removable: {c.removable.map(cellName).join('; ')}.</p>}
        {c.passages && <p>Clear passages: {c.passages.map(cellName).join('; ')}.</p>}
        {c.detectors && <p>Working detectors: {c.detectors.map(cellName).join('; ')}.</p>}
        {c.inscription && <p>Lens direction: {c.inscription}.</p>}
      </details>
    </div>
  );
}
export function App() {
  const game = useRoom();
  const invite = new URLSearchParams(location.search).get('room') ?? '';
  const [mode, setMode] = useState<'create' | 'join'>(invite ? 'join' : 'create');
  const [name, setName] = useState('');
  const [code, setCode] = useState(invite);
  const [copyStatus, setCopyStatus] = useState('');
  const [message, setMessage] = useState('');
  const [hideClock, setHideClock] = useState(() => remembered('timefold.hideClock'));
  const [now, setNow] = useState(Date.now());
  const [offset, setOffset] = useState(0);
  const [unreadAt, setUnreadAt] = useState(0);
  const relay = useRef<HTMLDialogElement>(null);
  const relayLog = useRef<HTMLDivElement>(null);
  const view = game.room?.game;
  const me = game.room?.players.find((p) => p.id === game.session?.playerId);
  const year = me?.timeline ?? 1986;
  const connected = game.room?.players.filter((p) => p.connected).length ?? 0;
  const locked = game.connection !== 'online' || game.pending || game.coolingDown;
  const disabled = locked || !!view?.paused || !!view?.expired;
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (view) setOffset(Date.now() - view.serverNow);
  }, [view]);
  useEffect(() => {
    if (relay.current?.open) {
      setUnreadAt(view?.relay.at(-1)?.id ?? 0);
      relayLog.current?.scrollTo({ top: relayLog.current.scrollHeight });
    }
  }, [view?.relay]);
  const elapsed = view ? Math.max(0, now - offset - view.serverNow) : 0;
  const left = view ? Math.max(0, view.remainingMs - (view.running ? elapsed : 0)) : 0;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    void game.enter(name, mode === 'join' ? code : undefined);
  };
  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(`${location.origin}/?room=${game.session!.code}`);
      setCopyStatus('Invitation copied');
    } catch {
      setCopyStatus('Copy the room code below to invite a friend.');
    }
  }
  function openRelay() {
    relay.current?.showModal();
    document.getElementById('relay-text')?.focus();
    setUnreadAt(view?.relay.at(-1)?.id ?? 0);
  }
  useEffect(() => {
    if (invite && !game.session) document.getElementById('entry')?.scrollIntoView();
  }, [invite, game.session]);
  useEffect(() => {
    if (!view) return;
    const selector =
      view.stage === 'lobby'
        ? '.room-toolbar'
        : matchMedia('(max-width: 760px)').matches
          ? '.game-event'
          : '.play-heading';
    document.querySelector(selector)?.scrollIntoView({ block: 'start' });
  }, [view?.runId, view?.stage]);
  const unread = view?.relay.filter((m) => m.id > unreadAt && m.name !== me?.name).length ?? 0;
  const act = (a: GameAction) => game.act(a);
  return (
    <div className="app-shell">
      <header className="masthead">
        <a href="/" className="brand" aria-label="TIMEFOLD home">
          <svg width="25" height="29" viewBox="0 0 25 29" aria-hidden="true">
            <path
              d="M1 2h23L2 27h22M7 2v25M18 2v25"
              stroke="currentColor"
              fill="none"
              strokeWidth="1.5"
            />
          </svg>
          TIMEFOLD
        </a>
        <span className="edition">AN EXPERIMENT IN FINDING EACH OTHER</span>
        {game.session && (
          <button
            className="quiet"
            onClick={() => {
              if (
                view &&
                view.stage !== 'lobby' &&
                view.stage !== 'won' &&
                !window.confirm('Leave this room? The others will wait for you.')
              )
                return;
              game.leave();
            }}
          >
            {game.connection === 'ended' ? 'Return home' : 'Leave room'}
          </button>
        )}
      </header>
      <main>
        {!game.session ? (
          <>
            <section className="landing">
              <div className="landing-copy">
                <p className="eyebrow">A COOPERATIVE ESCAPE / 2–3 PEOPLE</p>
                <h1>
                  Leave the
                  <br />
                  <em>light on.</em>
                </h1>
                <p className="lead">
                  You are in the same room.
                  <br />
                  Eighty years apart.
                </p>
                <p className="intro">
                  Repair the past. Reveal the future.
                  <br />
                  Find a way out that only exists together.
                </p>
                <div className="landing-actions">
                  <a className="primary" href="#entry" onClick={() => setMode('create')}>
                    Create a room <span aria-hidden="true">↗</span>
                  </a>
                  <a className="quiet" href="#entry" onClick={() => setMode('join')}>
                    Join your friends
                  </a>
                </div>
                <div className="facts">
                  <span>ABOUT 5–8 MINUTES</span>
                  <span>ANY PHONE OR LAPTOP</span>
                  <span>NO ACCOUNT</span>
                </div>
              </div>
              <div className="landing-art">
                <div className="art-caption">
                  <span>1986 → 2026 → 2066</span>
                  <span>ONE ROOM. THREE LIVES.</span>
                </div>
                <RoomScene year={1986} preview />
                <p>Someone in another year is waiting for your light.</p>
              </div>
            </section>
            <section id="entry" className="entry" aria-label="Enter the experiment">
              <div className="entry-heading">
                <p className="eyebrow">FIND YOUR PEOPLE</p>
                <h2>
                  A room for you.
                  <br />A code for them.
                </h2>
                <p>
                  Sit together, use a call, or type in the relay.
                  <br />
                  You do not need fast hands. You need each other.
                </p>
              </div>
              <div className="entry-form">
                <div className="mode-tabs">
                  <button aria-pressed={mode === 'create'} onClick={() => setMode('create')}>
                    Create room
                  </button>
                  <button aria-pressed={mode === 'join'} onClick={() => setMode('join')}>
                    Join room
                  </button>
                </div>
                <form onSubmit={submit}>
                  <div className="entry-fields">
                    <div>
                      <label htmlFor="name">Your name</label>
                      <input
                        id="name"
                        autoComplete="nickname"
                        maxLength={24}
                        placeholder="What should we call you?"
                        required
                        value={name}
                        disabled={game.busy}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                    {mode === 'join' && (
                      <div>
                        <label htmlFor="room-code">Room code</label>
                        <input
                          id="room-code"
                          autoComplete="off"
                          autoCapitalize="characters"
                          spellCheck={false}
                          placeholder="8-character code"
                          maxLength={12}
                          required
                          value={code}
                          disabled={game.busy}
                          onChange={(e) => setCode(e.target.value.toUpperCase())}
                        />
                      </div>
                    )}
                  </div>
                  <button className="primary" disabled={game.busy}>
                    {game.busy ? 'Connecting…' : mode === 'create' ? 'Create a room' : 'Enter room'}
                    <span aria-hidden="true">↗</span>
                  </button>
                </form>
              </div>
            </section>
          </>
        ) : (
          <>
            <div className="room-toolbar">
              <div>
                <span className="eyebrow">ROOM</span>
                <strong data-testid="room-code">{game.session.code}</strong>
                <button className="quiet" onClick={() => void copyInvite()}>
                  Copy invitation
                </button>
                <span className="copy-status" role="status">
                  {copyStatus}
                </span>
              </div>
              <div className="room-actions">
                <span
                  className={`connection ${game.connection === 'online' ? 'online' : ''}`}
                  role="status"
                >
                  {game.connection === 'online'
                    ? 'Link established'
                    : game.connection === 'ended'
                      ? 'Connection ended'
                      : 'Reconnecting… your place is held'}
                </span>
                <button
                  className="relay-trigger"
                  onClick={openRelay}
                  aria-haspopup="dialog"
                  aria-controls="relay-dialog"
                >
                  Open relay{unread > 0 ? ` (${unread} unread)` : ''}
                  <span aria-hidden="true">↗</span>
                </button>
              </div>
            </div>
            {view?.stage === 'lobby' ? (
              <section className="lobby">
                <div className="lobby-intro">
                  <div>
                    <p className="eyebrow">BEFORE THE EXPERIMENT</p>
                    <h1>
                      Find each other
                      <br />
                      <em>across time.</em>
                    </h1>
                  </div>
                  <p>
                    Your screen holds something the others need. Describe what you see, then watch
                    their changes arrive. No one can leave alone.
                  </p>
                </div>
                <div className="players">
                  {TIMELINES.map((t) => {
                    const p = game.room?.players.find((p) => p.timeline === t);
                    return (
                      <article className={`era-${t}`} key={t} data-testid={`timeline-${t}`}>
                        <span className="eyebrow">{eras[t]}</span>
                        <strong className="year">{t}</strong>
                        <div className="player-name">
                          {p?.name ?? 'An open year'} {p?.id === me?.id && <small>YOU</small>}
                        </div>
                        <p>
                          {p
                            ? p.connected
                              ? view.ready.includes(p.id)
                                ? 'Ready for the experiment'
                                : 'Connected · taking a moment'
                              : 'Disconnected · waiting for return'
                            : 'Invite a friend with the room code'}
                        </p>
                      </article>
                    );
                  })}
                </div>
                <div className="lobby-controls">
                  <div>
                    <p>
                      <b>Two players?</b> You will occupy 1986 and 2066. The missing year’s clues
                      travel with you.
                    </p>
                    <label className="check-label">
                      <input
                        type="checkbox"
                        checked={!view.timed}
                        disabled={locked || view.hostId !== me?.id}
                        onChange={(e) => act({ kind: 'timed', value: !e.target.checked })}
                      />{' '}
                      Untimed play{' '}
                      <span>
                        {view.timed
                          ? '8 minutes, with an option to continue'
                          : 'Take as long as you need'}
                      </span>
                    </label>
                    <button
                      className="quiet"
                      disabled={locked || connected < 2}
                      onClick={() => act({ kind: 'rotate' })}
                    >
                      Swap years
                    </button>
                  </div>
                  <div className="start-actions">
                    <button
                      className="secondary"
                      disabled={locked}
                      onClick={() => act({ kind: 'ready', value: !view.ready.includes(me!.id) })}
                    >
                      {view.ready.includes(me?.id ?? '') ? 'Not ready' : 'I am ready'}
                    </button>
                    {view.hostId === me?.id ? (
                      <button
                        className="primary"
                        disabled={
                          locked ||
                          connected < 2 ||
                          game.room!.players.some((p) => !p.connected || !view.ready.includes(p.id))
                        }
                        onClick={() => act({ kind: 'start' })}
                      >
                        Begin experiment <span aria-hidden="true">↗</span>
                      </button>
                    ) : (
                      <p className="muted">The room host starts when everyone is ready.</p>
                    )}
                  </div>
                </div>
              </section>
            ) : view && me ? (
              <>
                <div className="play-heading" data-stage={view.stage}>
                  <div>
                    <p className="eyebrow">
                      {year} / {eras[year]}
                    </p>
                    <h1>{stages[view.stage]}</h1>
                  </div>
                  <div className="time-controls">
                    <div
                      className="timer"
                      aria-label={view.timed ? 'Time remaining' : 'Active elapsed time'}
                    >
                      {hideClock ? 'Time hidden' : view.timed ? clock(left) : 'Untimed'}
                    </div>
                    {view.stage !== 'won' && (
                      <button
                        className="quiet"
                        disabled={
                          locked ||
                          view.expired ||
                          (view.paused && connected !== game.room?.players.length)
                        }
                        onClick={() => act({ kind: view.paused ? 'resume' : 'pause' })}
                      >
                        {view.paused ? 'Continue together' : 'Pause'}
                      </button>
                    )}
                  </div>
                </div>
                <div className="progress" aria-label="Escape progress">
                  {(['power', 'wall', 'door', 'exit'] as const).map((s, i) => (
                    <span
                      key={s}
                      aria-current={view.stage === s ? 'step' : undefined}
                      className={view.stage === s ? 'current' : ''}
                    >
                      {String(i + 1).padStart(2, '0')}
                      <b>
                        {s === 'power'
                          ? 'Power'
                          : s === 'wall'
                            ? 'Wall'
                            : s === 'door'
                              ? 'Sequence'
                              : 'Together'}
                      </b>
                    </span>
                  ))}
                </div>
                <div className="game-event" role="status" aria-live="polite">
                  {view.event}
                </div>
                {view.paused && !view.expired && (
                  <div className="notice pause-banner">
                    <b>The room is paused.</b>{' '}
                    {connected === game.room?.players.length
                      ? 'Everyone is here. Select Continue together when you are ready.'
                      : 'Waiting for the missing year. Notes and relay still work.'}
                  </div>
                )}
                {view.expired && (
                  <div className="notice">
                    <h2>The window closed.</h2>
                    <p>Your progress is safe. Stay a little longer.</p>
                    <button
                      className="primary"
                      disabled={locked || connected !== game.room?.players.length}
                      onClick={() => act({ kind: 'continue' })}
                    >
                      Continue without timer
                    </button>
                  </div>
                )}
                {view.stage === 'won' ? (
                  <section className="ending">
                    <p className="eyebrow">THE EXPERIMENT IS COMPLETE</p>
                    <h2>
                      You never shared a year.
                      <br />
                      <em>You still found a way.</em>
                    </h2>
                    <div className="ending-years">
                      {game.room!.players.map((p) => (
                        <span key={p.id}>
                          {p.name}
                          <b>{p.timeline}</b>
                        </span>
                      ))}
                    </div>
                    <RoomScene year={year} game={view} />
                    <p className="ending-line">Leave the light on. Someone else may need it.</p>
                    <p className="muted">
                      Active time {clock(view.elapsedMs)}
                      {view.extraTime ? ' · Finished with extra time' : ''}
                    </p>
                    <button
                      className="primary"
                      disabled={locked}
                      onClick={() => act({ kind: 'restart' })}
                    >
                      {view.votes.includes(me.id)
                        ? 'Cancel replay vote'
                        : 'Swap years and play again'}
                    </button>
                    <p className="muted">
                      {view.votes.length}/{connected} replay votes. Three puzzle configurations, a
                      new perspective each time.
                    </p>
                  </section>
                ) : (
                  <div className="play-grid">
                    <section className="room-panel">
                      <div className="art-caption">
                        <span>OBSERVATION ROOM / {year}</span>
                        <span>{view.feed ? `FEED ${view.feed} CONNECTED` : 'NO CURRENT'}</span>
                      </div>
                      <RoomScene year={year} game={view} />
                      <div className="team-presence">
                        {game.room!.players.map((p) => (
                          <span key={p.id} className={p.connected ? '' : 'absent'}>
                            <b>{p.timeline}</b>
                            {p.name}
                            <small>
                              {p.connected
                                ? view.exitReady.includes(p.id)
                                  ? 'At the door'
                                  : 'Connected'
                                : 'Offline'}
                            </small>
                          </span>
                        ))}
                      </div>
                      <details className="settings">
                        <summary>Comfort and recovery</summary>
                        <label className="check-label">
                          <input
                            type="checkbox"
                            checked={hideClock}
                            onChange={(e) => {
                              setHideClock(e.target.checked);
                              try {
                                localStorage.setItem(
                                  'timefold.hideClock',
                                  String(e.target.checked),
                                );
                              } catch {
                                /* local preference only */
                              }
                            }}
                          />{' '}
                          Hide my countdown
                        </label>
                        <p>
                          Time stops when paused. After eight minutes, you can continue without a
                          timer. Reduced motion follows your device setting.
                        </p>
                        <button
                          className="quiet"
                          disabled={locked}
                          onClick={() => act({ kind: 'restart' })}
                        >
                          {view.votes.includes(me.id)
                            ? 'Cancel restart vote'
                            : 'Vote to return to lobby'}
                        </button>
                        <p>
                          {view.votes.length} restart votes. Everyone connected must agree. Missing
                          players have a 90-second return window.
                        </p>
                      </details>
                    </section>
                    <div>
                      {view.stage === 'exit' ? (
                        <section className={`station era-${year}`}>
                          <p className="eyebrow">THE FINAL CONNECTION</p>
                          <h2>
                            There is room
                            <br />
                            for everyone.
                          </h2>
                          <p>
                            The future lock has released every door across the fold. Stand at your
                            door and wait for the others.
                          </p>
                          <button
                            className="primary"
                            disabled={disabled}
                            onClick={() =>
                              act({ kind: 'exit', value: !view.exitReady.includes(me.id) })
                            }
                          >
                            {view.exitReady.includes(me.id) ? 'Step back' : 'Stand at the door'}
                          </button>
                          <p>
                            {view.exitReady.length}/{game.room!.players.length} at the door. No fast
                            tapping needed.
                          </p>
                        </section>
                      ) : (
                        <Station
                          key={`${view.runId}-${view.stage}`}
                          view={view}
                          year={year}
                          people={game.room!.players.length}
                          act={act}
                          disabled={disabled}
                        />
                      )}
                      {(['power', 'wall', 'door'] as string[]).includes(view.stage) && (
                        <section className="hint-panel">
                          {view.hint && <p role="status">{view.hint}</p>}
                          <button
                            className="quiet"
                            disabled={locked || view.hintLevel >= 3}
                            onClick={() => act({ kind: 'hint', stage: view.stage as PuzzleStage })}
                          >
                            {view.hintLevel === 0
                              ? 'Need a hint?'
                              : view.hintLevel === 1
                                ? 'Another nudge'
                                : view.hintLevel === 2
                                  ? 'Reveal this step’s solution'
                                  : 'Solution revealed'}
                          </button>
                          <span>{view.hintLevel}/3 · Shared with everyone</span>
                        </section>
                      )}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="loading" role="status">
                Finding your year…
              </div>
            )}
            <dialog
              id="relay-dialog"
              ref={relay}
              className="relay-dialog"
              aria-labelledby="relay-title"
            >
              <div className="relay-heading">
                <div>
                  <p className="eyebrow">WORDS TRAVEL BOTH WAYS</p>
                  <h2 id="relay-title">The relay</h2>
                </div>
                <button
                  className="quiet"
                  onClick={() => relay.current?.close()}
                  aria-label="Close relay"
                >
                  Close
                </button>
              </div>
              <div
                className="relay-log"
                ref={relayLog}
                role="log"
                aria-label="Room messages"
                aria-live="polite"
              >
                {view?.relay.length ? (
                  view.relay.map((m) => (
                    <div className="relay-message" key={m.id}>
                      <span>
                        {m.name} · {m.year}
                      </span>
                      <p>{m.text}</p>
                    </div>
                  ))
                ) : (
                  <p className="muted">
                    Describe what you see. Your words may be the missing piece.
                  </p>
                )}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (message.trim()) {
                    act({ kind: 'chat', text: message });
                    setMessage('');
                  }
                }}
              >
                <label htmlFor="relay-text">Message to the other years</label>
                <div className="relay-input">
                  <input
                    id="relay-text"
                    value={message}
                    maxLength={240}
                    onChange={(e) => setMessage(e.target.value)}
                    autoComplete="off"
                  />
                  <button className="primary" disabled={locked || !message.trim()}>
                    Send
                  </button>
                </div>
                <small>{message.length}/240 · Only people in this room can read this.</small>
              </form>
            </dialog>
          </>
        )}
        {game.error && (
          <p className="error global-error" role="alert">
            {game.error}
          </p>
        )}
      </main>
      <footer>
        <span>TIMEFOLD / LEAVE THE LIGHT ON</span>
        <span>A SMALL ACT CAN LAST A LIFETIME.</span>
      </footer>
    </div>
  );
}
