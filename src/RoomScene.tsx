import type { GameView } from '../shared/game-types';
import type { Timeline } from '../shared/protocol';

export function RoomScene({
  year = 1986,
  game,
  preview = false,
}: {
  year?: Timeline;
  game?: GameView;
  preview?: boolean;
}) {
  const lit =
    preview ||
    game?.stage === 'won' ||
    (!!game &&
      (year === 1986
        ? !!game.feed
        : year === 2026
          ? !!game.feed && !!game.bridge
          : !['lobby', 'power'].includes(game.stage)));
  const projected =
    preview || (year !== 1986 && !!game && ['door', 'exit', 'won'].includes(game.stage));
  const open = game?.stage === 'won';
  const ink = year === 2066 ? '#2a4353' : '#39463d';
  const wall = year === 1986 ? '#e7d9bd' : year === 2026 ? '#c5d2c5' : '#b9cbd2';
  return (
    <svg
      viewBox="0 0 1000 640"
      className={`room-scene room-${year} ${lit ? 'is-lit' : ''}`}
      role="img"
      aria-label={`Observation room in ${year}. ${open ? 'The door is open.' : projected ? 'A beam crosses the wall.' : lit ? 'The lamp is lit.' : 'The lamp is dark.'}`}
    >
      <title>One room, eighty years apart</title>
      <rect width="1000" height="640" fill="#182325" />
      <path d="M66 62H934V478H66Z" fill={wall} />
      <path d="M66 478H934L1000 640H0Z" fill="#64756b" />
      <path d="M0 0L66 62V478L0 640Z" fill="#75887c" />
      <path d="M1000 0L934 62V478L1000 640Z" fill="#8a9c91" />
      <path d="M0 0H1000L934 62H66Z" fill="#344b45" />
      <g fill="none" stroke={ink} opacity=".35" strokeWidth="1.5">
        <path d="M66 464H934M66 478H934M22 589H978M45 535H955M180 478L116 640M370 478L348 640M570 478L590 640M770 478L837 640" />
        <path d="M80 76H920V450H80ZM66 62L0 0M934 62L1000 0" />
      </g>
      <text
        x="330"
        y="174"
        fontSize="100"
        fontFamily="Georgia,serif"
        fill="none"
        stroke={ink}
        strokeWidth=".8"
        opacity=".24"
      >
        {year}
      </text>
      <text x="332" y="202" fontSize="13" letterSpacing="5" fill={ink}>
        OBSERVATION ROOM / 01
      </text>
      <g stroke={ink} strokeWidth="3">
        <rect x="105" y="119" width="157" height="169" fill="#879e98" />
        <rect
          x="114"
          y="128"
          width="139"
          height="150"
          fill={year === 2066 ? '#748e9c' : '#a4b6ad'}
        />
        <path d="M182 128V278M114 203H253" />
        <path d="M122 254L147 215L170 245L207 162L244 250" fill="none" opacity=".25" />
        <rect x="100" y="285" width="167" height="10" fill="#9eaf9e" />
      </g>
      {year !== 1986 && (
        <g fill="none" stroke={ink} opacity=".26" strokeWidth="2">
          <path d="M303 62L291 110L312 135L300 163M890 62L868 102L880 142" />
          {year === 2066 && (
            <path d="M90 337L124 356L115 386M672 430L690 392L680 366M270 86L253 113" />
          )}
        </g>
      )}
      {year === 2026 && (
        <path d="M288 327H322V431H288Z" fill="#a6b8a8" stroke={ink} strokeDasharray="4 5" />
      )}
      <path d="M215 382H308V245H359" fill="none" stroke={ink} strokeWidth="8" />
      <path
        className="wire-light"
        d={`M215 382H308V${game?.bridge === 'LOWER' ? 308 : 245}H359`}
        fill="none"
        stroke={lit ? '#f2cc79' : game?.feed ? '#b98741' : '#718276'}
        strokeWidth="4"
      />
      {lit && !preview && (
        <path
          key={`current-${year}-${game?.runId}`}
          className="current-arrival"
          d={`M215 382H308V${game?.bridge === 'LOWER' ? 308 : 245}H359`}
          pathLength="1"
          fill="none"
          stroke="#fff2bf"
          strokeWidth="7"
        />
      )}
      <g stroke={ink} strokeWidth="2">
        <rect x="124" y="360" width="133" height="107" rx="2" fill="#6b7c6e" />
        <rect x="133" y="370" width="115" height="72" fill="#b7baa1" />
        {['A', 'B', 'C', 'D'].map((feed, i) => (
          <g key={feed}>
            <circle
              cx={149 + i * 28}
              cy="394"
              r="7"
              fill={game?.feed === feed ? '#f5d88e' : '#394c43'}
            />
            <text
              x={149 + i * 28}
              y="427"
              textAnchor="middle"
              fill={ink}
              stroke="none"
              fontSize="13"
            >
              {feed}
            </text>
          </g>
        ))}
        <path d="M138 452H242" />
        <path d="M153 467V491M229 467V491" strokeWidth="6" />
      </g>
      <g stroke={ink} strokeWidth="2">
        <rect x="359" y="231" width="206" height="206" fill="#6a7a6c" />
        {Array.from({ length: 9 }, (_, i) => {
          const x = 369 + (i % 3) * 64,
            y = 241 + Math.floor(i / 3) * 64;
          const selected = game?.shutter === i || (preview && i === 5);
          return (
            <g key={i}>
              <rect
                x={x}
                y={y}
                width="58"
                height="58"
                fill={selected ? '#263c35' : year === 1986 ? '#b8a77d' : '#a6ae93'}
              />
              {selected ? (
                <path d={`M${x} ${y}l-11 -6v58l11 6Z`} fill="#cfb985" />
              ) : (
                <>
                  <circle cx={x + 8} cy={y + 8} r="2" fill={ink} />
                  <path d={`M${x + 39} ${y + 29}h10`} />
                </>
              )}
            </g>
          );
        })}
      </g>
      {lit && (
        <ellipse
          className="lamp-pool"
          cx="646"
          cy="478"
          rx="90"
          ry="19"
          fill="#ead18a"
          opacity=".24"
        />
      )}
      <path d="M645 345V465M616 467H676" stroke={ink} strokeWidth="9" />
      <ellipse cx="645" cy="346" rx="34" ry="13" fill="#b7a274" stroke={ink} strokeWidth="2" />
      <path
        d="M619 343L629 299H661L672 343Z"
        fill={lit ? '#f4db95' : '#889987'}
        stroke={ink}
        strokeWidth="2"
      />
      <ellipse cx="645" cy="299" rx="16" ry="5" fill="#9ca58a" stroke={ink} strokeWidth="2" />
      {projected && (
        <path className="beam" d="M565 335L725 251V386Z" fill="#ffe7a0" opacity=".28" />
      )}
      <g stroke={ink} strokeWidth="3">
        <rect x="743" y="144" width="151" height="335" fill="#526b60" />
        <rect x="754" y="155" width="129" height="324" fill={open ? '#f3e7bd' : '#829887'} />
        {open ? (
          <path d="M754 155L841 181V501L754 479Z" fill="#7e9683" />
        ) : (
          <>
            <rect x="767" y="170" width="101" height="115" fill="#718b7b" />
            <path d="M767 315H868V450H767Z" fill="none" />
            <circle cx="861" cy="310" r="5" fill="#d6b978" />
          </>
        )}
        <rect x="786" y="111" width="65" height="23" fill="#d1c3a4" />
        <text x="818" y="128" fontSize="12" textAnchor="middle" fill={ink} stroke="none">
          EXIT
        </text>
      </g>
      {open && <path d="M754 479H883L992 640H728Z" fill="#f4df9d" opacity=".3" />}
      <g fill={ink} fontSize="12" letterSpacing="2">
        <text x="145" y="524">
          01 / POWER
        </text>
        <text x="398" y="503">
          02 / WALL
        </text>
        <text x="783" y="538">
          03 / DOOR
        </text>
      </g>
      <path d="M82 87h20M92 77v20M900 87h20M910 77v20" stroke={ink} opacity=".4" />
      <text
        x="500"
        y="609"
        textAnchor="middle"
        fontFamily="Georgia,serif"
        fontStyle="italic"
        fontSize="22"
        fill="#e9e2c9"
      >
        {open ? 'Leave the light on.' : 'Changes travel forward. Kindness travels further.'}
      </text>
    </svg>
  );
}
