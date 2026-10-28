import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Feed, Bridge, Direction } from '../../shared/game-types';
import './proof.css';

const stations = ['Current', 'Nine covers', 'Optics', 'The door'] as const;
const marks = [
  { x: 34, y: 49 },
  { x: 52, y: 36 },
  { x: 63, y: 55 },
  { x: 86, y: 51 },
];

function Proof() {
  const [year, setYear] = useState<1986 | 2066>(1986);
  const [station, setStation] = useState(0);
  const [feed, setFeed] = useState<Feed>('A');
  const [bridge, setBridge] = useState<Bridge | null>(null);
  const [powered, setPowered] = useState(false);
  const [cover, setCover] = useState<number | null>(null);
  const [lens, setLens] = useState<Direction | null>(null);
  const [code, setCode] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [message, setMessage] = useState(
    'A lamp is burning. Someone will need it eighty years from now.',
  );
  const [ready, setReady] = useState(0);
  const [quiet, setQuiet] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [inspecting, setInspecting] = useState(
    () => !window.matchMedia('(max-width: 760px)').matches,
  );
  const roomViewport = useRef<HTMLDivElement>(null);
  const notesButton = useRef<HTMLButtonElement>(null);
  const inspect = (index: number) => {
    setStation(index);
    setInspecting(true);
  };
  const closeNotes = () => {
    setInspecting(false);
    notesButton.current?.focus();
  };
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setInspecting(false);
        notesButton.current?.focus();
      }
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, []);
  useEffect(() => {
    const frameObject = () => {
      const viewport = roomViewport.current;
      if (!viewport || !window.matchMedia('(max-width: 760px)').matches) return;
      const focalX = powered && station === 0 ? 69 : marks[station].x;
      viewport.scrollTo({
        left: zoom ? 0 : (focalX / 100) * viewport.scrollWidth - viewport.clientWidth / 2,
        behavior: 'instant',
      });
    };
    frameObject();
    window.addEventListener('resize', frameObject);
    return () => window.removeEventListener('resize', frameObject);
  }, [station, zoom, powered]);
  const projected = powered && cover === 5 && lens === 'WINDOW';
  const route = (f: Feed, b: Bridge | null) => {
    setFeed(f);
    setBridge(b);
    if (f === 'C' && b === 'UPPER') {
      setPowered(true);
      setMessage('The filament catches. A light has crossed eighty years.');
    } else
      setMessage(
        year === 1986
          ? `Feed ${f} selected. Compare the coil mark in 2066.`
          : 'The line is still silent. Compare the coil mark with the old routing key.',
      );
  };
  const reset = () => {
    setFeed('A');
    setBridge(null);
    setPowered(false);
    setCover(null);
    setLens(null);
    setCode('');
    setUnlocked(false);
    setYear(1986);
    setStation(0);
    setMessage('A lamp is burning. Someone will need it eighty years from now.');
  };
  return (
    <main
      className={`${quiet ? 'proof quiet' : 'proof'} ${inspecting ? 'is-inspecting' : ''}`}
      data-era={year}
    >
      <header className="masthead">
        <div className="wordmark">
          TIME<span className="wordmark-fold">FOLD</span>
          <small>Leave the light on</small>
        </div>
        <div className="edition">
          <span>I</span> The relay room
        </div>
        <button className="text-button" onClick={() => setQuiet(!quiet)} aria-pressed={quiet}>
          {quiet ? 'Return to room' : 'Hide interface'}
        </button>
      </header>
      <section className="heading">
        <h1 className="sr-only">The relay room — leave the light on</h1>
        <p className="era-label">Temporal frequency</p>
        <nav className="era-switch" aria-label="Year">
          {([1986, 2066] as const).map((y) => (
            <button
              key={y}
              aria-pressed={year === y}
              onClick={() => {
                setYear(y);
                setMessage(
                  y === 1986
                    ? 'The original routing key survives beside the terminals.'
                    : 'The same room. Eighty years of rain, dust and waiting.',
                );
              }}
            >
              {y}
              <span>{y === 1986 ? 'The first light' : 'What remains'}</span>
            </button>
          ))}
        </nav>
      </section>
      <div className="theatre">
        <div ref={roomViewport} className={`room-viewport ${zoom ? 'zoomed' : ''}`}>
          <div
            className="room-frame"
            data-year={year}
            data-powered={powered}
            aria-label={`Relay room in ${year}, ${year === 1986 || powered ? 'tungsten lamp lit' : 'lamp dark'}`}
          >
            <img
              className="plate"
              src="/proof/1986.webp"
              width="1536"
              height="1024"
              alt="A rain-streaked window, ceramic terminals, nine brass-edged covers, optical lens, standing lamp and walnut door."
              onLoad={() => setReady((v) => v + 1)}
            />
            <img
              className={`plate layer ${year === 2066 ? 'visible' : ''}`}
              src="/proof/2066-dark.webp"
              width="1536"
              height="1024"
              alt=""
              aria-hidden="true"
              onLoad={() => setReady((v) => v + 1)}
            />
            <img
              className={`plate layer ${year === 2066 && powered ? 'visible' : ''}`}
              src="/proof/2066-lit.webp"
              width="1536"
              height="1024"
              alt=""
              aria-hidden="true"
              onLoad={() => setReady((v) => v + 1)}
            />
            {ready < 3 && (
              <div className="loading" role="status">
                Preparing the room…
              </div>
            )}
            <div className="hotspots">
              {stations.map((name, i) => (
                <button
                  key={name}
                  className={`hotspot ${station === i ? 'selected' : ''}`}
                  style={{ left: `${marks[i].x}%`, top: `${marks[i].y}%` }}
                  aria-label={`Inspect ${name}`}
                  aria-pressed={station === i}
                  onClick={() => inspect(i)}
                >
                  <span aria-hidden="true">·</span>
                  <em>{name}</em>
                </button>
              ))}
            </div>
            <div className="room-caption">
              <span>
                {year} <i>/</i> Observation room
              </span>
              <span>
                {year === 1986
                  ? 'Rain at the window'
                  : powered
                    ? 'A borrowed light'
                    : 'Eighty years later'}
              </span>
            </div>
          </div>
        </div>
        <nav className="station-nav" aria-label="Objects">
          {stations.map((name, i) => (
            <button
              key={name}
              aria-label={name}
              title={name}
              aria-pressed={station === i}
              onClick={() => inspect(i)}
            >
              <span className="station-number">{['I', 'II', 'III', 'IV'][i]}</span>
              <span>{name}</span>
            </button>
          ))}
        </nav>
        <aside className="inspector" aria-label="Room interaction" hidden={!inspecting}>
          <button className="close-notes" aria-label="Put away field notes" onClick={closeNotes}>
            ×
          </button>
          <div className="paper-heading">
            <span>Maintenance record</span>
            <span>No. 0{station + 1}</span>
          </div>
          <p className="eyebrow">Observation · {year}</p>
          <h2>
            {
              ['Electrical relay', 'The sealed wall', 'A borrowed light', 'The last threshold'][
                station
              ]
            }
          </h2>
          {station === 0 && (
            <>
              <p>
                {year === 1986
                  ? 'Four terminals. One line that will outlive its maker.'
                  : 'Verdigris has taken the lower contact. The upper bridge is still intact.'}
              </p>
              {year === 1986 ? (
                <>
                  <div className="field-note">
                    <span>Routing key · 1986</span>
                    <dl className="routing-key">
                      <div>
                        <dt>Sun</dt>
                        <dd>A</dd>
                      </div>
                      <div>
                        <dt>Wave</dt>
                        <dd>C</dd>
                      </div>
                      <div>
                        <dt>Leaf</dt>
                        <dd>D</dd>
                      </div>
                      <div>
                        <dt>Star</dt>
                        <dd>B</dd>
                      </div>
                    </dl>
                  </div>
                  <fieldset disabled={powered}>
                    <legend>Route the current</legend>
                    <div className="choices terminals">
                      {(['A', 'B', 'C', 'D'] as Feed[]).map((f) => (
                        <button key={f} aria-pressed={feed === f} onClick={() => route(f, bridge)}>
                          {f}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <p className="hint">
                    Find the coil mark in 2066, then return to choose its terminal.
                  </p>
                </>
              ) : (
                <>
                  <div className="field-note">
                    <span>Stamped on the coil</span>
                    <p>WAVE</p>
                    <small>
                      Upper contact: continuous
                      <br />
                      Lower contact: corroded
                    </small>
                  </div>
                  <fieldset disabled={powered}>
                    <legend>Close the bridge</legend>
                    <div className="choices">
                      {(['UPPER', 'LOWER'] as Bridge[]).map((b) => (
                        <button key={b} aria-pressed={bridge === b} onClick={() => route(feed, b)}>
                          {b === 'UPPER' ? 'Upper' : 'Lower'}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </>
              )}
              {powered && <p className="success">Current restored across the fold.</p>}
            </>
          )}
          {station === 1 && (
            <>
              <p>Behind nine covers, only one passage survives in both years.</p>
              <div className="field-note">
                <span>{year === 1986 ? 'Removable covers' : 'Surviving passage'}</span>
                <p>{year === 1986 ? '01 · 03 · 06 · 08' : '02 · 03 · 06 · 09'}</p>
                {year === 2066 && <small>Detector record: 01 · 05 · 06 · 09</small>}
              </div>
              <fieldset disabled={!powered || year !== 1986}>
                <legend>Remove a cover in 1986</legend>
                <div className="cover-grid">
                  {Array.from({ length: 9 }, (_, i) => (
                    <button
                      key={i}
                      disabled={![0, 2, 5, 7].includes(i)}
                      aria-label={`Cover ${i + 1}`}
                      aria-pressed={cover === i}
                      onClick={() => {
                        setCover(i);
                        setLens(null);
                        setMessage(
                          i === 5
                            ? 'Cover 06 opens a clear path. Its reverse reads: TOWARD THE WINDOW.'
                            : 'The passage ends inside the wall. Compare both records.',
                        );
                      }}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </button>
                  ))}
                </div>
              </fieldset>
              {cover === 5 && <p className="success">On the reverse: toward the window.</p>}
              {!powered && <p className="hint">Restore the current first.</p>}
            </>
          )}
          {station === 2 && (
            <>
              <p>The brass barrel has survived. Its glass needs only the right angle.</p>
              <fieldset disabled={!powered || cover !== 5 || year !== 2066}>
                <legend>Aim the lens in 2066</legend>
                <div className="choices">
                  {(['WINDOW', 'DOOR'] as Direction[]).map((d) => (
                    <button
                      key={d}
                      aria-pressed={lens === d}
                      onClick={() => {
                        setLens(d);
                        setMessage(
                          d === 'WINDOW'
                            ? 'Four symbols resolve: Sun, Wave, Leaf, Star.'
                            : 'The light misses the receiving wall.',
                        );
                      }}
                    >
                      {d === 'WINDOW' ? 'Window' : 'Door'}
                    </button>
                  ))}
                </div>
              </fieldset>
              {projected ? (
                <div className="field-note">
                  <span>Recovered projection</span>
                  <p>
                    Sun · Wave
                    <br />
                    Leaf · Star
                  </p>
                  <small>
                    Begin at Sun.
                    <br />
                    Change row, then column, then row.
                  </small>
                </div>
              ) : (
                <p className="hint">Open the clear aperture in 1986 first.</p>
              )}
            </>
          )}
          {station === 3 && (
            <>
              <p>
                {unlocked
                  ? 'The lock releases. Somewhere beyond this room, someone is waiting.'
                  : 'The lock remembers a sequence. The original key makes symbols into numbers.'}
              </p>
              <div className="field-note">
                <span>Original symbol key</span>
                <p>
                  Sun 4 · Wave 2<br />
                  Leaf 7 · Star 9
                </p>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (projected && year === 2066) {
                    setUnlocked(code === '4792');
                    setMessage(
                      code === '4792'
                        ? 'The lock releases across the fold. You found each other.'
                        : 'The sequence does not match. Read the lens record again.',
                    );
                  }
                }}
              >
                <label htmlFor="door-code">Four-digit sequence · 2066</label>
                <div className="code-line">
                  <input
                    id="door-code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    inputMode="numeric"
                    pattern="[0-9]{4}"
                    maxLength={4}
                    disabled={!projected || year !== 2066 || unlocked}
                    autoComplete="off"
                    placeholder="— — — —"
                  />
                  <button disabled={!projected || year !== 2066 || code.length !== 4 || unlocked}>
                    Unlock
                  </button>
                </div>
              </form>
              {unlocked && <p className="success">Together, across eighty years.</p>}
            </>
          )}
          <div className="inspector-bottom">
            <span className={powered ? 'signal on' : 'signal'} />
            {powered ? 'Line continuous' : 'Line awaiting connection'}
          </div>
          <p className="note-response" aria-hidden="true">
            {message}
          </p>
        </aside>
      </div>
      <footer className="game-footer">
        <p role="status" aria-live="polite">
          {message}
        </p>
        <div>
          <button
            className="notes-toggle text-button"
            ref={notesButton}
            aria-expanded={inspecting}
            onClick={() => setInspecting(!inspecting)}
          >
            {inspecting ? 'Put away notes' : 'Field notes'}
          </button>
          <button
            className="text-button mobile-zoom"
            aria-pressed={zoom}
            onClick={() => setZoom(!zoom)}
          >
            {zoom ? 'Explore room' : 'See whole room'}
          </button>
          <button className="text-button" onClick={reset}>
            Begin again
          </button>
        </div>
      </footer>
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<Proof />);
