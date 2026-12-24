import axios from 'axios';

export const API_BASE =
  import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
});

export const fetchBooksApi = async ({ search = '', category = 'All' } = {}) => {
  const res = await api.get('/books', {
    params: { search, category },
  });

  if (Array.isArray(res.data)) return res.data;
  return res.data?.books || res.data?.data || [];
};

export const createBookApi = async (bookData, adminId) => {
  const res = await api.post('/books', bookData, {
    headers: { 'x-admin-id': adminId },
  });
  return res.data;
};

export const updateBookApi = async (id, bookData, adminId) => {
  const res = await api.put(`/books/${id}`, bookData, {
    headers: { 'x-admin-id': adminId },
  });
  return res.data;
};

export const deleteBookApi = async (id, adminId) => {
  const res = await api.delete(`/books/${id}`, {
    headers: { 'x-admin-id': adminId },
  });
  return res.data;
};

export const submitEnquiryApi = async (enquiryData) => {
  const res = await api.post('/enquiries', enquiryData);
  return res.data;
};

export default api;