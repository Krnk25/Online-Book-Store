const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const sendEnquiry = async (enquiryData) => {
  const response = await fetch(`${API_BASE}/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: enquiryData.name?.trim() || '',
      email: enquiryData.email?.trim() || '',
      phone: enquiryData.phone?.trim() || '',
      bookId: enquiryData.bookId || null,
      bookTitle: enquiryData.bookTitle || '',
      message: enquiryData.message?.trim() || '',
      adminId: enquiryData.adminId || null,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Failed to submit enquiry');
  }
  return data;
};