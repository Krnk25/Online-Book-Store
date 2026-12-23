import React from 'react';

export default function Navbar({ activeTab, setActiveTab, role, onSwitchRole }) {
  return (
    <header className="navbar">
      <div className="brand" onClick={() => onSwitchRole('student')}>
        <div className="brand-icon">📖</div>
        <div className="brand-text">
          <h1>PageTurner Books</h1>
          <span>Curated Reads for Curious Minds</span>
        </div>
      </div>

      <nav className="nav-links">
        {role === 'student' && (
          <>
            <button
              className={`nav-link ${activeTab === 'home' ? 'active' : ''}`}
              onClick={() => setActiveTab('home')}
            >
              Home
            </button>
            <button
              className={`nav-link ${activeTab === 'books' ? 'active' : ''}`}
              onClick={() => setActiveTab('books')}
            >
              Books
            </button>
            <button
              className={`nav-link ${activeTab === 'about' ? 'active' : ''}`}
              onClick={() => setActiveTab('about')}
            >
              About
            </button>
            <button
              className={`nav-link ${activeTab === 'contact' ? 'active' : ''}`}
              onClick={() => setActiveTab('contact')}
            >
              Contact
            </button>
          </>
        )}

        <div className="role-toggle">
          <button
            className={`role-btn ${role === 'student' ? 'active' : ''}`}
            onClick={() => onSwitchRole('student')}
          >
            👥 Student
          </button>
          <button
            className={`role-btn ${role === 'admin' ? 'active' : ''}`}
            onClick={() => onSwitchRole('admin')}
          >
            🔑 Admin Login
          </button>
        </div>
      </nav>
    </header>
  );
}