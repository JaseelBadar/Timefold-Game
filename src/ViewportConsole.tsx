import { useEffect, useState } from 'react';
import { GameIcon } from './GameMarks';
import { ReadingControls } from './ReadingControls';

/** Local presentation only. Existing forms, clues and authoritative actions stay mounted. */
export function ViewportConsole({ stage, invited }: { stage: string; invited: boolean }) {
  const home = stage === 'home',
    lobby = stage === 'lobby',
    won = stage === 'won';
  const choices = home
    ? ['Home', 'Entry', 'Archive']
    : lobby
      ? ['Crew', 'Preparation', 'Archive']
      : won
        ? ['Ending', 'Archive']
        : ['Evidence', 'Room', 'Recovery', 'Archive'];
  const [selected, setSelected] = useState(home ? (invited ? 'Entry' : 'Home') : choices[0]);
  useEffect(() => {
    setSelected(
      stage === 'home'
        ? invited
          ? 'Entry'
          : 'Home'
        : stage === 'lobby'
          ? 'Preparation'
          : stage === 'won'
            ? 'Ending'
            : 'Evidence',
    );
  }, [stage, invited]);
  useEffect(() => {
    const shell = document.querySelector<HTMLElement>('.app-shell')!;
    shell.dataset.console = selected.toLowerCase();
    const main = document.querySelector('main')!;
    main.scrollTop = 0;
    document.dispatchEvent(new Event('timefold-view'));
  }, [selected, stage]);
  useEffect(() => {
    const click = (e: MouseEvent) => {
      const link = (e.target as Element).closest('a[href="#entry"]');
      if (link) {
        e.preventDefault();
        setSelected('Entry');
      }
    };
    document.addEventListener('click', click);
    const inspect = () => setSelected('Evidence');
    document.addEventListener('timefold-inspect', inspect);
    return () => {
      document.removeEventListener('click', click);
      document.removeEventListener('timefold-inspect', inspect);
    };
  }, []);
  return (
    <nav className="viewport-console" aria-label="Game screens">
      <div>
        {choices.map((label) => (
          <button
            data-sound="tab"
            key={label}
            aria-pressed={selected === label}
            onClick={() => setSelected(label)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="console-continuity" aria-hidden="true">
        <GameIcon name="clock" />
        <span className="console-track">
          <i />
          {[1986, 2026, 2066].map((year) => (
            <b key={year}>{year}</b>
          ))}
        </span>
      </div>
      <div className="console-location" aria-hidden="true">
        <span>OBSERVATION DESK</span>
        <strong>
          {selected}
          <i> / TIMEFOLD</i>
        </strong>
      </div>
      <ReadingControls
        target={selected === 'Archive' ? '.app-shell > footer' : '.app-shell > main'}
        refresh={`${stage}:${selected}`}
      />
    </nav>
  );
}
