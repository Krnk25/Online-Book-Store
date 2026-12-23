import React, { useState, useEffect } from 'react';
import axios from 'axios';

const isValidObjectId = (value) =>
  typeof value === 'string' && /^[a-f\d]{24}$/i.test(value.trim());

export default function ContactForm({ enquireTarget, apiBase }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    bookTitle: '',
    bookId: '',
    adminId: '',
    message: '',
  });
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!enquireTarget) return;

    const title = enquireTarget.title || '';
    const bookId = isValidObjectId(enquireTarget.bookId)
      ? enquireTarget.bookId.trim()
      : '';
    const adminId = isValidObjectId(enquireTarget.adminId)
      ? enquireTarget.adminId.trim()
      : '';

    setForm((prev) => ({
      ...prev,
      bookTitle: title,
      bookId,
      adminId,
      message: title
        ? `Hi, I would like to enquire about "${title}".`
        : prev.message,
    }));
  }, [enquireTarget]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      message: form.message.trim(),
      ...(form.bookTitle.trim() ? { bookTitle: form.bookTitle.trim() } : {}),
      ...(isValidObjectId(form.bookId) ? { bookId: form.bookId.trim() } : {}),
      ...(isValidObjectId(form.adminId) ? { adminId: form.adminId.trim() } : {}),
    };

    try {
      await axios.post(`${apiBase}/enquiries`, payload);
      setStatus({
        type: 'success',
        text: 'Your enquiry has been submitted. The store admin will respond soon.',
      });
      setForm({
        name: '',
        email: '',
        phone: '',
        bookTitle: '',
        bookId: '',
        adminId: '',
        message: '',
      });
    } catch (err) {
      const serverMsg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Could not submit enquiry. Please check your details and try again.';
      setStatus({ type: 'error', text: serverMsg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="contact-section">
      <div className="contact-grid">
        <div className="contact-info-card">
          <span className="about-tag">Customer Enquiry</span>
          <h2>Have a Question About a Book?</h2>
          <p>
            Ask about availability, editions, bulk student orders, or delivery
            details. If you clicked <strong>Enquire</strong> on a book, its
            title and catalog reference are pre-filled.
          </p>

          <div className="contact-points">
            <div>
              <strong>Email</strong>
              <p>support@pageturnerbooks.com</p>
            </div>
            <div>
              <strong>Phone</strong>
              <p>+91 98765 43210</p>
            </div>
            <div>
              <strong>Hours</strong>
              <p>Mon – Sat, 9:00 AM – 7:00 PM IST</p>
            </div>
          </div>
        </div>

        <div className="admin-card">
          <h3>Send an Enquiry</h3>

          {status && (
            <div className={`alert ${status.type}`}>{status.text}</div>
          )}

          <form className="enquiry-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Your Name</label>
              <input
                id="name"
                name="name"
                type="text"
                required
                placeholder="Enter your full name"
                value={form.name}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                placeholder="10-digit mobile number"
                pattern="[0-9+\-\s]{10,15}"
                value={form.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="bookTitle">Book Title (Optional)</label>
              <input
                id="bookTitle"
                name="bookTitle"
                type="text"
                placeholder="e.g. Clean Code"
                value={form.bookTitle}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                rows="4"
                required
                placeholder="Write your enquiry..."
                value={form.message}
                onChange={handleChange}
              />
            </div>

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Sending...' : 'Submit Enquiry'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}