import React from 'react';

export default function Hero({ searchTerm, setSearchTerm, onSearch }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch();
  };

  return (
    <section className="hero-banner">
      <h2>Discover Stories That Stay With You</h2>
      <p>Explore curated books for learners, dreamers, and leaders.</p>

      <form className="hero-search-box" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Search by book title or author..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button type="submit" className="hero-search-btn">
          🔍
        </button>
      </form>
    </section>
  );
}