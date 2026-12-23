import React from 'react';

export default function BookCard({ book, onSelect, onEnquire }) {
  const badgeClass = `book-badge badge-${book.category?.toLowerCase()}`;

  return (
    <div className="book-card" onClick={() => onSelect(book)}>
      <div className="book-cover-wrap">
        <img
          src={
            book.coverImage ||
            'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=400&q=80'
          }
          alt={book.title}
        />
      </div>

      <div className="book-info">
        <h3>{book.title}</h3>
        <div className="book-author">{book.author}</div>
        <span className={badgeClass}>{book.category}</span>

        <div className="book-footer">
          <span className="book-price">₹{Number(book.price).toFixed(2)}</span>
          <button
            className="btn-primary"
            onClick={(e) => {
              e.stopPropagation();
              onEnquire(book);
            }}
          >
            Enquire
          </button>
        </div>
      </div>
    </div>
  );
}