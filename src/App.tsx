import { FilmBackdrop } from './FilmBackdrop';
import { ViewportConsole } from './ViewportConsole';
import { Soundscape } from './Soundscape';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type ComponentProps,
} from 'react';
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
import { OpeningGuide } from './OpeningGuide';
import { BrandMark, EraRail, GameIcon } from './GameMarks';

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
// Keep the action's focus target while the server acknowledges it. Native disabled
// buttons lose focus in browsers; aria-disabled also keeps waiting controls discoverable.
function ActionButton({ disabled, onClick, ...props }: ComponentProps<'button'>) {
  return (
    <button
      {...props}
      aria-disabled={disabled || undefined}
      onClick={(event) => {
        if (disabled) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
    />
  );
}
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
  error,
}: {
  title: string;
  cells: number[];
  open?: number | null;
  onOpen?: (n: number) => void;
  disabled?: boolean;
  error?: string;
}) {
  const feedback = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    if (error) feedback.current?.scrollIntoView({ block: 'nearest' });
  }, [error]);
  return (
    <section className="map-clue">
      <h3>{title}</h3>
      <div className="wall-grid">
        {Array.from({ length: 9 }, (_, i) =>
          onOpen ? (
            <ActionButton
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
            </ActionButton>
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
      {error && (
        <p ref={feedback} className="error control-feedback" role="alert">
          {error}
        </p>
      )}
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
  actionError,
  checking,
  names,
}: {
  view: GameView;
  year: Timeline;
  people: number;
  act: (a: GameAction) => void;
  disabled: boolean;
  actionError: string;
  checking: boolean;
  names: Partial<Record<Timeline, string>>;
}) {
  const c = view.clues,
    stage = view.stage;
  const [code, setCode] = useState('');
  const [localError, setLocalError] = useState('');
  const codeInput = useRef<HTMLInputElement>(null);
  const sequenceForm = useRef<HTMLFormElement>(null);
  const mismatch = view.sequenceResult && !view.sequenceResult.matched;
  const codeError =
    localError ||
    actionError ||
    (mismatch
      ? 'The sequence did not match. Check the first symbol, the movements, then the original key.'
      : '');
  useEffect(() => {
    if (codeError && !checking) sequenceForm.current?.scrollIntoView({ block: 'nearest' });
  }, [codeError, checking, view.sequenceResult?.sequence]);
  const person = (era: Timeline) => `${names[era] ?? 'Your teammate'} in ${era}`;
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
      <h2 tabIndex={-1} data-stage-focus>
        {stages[stage]}
      </h2>
      <p className="handoff">
        {stage === 'power'
          ? year === 1986
            ? `You choose the feed. ${person(2066)} has the surviving coil${people === 3 ? `; ${person(2026)} has the routing chart` : '; your maintenance copy translates it'}.`
            : year === 2026
              ? `${person(2066)} needs your bridge. Tell ${person(1986)} which feed matches the surviving coil.`
              : `Tell ${person(1986)} which coil survived. ${people === 2 ? 'You also set the bridge.' : `${person(2026)} needs the intact conduit.`}`
          : stage === 'wall'
            ? year === 1986
              ? `Only you can open a cover. Compare your maps with ${people === 2 ? person(2066) : 'the other years'}, then share its inscription.`
              : `Send your map to ${person(1986)}.${year === middle ? ' You aim the lens once the right cover opens.' : ` ${person(2026)} aims the lens.`}`
            : year === 1986
              ? `${person(2066)} needs your first symbol and digit key to read the projection.`
              : year === 2026
                ? `${person(2066)} needs your frame movements to read the symbols in order.`
                : `You enter the sequence. Ask ${person(1986)} for the first symbol and digit key${people === 3 ? `, and ${person(2026)} for the frame movements` : '; use your lens frame to find the order'}.`}
      </p>
      {view.effect && (
        <div className="timeline-effect" role="status" aria-live="polite" key={view.effect.id}>
          <span>
            {view.effect.name} · {view.effect.year} → across the fold
          </span>
          <p>{view.effect.text}</p>
        </div>
      )}
      {actionError && stage === 'power' && (
        <p className="error" role="alert">
          {actionError}
        </p>
      )}
      {stage === 'power' && (
        <>
          <p className="instruction">Restore a continuous light to the future lamp.</p>
          {year === 1986 && (
            <>
              <h3>The original feed</h3>
              <p>Ask the other years which feed will reach the surviving coil.</p>
              <div className="choices feed-choices">
                {(['A', 'B', 'C', 'D'] as const).map((value) => (
                  <ActionButton
                    key={value}
                    disabled={disabled}
                    aria-pressed={view.feed === value}
                    onClick={() => act({ kind: 'feed', value })}
                    aria-label={`Connect feed ${value}`}
                  >
                    {value}
                    <small>FEED</small>
                  </ActionButton>
                ))}
              </div>
            </>
          )}
          {c.routing && (
            <>
              <h3>{people === 2 ? '2026 maintenance copy' : 'The routing chart'}</h3>
              <p>
                {people === 2
                  ? 'Ask 2066 which coil survived. Use this copy to choose the matching feed.'
                  : 'Ask 2066 which coil survived. Tell 1986 the matching feed.'}
              </p>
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
                  <ActionButton
                    key={value}
                    aria-pressed={view.bridge === value}
                    disabled={disabled}
                    onClick={() => act({ kind: 'bridge', value })}
                  >
                    {value}
                  </ActionButton>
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
              error={localError || actionError}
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
                  <ActionButton
                    key={value}
                    aria-pressed={view.lens === value}
                    disabled={disabled || !view.aperture}
                    onClick={() => act({ kind: 'lens', value })}
                  >
                    {value}
                  </ActionButton>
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
                className="sequence-entry"
                ref={sequenceForm}
                onSubmit={(event) => {
                  event.preventDefault();
                  if (disabled) return;
                  if (!/^[0-9]{4}$/.test(code)) {
                    setLocalError('Enter exactly four digits.');
                    codeInput.current?.focus();
                    return;
                  }
                  setLocalError('');
                  act({ kind: 'code', value: code });
                  codeInput.current?.focus();
                }}
              >
                <label htmlFor="door-code">Four-digit sequence</label>
                <div className="code-form">
                  <input
                    id="door-code"
                    ref={codeInput}
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={4}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    readOnly={checking}
                    aria-invalid={!!codeError}
                    aria-describedby="sequence-feedback"
                  />
                  <ActionButton className="primary" disabled={disabled}>
                    Test sequence
                  </ActionButton>
                </div>
                <div
                  id="sequence-feedback"
                  className="control-feedback"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  {checking ? (
                    <p role="status">Checking the sequence…</p>
                  ) : codeError ? (
                    <p
                      key={view.sequenceResult?.sequence ?? codeError}
                      className="error"
                      role="alert"
                    >
                      {codeError}
                    </p>
                  ) : (
                    <p>Four digits. Your sequence stays here while you compare clues.</p>
                  )}
                </div>
              </form>
            </>
          )}
        </>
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
  const relayTrigger = useRef<HTMLButtonElement>(null);
  const relayScroll = useRef({ x: 0, y: 0, main: 0 });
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
    setUnreadAt(0);
  }, [view?.runId]);
  useEffect(() => {
    // A draft belongs to this seat, not the next group entered in the same tab.
    setMessage('');
    setCopyStatus('');
  }, [game.session?.code, game.session?.playerId]);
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
    if (game.busy) return;
    void game.enter(name, mode === 'join' ? code : undefined);
  };
  async function copyRoomCode() {
    try {
      await navigator.clipboard.writeText(game.session!.code);
      setCopyStatus('Room code copied');
    } catch {
      setCopyStatus('Clipboard unavailable. Select and copy the room code shown here.');
    }
  }
  function openRelay() {
    relayScroll.current = {
      x: scrollX,
      y: scrollY,
      main: document.querySelector('main')?.scrollTop ?? 0,
    };
    relay.current?.showModal();
    document.getElementById('relay-text')?.focus({ preventScroll: true });
    setUnreadAt(view?.relay.at(-1)?.id ?? 0);
  }
  useEffect(() => {
    if (invite && !game.session) document.getElementById('entry')?.scrollIntoView();
  }, [invite, game.session]);
  useEffect(() => {
    if (!view) return;
    if (relay.current?.open) return;
    const target = document.querySelector<HTMLElement>(
      view.stage === 'lobby' ? '.lobby h1' : '[data-stage-focus]',
    );
    if (document.activeElement === document.body || !document.activeElement?.isConnected)
      target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start' });
  }, [view?.runId, view?.stage]);
  const unread = view?.relay.filter((m) => m.id > unreadAt && m.name !== me?.name).length ?? 0;
  const act = (a: GameAction) => game.act(a);
  const unready =
    game.room?.players.filter((p) => p.connected && !view?.ready.includes(p.id)) ?? [];
  const launchMessage =
    game.connection !== 'online'
      ? 'The channel is reconnecting. Your places are held; launch resumes when the link returns.'
      : connected < 2
        ? 'One more voice is needed. Share the room code with a friend, then both select “I am ready”.'
        : game.room?.players.some((p) => !p.connected)
          ? 'A crew member has lost the channel. Wait for their return before beginning.'
          : unready.length
            ? `Waiting for ${unready.map((p) => (p.id === me?.id ? 'you' : p.name)).join(' and ')} to select “I am ready”. Every voice must be accounted for.`
            : locked
              ? 'Securing the channel. Your last selection is being confirmed.'
              : 'Every voice is accounted for. The host can now begin the experiment.';
  return (
    <div className="app-shell" data-era={year}>
      <FilmBackdrop
        screen={view?.stage ?? 'home'}
        era={year}
        entryMode={mode}
        recovering={!!game.session && (game.connection !== 'online' || !!view?.expired)}
        paused={!!view?.paused}
      />
      <header className="masthead">
        <a href="/" className="brand" aria-label="TIMEFOLD home">
          <BrandMark />
        </a>
        <div className="edition">
          <GameIcon name="signal" />
          <span>
            THE TEMPORAL EXPERIMENT<small>THREE ERAS · ONE SHARED FATE</small>
          </span>
        </div>
        <Soundscape
          navigationKey={`${mode}:${game.session?.code ?? ''}:${view?.stage ?? 'home'}`}
          cue={view?.stage ?? 'home'}
          era={year}
          suspended={
            !!game.session && (game.connection !== 'online' || !!view?.paused || !!view?.expired)
          }
          effect={view?.effect?.id}
          relay={view?.relay.at(-1)?.id}
          error={game.error}
        />
        <OpeningGuide
          canAutoOpen={!new URLSearchParams(location.search).has('room') && !game.session}
          active={!!view && view.stage !== 'lobby' && view.stage !== 'won'}
        />
        {game.session && (
          <ActionButton
            className="quiet"
            onClick={() => {
              if (
                view &&
                view.stage !== 'lobby' &&
                view.stage !== 'won' &&
                !window.confirm(
                  'Leave this run permanently? Your seat cannot be rejoined. The others must wait 90 seconds, then vote to return to the lobby. To return later, cancel and keep this tab open.',
                )
              )
                return;
              game.leave();
            }}
          >
            <GameIcon name="exit" />
            {game.connection === 'ended' ? 'Return home' : 'Leave room'}
          </ActionButton>
        )}
      </header>
      <main>
        {!game.session ? (
          <>
            <section className="landing">
              <div className="landing-copy">
                <p className="eyebrow">A COOPERATIVE MYSTERY / 2–3 PLAYERS</p>
                <h1>
                  The room
                  <br />
                  <em>remembers.</em>
                </h1>
                <p className="lead">
                  One room. Three eras.
                  <br />
                  Every action leaves a scar.
                </p>
                <p className="intro">
                  You wake inside an experiment that never ended. Beyond the rain-streaked glass,
                  the world has moved on—but the voices of your friends are still here, scattered
                  across eighty years. A wire you repair becomes their only source of light. A mark
                  they uncover may be your way out.
                  <br />
                  Trade what you know. Challenge what you see. Together, turn a room full of
                  impossible evidence into a way home.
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
                  <span>
                    <GameIcon name="crew" />
                    2–3 PLAYER CO-OP
                  </span>
                  <span>
                    <GameIcon name="platform" />
                    CROSS-DEVICE PLAY
                  </span>
                  <span>
                    <GameIcon name="key" />
                    NO SIGN-UP REQUIRED
                  </span>
                </div>
              </div>
              <div className="landing-art">
                <div className="art-caption">
                  <EraRail />
                </div>
                <div className="scene-rim" aria-hidden="true" />
                <p>The rain has not stopped. Neither has the experiment.</p>
              </div>
            </section>
            <section id="entry" className="entry" aria-label="Enter the experiment">
              <div className="entry-heading">
                <p className="eyebrow">OPEN A CHANNEL</p>
                <h2>
                  Call across the years.
                  <br /> Defy the experiment.
                </h2>
                <p>
                  The chamber was built to keep its secrets. It did not account for you finding each
                  other. Open a private room, send the invitation to your crew, and step into
                  different moments of the same mystery.
                  <br />
                  No single screen has the whole story. Follow the wiring, read the traces left
                  behind, and watch your decisions travel into someone else’s present. Your
                  strongest tool is the person on the other end of the line.
                </p>
              </div>
              <div className="entry-form">
                <div className="mode-tabs">
                  <ActionButton aria-pressed={mode === 'create'} onClick={() => setMode('create')}>
                    <GameIcon name="create" /> Create room
                  </ActionButton>
                  <ActionButton aria-pressed={mode === 'join'} onClick={() => setMode('join')}>
                    <GameIcon name="join" /> Join room
                  </ActionButton>
                </div>
                <form onSubmit={submit}>
                  <div className="entry-fields">
                    <div>
                      <label htmlFor="name">Your name</label>
                      <input
                        id="name"
                        autoComplete="nickname"
                        maxLength={24}
                        placeholder="Your name on the record"
                        required
                        value={name}
                        readOnly={game.busy}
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
                          readOnly={game.busy}
                          onChange={(e) => setCode(e.target.value.toUpperCase())}
                        />
                      </div>
                    )}
                  </div>
                  <ActionButton className="primary" disabled={game.busy}>
                    {game.busy ? 'Connecting…' : mode === 'create' ? 'Create a room' : 'Enter room'}
                    <span aria-hidden="true">↗</span>
                  </ActionButton>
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
                <ActionButton className="quiet" onClick={() => void copyRoomCode()}>
                  <GameIcon name="copy" /> Copy room code
                </ActionButton>
                <span className="copy-status" role="status">
                  {copyStatus}
                </span>
              </div>
            </div>
            <div className="room-actions" aria-label="Room communication">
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
              <div className="channel-roster" aria-label="Timeline connections">
                {TIMELINES.map((t) => {
                  const occupied = game.room?.players.find((p) => p.timeline === t);
                  return (
                    <span key={t} data-connected={!!occupied?.connected}>
                      <i aria-hidden="true" />
                      {t}
                      <small>{occupied?.connected ? 'ONLINE' : 'NO SIGNAL'}</small>
                    </span>
                  );
                })}
              </div>
              <ActionButton
                ref={relayTrigger}
                className="relay-trigger"
                onClick={openRelay}
                aria-haspopup="dialog"
                aria-controls="relay-dialog"
              >
                Open relay{unread > 0 ? ` (${unread} unread)` : ''}
                <span aria-hidden="true">↗</span>
              </ActionButton>
              <span className="sr-only" role="status" aria-live="polite">
                {unread > 0
                  ? `${unread} unread relay ${unread === 1 ? 'message' : 'messages'}`
                  : ''}
              </span>
            </div>
            {view?.stage === 'lobby' ? (
              <section className="lobby">
                <div className="lobby-intro">
                  <div>
                    <p className="eyebrow">BEFORE THE EXPERIMENT</p>
                    <h1 tabIndex={-1}>
                      Find each other
                      <br />
                      <em>across time.</em>
                    </h1>
                  </div>
                  <p>
                    <span className="eyebrow">YOUR CREW. YOUR CONSEQUENCES.</span>One of you will
                    touch a room the others can only remember. Share the evidence on your screen,
                    question the details that do not agree, and follow each change as it crosses the
                    years. The experiment opens only when every era has played its part.
                  </p>
                </div>
                <div className="players">
                  {TIMELINES.map((t) => {
                    const p = game.room?.players.find((p) => p.timeline === t);
                    return (
                      <article className={`era-${t}`} key={t} data-testid={`timeline-${t}`}>
                        <span className="eyebrow">{eras[t]}</span>
                        <strong className="year">{t}</strong>
                        <div className="year-room">
                          <RoomScene year={t} preview />
                        </div>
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
                    <p className="crew-arrangement">
                      <GameIcon name="crew" />
                      <span>
                        <b>Two voices. Eighty years apart.</b> With two players, you occupy 1986 and
                        2066. The missing year’s clues travel with you.
                      </span>
                    </p>
                    <label className="check-label">
                      <input
                        type="checkbox"
                        checked={!view.timed}
                        aria-disabled={locked || view.hostId !== me?.id}
                        onClick={(e) => {
                          if (locked || view.hostId !== me?.id) e.preventDefault();
                        }}
                        onChange={(e) => {
                          if (!locked && view.hostId === me?.id)
                            act({ kind: 'timed', value: !e.target.checked });
                        }}
                      />{' '}
                      <span className="check-copy">
                        <b>Untimed play</b>
                        <small>
                          {view.timed
                            ? 'Countdown challenge · you can continue after it ends'
                            : 'Exploration mode · follow the evidence at your own pace'}
                        </small>
                      </span>
                    </label>
                    <ActionButton
                      className="quiet"
                      disabled={locked || connected < 2}
                      onClick={() => act({ kind: 'rotate' })}
                    >
                      <GameIcon name="sequence" /> Swap years
                    </ActionButton>
                  </div>
                  <div className="launch-console">
                    <span className="eyebrow">
                      <GameIcon name="key" /> LAUNCH AUTHORIZATION
                    </span>
                    <div className="start-actions">
                      <ActionButton
                        className="secondary"
                        disabled={locked}
                        onClick={() => act({ kind: 'ready', value: !view.ready.includes(me!.id) })}
                      >
                        {view.ready.includes(me?.id ?? '') ? 'Not ready' : 'I am ready'}
                      </ActionButton>
                      {view.hostId === me?.id ? (
                        <ActionButton
                          className="primary"
                          disabled={
                            locked ||
                            connected < 2 ||
                            game.room!.players.some(
                              (p) => !p.connected || !view.ready.includes(p.id),
                            )
                          }
                          aria-describedby="launch-status"
                          onClick={() => act({ kind: 'start' })}
                        >
                          Begin experiment <span aria-hidden="true">↗</span>
                        </ActionButton>
                      ) : (
                        <p className="muted">The room host starts when everyone is ready.</p>
                      )}
                    </div>
                    <p id="launch-status" className="launch-status" role="status">
                      {launchMessage}
                    </p>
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
                      <ActionButton
                        className="quiet"
                        disabled={
                          locked ||
                          view.expired ||
                          (view.paused && connected !== game.room?.players.length)
                        }
                        onClick={() => act({ kind: view.paused ? 'resume' : 'pause' })}
                      >
                        {view.paused ? 'Continue together' : 'Pause'}
                      </ActionButton>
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
                      <i>
                        <GameIcon name={(['power', 'wall', 'sequence', 'exit'] as const)[i]} />
                      </i>
                      <small>{String(i + 1).padStart(2, '0')}</small>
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
                    <ActionButton
                      className="primary"
                      disabled={locked || connected !== game.room?.players.length}
                      onClick={() => act({ kind: 'continue' })}
                    >
                      Continue without timer
                    </ActionButton>
                  </div>
                )}
                {view.stage === 'won' ? (
                  <section className="ending">
                    <p className="eyebrow">THE EXPERIMENT IS COMPLETE</p>
                    <h2 tabIndex={-1} data-stage-focus>
                      You never shared a year.
                      <br />
                      <em>You still found a way.</em>
                    </h2>
                    <p className="ending-connection">One light. Eighty years. Every door open.</p>
                    <div className="ending-triptych" aria-label="All three years, connected">
                      {TIMELINES.map((era) => {
                        const player = game.room!.players.find((p) => p.timeline === era);
                        return (
                          <figure key={era}>
                            <figcaption>
                              <b>{era}</b>
                              <span>{player?.name ?? 'The year between you'}</span>
                            </figcaption>
                            <RoomScene year={era} game={view} />
                            <p>
                              {era === 1986
                                ? 'A small repair.'
                                : era === 2026
                                  ? 'A path through time.'
                                  : 'A way out, together.'}
                            </p>
                          </figure>
                        );
                      })}
                    </div>
                    <div className="ending-contributions">
                      {game.room!.players.map((p) => {
                        const actions =
                          view.contributions.find((c) => c.playerId === p.id)?.actions ?? [];
                        const words = {
                          feed: 'connected the feed that lit the future lamp',
                          bridge: 'restored the conduit bridge',
                          shutter: 'opened the cover that let the light through',
                          lens: 'aimed the lens that revealed the symbols in 2066',
                          code: 'entered the sequence that released every door',
                        };
                        return (
                          <p key={p.id}>
                            <b>{p.id === me.id ? `${p.name}, you` : p.name}</b>{' '}
                            {actions.length
                              ? actions.map((a) => words[a]).join('; ')
                              : 'stood with the others as the doors opened'}
                            .
                          </p>
                        );
                      })}
                    </div>
                    <p className="ending-line">Leave the light on. Someone else may need it.</p>
                    <p className="muted">
                      Active time {clock(view.elapsedMs)}
                      {view.extraTime ? ' · Finished with extra time' : ''}
                    </p>
                    <ActionButton
                      className="primary"
                      disabled={locked}
                      onClick={() => act({ kind: 'restart' })}
                    >
                      {view.votes.includes(me.id)
                        ? 'Cancel replay vote'
                        : 'Swap years and play again'}
                    </ActionButton>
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
                        <summary>
                          <GameIcon name="clock" /> Comfort and recovery
                        </summary>
                        <div className="recovery-equipment">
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
                            Pause together to hold the room in time. If the countdown runs out, your
                            crew can keep following the evidence without a timer. Motion preferences
                            live in Settings.
                          </p>
                          <ActionButton
                            className="quiet"
                            disabled={locked}
                            onClick={() => act({ kind: 'restart' })}
                          >
                            {view.votes.includes(me.id)
                              ? 'Cancel restart vote'
                              : 'Vote to return to lobby'}
                          </ActionButton>
                          <p>
                            {view.votes.length} restart votes. Everyone connected must agree.
                            Missing players have a 90-second return window.
                          </p>
                        </div>
                      </details>
                    </section>
                    <div>
                      {view.stage === 'exit' ? (
                        <section className={`station era-${year}`}>
                          <p className="eyebrow">THE FINAL CONNECTION</p>
                          <h2 tabIndex={-1} data-stage-focus>
                            There is room
                            <br />
                            for everyone.
                          </h2>
                          <p>
                            The future lock has released every door across the fold. Stand at your
                            door and wait for the others.
                          </p>
                          <ActionButton
                            className="primary"
                            disabled={disabled}
                            onClick={() =>
                              act({ kind: 'exit', value: !view.exitReady.includes(me.id) })
                            }
                          >
                            {view.exitReady.includes(me.id) ? 'Step back' : 'Stand at the door'}
                          </ActionButton>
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
                          actionError={
                            ['code', 'shutter', 'feed', 'bridge', 'lens'].includes(
                              game.errorKind ?? '',
                            )
                              ? game.error
                              : ''
                          }
                          checking={game.pending && game.pendingKind === 'code'}
                          names={Object.fromEntries(
                            game.room!.players.map((p) => [p.timeline, p.name]),
                          )}
                        />
                      )}
                      {(['power', 'wall', 'door'] as string[]).includes(view.stage) && (
                        <section className="hint-panel">
                          {view.hint && <p role="status">{view.hint}</p>}
                          <ActionButton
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
                          </ActionButton>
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
              onClose={() => {
                relayTrigger.current?.focus({ preventScroll: true });
                window.scrollTo(relayScroll.current.x, relayScroll.current.y);
                document.querySelector('main')?.scrollTo({ top: relayScroll.current.main });
              }}
            >
              <div className="relay-heading">
                <div>
                  <p className="eyebrow">WORDS TRAVEL BOTH WAYS</p>
                  <h2 id="relay-title">The relay</h2>
                </div>
                <ActionButton
                  className="quiet"
                  onClick={() => relay.current?.close()}
                  aria-label="Close relay"
                >
                  Close
                </ActionButton>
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
                  if (!locked && message.trim()) {
                    act({ kind: 'chat', text: message });
                    setMessage('');
                    document.getElementById('relay-text')?.focus();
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
                  <ActionButton className="primary" disabled={locked || !message.trim()}>
                    Send
                  </ActionButton>
                </div>
                <small>{message.length}/240 · Only people in this room can read this.</small>
                {game.errorKind === 'chat' && game.error && (
                  <p className="error" role="alert">
                    {game.error}
                  </p>
                )}
              </form>
            </dialog>
          </>
        )}
        {game.error &&
          !['code', 'shutter', 'feed', 'bridge', 'lens', 'chat'].includes(game.errorKind ?? '') && (
            <p className="error global-error" role="alert">
              {game.error}
            </p>
          )}
      </main>
      <ViewportConsole stage={view?.stage ?? 'home'} invited={!!invite} />
      <footer>
        <div className="footer-signature">
          <div>
            <BrandMark />
            <span>THE EXPERIMENT CONTINUES THROUGH YOU.</span>
          </div>
        </div>
        <div className="footer-transmission">
          <span className="eyebrow">TEMPORAL CONTINUITY / THREE ERAS CONNECTED</span>
          <EraRail />
          <span className="footer-inscription">WHAT YOU CHANGE BECOMES THEIR HISTORY.</span>
        </div>
        <div className="footer-light">
          <GameIcon name="power" />
          <p>
            Leave the light on.<small>Someone in another year may need it.</small>
          </p>
        </div>
      </footer>
    </div>
  );
}
