import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield, Map as MapIcon, PlusCircle, Trophy, User, Menu, X, Search, LogOut, BarChart2, ShieldAlert, ClipboardList } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

function NavLinks({ location, handleLinkClick, isAdmin, user, logout }) {
  return (
    <>
      <Link to="/" onClick={handleLinkClick} className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
        <MapIcon size={20} /> Reported Issues
      </Link>
      <Link to="/report" onClick={handleLinkClick} className={`nav-link ${location.pathname === '/report' ? 'active' : ''}`}>
        <PlusCircle size={20} /> Report
      </Link>
      <Link to="/track" onClick={handleLinkClick} className={`nav-link ${location.pathname === '/track' ? 'active' : ''}`}>
        <Search size={20} /> Track
      </Link>
      <Link to="/insights" onClick={handleLinkClick} className={`nav-link ${location.pathname === '/insights' ? 'active' : ''}`}>
        <BarChart2 size={20} /> Insights
      </Link>

      {user && !isAdmin && (
        <Link to="/my-issues" onClick={handleLinkClick} className={`nav-link ${location.pathname === '/my-issues' ? 'active' : ''}`}>
          <ClipboardList size={20} /> My Issues
        </Link>
      )}
      
      {isAdmin && (
        <Link to="/admin" onClick={handleLinkClick} className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`} style={{ color: 'var(--accent-warning)' }}>
          <ShieldAlert size={20} /> Admin Panel
        </Link>
      )}
      
      {user ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginLeft: '1rem' }}>
          {user.photoURL && <img src={user.photoURL} alt={user.displayName || 'User'} style={{ width: '32px', height: '32px', borderRadius: '50%', border: '2px solid var(--accent-primary)' }} />}
          <button className="btn btn-secondary nav-btn" style={{ padding: '0.5rem 1rem' }} onClick={(e) => { e.preventDefault(); logout(); }}>
            <LogOut size={18} /> Exit
          </button>
        </div>
      ) : (
        <Link to="/auth" onClick={handleLinkClick} className="btn btn-primary nav-btn" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
          <User size={18} /> Sign In
        </Link>
      )}
    </>
  );
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const { user, isAdmin, logout } = useAuth();

  const toggleMenu = () => setIsOpen(!isOpen);

  // Close menu on route change
  const handleLinkClick = () => {
    if (isOpen) setIsOpen(false);
  };

  return (
    <nav className="glass-panel navbar">
      <div className="container nav-container">
        <Link to="/" onClick={handleLinkClick} className="nav-logo">
          <motion.div whileHover={{ rotate: 180 }} transition={{ duration: 0.3 }}>
            <Shield size={28} className="text-gradient" />
          </motion.div>
          <span className="text-gradient">Community Hero</span>
        </Link>

        {/* Desktop Menu */}
        <div className="nav-desktop">
          <NavLinks 
            location={location} 
            handleLinkClick={handleLinkClick} 
            isAdmin={isAdmin} 
            user={user} 
            logout={logout} 
          />
        </div>

        {/* Mobile Toggle */}
        <button className="mobile-toggle" onClick={toggleMenu} aria-label="Toggle menu">
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="nav-mobile glass-panel"
          >
            <NavLinks 
              location={location} 
              handleLinkClick={handleLinkClick} 
              isAdmin={isAdmin} 
              user={user} 
              logout={logout} 
            />
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
