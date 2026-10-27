import { memo, useId } from 'react';
import type { GameView } from '../shared/game-types';
import type { Timeline } from '../shared/protocol';
export type SceneQuality = 'full' | 'simple';
type Props = { year?: Timeline; game?: GameView; preview?: boolean; quality?: SceneQuality };
const eras = {
  1986: {
    plaster: '#9e8d6d',
    shade: '#5c5143',
    floor: '#65513c',
    metal: '#717568',
    trim: '#b99a64',
    sky: '#e5c9a1',
    distant: '#ad9276',
    wall: '#29382f',
  },
  2026: {
    plaster: '#788c80',
    shade: '#364d46',
    floor: '#3b5148',
    metal: '#5f7c70',
    trim: '#96ac92',
    sky: '#c7dbcf',
    distant: '#7faaa0',
    wall: '#243d37',
  },
  2066: {
    plaster: '#6c808c',
    shade: '#2b404d',
    floor: '#34434f',
    metal: '#566d77',
    trim: '#95b0b8',
    sky: '#ccdee5',
    distant: '#7396aa',
    wall: '#20333e',
  },
};
// Only the existing privacy-filtered GameView drives this scene. No clock,
// pointer loop, texture fetch, transport or puzzle inference belongs here.
export const RoomScene = memo(function RoomScene({
  year = 1986,
  game,
  preview = false,
  quality = 'full',
}: Props) {
  const id = useId().replace(/:/g, '');
  const ref = (name: string) => `url(#${id}-${name})`;
  const paint = eras[year];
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
  const lower = game?.bridge === 'LOWER';
  const state = open
    ? 'Every door is open.'
    : projected
      ? 'The light has found a way through.'
      : lit
        ? 'The lamp is lit.'
        : 'Waiting for a light from the past.';
  return (
    <svg
      viewBox="0 0 1000 640"
      className={`room-scene theatre-scene room-${year} ${lit ? 'is-lit' : ''} ${open ? 'is-open' : ''}`}
      data-quality={quality}
      role="img"
      aria-label={`Observation room in ${year}. ${open ? 'The door is open.' : projected ? 'A beam crosses the wall.' : lit ? 'The lamp is lit.' : 'The lamp is dark.'}`}
    >
      <title>One room, eighty years apart</title>
      <desc>
        {state} The same window, nine covers, brass lamp and door remain through all three years.
        Use the labelled puzzle controls.
      </desc>
      <defs>
        <linearGradient id={`${id}-plaster`} x2="0.3" y2="1">
          <stop stopColor={paint.plaster} />
          <stop offset="1" stopColor={paint.shade} />
        </linearGradient>
        <linearGradient id={`${id}-floor`} x2="0.2" y2="1">
          <stop stopColor={paint.floor} />
          <stop offset="1" stopColor="#101c21" />
        </linearGradient>
        <linearGradient id={`${id}-window`} x2="0.8" y2="1">
          <stop stopColor={paint.sky} />
          <stop offset="1" stopColor={paint.distant} />
        </linearGradient>
        <linearGradient id={`${id}-brass`}>
          <stop stopColor="#7e6139" />
          <stop offset=".38" stopColor="#dbc593" />
          <stop offset=".65" stopColor="#b79a62" />
          <stop offset="1" stopColor="#695235" />
        </linearGradient>
        <linearGradient id={`${id}-light`} x2="0.8" y2="1">
          <stop stopColor="#fff1bd" stopOpacity=".6" />
          <stop offset="1" stopColor="#edcb79" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}-halo`}>
          <stop stopColor="#ffe6a1" stopOpacity=".65" />
          <stop offset=".42" stopColor="#f1ca75" stopOpacity=".22" />
          <stop offset="1" stopColor="#e8b15a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-edge`} r=".65">
          <stop offset=".45" stopColor="#061018" stopOpacity="0" />
          <stop offset="1" stopColor="#061018" stopOpacity=".65" />
        </radialGradient>
        <pattern id={`${id}-grain`} width="29" height="23" patternUnits="userSpaceOnUse">
          <path d="M3 7h2m15 8h1M8 21h3m13-18h2" stroke="#fff3cd" strokeOpacity=".09" />
          <path d="M4 13h5m13 8h3M15 2h3" stroke="#071719" strokeOpacity=".13" />
        </pattern>
        <clipPath id={`${id}-room`}>
          <path d="M35 32H965V592H35Z" />
        </clipPath>
      </defs>
      <rect width="1000" height="640" fill="#101a1d" />
      <g clipPath={ref('room')}>
        <path d="M35 32H965L862 102H162Z" fill="#253331" />
        <path d="M35 32L162 102V440L35 592Z" fill={paint.wall} />
        <path d="M965 32L862 102V440L965 592Z" fill="#1a2d30" />
        <path d="M162 102H862V440H162Z" fill={ref('plaster')} />
        <path d="M162 440H862L965 592H35Z" fill={ref('floor')} />
        <path
          d="M162 112H862M162 124H862M171 124V424H852V124"
          fill="none"
          stroke={paint.trim}
          strokeOpacity=".25"
          strokeWidth="2"
        />
        <path d="M162 422H862V440H162Z" fill={paint.wall} />
        <path d="M162 424H862M162 439H862" stroke={paint.trim} strokeOpacity=".4" />
        <g fill="none" stroke="#a4b7a6" strokeOpacity=".13">
          <path d="M147 458H875M117 494H900M78 541H937M251 440L183 592M375 440L344 592M499 440V592M623 440L655 592M747 440L821 592" />
          <path d="M162 102L35 32M862 102L965 32" />
        </g>
        <g className="scene-detail">
          <path d="M35 32H965V592H35Z" fill={ref('grain')} />
          <path d="M185 136H319M185 142H249M686 134H721" stroke={paint.trim} opacity=".2" />
          {year !== 1986 && (
            <g fill="none" stroke="#192e33" strokeWidth="2" opacity=".55">
              <path d="M346 103l-9 34 14 18-5 27M836 103l-17 45 8 16-11 30M188 310l18 10-9 30" />
              {year === 2066 && (
                <path d="M327 103l-9 22 9 13M589 421l-12-28 11-23-6-14M801 365l24 13-10 26" />
              )}
            </g>
          )}
          {year === 2026 && (
            <g transform="rotate(-4 280 271)">
              <path d="M254 247H306V294H254Z" fill="#b6b9a0" opacity=".7" />
              <path d="M263 258h33m-33 7h25m-25 7h30m-30 7h19" stroke="#475c50" strokeWidth="2" />
            </g>
          )}
          {year === 2066 && (
            <path
              d="M811 438c-16-35 5-62 24-79m-12 25c-24-4-30-16-22-27 18 2 25 14 22 27m-8 20c20-13 32-10 35 0-11 14-24 13-35 0"
              fill="#6b8073"
              stroke="#223b35"
              strokeWidth="2"
              opacity=".65"
            />
          )}
        </g>
        <path d="M54 139L138 169V340L54 386Z" fill="#0c1d22" stroke={paint.trim} strokeWidth="3" />
        <path d="M64 153L130 177V334L64 369Z" fill={ref('window')} />
        <path
          d="M64 282L83 258L97 276L116 221L130 237V334L64 369Z"
          fill={paint.distant}
          opacity=".8"
        />
        <path d="M97 165V351M64 257L130 258" fill="none" stroke={paint.wall} strokeWidth="7" />
        <path d="M51 386L139 338L145 346L55 397Z" fill={paint.trim} />
        <path
          className="scene-detail"
          d="M64 369L130 334L498 440L285 514Z"
          fill={ref('light')}
          opacity=".16"
        />
        <path d="M54 397L145 346V354L54 407Z" fill="#11242a" />
        <text
          x="392"
          y="168"
          fill={paint.sky}
          opacity=".55"
          fontSize="36"
          fontFamily="'Newsreader',Georgia,serif"
          letterSpacing="5"
        >
          {year}
        </text>
        <path d="M392 181H585" stroke={paint.trim} strokeOpacity=".5" />
        <text x="393" y="198" fill={paint.sky} opacity=".7" fontSize="9" letterSpacing="2.7">
          OBSERVATION / 01
        </text>
        <path
          d="M274 378H341V278H395M341 378V332H395"
          fill="none"
          stroke="#12252b"
          strokeWidth="10"
        />
        <path
          d="M274 378H341V278H395M341 378V332H395"
          fill="none"
          stroke={paint.trim}
          strokeWidth="3"
          opacity=".48"
        />
        <path
          className="wire-light"
          d={`M274 378H341V${lower ? 332 : 278}H395`}
          fill="none"
          stroke={lit ? '#f6d389' : '#67766b'}
          strokeWidth="3"
        />
        {lit && (
          <g
            key={`light-${year}-${game?.runId ?? 'preview'}`}
            className={preview ? 'scene-lit-static' : 'scene-light-arrival'}
          >
            <path
              className="conduit-echo"
              d={`M274 378H341V${lower ? 332 : 278}H395`}
              fill="none"
              stroke="#fff1bb"
              strokeWidth="6"
            />
            <ellipse
              className="lamp-halo scene-detail"
              cx="645"
              cy="330"
              rx="220"
              ry="180"
              fill={ref('halo')}
            />
            <path
              className="lamp-spill"
              d="M626 330L511 441Q641 498 778 441L659 330Z"
              fill={ref('light')}
              opacity=".55"
            />
            <ellipse
              className="lamp-pool"
              cx="641"
              cy="451"
              rx="133"
              ry="27"
              fill="#f2ca73"
              opacity=".16"
            />
            <path
              className="lit-wall-edge"
              d="M582 222V410M729 164V437"
              stroke="#e9c17a"
              strokeWidth="2"
              opacity=".5"
            />
          </g>
        )}
        <path d="M189 443L308 446L348 478L220 478Z" fill="#0a1920" opacity=".5" />
        <path d="M198 341L300 341L314 354V445L300 453H198Z" fill="#1c3031" />
        <path d="M198 341H300V444H198Z" fill={paint.metal} stroke="#162a2b" strokeWidth="2" />
        <path d="M198 341L208 331H309L300 341Z" fill={paint.trim} />
        <path d="M300 341L309 331V436L300 444Z" fill={paint.wall} />
        <path d="M206 351H291V416H206Z" fill="#c5bb98" stroke="#263c33" strokeWidth="2" />
        {(['A', 'B', 'C', 'D'] as const).map((feed, i) => (
          <g key={feed}>
            <circle cx={218 + i * 21} cy="373" r="6" fill="#293b36" />
            <circle
              cx={218 + i * 21}
              cy="373"
              r="3"
              fill={game?.feed === feed ? '#ffdfa1' : '#7b8770'}
            />
            <text x={218 + i * 21} y="396" textAnchor="middle" fontSize="10" fill="#2c4038">
              {feed}
            </text>
          </g>
        ))}
        <path d="M211 428H287M211 433H264" stroke="#172c2b" strokeWidth="2" />
        <path d="M210 444V455M289 444V455" stroke="#15272a" strokeWidth="6" />
        <path d="M389 216L589 216V415H389Z" fill="#11272c" />
        <path d="M395 222H582V408H395Z" fill={paint.trim} />
        {Array.from({ length: 9 }, (_, i) => {
          const x = 401 + (i % 3) * 60,
            y = 228 + Math.floor(i / 3) * 59;
          const selected = game?.shutter === i || (preview && i === 5);
          return (
            <g key={i}>
              <rect x={x} y={y} width="54" height="53" fill="#1c3034" />
              {selected ? (
                <>
                  <path d={`M${x} ${y}l-10 -7v53l10 7Z`} fill={paint.trim} />
                  <path d={`M${x + 5} ${y + 4}h43v45h-43Z`} fill="#0b1d25" />
                  {projected && (
                    <path d={`M${x + 9} ${y + 11}h34v29h-34Z`} fill="#efcf86" opacity=".75" />
                  )}
                </>
              ) : (
                <>
                  <path d={`M${x + 1} ${y + 1}h50v48h-50Z`} fill={paint.metal} />
                  <path
                    d={`M${x + 2} ${y + 2}h48m-48 0v46`}
                    stroke={paint.trim}
                    strokeOpacity=".75"
                  />
                  <path
                    d={`M${x + 3} ${y + 49}h48v-46`}
                    fill="none"
                    stroke="#1a3034"
                    strokeWidth="2"
                  />
                  <path d={`M${x + 35} ${y + 27}h10`} stroke="#1b3030" strokeWidth="3" />
                </>
              )}
            </g>
          );
        })}
        <path d="M635 451L691 474L714 470L651 449Z" fill="#0a1820" opacity=".6" />
        <ellipse cx="641" cy="449" rx="39" ry="9" fill="#102126" />
        <ellipse cx="641" cy="444" rx="29" ry="7" fill={ref('brass')} />
        <path d="M638 335H645V443H638Z" fill={ref('brass')} />
        <path
          d="M612 331L626 285H657L670 331Z"
          fill={lit ? '#f1d798' : paint.metal}
          stroke="#1f3433"
          strokeWidth="2"
        />
        <path
          d="M627 287L621 329M654 287L660 329"
          stroke={lit ? '#b19058' : paint.trim}
          strokeOpacity=".55"
        />
        <ellipse cx="641" cy="332" rx="29" ry="7" fill={lit ? '#ffedb3' : '#334a45'} />
        <ellipse cx="641" cy="285" rx="15" ry="4" fill={ref('brass')} />
        {projected && (
          <g className={preview ? '' : 'projection-arrival'}>
            <path d="M581 309L728 250V382Z" fill={ref('light')} opacity=".4" />
            <path d="M682 264H718V369H682Z" fill="#f6da97" opacity=".16" />
            <path
              d="M684 266h14v45h-14Zm18 0h14v45h-14Zm-18 51h14v49h-14Zm18 0h14v49h-14Z"
              fill="#fbe4aa"
              opacity=".28"
            />
          </g>
        )}
        <path d="M735 150H849V442H735Z" fill="#12262d" />
        <path d="M730 145H854V442H844V156H740V442H730Z" fill={paint.trim} />
        <path d="M740 156H844V440H740Z" fill={open ? '#fff0c4' : paint.wall} />
        {open && (
          <path
            className="door-light"
            d="M740 440H844L937 592H684Z"
            fill={ref('light')}
            opacity=".7"
          />
        )}
        <g className={`door-leaf ${open ? 'opens' : ''}`}>
          <path d="M740 156H844V440H740Z" fill={paint.metal} stroke="#1b3436" strokeWidth="2" />
          <path d="M754 174H830V280H754Z" fill={paint.wall} />
          <path d="M756 176H828V278H756Z" fill="#172e38" opacity=".5" />
          <path d="M754 310H830V426H754Z" fill="none" stroke={paint.trim} strokeOpacity=".45" />
          <path d="M826 293v12" stroke="#e2c087" strokeWidth="4" />
        </g>
        <path d="M766 120H818V138H766Z" fill="#c4b992" />
        <text x="792" y="133" textAnchor="middle" fontSize="10" letterSpacing="2" fill="#243b35">
          EXIT
        </text>
        <path d="M730 440H854L866 452H720Z" fill={paint.trim} opacity=".6" />
        <g className="scene-detail">
          <path d="M35 533L191 529L269 592H35Z" fill="#0b1b21" />
          <path d="M35 533L184 521L203 532L35 548Z" fill="#415048" />
          <path d="M83 527L114 525L132 534L98 537Z" fill="#b5aa89" opacity=".7" />
          <path d="M918 433L965 418V592H940Z" fill="#102328" />
          <path d="M927 432L965 422" stroke={paint.trim} strokeOpacity=".25" />
          <path d="M35 32H965V592H35Z" fill={ref('edge')} />
        </g>
      </g>
      <path d="M35 32H965V592H35Z" fill="none" stroke="#89957c" strokeOpacity=".32" />
      <path
        d="M35 48V32H51M949 32H965V48M35 576V592H51M949 592H965V576"
        fill="none"
        stroke="#b9ac84"
      />
      <g fill="#c5cbbb" fontFamily="'IBM Plex Sans',sans-serif" fontSize="10" letterSpacing="2">
        <text x="38" y="617">
          {year} /{' '}
          {year === 1986 ? 'THE FIRST LIGHT' : year === 2026 ? 'THE YEARS BETWEEN' : 'WHAT REMAINS'}
        </text>
        <text x="963" y="617" textAnchor="end">
          {open ? 'A WAY OUT, TOGETHER' : lit ? 'CURRENT RESTORED' : 'AWAITING CURRENT'}
        </text>
      </g>
    </svg>
  );
});
