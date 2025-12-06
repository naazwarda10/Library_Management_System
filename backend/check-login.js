// check-login.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); // matches what your auth route uses
const User = require('./models/User');

(async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/librarydb', { useNewUrlParser: true, useUnifiedTopology: true });
    const u = await User.findOne({ email: 'admin@example.com' }).lean();
    console.log('Found user:', !!u);
    if (!u) {
      console.log('No user with that email in DB.');
      await mongoose.disconnect();
      return;
    }
    console.log('User id:', u._id.toString());
    console.log('Email:', u.email);
    console.log('Role:', u.role);
    console.log('Password hash (start):', u.password ? u.password.slice(0, 10) + '...' : null);

    const plain = 'adminpass';
    const match = await bcrypt.compare(plain, u.password);
    console.log(`bcrypt.compare('${plain}', storedHash) =>`, match);

    await mongoose.disconnect();
  } catch (err) {
    console.error('ERROR (check-login):', err && err.stack ? err.stack : err);
    process.exit(1);
  }
})();
