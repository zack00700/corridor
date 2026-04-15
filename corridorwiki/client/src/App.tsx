import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { HomePage } from './pages/HomePage';
import { MapPage } from './pages/MapPage';
import { WikiPage } from './pages/WikiPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/wiki" element={<WikiPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
