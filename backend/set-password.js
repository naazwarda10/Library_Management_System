// set-password.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const EMAIL = 'admin@example.com';   // account to update
const NEW_PASS = 'adminpass';        // new plaintext password to set

(async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/librarydb', { useNewUrlParser: true, useUnifiedTopology: true });
    const user = await User.findOne({ email: EMAIL });
    if (!user) {
      console.error('No user found with email', EMAIL);
      await mongoose.disconnect();
      return process.exit(1);
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(NEW_PASS, salt);
    user.password = hash;
    await user.save();
    console.log('Password updated for', EMAIL);

    // verify
    const ok = await bcrypt.compare(NEW_PASS, user.password);
    console.log('verify compare =>', ok);

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('ERROR:', err && err.stack ? err.stack : err);
    try { await mongoose.disconnect(); } catch (_) {}
    process.exit(1);
  }
})();
