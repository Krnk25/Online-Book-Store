import React from 'react';

export default function BookModal({ book, onClose, onEnquire }) {
  if (!book) return null;

  const badgeClass = `book-badge badge-${book.category?.toLowerCase()}`;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          ✕
        </button>

        <div className="modal-body">
          <div className="modal-cover-box">
            <img
              src={
                book.coverImage ||
                'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80'
              }
              alt={book.title}
            />
          </div>

          <div className="modal-details">
            <span className={badgeClass}>{book.category}</span>
            <h2>{book.title}</h2>
            <p className="modal-author">by {book.author}</p>
            <p className="modal-price">₹{Number(book.price).toFixed(2)}</p>

            <p className="modal-desc">
              {book.description ||
                'A carefully curated title available for student and reader enquiries through our bookstore catalog.'}
            </p>

            <div className="modal-meta">
              <span>Stock: {book.stock ?? 'Available'}</span>
              {book.isbn && <span>ISBN: {book.isbn}</span>}
            </div>

            <div className="modal-actions">
              <button className="btn-primary" onClick={() => onEnquire(book)}>
                Enquire About This Book
              </button>
              <button className="btn-secondary" onClick={onClose}>
                Back to Catalog
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}