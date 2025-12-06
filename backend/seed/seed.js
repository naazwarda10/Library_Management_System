// require('dotenv').config();
// const mongoose = require('mongoose');
// const bcrypt = require('bcryptjs');
// const User = require('../models/User');
// const Book = require('../models/Book');
// const connectDB = require('../config/db');

// (async ()=>{
//   await connectDB();
//   await User.deleteMany({});
//   await Book.deleteMany({});
//   const hash = await bcrypt.hash('admin123',10);
//   const admin = await User.create({name:'Admin', email:'admin@lib.com', password:hash, role:'admin'});
//   console.log('Admin created: admin@lib.com / admin123');
//   const books = [
//     {title:'The Hobbit', author:'J.R.R. Tolkien', isbn:'9780007525492', copies:3, available:3},
//     {title:'Introduction to Algorithms', author:'Cormen', isbn:'9780262033848', copies:2, available:2},
//     {title:'Clean Code', author:'Robert C. Martin', isbn:'9780132350884', copies:1, available:1}
//   ];
//   await Book.insertMany(books);
//   console.log('Books seeded');
//   process.exit(0);
// })();


// require('dotenv').config();
// const connectDB = require('./config/db');
// const mongoose = require('mongoose');
// const User = require('./models/User');
// const Book = require('./models/Book');

// (async ()=>{
//   try {
//     await connectDB();

//     await User.deleteMany({});
//     await Book.deleteMany({});

//     // create admin with plain password — User model will hash it
//     const admin = await User.create({ name:'Admin', email:'admin@lib.com', password:'admin123', role:'admin' });
//     console.log('Admin created: admin@lib.com / admin123');

//     const books = [
//       {title:'The Hobbit', author:'J.R.R. Tolkien', isbn:'9780007525492', copies:3, available:3},
//       {title:'Introduction to Algorithms', author:'Cormen', isbn:'9780262033848', copies:2, available:2},
//       {title:'Clean Code', author:'Robert C. Martin', isbn:'9780132350884', copies:1, available:1}
//     ];
//     await Book.insertMany(books);
//     console.log('Books seeded');

//     await mongoose.disconnect();
//     process.exit(0);
//   } catch (err) {
//     console.error('Seed error:', err && err.stack ? err.stack : err);
//     try { await mongoose.disconnect(); } catch (_) {}
//     process.exit(1);
//   }
// })();


// backend/seed/seed.js
require('dotenv').config();
const connectDB = require('../config/db'); // <- corrected path (one level up)
const mongoose = require('mongoose');
const User = require('../models/User');
const Book = require('../models/Book');

(async () => {
  try {
    await connectDB();

    // clear collections
    await User.deleteMany({});
    await Book.deleteMany({});

    // create admin (plain password; User model hashes on save)
    const admin = await User.create({ name: 'Admin', email: 'admin@lib.com', password: 'admin123', role: 'admin' });
    console.log('Admin created: admin@lib.com / admin123');

    const books = [
      { title: 'The Hobbit', author: 'J.R.R. Tolkien', isbn: '9780007525492', copies: 3, available: 3 },
      { title: 'Introduction to Algorithms', author: 'Cormen', isbn: '9780262033848', copies: 2, available: 2 },
      { title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', copies: 1, available: 1 }
    ];

    await Book.insertMany(books);
    console.log('Books seeded');

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err && err.stack ? err.stack : err);
    try { await mongoose.disconnect(); } catch (_) {}
    process.exit(1);
  }
})();

