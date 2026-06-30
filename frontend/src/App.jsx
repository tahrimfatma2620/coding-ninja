import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './index.css';

import { AuthProvider } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import Dashboard from './pages/Dashboard';
import ReportIssue from './pages/ReportIssue';
import TrackIssue from './pages/TrackIssue';
import Insights from './pages/Insights';
import AdminPanel from './pages/AdminPanel';
import Auth from './pages/Auth';
import MyIssues from './pages/MyIssues';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/report" element={<ReportIssue />} />
          <Route path="/track" element={<TrackIssue />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="/my-issues" element={<MyIssues />} />
          <Route path="/auth" element={<Auth />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
