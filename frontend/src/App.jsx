import React, { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import BookCard from './components/BookCard';
import BookModal from './components/BookModal';
import About from './components/About';
import ContactForm from './components/ContactForm';
import AdminPanel from './components/AdminPanel';
import Footer from './components/Footer';
import { API_BASE, fetchBooksApi } from './services/api';
import './App.css';

const CATEGORIES = ['All', 'Fiction', 'Education', 'Technology', 'Business'];

export default function App() {
  const [role, setRole] = useState('student');
  const [activeTab, setActiveTab] = useState('home');
  const [currentAdmin, setCurrentAdmin] = useState(() => {
    try {
      const saved = localStorage.getItem('bookstore_admin');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [books, setBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBook, setSelectedBook] = useState(null);
  const [enquireTarget, setEnquireTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const catalogRef = useRef(null);

  const loadBooks = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchBooksApi({
        search: searchTerm,
        category: selectedCategory,
      });
      setBooks(data);
    } catch {
      setError(
        'Unable to connect to backend server. Make sure backend is running on port 5000.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, [searchTerm, selectedCategory]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'books') {
      setTimeout(() => {
        catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 50);
    }
  };

  const handleAuthSuccess = (adminData) => {
    setCurrentAdmin(adminData);
    localStorage.setItem('bookstore_admin', JSON.stringify(adminData));
  };

  const handleLogout = () => {
    setCurrentAdmin(null);
    localStorage.removeItem('bookstore_admin');
    loadBooks();
  };

  const handleSwitchRole = (newRole) => {
    setRole(newRole);
    setActiveTab(newRole === 'admin' ? 'admin' : 'home');
    if (newRole === 'student') {
      loadBooks();
    }
  };

  const handleEnquire = (book) => {
    setSelectedBook(null);
    setEnquireTarget({ title: book.title, adminId: book.adminId });
    setActiveTab('contact');
  };

  return (
    <div className="app-wrapper">
      <Navbar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        role={role}
        onSwitchRole={handleSwitchRole}
      />

      <main>
        {role === 'admin' ? (
          <AdminPanel
            apiBase={API_BASE}
            currentAdmin={currentAdmin}
            onAuthSuccess={handleAuthSuccess}
            onLogout={handleLogout}
          />
        ) : (
          <>
            {(activeTab === 'home' || activeTab === 'books') && (
              <>
                <Hero
                  searchTerm={searchTerm}
                  setSearchTerm={setSearchTerm}
                  onSearch={() => handleTabChange('books')}
                />

                <div className="filter-bar">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`filter-btn ${
                        selectedCategory === cat ? 'active' : ''
                      }`}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <section ref={catalogRef} className="catalog-section">
                  <div className="catalog-header">
                    <h2>Featured Book Catalog</h2>
                    <span className="catalog-count">
                      Showing {books.length} Books
                    </span>
                  </div>

                  {error && <div className="alert error">{error}</div>}
                  {loading ? (
                    <p className="status-msg">Loading books...</p>
                  ) : books.length === 0 ? (
                    <p className="status-msg">
                      No books available yet. Admin can create books from Admin
                      Login.
                    </p>
                  ) : (
                    <div className="books-grid">
                      {books.map((book) => (
                        <BookCard
                          key={book._id}
                          book={book}
                          onSelect={setSelectedBook}
                          onEnquire={handleEnquire}
                        />
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}

            {activeTab === 'about' && <About />}

            {activeTab === 'contact' && (
              <ContactForm
                enquireTarget={enquireTarget}
                apiBase={API_BASE}
              />
            )}
          </>
        )}
      </main>

      <BookModal
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
        onEnquire={handleEnquire}
      />

      <Footer />
    </div>
  );
}