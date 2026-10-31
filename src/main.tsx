import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';
import './game-diorama.css';
import './opening-guide.css';
import './spatial.css';
import './living-world.css';
import { SceneDepthProvider } from './SceneDepth';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SceneDepthProvider>
      <App />
    </SceneDepthProvider>
  </StrictMode>,
);

import './clockwork.css';

import './film-backdrop.css';
import '@fontsource/ibm-plex-sans/latin-400.css';
import '@fontsource/ibm-plex-sans/latin-500.css';
import '@fontsource/ibm-plex-sans/latin-600.css';
import './final-interface.css';
import '@fontsource/newsreader/latin-400.css';
import '@fontsource/newsreader/latin-500.css';
import './instrument-finish.css';
import './viewport-console.css';

import './archive-gallery.css';
