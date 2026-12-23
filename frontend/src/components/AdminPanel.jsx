import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import "./AdminPanel.css/"

const emptyBookForm = {
  title: '',
  author: '',
  category: 'Technology',
  price: '',
  description: '',
  coverImage: '',
};

export default function AdminPanel({ apiBase, currentAdmin, onAuthSuccess, onLogout }) {
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'books' | 'enquiries'
  const [myBooks, setMyBooks] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [bookForm, setBookForm] = useState(emptyBookForm);
  const [editingBookId, setEditingBookId] = useState(null);
  const [editForm, setEditForm] = useState(emptyBookForm);
  const [savingEdit, setSavingEdit] = useState(false);

  const buildAdminConfig = useCallback(
    (extraParams = {}) =>
      currentAdmin?._id
        ? {
            headers: { 'x-admin-id': currentAdmin._id },
            params: { adminId: currentAdmin._id, ...extraParams },
          }
        : {},
    [currentAdmin?._id]
  );

  const fetchMyData = useCallback(async () => {
    if (!currentAdmin?._id) return;
    setLoadingData(true);
    try {
      const config = buildAdminConfig();
      const [booksRes, enqRes] = await Promise.all([
        axios.get(`${apiBase}/books`, config),
        axios.get(`${apiBase}/enquiries`, config),
      ]);

      setMyBooks(
        Array.isArray(booksRes.data) ? booksRes.data : booksRes.data?.books || []
      );
      setEnquiries(
        Array.isArray(enqRes.data) ? enqRes.data : enqRes.data?.enquiries || []
      );
    } catch (err) {
      console.error('FETCH ADMIN DATA ERROR:', err);
      setFeedback({
        type: 'error',
        text:
          err.response?.data?.message ||
          'Failed to load books or enquiries for your admin account.',
      });
    } finally {
      setLoadingData(false);
    }
  }, [apiBase, currentAdmin?._id, buildAdminConfig]);

  useEffect(() => {
    if (currentAdmin?._id) {
      fetchMyData();
    } else {
      setMyBooks([]);
      setEnquiries([]);
      setEditingBookId(null);
    }
  }, [currentAdmin?._id, fetchMyData]);

  const stats = useMemo(() => {
    const totalValue = myBooks.reduce((sum, b) => sum + (Number(b.price) || 0), 0);
    const categoriesCount = new Set(myBooks.map((b) => b.category).filter(Boolean)).size;
    return {
      books: myBooks.length,
      enquiries: enquiries.length,
      totalValue: totalValue.toFixed(2),
      categories: categoriesCount,
    };
  }, [myBooks, enquiries]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const endpoint = authMode === 'register' ? '/auth/register' : '/auth/login';
      const payload =
        authMode === 'register'
          ? authForm
          : { email: authForm.email, password: authForm.password };

      const res = await axios.post(`${apiBase}${endpoint}`, payload);
      onAuthSuccess(res.data.admin);
      setAuthForm({ name: '', email: '', password: '' });
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    try {
      const payload = {
        ...bookForm,
        price: parseFloat(bookForm.price),
        coverImage: bookForm.coverImage?.trim() || undefined,
      };
      await axios.post(`${apiBase}/books`, payload, buildAdminConfig());
      setFeedback({ type: 'success', text: 'Book created under your admin account!' });
      setBookForm(emptyBookForm);
      fetchMyData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to add book.',
      });
    }
  };

  const startEditingBook = (book) => {
    setFeedback({ type: '', text: '' });
    setEditingBookId(book._id);
    setEditForm({
      title: book.title || '',
      author: book.author || '',
      category: book.category || 'Technology',
      price: book.price ?? '',
      description: book.description || '',
      coverImage: book.coverImage || '',
    });
  };

  const cancelEditingBook = () => {
    setEditingBookId(null);
    setEditForm(emptyBookForm);
  };

  const handleUpdateBook = async (e, bookId) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    setSavingEdit(true);
    try {
      const payload = {
        ...editForm,
        price: parseFloat(editForm.price),
        coverImage: editForm.coverImage?.trim() || '',
      };
      await axios.put(`${apiBase}/books/${bookId}`, payload, buildAdminConfig());
      setFeedback({ type: 'success', text: 'Book updated successfully!' });
      setEditingBookId(null);
      setEditForm(emptyBookForm);
      fetchMyData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update book.',
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteBook = async (id) => {
    setFeedback({ type: '', text: '' });
    try {
      await axios.delete(`${apiBase}/books/${id}`, buildAdminConfig());
      if (editingBookId === id) cancelEditingBook();
      setFeedback({ type: 'success', text: 'Book deleted.' });
      fetchMyData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not delete book.',
      });
    }
  };

  const handleDeleteEnquiry = async (id) => {
    setFeedback({ type: '', text: '' });
    try {
      await axios.delete(`${apiBase}/enquiries/${id}`, buildAdminConfig());
      setFeedback({ type: 'success', text: 'Enquiry resolved and removed.' });
      fetchMyData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not remove enquiry.',
      });
    }
  };

  if (!currentAdmin) {
    return (
      <section className="adm-auth-wrap">
        <div className="adm-auth-card">
          <div className="adm-brand-dot" />
          <h2>{authMode === 'register' ? 'Create Admin Account' : 'Admin Portal'}</h2>
          <p className="adm-muted">
            {authMode === 'register'
              ? 'Start fresh with your own isolated bookstore catalog and enquiries.'
              : 'Sign in to manage only the books and enquiries under your account.'}
          </p>

          <div className="adm-segmented">
            <button
              type="button"
              className={authMode === 'login' ? 'active' : ''}
              onClick={() => {
                setAuthMode('login');
                setAuthError('');
              }}
            >
              Login
            </button>
            <button
              type="button"
              className={authMode === 'register' ? 'active' : ''}
              onClick={() => {
                setAuthMode('register');
                setAuthError('');
              }}
            >
              Register
            </button>
          </div>

          {authError && <div className="adm-alert error">{authError}</div>}

          <form onSubmit={handleAuthSubmit} className="adm-form">
            {authMode === 'register' && (
              <div className="adm-field">
                <label>Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Enter your name"
                  value={authForm.name}
                  onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                />
              </div>
            )}

            <div className="adm-field">
              <label>Email Address *</label>
              <input
                type="email"
                required
                placeholder="admin@example.com"
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              />
            </div>

            <div className="adm-field">
              <label>Password *</label>
              <input
                type="password"
                required
                minLength={4}
                placeholder="Minimum 4 characters"
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              />
            </div>

            <button type="submit" className="adm-btn primary full" disabled={authLoading}>
              {authLoading
                ? 'Please wait...'
                : authMode === 'register'
                ? 'Create Admin Account'
                : 'Login to Dashboard'}
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="adm-shell">
      {/* Top Header */}
      <header className="adm-topbar">
        <div>
          <span className="adm-eyebrow">Admin Dashboard</span>
          <h2>Welcome back, {currentAdmin.name}</h2>
          <p className="adm-muted">Isolated workspace for {currentAdmin.email}</p>
        </div>

        <div className="adm-actions">
          <div className="adm-tabs">
            <button
              type="button"
              className={activeTab === 'overview' ? 'active' : ''}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button
              type="button"
              className={activeTab === 'books' ? 'active' : ''}
              onClick={() => setActiveTab('books')}
            >
              Books ({stats.books})
            </button>
            <button
              type="button"
              className={activeTab === 'enquiries' ? 'active' : ''}
              onClick={() => setActiveTab('enquiries')}
            >
              Enquiries ({stats.enquiries})
            </button>
          </div>
          <button
            type="button"
            className="adm-btn ghost"
            onClick={fetchMyData}
            disabled={loadingData}
          >
            {loadingData ? 'Syncing...' : 'Refresh'}
          </button>
          <button type="button" className="adm-btn danger-outline" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      {feedback.text && (
        <div className={`adm-alert ${feedback.type}`}>{feedback.text}</div>
      )}

      {/* KPI Row */}
      <div className="adm-kpi-grid">
        <div className="adm-kpi">
          <span className="adm-kpi-label">My Books</span>
          <strong className="adm-kpi-value">{stats.books}</strong>
          <span className="adm-kpi-sub">Published in catalog</span>
        </div>
        <div className="adm-kpi">
          <span className="adm-kpi-label">Customer Enquiries</span>
          <strong className="adm-kpi-value accent">{stats.enquiries}</strong>
          <span className="adm-kpi-sub">Waiting for response</span>
        </div>
        <div className="adm-kpi">
          <span className="adm-kpi-label">Catalog Value</span>
          <strong className="adm-kpi-value">${stats.totalValue}</strong>
          <span className="adm-kpi-sub">Combined list price</span>
        </div>
        <div className="adm-kpi">
          <span className="adm-kpi-label">Categories</span>
          <strong className="adm-kpi-value">{stats.categories}</strong>
          <span className="adm-kpi-sub">Active genres</span>
        </div>
      </div>

      {/* Books Section */}
      {(activeTab === 'overview' || activeTab === 'books') && (
        <div className="adm-main-grid">
          <div className="adm-panel">
            <div className="adm-panel-head">
              <h3>Add New Book</h3>
              <span className="adm-pill">Owner Routed</span>
            </div>
            <form onSubmit={handleAddBook} className="adm-form">
              <div className="adm-field">
                <label>Book Title</label>
                <input
                  required
                  placeholder="e.g. Clean Code"
                  value={bookForm.title}
                  onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                />
              </div>
              <div className="adm-row-2">
                <div className="adm-field">
                  <label>Author</label>
                  <input
                    required
                    placeholder="Author Name"
                    value={bookForm.author}
                    onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                  />
                </div>
                <div className="adm-field">
                  <label>Category</label>
                  <select
                    value={bookForm.category}
                    onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })}
                  >
                    <option value="Fiction">Fiction</option>
                    <option value="Education">Education</option>
                    <option value="Technology">Technology</option>
                    <option value="Business">Business</option>
                  </select>
                </div>
              </div>
              <div className="adm-row-2">
                <div className="adm-field">
                  <label>Price ($)</label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    placeholder="19.99"
                    value={bookForm.price}
                    onChange={(e) => setBookForm({ ...bookForm, price: e.target.value })}
                  />
                </div>
                <div className="adm-field">
                  <label>Cover URL (Optional)</label>
                  <input
                    placeholder="https://..."
                    value={bookForm.coverImage}
                    onChange={(e) => setBookForm({ ...bookForm, coverImage: e.target.value })}
                  />
                </div>
              </div>
              <div className="adm-field">
                <label>Description</label>
                <textarea
                  required
                  rows="3"
                  placeholder="Short book description..."
                  value={bookForm.description}
                  onChange={(e) => setBookForm({ ...bookForm, description: e.target.value })}
                />
              </div>
              <button type="submit" className="adm-btn primary full">
                + Publish Book
              </button>
            </form>
          </div>

          <div className="adm-panel">
            <div className="adm-panel-head">
              <h3>My Created Books ({myBooks.length})</h3>
            </div>
            {myBooks.length === 0 ? (
              <div className="adm-empty">
                <p>No books yet. Add your first book from the left panel.</p>
              </div>
            ) : (
              <div className="adm-book-list">
                {myBooks.map((b) => (
                  <div key={b._id} className="adm-book-item">
                    {editingBookId === b._id ? (
                      <form
                        onSubmit={(e) => handleUpdateBook(e, b._id)}
                        className="adm-form"
                      >
                        <input
                          required
                          placeholder="Book Title"
                          value={editForm.title}
                          onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                        />
                        <div className="adm-row-2">
                          <input
                            required
                            placeholder="Author Name"
                            value={editForm.author}
                            onChange={(e) => setEditForm({ ...editForm, author: e.target.value })}
                          />
                          <select
                            value={editForm.category}
                            onChange={(e) =>
                              setEditForm({ ...editForm, category: e.target.value })
                            }
                          >
                            <option value="Fiction">Fiction</option>
                            <option value="Education">Education</option>
                            <option value="Technology">Technology</option>
                            <option value="Business">Business</option>
                          </select>
                        </div>
                        <div className="adm-row-2">
                          <input
                            required
                            type="number"
                            step="0.01"
                            placeholder="Price ($)"
                            value={editForm.price}
                            onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                          />
                          <input
                            placeholder="Cover URL"
                            value={editForm.coverImage}
                            onChange={(e) =>
                              setEditForm({ ...editForm, coverImage: e.target.value })
                            }
                          />
                        </div>
                        <textarea
                          required
                          rows="2"
                          placeholder="Description"
                          value={editForm.description}
                          onChange={(e) =>
                            setEditForm({ ...editForm, description: e.target.value })
                          }
                        />
                        <div className="adm-inline-actions">
                          <button type="submit" className="adm-btn primary" disabled={savingEdit}>
                            {savingEdit ? 'Saving...' : 'Save Changes'}
                          </button>
                          <button
                            type="button"
                            className="adm-btn ghost"
                            onClick={cancelEditingBook}
                            disabled={savingEdit}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="adm-book-row">
                        <div className="adm-book-meta">
                          {b.coverImage ? (
                            <img src={b.coverImage} alt={b.title} className="adm-thumb" />
                          ) : (
                            <div className="adm-thumb placeholder">
                              {(b.title || 'B')[0].toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div className="adm-book-title">{b.title}</div>
                            <div className="adm-muted">
                              by {b.author} · <span className="adm-badge">{b.category}</span>
                            </div>
                          </div>
                        </div>
                        <div className="adm-book-right">
                          <span className="adm-price">${Number(b.price).toFixed(2)}</span>
                          <div className="adm-inline-actions">
                            <button
                              type="button"
                              className="adm-btn ghost sm"
                              onClick={() => startEditingBook(b)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="adm-btn danger sm"
                              onClick={() => handleDeleteBook(b._id)}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Enquiries Section */}
      {(activeTab === 'overview' || activeTab === 'enquiries') && (
        <div className="adm-panel adm-mt">
          <div className="adm-panel-head">
            <h3>Customer Enquiries ({enquiries.length})</h3>
            <span className="adm-pill accent">Live Inbox</span>
          </div>

          {enquiries.length === 0 ? (
            <div className="adm-empty">
              <p>No customer enquiries yet for your books.</p>
            </div>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Phone</th>
                    <th>Book</th>
                    <th>Message</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {enquiries.map((enq) => (
                    <tr key={enq._id}>
                      <td>
                        <div className="adm-cell-strong">{enq.name}</div>
                        <div className="adm-muted">{enq.email}</div>
                      </td>
                      <td>{enq.phone || '—'}</td>
                      <td>
                        <span className="adm-badge">{enq.bookTitle || 'General'}</span>
                      </td>
                      <td className="adm-msg-cell">{enq.message}</td>
                      <td>
                        <button
                          type="button"
                          className="adm-btn danger sm"
                          onClick={() => handleDeleteEnquiry(enq._id)}
                        >
                          Resolve
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}