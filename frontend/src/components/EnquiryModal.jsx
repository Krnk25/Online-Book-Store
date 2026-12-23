import { useState } from 'react';
import { sendEnquiry } from '../services/api';

export default function EnquiryModal({ selectedBook, onClose }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [status, setStatus] = useState({ loading: false, error: '', success: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, error: '', success: '' });

    try {
      await sendEnquiry({
        ...formData,
        bookId: selectedBook?._id || null,
        bookTitle: selectedBook?.title || '',
        adminId: selectedBook?.adminId || null,
      });

      setStatus({
        loading: false,
        error: '',
        success: 'Enquiry submitted successfully!',
      });
      setFormData({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      setStatus({
        loading: false,
        error: err.message || 'Failed to submit enquiry',
        success: '',
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {selectedBook?.title && (
        <p className="text-sm font-medium">Book: {selectedBook.title}</p>
      )}

      <input
        type="text"
        name="name"
        placeholder="Your name"
        value={formData.name}
        onChange={handleChange}
        required
      />

      <input
        type="email"
        name="email"
        placeholder="Your email"
        value={formData.email}
        onChange={handleChange}
        required
      />

      <input
        type="tel"
        name="phone"
        placeholder="Phone number"
        value={formData.phone}
        onChange={handleChange}
        required
      />

      <textarea
        name="message"
        placeholder="Your enquiry message"
        value={formData.message}
        onChange={handleChange}
        required
      />

      {status.error && <p className="text-red-500 text-sm">{status.error}</p>}
      {status.success && <p className="text-green-600 text-sm">{status.success}</p>}

      <div className="flex gap-2">
        <button type="submit" disabled={status.loading}>
          {status.loading ? 'Sending...' : 'Send Enquiry'}
        </button>
        {onClose && (
          <button type="button" onClick={onClose}>
            Close
          </button>
        )}
      </div>
    </form>
  );
}