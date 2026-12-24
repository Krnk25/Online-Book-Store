import React from 'react';

const FALLBACK_COVER =
  'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80';

export default function BookCard({ book, onSelect, onEnquire }) {
  const category = book.category || 'General';
  const badgeClass = `book-badge badge-${category.toLowerCase()}`;

  return (
    <div
      className="book-card"
      onClick={() => onSelect?.(book)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect?.(book);
        }
      }}
    >
      <div className="book-cover-wrap">
        <img
          src={book.coverImage || FALLBACK_COVER}
          alt={book.title || 'Book cover'}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_COVER;
          }}
        />
      </div>

      <div className="book-info">
        <h3>{book.title}</h3>
        <div className="book-author">{book.author}</div>
        <span className={badgeClass}>{category}</span>

        <div className="book-footer">
          <span className="book-price">₹{Number(book.price || 0).toFixed(2)}</span>
          <button
            type="button"
            className="btn-primary"
            onClick={(e) => {
              e.stopPropagation();
              onEnquire?.(book);
            }}
          >
            Enquire
          </button>
        </div>
      </div>
    </div>
  );
}