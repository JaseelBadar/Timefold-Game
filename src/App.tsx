import { useState, type FormEvent } from 'react';
import { TIMELINES } from '../shared/protocol';
import { useRoom } from './useRoom';

const eras = {
  1986: {
    label: 'THE PAST',
    title: 'Before the fracture',
    detail: 'Every beginning leaves a trace.',
  },
  2026: {
    label: 'THE PRESENT',
    title: 'At the crossing',
    detail: 'You are the point of connection.',
  },
  2066: { label: 'THE FUTURE', title: 'Beyond the known', detail: 'Tomorrow is listening.' },
};

export function App() {
  const game = useRoom();
  const [mode, setMode] = useState<'create' | 'join'>('create');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const connected = game.room?.players.filter((player) => player.connected).length ?? 0;
  const me = game.room?.players.find((player) => player.id === game.session?.playerId);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    void game.enter(name, mode === 'join' ? code : undefined);
  };
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(game.session!.code);
      setCopied(true);
      setCopyError(false);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError(true);
    }
  }

  return (
    <div className="app-shell">
      <header className="masthead">
        <a className="brand" href="/" aria-label="TIMEFOLD home">
          <span className="brand-mark" aria-hidden="true">
            ╫
          </span>{' '}
          TIMEFOLD<span className="brand-period">.</span>
        </a>
        <span className="edition">
          COOPERATIVE EXPERIMENT <span className="edition-number">/ 001</span>
        </span>
      </header>
      <main>
        {!game.session ? (
          <>
            <section className="intro-grid">
              <div className="intro-copy">
                <p className="eyebrow">
                  <span className="status-dot" /> THREE TIMELINES. ONE CONNECTION.
                </p>
                <h1>
                  Different years.
                  <br />
                  <span>One way out.</span>
                </h1>
                <p className="intro-description">
                  Separated by time. Connected by consequence.
                  <br className="desktop-break" /> Find your people on the other side.
                </p>
                <div className="experiment-note">
                  <span>01 — THE FIRST CONTACT</span>
                  <p>
                    Establish a link across time. Invite a friend, take your place in the timeline,
                    and send a signal through the fracture.
                  </p>
                </div>
                <div className="session-facts">
                  <span>2–3 PLAYERS</span>
                  <span>SEPARATE DEVICES</span>
                  <span>NO ACCOUNT NEEDED</span>
                </div>
              </div>
              <section className="entry-panel" aria-labelledby="entry-heading">
                <div className="panel-heading">
                  <span className="eyebrow">ESTABLISH CONNECTION</span>
                  <span className="tiny-cross" aria-hidden="true">
                    +
                  </span>
                </div>
                <h2 id="entry-heading">Take your place.</h2>
                <p className="muted">Every timeline needs someone on the other end.</p>
                <div className="mode-tabs" aria-label="Room action">
                  <button
                    type="button"
                    aria-pressed={mode === 'create'}
                    onClick={() => setMode('create')}
                  >
                    Create room
                  </button>
                  <button
                    type="button"
                    aria-pressed={mode === 'join'}
                    onClick={() => setMode('join')}
                  >
                    Join room
                  </button>
                </div>
                <form onSubmit={submit}>
                  <label htmlFor="name">YOUR NAME</label>
                  <input
                    id="name"
                    autoComplete="nickname"
                    maxLength={24}
                    placeholder="What should we call you?"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                    disabled={game.busy}
                  />
                  {mode === 'join' && (
                    <>
                      <label htmlFor="code">ROOM CODE</label>
                      <input
                        id="code"
                        className="code-input"
                        autoComplete="off"
                        autoCapitalize="characters"
                        spellCheck={false}
                        maxLength={12}
                        placeholder="8-character code"
                        value={code}
                        onChange={(event) => setCode(event.target.value.toUpperCase())}
                        required
                        disabled={game.busy}
                      />
                    </>
                  )}
                  {game.error && (
                    <p className="error-message" role="alert">
                      {game.error}
                    </p>
                  )}
                  <button className="primary-button" type="submit" disabled={game.busy}>
                    {game.busy ? 'Connecting…' : mode === 'create' ? 'Create a room' : 'Enter room'}
                    <span aria-hidden="true">↗</span>
                  </button>
                </form>
                <p className="form-footnote">
                  {mode === 'create'
                    ? 'You’ll get a private room code to share with your team.'
                    : 'Ask your teammate for the code on their screen.'}
                </p>
              </section>
            </section>
            <section className="timeline-strip" aria-label="The three timelines">
              {TIMELINES.map((year, index) => (
                <div className={`era-preview era-${year}`} key={year}>
                  <div className="era-top">
                    <span>
                      0{index + 1} / {eras[year].label}
                    </span>
                    <span aria-hidden="true">↗</span>
                  </div>
                  <div className="era-year">{year}</div>
                  <p>{eras[year].detail}</p>
                </div>
              ))}
            </section>
          </>
        ) : (
          <section className="lobby" aria-labelledby="lobby-heading">
            <div className="lobby-heading">
              <div>
                <p className="eyebrow">01 — THE FIRST CONTACT</p>
                <h1 id="lobby-heading">Across the fracture.</h1>
                <p className="muted">Share the code. Find each other. Make contact.</p>
              </div>
              <button className="text-button" onClick={game.leave}>
                {game.connection === 'ended' ? 'Return home' : 'Leave room'}{' '}
                <span aria-hidden="true">↗</span>
              </button>
            </div>
            <div className="room-toolbar">
              <div className="room-code">
                <span className="eyebrow">ROOM CODE</span>
                <strong data-testid="room-code">{game.session.code}</strong>
                <button className="small-button" onClick={copyCode}>
                  {copied ? 'Copied' : 'Copy code'}
                </button>
              </div>
              <div className="connection-status" role="status">
                <span className={`status-dot ${game.connection !== 'online' ? 'offline' : ''}`} />
                {game.connection === 'online'
                  ? 'Link established'
                  : game.connection === 'reconnecting'
                    ? 'Reconnecting… your seat is reserved'
                    : game.connection === 'ended'
                      ? 'Connection ended'
                      : 'Establishing link…'}
              </div>
            </div>
            {copyError && (
              <p role="status" className="muted">
                Select and copy the room code above to share it.
              </p>
            )}
            {game.error && (
              <p className="error-message" role="alert">
                {game.error}
              </p>
            )}
            <div className="lobby-section-heading">
              <h2>Your team across time</h2>
              <span>{connected}/3 CONNECTED</span>
            </div>
            <div className="players-grid">
              {TIMELINES.map((year) => {
                const player = game.room?.players.find((item) => item.timeline === year);
                const isMe = player?.id === game.session?.playerId;
                return (
                  <article
                    key={year}
                    className={`player-card era-${year} ${isMe ? 'is-me' : ''}`}
                    data-testid={`timeline-${year}`}
                  >
                    <div className="era-top">
                      <span>{eras[year].label}</span>
                      <span className="you-label">
                        {isMe ? 'YOU' : player ? 'TEAMMATE' : 'OPEN SEAT'}
                      </span>
                    </div>
                    <div className="era-year">{year}</div>
                    <p className="era-title">{eras[year].title}</p>
                    <div className="player-identity">
                      <span className="player-avatar" aria-hidden="true">
                        {player ? player.name.slice(0, 1).toUpperCase() : '+'}
                      </span>
                      <div>
                        <h3>{player?.name ?? 'Awaiting a traveler'}</h3>
                        <p className="player-presence">
                          {player
                            ? player.connected
                              ? 'Connected'
                              : 'Disconnected · seat held 2 min'
                            : 'Share your room code to invite'}
                        </p>
                      </div>
                      <span className={`status-dot ${player?.connected ? '' : 'offline'}`} />
                    </div>
                  </article>
                );
              })}
            </div>
            <section className="relay-panel" aria-labelledby="relay-heading">
              <div>
                <p className="eyebrow">SHARED SIGNAL RELAY</p>
                <h2 id="relay-heading">Is anyone out there?</h2>
                <p className="muted">
                  Send a pulse from {me?.timeline ?? 'your timeline'}. Every connected player will
                  receive it.
                </p>
                <button
                  className="primary-button signal-button"
                  onClick={game.signal}
                  disabled={
                    game.connection !== 'online' ||
                    connected < 2 ||
                    game.pending ||
                    game.coolingDown
                  }
                >
                  {game.pending ? 'Transmitting…' : 'Send signal'} <span aria-hidden="true">↗</span>
                </button>
                <p className="relay-hint">
                  {connected < 2
                    ? 'Waiting for a second player to establish the relay.'
                    : 'The relay is live. Take turns sending a signal.'}
                </p>
              </div>
              <div className="signal-readout" aria-live="polite" aria-atomic="true">
                <span className="eyebrow">SIGNALS RECEIVED</span>
                <strong data-testid="signal-count">
                  {String(game.room?.signal.count ?? 0).padStart(2, '0')}
                </strong>
                <p>
                  {game.room?.signal.lastPlayer ? (
                    <>
                      Last contact: <b>{game.room.signal.lastPlayer}</b> ·{' '}
                      {game.room.signal.lastTimeline}
                    </>
                  ) : (
                    'Listening across time…'
                  )}
                </p>
                <div className="signal-line" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            </section>
            <p className="lobby-footnote">
              Your timeline is assigned automatically. Reload to reconnect to your seat. Rooms last
              24 hours.
            </p>
          </section>
        )}
      </main>
      <footer>
        <span>
          TIMEFOLD <span className="footer-divider">/</span> A COOPERATIVE EXPERIMENT
        </span>
        <span>
          FOUNDATION BUILD <span className="footer-divider">·</span> PHASE 01
        </span>
      </footer>
    </div>
  );
}
