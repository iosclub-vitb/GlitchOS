import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MobileLayout } from './components/layout/MobileLayout';
import { HomeScreen } from './components/layout/HomeScreen';
import { BlackMarket } from './components/apps/BlackMarket';
import { Terminal } from './components/apps/Terminal';
import { DefenseGrid } from './components/apps/DefenseGrid';
import { DarkWeb } from './components/apps/DarkWeb';
import { Cam } from './components/apps/Cam';
import { AdminDashboard } from './pages/AdminDashboard';
import { Bank } from './pages/Bank';
import { GameProvider } from './context/GameContext';

function App() {
  return (
    <GameProvider>
      <Router>
        <Routes>
          {/* Admin Dashboard is the default view */}
          <Route path="/" element={<AdminDashboard />} />

          {/* Optional: Mobile Preview Route */}
          <Route path="/preview" element={<MobileLayout />}>
            <Route index element={<HomeScreen />} />
            <Route path="black-market" element={<BlackMarket />} />
            <Route path="terminal" element={<Terminal />} />
            <Route path="defense" element={<DefenseGrid />} />
            <Route path="dark-web" element={<DarkWeb />} />
            <Route path="cam" element={<Cam />} />
            <Route path="bank" element={<Bank />} />
          </Route>
        </Routes>
      </Router>
    </GameProvider>
  );
}

export default App;
