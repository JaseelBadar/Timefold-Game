export function GameIcon({
  name,
}: {
  name:
    | 'help'
    | 'exit'
    | 'signal'
    | 'crew'
    | 'platform'
    | 'key'
    | 'create'
    | 'join'
    | 'power'
    | 'wall'
    | 'sequence'
    | 'clock'
    | 'copy';
}) {
  const paths = {
    help: 'M5 3h14v18l-7-4-7 4V3Zm4 5a3 3 0 0 1 6 0c0 2-3 2-3 4m0 2v1',
    exit: 'M10 3H4v18h6m-1-9h12m-4-4 4 4-4 4',
    signal: 'M3 8a13 13 0 0 1 18 0M6 12a9 9 0 0 1 12 0m-9 4a4 4 0 0 1 6 0m-3 3v1',
    crew: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21v-3a7 7 0 0 1 14 0v3m1-17a4 4 0 0 1 0 8m2 3a6 6 0 0 1 3 6',
    platform: 'M2 4h14v11H2V4Zm4 16h6m-3-5v5m10-11h4v12h-7v-3',
    key: 'M10 14a6 6 0 1 1 3-4l9 9-3 3-3-3v-3h-3l-3-2ZM6 6l1 1',
    create: 'M4 3h16v18H4V3Zm4 9h8m-4-4v8',
    join: 'M14 3h6v18h-6M2 12h13m-5-5 5 5-5 5',
    power: 'M13 2 4 14h7l-1 8 10-13h-7l0-7Z',
    wall: 'M3 3h18v18H3V3Zm0 6h18M3 15h18M9 3v6m6 0v6M9 15v6',
    sequence: 'M3 8h18M3 16h18M7 4v8m10 0v8M4 4h6m4 16h6',
    clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 3v6l4 3',
    copy: 'M8 7h13v14H8V7ZM4 17H2V2h13v2',
  };
  return (
    <svg
      className="game-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function BrandMark() {
  return (
    <span className="brand-mark">
      <svg width="25" height="29" viewBox="0 0 25 29" aria-hidden="true">
        <path
          d="M1 2h23L2 27h22M7 2v25M18 2v25"
          stroke="currentColor"
          fill="none"
          strokeWidth="1.5"
        />
      </svg>
      <span>
        TIME<span className="brand-fold">FOLD</span>
      </span>
    </span>
  );
}

// An engraved three-stage circuit, not a decorative live data readout.
export function FoldCircuit({ chapter = 0 }: { chapter?: number }) {
  return (
    <div
      className="fold-circuit"
      aria-label="Observe your room. Compare the evidence. Change their future."
    >
      <span className="eyebrow">THE EXPERIMENT / FIELD PROTOCOL</span>
      <div>
        {(['power', 'signal', 'key'] as const).map((icon, i) => (
          <span key={icon} data-active={chapter === i}>
            <i>
              <GameIcon name={icon} />
            </i>
            <b>{['Observe', 'Compare', 'Change'][i]}</b>
            <small>
              {
                [
                  'Your room holds a fragment.',
                  'Their voice completes it.',
                  'Your hands rewrite it.',
                ][i]
              }
            </small>
          </span>
        ))}
      </div>
    </div>
  );
}

export function EraRail() {
  return (
    <div className="era-rail" aria-label="Three connected eras: 1986, 2026, 2066">
      {[1986, 2026, 2066].map((year, i) => (
        <span key={year}>
          <i aria-hidden="true" />
          <b>{year}</b>
          <small>{['THE SPARK', 'THE ECHO', 'THE RECKONING'][i]}</small>
        </span>
      ))}
    </div>
  );
}
