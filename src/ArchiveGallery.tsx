import { useEffect, useState } from 'react';
import { RoomScene } from './RoomScene';
import { BrandMark, GameIcon } from './GameMarks';

const records = [
  {
    year: 1986,
    title: 'The first spark',
    material: 'BRASS / TUNGSTEN / COPPER',
    text: 'Everything begins with a hand on a switch. Warm copper, rain-soaked glass and an experiment whose consequences have yet to arrive.',
  },
  {
    year: 2026,
    title: 'The inherited room',
    material: 'CIRCUITS / DIAGNOSTICS / GLASS',
    text: 'New instruments surround an older mystery. Every repair carries a trace of the person who stood here forty years before you.',
  },
  {
    year: 2066,
    title: 'The last light',
    material: 'CERAMIC / FIBRE / OPTICS',
    text: 'The machinery has outlived its makers. Beneath the silent instruments, a signal still travels from a hand you will never meet.',
  },
] as const;

export function ArchiveGallery() {
  const [active, setActive] = useState(false);
  const [selected, setSelected] = useState<number>(1986);
  useEffect(() => {
    const sync = () =>
      setActive(document.querySelector('.app-shell')?.getAttribute('data-console') === 'archive');
    document.addEventListener('timefold-view', sync);
    sync();
    return () => document.removeEventListener('timefold-view', sync);
  }, []);
  if (!active) return null;
  return (
    <section className="archive-gallery" aria-labelledby="archive-title">
      <header className="archive-heading">
        <div>
          <span className="eyebrow">THE OBSERVATION ARCHIVE / 001—003</span>
          <h1 id="archive-title">
            One room. <em>Eighty years of echoes.</em>
          </h1>
        </div>
        <p>
          Look closer. The room keeps everything.
          <br />
          <span>Inspect the instruments in each year.</span>
        </p>
      </header>
      <nav className="archive-index" aria-label="Archive eras">
        {records.map((r, i) => (
          <button
            key={r.year}
            data-sound="tab"
            aria-pressed={selected === r.year}
            onClick={() => setSelected(r.year)}
          >
            <span>0{i + 1}</span>
            <b>{r.year}</b>
            <small>{r.title}</small>
          </button>
        ))}
      </nav>
      <div className="archive-triptych">
        {records.map((r, i) => (
          <article
            key={r.year}
            className={`archive-record era-${r.year}`}
            data-selected={selected === r.year}
            aria-label={`${r.year} archive observation`}
          >
            <header>
              <span className="archive-serial">PLATE 0{i + 1}</span>
              <strong>{r.year}</strong>
              <GameIcon name={i === 0 ? 'power' : i === 1 ? 'sequence' : 'signal'} />
            </header>
            <RoomScene year={r.year} preview />
            <div className="archive-caption">
              <span className="eyebrow">{r.material}</span>
              <h2>{r.title}</h2>
              <p>{r.text}</p>
            </div>
            <div className="archive-registration" aria-hidden="true">
              <i />
              <span>OBSERVATION PRESERVED</span>
              <i />
            </div>
          </article>
        ))}
      </div>
      <div className="archive-colophon">
        <BrandMark />
        <div className="archive-wave" aria-hidden="true">
          {Array.from({ length: 19 }, (_, i) => (
            <i
              key={i}
              style={{ height: `${8 + ((i * 17) % 23)}px`, animationDelay: `${i * -0.18}s` }}
            />
          ))}
        </div>
        <p>
          Leave the light on.<span>Someone in another year may need it.</span>
        </p>
      </div>
    </section>
  );
}
