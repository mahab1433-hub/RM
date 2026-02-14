import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import ScanEntry from './pages/ScanEntry';
import Settings from './pages/Settings';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import DashboardLayout from './components/layout/DashboardLayout';

import Inventory from './pages/Inventory';
import Analytics from './pages/Analytics';
import Alerts from './pages/Alerts';
import Profile from './pages/Profile';
import Transactions from './pages/Transactions';
import UserGuide from './pages/UserGuide';
import { InventoryProvider } from './context/InventoryContext';
import Scan from './pages/Scan';

function App() {
  return (
    <InventoryProvider>
      <Router>
        <Routes>
          {/* Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Dashboard Routes */}
          <Route element={<DashboardLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/scan" element={<ScanEntry />} />
            <Route path="/product-lookup" element={<Scan />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/guide" element={<UserGuide />} />
          </Route>
        </Routes>
      </Router>
    </InventoryProvider>
  );
}

export default App
