import lunr from 'lunr';
import { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';

import './styles/global.css';

import { IdleRedirect } from './components/IdleRedirect';
import { SoundMap } from './components/map/SoundMap';
import { PeriodicReload } from './components/PeriodicReload';
import { loadSoundDataset } from './services/soundService';

import type { Sound } from './types/Sound';

// Lazy-loaded: these pages aren't needed for the most-visited "/" map route,
// so they're split into their own chunks and only fetched on first navigation.
const About = lazy(() => import('./pages/About').then(m => ({ default: m.About })));
const SoundDetailPage = lazy(() =>
  import('./pages/SoundDetailPage').then(m => ({ default: m.SoundDetailPage }))
);
const SoundsPage = lazy(() => import('./pages/SoundsPage').then(m => ({ default: m.SoundsPage })));
const SubmitSound = lazy(() =>
  import('./pages/SubmitSound').then(m => ({ default: m.SubmitSound }))
);

const Nav = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Close menu on navigation (adjusting state during render instead of in an
  // effect)
  const [prevLocation, setPrevLocation] = useState(location);
  if (location !== prevLocation) {
    setPrevLocation(location);
    setMenuOpen(false);
  }

  return (
    <nav aria-label="Main navigation">
      <h1 className="title">Vancouver Soundscapes</h1>
      <button
        className="nav-hamburger"
        onClick={() => setMenuOpen(prev => !prev)}
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={menuOpen}
        aria-controls="nav-options"
      >
        {menuOpen ? '✕' : '☰'}
      </button>
      <div id="nav-options" className={`nav-options${menuOpen ? ' open' : ''}`}>
        <NavLink to="/" end>
          Home
        </NavLink>
        <NavLink to="/sounds">Sound List</NavLink>
        <NavLink to="/request">Submit a Sound</NavLink>
        <NavLink to="/about">About</NavLink>
      </div>
    </nav>
  );
};

const App = () => {
  const [sounds, setSounds] = useState<Sound[]>();

  // load data asynchronously
  useEffect(() => {
    loadSoundDataset()
      .then(data => setSounds(data))
      .catch(error => console.log(error));
  }, []);

  // create search index when sounds are loaded
  const searchIndex = useMemo(() => {
    if (!sounds) return null;

    return lunr(function () {
      this.ref('key');
      this.field('name', { boost: 10 });
      this.field('notes', { boost: 5 });
      this.field('description', { boost: 2 });
      this.field('source');

      sounds.forEach(sound => {
        this.add({
          key: sound.key,
          name: sound.properties.name,
          notes: sound.properties.notes,
          description: sound.properties.description,
          source: sound.properties.source || '',
        });
      });
    });
  }, [sounds]);

  return (
    <BrowserRouter>
      <IdleRedirect />
      <PeriodicReload />
      <div className="site">
        <Nav />

        <main className="content">
          <Suspense fallback={<div className="route-loading">Loading...</div>}>
            <Routes>
              <Route
                path="/"
                element={
                  <div className="homepage">
                    <SoundMap searchIndex={searchIndex} />
                  </div>
                }
              />
              <Route
                path="/sounds"
                element={<SoundsPage sounds={sounds} searchIndex={searchIndex} />}
              />
              <Route path="/sounds/:id" element={<SoundDetailPage sounds={sounds} />} />
              <Route path="/request" element={<SubmitSound />} />
              <Route path="/about" element={<About />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </BrowserRouter>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />); // Only use StrictMode for development

export default App;
