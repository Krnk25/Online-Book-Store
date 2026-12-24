import React, { useState, useEffect } from 'react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'books', label: 'Books' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar({ activeTab, setActiveTab, role, onSwitchRole }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleBrandClick = () => {
    onSwitchRole('student');
    setActiveTab?.('home');
    setMenuOpen(false);
  };

  const handleNavClick = (id) => {
    setActiveTab(id);
    setMenuOpen(false);
  };

  const handleRoleClick = (newRole) => {
    onSwitchRole(newRole);
    setMenuOpen(false);
  };

  // Screen resize karke desktop par aane par menu auto-close ho jaye
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth > 768) setMenuOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <header className="navbar">
      <div
        className="brand"
        onClick={handleBrandClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleBrandClick();
          }
        }}
      >
        <div className="brand-icon" aria-hidden="true">
          📖
        </div>
        <div className="brand-text">
          <h1>PageTurner Books</h1>
          <span>Curated Reads for Curious Minds</span>
        </div>
      </div>

      {/* Mobile Hamburger Toggle Button */}
      <button
        type="button"
        className="menu-toggle"
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        {menuOpen ? '✕' : '☰'}
      </button>

      {/* Desktop links + Mobile dropdown (same single container) */}
      <nav
        className={`nav-links ${menuOpen ? 'open' : ''}`}
        aria-label="Primary Navigation"
      >
        {role === 'student' &&
          NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-link ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => handleNavClick(item.id)}
            >
              {item.label}
            </button>
          ))}

        <div className="role-toggle" role="group" aria-label="Role Switcher">
          <button
            type="button"
            className={`role-btn ${role === 'student' ? 'active' : ''}`}
            onClick={() => handleRoleClick('student')}
          >
            👥 Student
          </button>
          <button
            type="button"
            className={`role-btn ${role === 'admin' ? 'active' : ''}`}
            onClick={() => handleRoleClick('admin')}
          >
            🔑 Admin Login
          </button>
        </div>
      </nav>
    </header>
  );
}