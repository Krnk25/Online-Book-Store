import React from 'react';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-brand">
          <div className="footer-logo">
            <span className="brand-icon">📖</span>
            <h3>PageTurner Books</h3>
          </div>
          <p>
            Curated reads for curious minds. Explore books across Fiction,
            Education, Technology, and Business.
          </p>
        </div>

        <div className="footer-links">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="#catalog">Book Catalog</a></li>
            <li><a href="#about">About Us</a></li>
            <li><a href="#contact">Customer Enquiry</a></li>
          </ul>
        </div>

        <div className="footer-contact">
          <h4>Contact</h4>
          <p>Email: support@pageturnerbooks.com</p>
          <p>Phone: +91 98765 43210</p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} PageTurner Books. All rights reserved.</p>
      </div>
    </footer>
  );
}