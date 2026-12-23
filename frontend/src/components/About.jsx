import React from 'react';

export default function About() {
  return (
    <section id="about" className="about-section">
      <div className="about-hero-card">
        <span className="about-tag">About PageTurner Books</span>
        <h2>Thoughtfully Curated Books for Every Stage of Learning</h2>
        <p>
          We connect students, developers, and everyday readers with reliable
          titles across Fiction, Education, Technology, and Business — with
          direct enquiry support from dedicated catalog admins.
        </p>
      </div>

      <div className="about-stats-grid">
        <div className="stat-card">
          <h3>Multi-Admin</h3>
          <p>Isolated book catalogs and customer enquiries per store admin.</p>
        </div>
        <div className="stat-card">
          <h3>4+ Genres</h3>
          <p>Fiction, Education, Technology, Business, and more.</p>
        </div>
        <div className="stat-card">
          <h3>Fast Enquiry</h3>
          <p>Book-linked enquiry forms routed directly to the right owner.</p>
        </div>
      </div>
    </section>
  );
}