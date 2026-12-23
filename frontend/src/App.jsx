import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import BookCard from './components/BookCard';
import BookModal from './components/BookModal';
import About from './components/About';
import ContactForm from './components/ContactForm';
import AdminPanel from './components/AdminPanel';
import Footer from './components/Footer';
import './App.css';

const API_BASE = 'http://localhost:5000/api';
const CATEGORIES = ['All', 'Fiction', 'Education', 'Technology', 'Business'];

export default function App() {
  const [role, setRole] = useState('student');
  const [activeTab, setActiveTab] = useState('home');
  const [currentAdmin, setCurrentAdmin] = useState(() => {
    const saved = localStorage.getItem('bookstore_admin');
    return saved ? JSON.parse(saved) : null;
  });

  const [books, setBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBook, setSelectedBook] = useState(null);
  const [enquireTarget, setEnquireTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBooks = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get(`${API_BASE}/books`, {
        params: { search: searchTerm, category: selectedCategory },
      });
      setBooks(res.data);
    } catch (err) {
      setError('Unable to connect to backend server. Make sure backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [searchTerm, selectedCategory]);

  const handleAuthSuccess = (adminData) => {
    setCurrentAdmin(adminData);
    localStorage.setItem('bookstore_admin', JSON.stringify(adminData));
  };

  const handleLogout = () => {
    setCurrentAdmin(null);
    localStorage.removeItem('bookstore_admin');
    fetchBooks();
  };

  const handleSwitchRole = (newRole) => {
    setRole(newRole);
    setActiveTab(newRole === 'admin' ? 'admin' : 'home');
    if (newRole === 'student') {
      fetchBooks();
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
        setActiveTab={setActiveTab}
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
                  onSearch={() => setActiveTab('books')}
                />

                <div className="filter-bar">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      className={`filter-btn ${selectedCategory === cat ? 'active' : ''}`}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <section className="catalog-section">
                  <div className="catalog-header">
                    <h2>Featured Book Catalog</h2>
                    <span className="catalog-count">Showing {books.length} Books</span>
                  </div>

                  {error && <div className="alert error">{error}</div>}
                  {loading ? (
                    <p className="status-msg">Loading books...</p>
                  ) : books.length === 0 ? (
                    <p className="status-msg">
                      No books available yet. Admin can create books from Admin Login.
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
              <ContactForm enquireTarget={enquireTarget} apiBase={API_BASE} />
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