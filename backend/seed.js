require('dotenv').config();
const mongoose = require('mongoose');
const Book = require('./models/Book');

const sampleBooks = [
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    category: 'Technology',
    price: 34.99,
    description: 'A handbook of agile software craftsmanship covering principles, patterns, and best practices for writing maintainable code.',
    coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=500&q=80',
    isbn: '978-0132350884',
    pages: 464,
  },
  {
    title: 'The Midnight Library',
    author: 'Matt Haig',
    category: 'Fiction',
    price: 16.50,
    description: 'Between life and death there is a library where every book provides a chance to try another life you could have lived.',
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=500&q=80',
    isbn: '978-0525559474',
    pages: 304,
  },
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    category: 'Business',
    price: 21.00,
    description: 'An easy and proven way to build good habits and break bad ones using tiny, incremental changes.',
    coverImage: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=500&q=80',
    isbn: '978-0735211292',
    pages: 320,
  },
  {
    title: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen',
    category: 'Education',
    price: 68.00,
    description: 'Comprehensive textbook covering data structures, graph algorithms, dynamic programming, and computational complexity.',
    coverImage: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=500&q=80',
    isbn: '978-0262046305',
    pages: 1312,
  },
  {
    title: 'Zero to One',
    author: 'Peter Thiel',
    category: 'Business',
    price: 19.99,
    description: 'Notes on startups, innovation, and how to build companies that create entirely new markets.',
    coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=500&q=80',
    isbn: '978-0804139298',
    pages: 224,
  },
  {
    title: 'Dune',
    author: 'Frank Herbert',
    category: 'Fiction',
    price: 18.75,
    description: 'Set on the desert planet Arrakis, an epic tale of politics, religion, ecology, and human survival.',
    coverImage: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&w=500&q=80',
    isbn: '978-0441172719',
    pages: 688,
  },
];

const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/online_bookstore';

mongoose.connect(mongoUri).then(async () => {
  await Book.deleteMany({});
  await Book.insertMany(sampleBooks);
  console.log('Database seeded with sample books');
  mongoose.disconnect();
});
